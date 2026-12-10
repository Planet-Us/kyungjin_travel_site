-- 기존 Supabase 프로젝트에서는 이 파일만 SQL Editor에서 실행합니다.
-- 기존 공지사항과 글은 유지됩니다.
alter table public.posts add column if not exists author_name text;

drop policy if exists "public community post intake" on public.posts;
create policy "public community post intake" on public.posts
for insert to anon, authenticated
with check (
  category in ('story','review')
  and author_id is null
  and is_published = true
  and char_length(trim(author_name)) between 1 and 40
  and char_length(trim(title)) between 1 and 150
  and char_length(trim(body)) between 1 and 10000
);
