-- 기존 Supabase 프로젝트: SQL Editor에서 이 파일을 한 번 실행합니다.
-- 운영자 계정 연결은 파일 아래의 별도 안내를 따르세요.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

grant select, insert, update on public.products to authenticated;
grant select on public.inquiries, public.reservations to authenticated;
grant select, insert, delete on public.posts to authenticated;

drop policy if exists "admin products select" on public.products;
create policy "admin products select" on public.products
for select to authenticated using ((select public.is_admin()));
drop policy if exists "admin products insert" on public.products;
create policy "admin products insert" on public.products
for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "admin products update" on public.products;
create policy "admin products update" on public.products
for update to authenticated using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "admin inquiries select" on public.inquiries;
create policy "admin inquiries select" on public.inquiries
for select to authenticated using ((select public.is_admin()));
drop policy if exists "admin reservations select" on public.reservations;
create policy "admin reservations select" on public.reservations
for select to authenticated using ((select public.is_admin()));

drop policy if exists "admin posts select" on public.posts;
create policy "admin posts select" on public.posts
for select to authenticated using ((select public.is_admin()));
drop policy if exists "admin notices insert" on public.posts;
create policy "admin notices insert" on public.posts
for insert to authenticated with check (
  (select public.is_admin())
  and category = 'notice'
  and author_id = (select auth.uid())
  and is_published = true
);
drop policy if exists "admin posts delete" on public.posts;
create policy "admin posts delete" on public.posts
for delete to authenticated using ((select public.is_admin()));

-- 관리자 등록 예시: Supabase Authentication > Users에서 이메일/비밀번호
-- 사용자를 먼저 생성한 후, 아래 이메일을 실제 운영자 이메일로 바꿔 실행하세요.
-- insert into public.admin_users (user_id)
-- select id from auth.users where email = 'admin@example.com'
-- on conflict (user_id) do nothing;
