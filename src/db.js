import {createClient} from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL||import.meta.env.NEXT_PUBLIC_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_ANON_KEY||import.meta.env.NEXT_PUBLIC_SUPABASE_KEY;
export const db=url&&key?createClient(url,key):null;
export async function getProducts(){if(!db)return null;const {data,error}=await db.from('products').select('*').eq('is_published',true).order('created_at',{ascending:false});if(error)throw error;return data;}
export async function sendReservation(row){if(!db)throw Error('예약 DB가 연결되지 않았습니다.');const {error}=await db.from('reservations').insert(row);if(error)throw error;}
export async function sendInquiry(row){if(!db)throw Error('배포 환경에 Supabase 설정이 없습니다. 사이트 관리자에게 문의해 주세요.');const {error}=await db.from('inquiries').insert(row);if(error)throw error;}
export async function getPosts(category){if(!db)return null;const {data,error}=await db.from('posts').select('id,title,body,category,created_at').eq('is_published',true).eq('category',category).order('created_at',{ascending:false});if(error)throw error;return data;}
export async function getRoutes(){if(!db)return null;const {data,error}=await db.from('shuttle_routes').select('name,departure_place,arrival_place,departure_time,price').eq('is_published',true);if(error)throw error;return data;}
