import {createClient} from '@supabase/supabase-js';

export function serverDb(){
  const url=process.env.SUPABASE_URL||process.env.VITE_SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url)throw Error('서버 DB 주소가 없습니다. Vercel에 SUPABASE_URL을 설정해 주세요.');
  if(!key)throw Error('서버 DB 비밀 키가 없습니다. Vercel에 SUPABASE_SECRET_KEY 또는 SUPABASE_SERVICE_ROLE_KEY를 설정해 주세요.');
  return createClient(url,key,{auth:{persistSession:false}});
}
export function reply(res,status,body){res.status(status).json(body)}
export function message(error){return error?.message||'처리 중 오류가 발생했습니다.'}
