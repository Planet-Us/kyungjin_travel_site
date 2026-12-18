import React,{useEffect,useState} from 'react';
import {Link,useNavigate,useSearchParams} from 'react-router-dom';
import {db} from './db';

export default function Auth(){
  const navigate=useNavigate(),[params]=useSearchParams();
  const requested=params.get('next')||'/trips';
  const next=requested.startsWith('/')&&!requested.startsWith('//')?requested:'/trips';
  const [mode,setMode]=useState('signup'),[user,setUser]=useState(null),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
  useEffect(()=>{if(!db)return;db.auth.getSession().then(({data})=>setUser(data.session?.user||null));const {data:{subscription}}=db.auth.onAuthStateChange((_event,session)=>setUser(session?.user||null));return()=>subscription.unsubscribe()},[]);
  async function submit(event){event.preventDefault();if(!db){setMessage('회원가입 서비스가 연결되지 않았습니다.');return}const f=new FormData(event.currentTarget),email=String(f.get('email')).trim(),password=String(f.get('password'));
    if(mode==='signup'&&password!==String(f.get('confirm'))){setMessage('비밀번호 확인이 일치하지 않습니다.');return}
    setBusy(true);setMessage('처리 중입니다…');
    try{
      if(mode==='signup'){
        const redirect=new URL('/auth',location.origin);redirect.searchParams.set('next',next);
        const {data,error}=await db.auth.signUp({email,password,options:{data:{name:String(f.get('name')).trim(),phone:String(f.get('phone')).trim()},emailRedirectTo:redirect.toString()}});
        if(error)throw error;
        if(data.session){navigate(next);return}
        setMessage('가입 확인 메일을 보냈습니다. 메일에서 인증을 마친 뒤 로그인해 주세요.');
      }else{
        const {error}=await db.auth.signInWithPassword({email,password});if(error)throw error;navigate(next);
      }
    }catch(error){setMessage(error.message)}finally{setBusy(false)}
  }
  async function logout(){if(!db)return;const {error}=await db.auth.signOut();setMessage(error?error.message:'로그아웃했습니다.')}
  return <main className="wrap page auth-page"><div className="page-title"><span className="eyebrow blue">ACCOUNT</span><h1>{user?'내 계정':mode==='signup'?'회원가입':'로그인'}</h1><p>회원으로 여행을 예약하거나 비회원으로 바로 진행할 수 있습니다.</p></div><div className="panel auth-panel">{user?<><p><strong>{user.email}</strong> 계정으로 로그인했습니다.</p><div className="auth-actions"><Link className="button" to={next}>여행 계속하기</Link><button className="admin-refresh" onClick={logout}>로그아웃</button></div></>:<><div className="auth-tabs"><button type="button" className={mode==='signup'?'active':''} onClick={()=>{setMode('signup');setMessage('')}}>회원가입</button><button type="button" className={mode==='login'?'active':''} onClick={()=>{setMode('login');setMessage('')}}>로그인</button></div><form onSubmit={submit}>{mode==='signup'&&<><label>이름<input name="name" minLength="2" maxLength="100" required autoComplete="name"/></label><label>연락처<input name="phone" type="tel" minLength="8" maxLength="30" required autoComplete="tel"/></label></>}<label>이메일<input name="email" type="email" required autoComplete="email"/></label><label>비밀번호<input name="password" type="password" minLength="6" required autoComplete={mode==='signup'?'new-password':'current-password'}/></label>{mode==='signup'&&<label>비밀번호 확인<input name="confirm" type="password" minLength="6" required autoComplete="new-password"/></label>}<button className="button" disabled={busy||!db}>{mode==='signup'?'회원가입':'로그인'}</button></form><p role="status" className="status">{message}</p><div className="auth-guest"><span>계정 없이 예약하고 싶으신가요?</span><Link className="admin-refresh" to={next}>비회원으로 진행</Link></div></>}</div></main>
}
