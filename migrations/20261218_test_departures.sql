-- 테스트 전용: 공개된 예시 상품 4개에 14일 뒤 출발 일정(각 10석)을 만듭니다.
-- 실제 판매 사이트에서는 실행 전에 날짜·가격·좌석을 검토하세요.
-- 토스 라이브 키가 설정된 사이트에서 실행하면 이 일정은 실제 판매 대상이 됩니다.
insert into public.departures (product_slug, departure_date, unit_price, capacity)
select p.slug, (now() at time zone 'Asia/Seoul')::date + 14, p.price, 10
from public.products p
where p.is_published
  and p.slug in ('busan-sea-2d', 'jeju-healing-3d', 'danang-hoian-4d', 'hokkaido-snow-4d')
on conflict (product_slug, departure_date) do nothing;

-- 등록 결과 확인
select d.product_slug, d.departure_date, d.unit_price, d.capacity, d.sold, d.is_open
from public.departures d
where d.product_slug in ('busan-sea-2d', 'jeju-healing-3d', 'danang-hoian-4d', 'hokkaido-snow-4d')
order by d.product_slug, d.departure_date;
