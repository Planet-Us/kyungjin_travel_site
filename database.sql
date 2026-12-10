-- Supabase PostgreSQL SQL Editor에서 실행합니다.
create extension if not exists pgcrypto;

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('국내여행','제주도여행','해외여행')),
  summary text not null default '',
  price integer not null check (price >= 0),
  duration text not null default '',
  itinerary jsonb not null default '[]'::jsonb,
  included text not null default '',
  excluded text not null default '',
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists reservations (
  id uuid primary key default gen_random_uuid(),
  product_slug text references products(slug),
  customer_name text not null check (char_length(customer_name) between 2 and 100),
  phone text not null check (char_length(phone) between 8 and 30),
  departure_date date not null,
  travelers integer not null check (travelers between 1 and 999),
  memo text not null default '',
  status text not null default 'received' check (status in ('received','contacted','confirmed','cancelled')),
  created_at timestamptz not null default now()
);
create table if not exists inquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('group','shuttle')),
  customer_name text not null,
  phone text not null,
  preferred_date date not null,
  travelers integer not null check (travelers between 1 and 999),
  message text not null,
  status text not null default 'received' check (status in ('received','contacted','closed')),
  created_at timestamptz not null default now()
);
create table if not exists shuttle_routes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  departure_place text not null,
  arrival_place text not null,
  departure_time text not null,
  price integer not null check (price >= 0),
  is_published boolean not null default false
);
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('notice','story','review')),
  title text not null,
  body text not null,
  author_id uuid references auth.users(id),
  author_name text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists reservations_created_at_idx on reservations(created_at desc);
create index if not exists inquiries_created_at_idx on inquiries(created_at desc);
create index if not exists posts_category_created_at_idx on posts(category,created_at desc);

alter table products enable row level security;
alter table reservations enable row level security;
alter table inquiries enable row level security;
alter table shuttle_routes enable row level security;
alter table posts enable row level security;
create policy "public published products" on products for select to anon, authenticated using (is_published);
create policy "public published routes" on shuttle_routes for select to anon, authenticated using (is_published);
create policy "public published posts" on posts for select to anon, authenticated using (is_published);
create policy "public community post intake" on posts for insert to anon, authenticated
with check (
  category in ('story','review') and author_id is null and is_published = true
  and char_length(trim(author_name)) between 1 and 40
  and char_length(trim(title)) between 1 and 150
  and char_length(trim(body)) between 1 and 10000
);
create policy "public reservation intake" on reservations for insert to anon, authenticated with check (status = 'received' and departure_date >= current_date);
create policy "public inquiry intake" on inquiries for insert to anon, authenticated with check (status = 'received' and preferred_date >= current_date);

insert into products(slug,name,category,summary,price,duration,itinerary,included,excluded,is_published) values
('jeju-healing-3d','제주 힐링 3일','제주도여행','오름·해안도로·로컬 맛집을 여유롭게 즐기는 제주 코스',399000,'2박 3일','["제주 도착 · 동부 해안도로 · 숙소 체크인","오름 산책 · 로컬 맛집 · 자유 시간","서부 해안 · 귀가"]','전용 차량, 숙박, 일정표에 표시된 식사','항공권, 개인 경비, 여행자 보험',false),
('busan-sea-2d','부산 바다 2일','국내여행','해운대·송정·감천문화마을 주말 여행',269000,'1박 2일','["부산 도착 · 감천문화마을 · 해운대","송정 해변 · 귀가"]','전용 차량, 숙박','개인 경비, 여행자 보험',false),
('danang-hoian-4d','다낭·호이안 4일','해외여행','리조트·야경·올드타운',699000,'3박 4일','["다낭 도착","리조트 휴식","호이안 올드타운","귀국"]','현지 숙박, 일정표에 표시된 차량과 식사','항공권, 여권·비자 비용, 개인 경비, 여행자 보험',false),
('hokkaido-snow-4d','홋카이도 설경 4일','해외여행','온천·설경·미식',1099000,'3박 4일','["삿포로 도착","설경 명소","온천·미식","귀국"]','현지 숙박, 일정표에 표시된 차량과 식사','항공권, 개인 경비, 여행자 보험',false)
on conflict (slug) do nothing;

-- 운영자 인증/권한 (기존 DB에는 migrations/20261210_admin_console.sql 실행)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admin_users where user_id = (select auth.uid())); $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;
grant select, insert, update on public.products to authenticated;
grant select on public.inquiries, public.reservations to authenticated;
grant select, insert, delete on public.posts to authenticated;
create policy "admin products select" on public.products for select to authenticated using ((select public.is_admin()));
create policy "admin products insert" on public.products for insert to authenticated with check ((select public.is_admin()));
create policy "admin products update" on public.products for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin inquiries select" on public.inquiries for select to authenticated using ((select public.is_admin()));
create policy "admin reservations select" on public.reservations for select to authenticated using ((select public.is_admin()));
create policy "admin posts select" on public.posts for select to authenticated using ((select public.is_admin()));
create policy "admin notices insert" on public.posts for insert to authenticated
with check ((select public.is_admin()) and category = 'notice' and author_id = (select auth.uid()) and is_published = true);
create policy "admin posts delete" on public.posts for delete to authenticated using ((select public.is_admin()));
