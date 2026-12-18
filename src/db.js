import {createClient} from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL||import.meta.env.NEXT_PUBLIC_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_ANON_KEY||import.meta.env.NEXT_PUBLIC_SUPABASE_KEY;
export const db=url&&key?createClient(url,key):null;
export async function getProducts(){if(!db)return null;const {data,error}=await db.from('products').select('*').eq('is_published',true).order('created_at',{ascending:false});if(error)throw error;return data;}
export async function sendReservation(row){if(!db)throw Error('예약 DB가 연결되지 않았습니다.');const {error}=await db.from('reservations').insert(row);if(error)throw error;}
export async function sendInquiry(row){if(!db)throw Error('배포 환경에 Supabase 설정이 없습니다. 사이트 관리자에게 문의해 주세요.');const {error}=await db.from('inquiries').insert(row);if(error)throw error;}
export async function getBoardPosts(page=0){if(!db)return {notices:[],posts:[],hasMore:false};const fields='id,title,body,category,author_name,created_at';const [noticeResult,postResult]=await Promise.all([db.from('posts').select(fields).eq('is_published',true).eq('category','notice').order('created_at',{ascending:false}).limit(3),db.from('posts').select(fields).eq('is_published',true).in('category',['story','review']).order('created_at',{ascending:false}).range(page*20,page*20+20)]);if(noticeResult.error)throw noticeResult.error;if(postResult.error)throw postResult.error;return {notices:noticeResult.data,posts:postResult.data.slice(0,20),hasMore:postResult.data.length>20};}
export async function createBoardPost({category,author_name,title,body}){if(!db)throw Error('게시판 DB가 연결되지 않았습니다.');if(!['story','review'].includes(category))throw Error('글 종류를 선택해 주세요.');const {error}=await db.from('posts').insert({category,author_name,title,body,is_published:true});if(error)throw error;}
export async function getRoutes(){if(!db)return null;const {data,error}=await db.from('shuttle_routes').select('name,departure_place,arrival_place,departure_time,price').eq('is_published',true);if(error)throw error;return data;}
export async function isAdmin(){if(!db)return false;const {data,error}=await db.rpc('is_admin');if(error)throw error;return data===true;}
export async function adminProducts(){const {data,error}=await db.from('products').select('*').order('created_at',{ascending:false}).limit(100);if(error)throw error;return data;}
export async function addProduct(product){const {error}=await db.from('products').insert(product);if(error)throw error;}
export async function setProductPublished(id,isPublished){const {error}=await db.from('products').update({is_published:isPublished,updated_at:new Date().toISOString()}).eq('id',id);if(error)throw error;}
export async function adminInquiries(){const {data,error}=await db.from('inquiries').select('*').order('created_at',{ascending:false}).limit(100);if(error)throw error;return data;}
export async function adminReservations(){const {data,error}=await db.from('reservations').select('*').order('created_at',{ascending:false}).limit(100);if(error)throw error;return data;}
export async function adminPosts(){const {data,error}=await db.from('posts').select('id,category,title,body,author_name,created_at,is_published').order('created_at',{ascending:false}).limit(100);if(error)throw error;return data;}
export async function addNotice({title,body,userId}){const {error}=await db.from('posts').insert({category:'notice',title,body,author_id:userId,author_name:'경진관광',is_published:true});if(error)throw error;}
export async function removePost(id){const {error}=await db.from('posts').delete().eq('id',id);if(error)throw error;}
export async function getDepartures(slug){if(!db)return [];const {data,error}=await db.rpc('available_departures',{p_slug:slug});if(error)throw error;return data||[];}
export async function adminDepartures(){const {data,error}=await db.from('departures').select('id,product_slug,departure_date,unit_price,capacity,sold,is_open').order('departure_date',{ascending:true});if(error)throw error;return data||[];}
export async function addDeparture(row){const {error}=await db.from('departures').insert(row);if(error)throw error;}
export async function setDepartureOpen(id,is_open){const {error}=await db.from('departures').update({is_open}).eq('id',id);if(error)throw error;}
export async function adminPaymentOrders(){const {data,error}=await db.from('payment_orders').select('order_id,departure_id,customer_name,phone,travelers,amount,status,created_at,paid_at').order('created_at',{ascending:false}).limit(100);if(error)throw error;return data||[];}
