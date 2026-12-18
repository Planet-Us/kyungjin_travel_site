import {serverDb,reply,message} from './_lib.js';

export default async function handler(req,res){
  if(req.method!=='POST')return reply(res,405,{error:'POST 요청만 허용됩니다.'});
  try{
    const {departureId,name,phone,travelers}=req.body||{};
    if(typeof departureId!=='string'||typeof name!=='string'||typeof phone!=='string'||!Number.isInteger(travelers))return reply(res,400,{error:'예약 정보를 확인해 주세요.'});
    const {data,error}=await serverDb().rpc('reserve_checkout',{p_departure:departureId,p_name:name,p_phone:phone,p_travelers:travelers});
    if(error)throw error;
    const row=data?.[0];
    if(!row)throw Error('주문을 만들지 못했습니다.');
    return reply(res,200,{orderId:row.checkout_order_id,amount:row.checkout_amount,orderName:row.checkout_name});
  }catch(error){return reply(res,400,{error:message(error)})}
}
