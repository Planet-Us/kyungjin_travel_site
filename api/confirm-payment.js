import {serverDb,reply,message} from './_lib.js';

export default async function handler(req,res){
  if(req.method!=='POST')return reply(res,405,{error:'POST 요청만 허용됩니다.'});
  const {paymentKey,orderId,amount}=req.body||{};
  if(typeof paymentKey!=='string'||typeof orderId!=='string'||!Number.isInteger(amount))return reply(res,400,{error:'결제 정보가 올바르지 않습니다.'});
  try{
    const secret=process.env.TOSS_SECRET_KEY;
    if(!secret)throw Error('토스페이먼츠 서버 키가 설정되지 않았습니다.');
    const db=serverDb();
    const {data:state,error:startError}=await db.rpc('begin_checkout_confirmation',{p_order_id:orderId,p_amount:amount});
    if(startError)throw startError;
    if(state==='paid')return reply(res,200,{status:'paid',orderId});
    if(state==='confirming'){
      const check=await fetch(`https://api.tosspayments.com/v1/payments/${encodeURIComponent(paymentKey)}`,{headers:{Authorization:`Basic ${Buffer.from(`${secret}:`).toString('base64')}`}});
      if(check.ok){
        const payment=await check.json();
        if(payment.status==='DONE'&&payment.orderId===orderId&&payment.totalAmount===amount&&payment.paymentKey===paymentKey){
          const {error:reconcileError}=await db.rpc('finish_checkout_confirmation',{p_order_id:orderId,p_payment_key:paymentKey,p_success:true});
          if(reconcileError)throw reconcileError;
          return reply(res,200,{status:'paid',orderId});
        }
      }
      return reply(res,409,{error:'결제 승인 상태를 확인 중입니다. 잠시 후 다시 시도해 주세요.'});
    }
    const response=await fetch('https://api.tosspayments.com/v1/payments/confirm',{
      method:'POST',headers:{Authorization:`Basic ${Buffer.from(`${secret}:`).toString('base64')}`,'Content-Type':'application/json'},
      body:JSON.stringify({paymentKey,orderId,amount})
    });
    const result=await response.json();
    if(!response.ok){await db.rpc('finish_checkout_confirmation',{p_order_id:orderId,p_payment_key:paymentKey,p_success:false});return reply(res,400,{error:result.message||'결제 승인이 실패했습니다.'})}
    if(result.status!=='DONE'||result.orderId!==orderId||result.totalAmount!==amount||result.paymentKey!==paymentKey)throw Error('토스페이먼츠 승인 결과가 주문과 다릅니다. 운영자 확인이 필요합니다.');
    const {error:finishError}=await db.rpc('finish_checkout_confirmation',{p_order_id:orderId,p_payment_key:paymentKey,p_success:true});
    if(finishError)throw finishError;
    return reply(res,200,{status:'paid',orderId});
  }catch(error){return reply(res,500,{error:message(error)})}
}
