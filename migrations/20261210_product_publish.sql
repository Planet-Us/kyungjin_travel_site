-- 기존 DB에서 운영자가 상품 공개/비공개를 변경할 수 있게 합니다.
grant update on public.products to authenticated;
drop policy if exists "admin products update" on public.products;
create policy "admin products update" on public.products
for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));
