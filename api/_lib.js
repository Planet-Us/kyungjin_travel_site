import {createClient} from '@supabase/supabase-js';

export function serverDb(){
  const url=process.env.VITE_SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)throw Error('서버 DB 환경 변수가 설정되지 않았습니다.');
  return createClient(url,key,{auth:{persistSession:false}});
}
export function reply(res,status,body){res.status(status).json(body)}
export function message(error){return error?.message||'처리 중 오류가 발생했습니다.'}
