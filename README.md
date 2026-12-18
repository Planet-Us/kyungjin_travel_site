# 경진관광 React 홈페이지

React, React Router, Vite로 만든 여행상품·예약 문의 홈페이지입니다.

## 실행

```powershell
npm install
npm run dev
```

개발 주소는 `http://127.0.0.1:5173`입니다. 배포용 검사는 `npm run build`입니다. 배포 서버는 모든 앱 경로를 `index.html`로 돌려주는 SPA fallback이 필요합니다.

## DB 연결

1. Supabase SQL Editor에서 `database.sql`을 실행합니다.
2. `.env.example`을 참고해 `.env.local`을 만들고 프로젝트 URL 및 **publishable/anon key**를 설정합니다. `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`와 `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_KEY` 형식을 모두 지원합니다. `service_role` 키를 브라우저 코드에 넣지 마세요.
3. 실제 상품 정보와 가격을 검수한 후 `products.is_published`를 `true`로 변경합니다.
4. `posts`, `shuttle_routes`를 등록·공개하고 Supabase 대시보드에서 예약·문의를 관리합니다.

DB 설정 전에는 예시 상품을 보여주며 문의 전송은 막힙니다. DB 설정 후에는 공개된 상품만 표시됩니다. 상품 상세 경로는 `/trips/:slug`입니다. 현재 SQL의 상품·일정·가격은 예시입니다.

운영 전에는 스팸 방지, 개인정보 처리방침과 보관기간, 담당자 알림, 실제 예약 확정 및 결제 절차를 추가해야 합니다. 이 화면의 신청은 예약 확정이 아닙니다.

## 여행 이야기 게시판 업데이트

이미 `database.sql`을 실행한 프로젝트라면 전체 파일을 다시 실행하지 말고, Supabase SQL Editor에서 `migrations/20261210_community_board.sql`만 실행하세요. 이 변경은 작성자 표시 이름을 추가하고, 익명 방문자가 `여행수다`와 `여행후기` 글만 등록하도록 허용합니다. 공지사항은 관리자 측에서 등록하며 최신 3개가 게시판 상단에 표시됩니다. 글은 등록 즉시 공개되므로 운영 전 스팸 방지와 신고·삭제 절차를 준비하세요.

## 운영자 화면 설정

기존 DB에서는 Supabase SQL Editor에서 `migrations/20261210_admin_console.sql`을 실행합니다. `database.sql` 전체를 다시 실행하지 마세요.

Supabase Dashboard의 **Authentication → Users**에서 운영자 이메일/비밀번호 사용자를 생성하고, SQL Editor에서 아래 SQL의 이메일을 실제 운영자 이메일로 바꿔 한 번 실행합니다.

```sql
insert into public.admin_users (user_id)
select id from auth.users where email = 'admin@example.com'
on conflict (user_id) do nothing;
```

이후 `/admin`에서 로그인할 수 있습니다. 로그인한 사용자 중 `admin_users`에 등록된 계정만 상품 등록·전체 상품 조회, 빠른 문의와 예약 문의 조회, 공지 작성·게시글 삭제를 할 수 있습니다. 비공개 상품은 홈페이지에 표시되지 않습니다. 공개 상품은 `/trips/:slug`에서 확인할 수 있습니다. 운영자 이메일과 비밀번호는 저장소나 `.env.local`에 넣지 마세요.

기존 상품을 운영자 화면에서 공개/비공개로 바꾸려면 `migrations/20261210_product_publish.sql`을 추가로 실행하세요. 초기 예시 상품은 비공개로 등록되므로 가격과 일정을 검수한 뒤 공개해야 홈페이지에 나타납니다.

## 토스페이먼츠 즉시 결제

기존 DB에는 `database.sql`을 다시 실행하지 말고 `migrations/20261218_toss_checkout.sql`을 Supabase SQL Editor에서 한 번 실행하세요. 운영자 권한 마이그레이션이 먼저 적용되어 있어야 합니다. `/admin`의 **출발 일정**에서 상품별 출발일, 1인 결제 금액, 판매 좌석을 등록합니다. 공개 상품에 열린 일정이 있어야 상세 페이지에서 결제할 수 있습니다.

Vercel 환경 변수에 다음을 설정하고 다시 배포하세요.

| 변수 | 용도 |
| --- | --- |
| `VITE_TOSS_CLIENT_KEY` | 토스페이먼츠 주문서형 클라이언트 키 (`test_`로 먼저 검증) |
| `TOSS_SECRET_KEY` | 같은 계약/환경의 토스페이먼츠 시크릿 키. 서버 전용 |
| `SUPABASE_SECRET_KEY` | Supabase의 `sb_secret_…` 키. 서버 전용. 기존 `SUPABASE_SERVICE_ROLE_KEY`도 지원 |
| `SUPABASE_URL` | 서버 함수에서 사용할 Supabase 프로젝트 URL. 기존 `NEXT_PUBLIC_SUPABASE_URL` 또는 `VITE_SUPABASE_URL`도 지원 |

기존 Supabase URL/공개 키 환경 변수도 유지합니다. **시크릿 키와 서비스 역할 키에는 `VITE_` 또는 `NEXT_PUBLIC_` 접두어를 붙이지 마세요.** Vercel에서 환경 변수를 추가하거나 바꾼 뒤에는 재배포해야 새 서버 함수에 반영됩니다. `.env.local`은 로컬 Vite 프런트엔드 개발에만 적용됩니다. Vercel `/api` 함수를 로컬에서 시험하려면 `vercel dev`와 같은 서버리스 개발 환경이 필요합니다.

고객은 상세 페이지에서 출발일·잔여 좌석·인원을 확인한 뒤 전액 결제합니다. 주문 시 좌석을 12분간 확보하고, 토스 승인 결과가 서버에서 검증되면 판매 좌석에 반영합니다. 실패 또는 만료 주문의 좌석은 다시 판매 가능해집니다. 결제 승인 중 네트워크/DB 장애가 생기면 운영자가 토스페이먼츠 결제 내역과 `payment_orders`를 대조해 복구해야 합니다. 실제 영업 전에는 테스트 키로 결제 성공·실패·중복 요청·좌석 부족을 검증하고, 취소/환불 및 개인정보 처리 절차를 마련하세요.

상품을 공개해도 출발 일정은 자동으로 생기지 않습니다. 테스트 데이터가 필요하면 SQL Editor에서 `migrations/20261218_test_departures.sql`을 검토한 뒤 실행하세요. 이 스크립트는 공개된 예시 상품 4개에 14일 뒤 출발, 기존 상품 가격, 10석을 설정합니다. 실제 판매 일정은 `/admin`의 **출발 일정**에서 직접 등록하세요.

## 회원가입과 비회원 예약

`/auth`에서 이메일·비밀번호로 회원가입과 로그인을 할 수 있습니다. 상품 상세에서는 회원 로그인 후 진행하거나 **비회원으로 진행**을 선택할 수 있습니다. 비회원도 이름과 연락처를 입력해 같은 결제 절차를 사용합니다. 회원의 이름과 연락처는 가입 정보로 예약 양식에 미리 채워집니다. 회원가입 기능에는 별도 SQL이 필요하지 않습니다.

Supabase Dashboard의 **Authentication → URL Configuration**에서 Site URL을 실제 홈페이지 주소(`https://kjtourbus.co.kr`)로 설정하고, Redirect URLs에 `https://kjtourbus.co.kr/auth`를 추가하세요. 이메일 확인 기능을 켰다면 가입 확인 메일이 발송되도록 Supabase 이메일 설정도 확인해야 합니다.
