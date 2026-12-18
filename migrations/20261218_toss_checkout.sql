-- Run after the existing schema and admin migration.
create table if not exists public.departures (
  id uuid primary key default gen_random_uuid(),
  product_slug text not null references public.products(slug) on update cascade on delete cascade,
  departure_date date not null,
  unit_price integer not null check (unit_price > 0),
  capacity integer not null check (capacity > 0),
  sold integer not null default 0 check (sold >= 0 and sold <= capacity),
  is_open boolean not null default true,
  created_at timestamptz not null default now(),
  unique (product_slug, departure_date)
);
create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  order_id text not null unique,
  departure_id uuid not null references public.departures(id),
  customer_name text not null,
  phone text not null,
  travelers integer not null check (travelers between 1 and 20),
  amount integer not null check (amount > 0),
  status text not null default 'pending' check (status in ('pending','confirming','paid','failed','expired')),
  expires_at timestamptz not null,
  payment_key text unique,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists payment_orders_active_idx on public.payment_orders(departure_id, expires_at) where status in ('pending','confirming');
alter table public.departures enable row level security;
alter table public.payment_orders enable row level security;
grant select, insert, update on public.departures to authenticated;
grant select on public.payment_orders to authenticated;
create policy "admin departures select" on public.departures for select to authenticated using ((select public.is_admin()));
create policy "admin departures insert" on public.departures for insert to authenticated with check ((select public.is_admin()));
create policy "admin departures update" on public.departures for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin orders select" on public.payment_orders for select to authenticated using ((select public.is_admin()));

create or replace function public.available_departures(p_slug text)
returns table (id uuid, departure_date date, unit_price integer, available_seats integer)
language sql stable security definer set search_path = '' as $$
  select d.id,d.departure_date,d.unit_price,
    greatest(0,d.capacity-d.sold-coalesce((select sum(o.travelers)::integer from public.payment_orders o
      where o.departure_id=d.id and (o.status='confirming' or (o.status='pending' and o.expires_at>now()))),0))
  from public.departures d join public.products p on p.slug=d.product_slug
  where d.product_slug=p_slug and d.is_open and p.is_published and d.departure_date>=(now() at time zone 'Asia/Seoul')::date
  order by d.departure_date;
$$;
revoke all on function public.available_departures(text) from public;
grant execute on function public.available_departures(text) to anon, authenticated;

create or replace function public.reserve_checkout(p_departure uuid,p_name text,p_phone text,p_travelers integer)
returns table (checkout_order_id text, checkout_amount integer, checkout_name text)
language plpgsql security definer set search_path = '' as $$
declare d public.departures%rowtype; held integer; product_name text; new_order text;
begin
  if p_travelers not between 1 and 20 or length(trim(p_name)) not between 2 and 100
     or length(trim(p_phone)) not between 8 and 30 then raise exception '예약 정보를 확인해 주세요.'; end if;
  select * into d from public.departures where id=p_departure for update;
  if not found or not d.is_open or d.departure_date<(now() at time zone 'Asia/Seoul')::date then raise exception '판매 중인 일정이 아닙니다.'; end if;
  select name into product_name from public.products where slug=d.product_slug and is_published;
  if product_name is null then raise exception '판매 중인 상품이 아닙니다.'; end if;
  update public.payment_orders set status='expired' where departure_id=d.id and status='pending' and expires_at<=now();
  select coalesce(sum(travelers),0)::integer into held from public.payment_orders
    where departure_id=d.id and (status='confirming' or (status='pending' and expires_at>now()));
  if d.capacity-d.sold-held<p_travelers then raise exception '남은 좌석이 부족합니다.'; end if;
  new_order := 'KJ-' || replace(gen_random_uuid()::text,'-','');
  insert into public.payment_orders(order_id,departure_id,customer_name,phone,travelers,amount,expires_at)
    values(new_order,d.id,trim(p_name),trim(p_phone),p_travelers,d.unit_price*p_travelers,now()+interval '12 minutes');
  return query select new_order,d.unit_price*p_travelers,product_name;
end; $$;
revoke all on function public.reserve_checkout(uuid,text,text,integer) from public;
grant execute on function public.reserve_checkout(uuid,text,text,integer) to service_role;

create or replace function public.begin_checkout_confirmation(p_order_id text,p_amount integer)
returns text language plpgsql security definer set search_path = '' as $$
declare o public.payment_orders%rowtype;
begin
  select * into o from public.payment_orders where order_id=p_order_id for update;
  if not found or o.amount<>p_amount then raise exception '주문 금액이 일치하지 않습니다.'; end if;
  if o.status='paid' then return 'paid'; end if;
  if o.status='confirming' then return 'confirming'; end if;
  if o.status<>'pending' or o.expires_at<=now() then raise exception '주문 시간이 만료되었습니다.'; end if;
  update public.payment_orders set status='confirming',expires_at=now()+interval '3 minutes' where id=o.id;
  return 'ready';
end; $$;
revoke all on function public.begin_checkout_confirmation(text,integer) from public;
grant execute on function public.begin_checkout_confirmation(text,integer) to service_role;

create or replace function public.finish_checkout_confirmation(p_order_id text,p_payment_key text,p_success boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare o public.payment_orders%rowtype; d public.departures%rowtype;
begin
  select * into o from public.payment_orders where order_id=p_order_id for update;
  if not found then raise exception '주문이 없습니다.'; end if;
  if o.status='paid' and o.payment_key=p_payment_key then return; end if;
  if o.status<>'confirming' then raise exception '승인 중인 주문이 아닙니다.'; end if;
  if p_success then
    select * into d from public.departures where id=o.departure_id for update;
    if d.sold+o.travelers>d.capacity then raise exception '좌석 재고가 맞지 않습니다. 운영자 확인이 필요합니다.'; end if;
    update public.departures set sold=sold+o.travelers where id=d.id;
    update public.payment_orders set status='paid',payment_key=p_payment_key,paid_at=now() where id=o.id;
  else
    update public.payment_orders set status='failed' where id=o.id;
  end if;
end; $$;
revoke all on function public.finish_checkout_confirmation(text,text,boolean) from public;
grant execute on function public.finish_checkout_confirmation(text,text,boolean) to service_role;
