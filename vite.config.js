import {defineConfig,loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig(({command,mode})=>{
  const env=loadEnv(mode,process.cwd(),['VITE_','NEXT_PUBLIC_']);
  if(command==='build'&&!(env.VITE_SUPABASE_URL||env.NEXT_PUBLIC_SUPABASE_URL||process.env.VITE_SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL)){
    throw new Error('Supabase URL이 없습니다. Vercel Environment Variables에 VITE_SUPABASE_URL을 설정하세요.');
  }
  if(command==='build'&&!(env.VITE_SUPABASE_ANON_KEY||env.NEXT_PUBLIC_SUPABASE_KEY||process.env.VITE_SUPABASE_ANON_KEY||process.env.NEXT_PUBLIC_SUPABASE_KEY)){
    throw new Error('Supabase 공개 키가 없습니다. Vercel Environment Variables에 VITE_SUPABASE_ANON_KEY를 설정하세요.');
  }
  return {plugins:[react()],envPrefix:['VITE_','NEXT_PUBLIC_']};
});
