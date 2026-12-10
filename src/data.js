export const products=[
{slug:'jeju-healing-3d',name:'제주 힐링 3일',category:'제주도여행',price:399000,duration:'2박 3일',summary:'오름·해안도로·로컬 맛집을 여유롭게 즐기는 제주 코스',itinerary:['제주 도착 · 동부 해안도로 · 숙소 체크인','오름 산책 · 로컬 맛집 · 자유 시간','서부 해안 · 귀가'],included:'전용 차량, 숙박, 일정표에 표시된 식사',excluded:'항공권, 개인 경비, 여행자 보험',art:'jeju'},
{slug:'busan-sea-2d',name:'부산 바다 2일',category:'국내여행',price:269000,duration:'1박 2일',summary:'해운대·송정·감천문화마을을 둘러보는 주말 여행',itinerary:['부산 도착 · 감천문화마을 · 해운대','송정 해변 · 귀가'],included:'전용 차량, 숙박',excluded:'개인 경비, 여행자 보험',art:'busan'},
{slug:'danang-hoian-4d',name:'다낭·호이안 4일',category:'해외여행',price:699000,duration:'3박 4일',summary:'리조트 휴식과 야경, 올드타운을 함께 누리는 베트남 여행',itinerary:['다낭 도착','리조트 휴식','호이안 올드타운','귀국'],included:'현지 숙박, 일정표에 표시된 차량과 식사',excluded:'항공권, 여권·비자 비용, 개인 경비, 여행자 보험',art:'danang'},
{slug:'hokkaido-snow-4d',name:'홋카이도 설경 4일',category:'해외여행',price:1099000,duration:'3박 4일',summary:'온천·설경·미식이 어우러진 북해도 겨울 일정',itinerary:['삿포로 도착','설경 명소','온천·미식','귀국'],included:'현지 숙박, 일정표에 표시된 차량과 식사',excluded:'항공권, 개인 경비, 여행자 보험',art:'hokkaido'}
];
export const won=value=>`${Number(value).toLocaleString('ko-KR')}원`;
export const tripImages={
  'jeju-healing-3d':'/trips/jeju-healing-3d.png',
  'busan-sea-2d':'/trips/busan-sea-2d.png',
  'danang-hoian-4d':'/trips/danang-hoian-4d.png',
  'hokkaido-snow-4d':'/trips/hokkaido-snow-4d.png'
};
export const tripImage=trip=>tripImages[trip.slug]||null;
