import { getSession, json } from "../_lib/auth.js";

const clean=(v,n=300)=>String(v??"").trim().slice(0,n);
const round2=n=>Number((Number(n)||0).toFixed(2));

export async function onRequestGet({request,env}){
 const user=await getSession(request,env);if(!user)return json({ok:false,error:"Login required."},401);
 try{
  const [farmer,miller,commission,history]=await Promise.all([
   env.DB.prepare(`SELECT d.id AS deal_id,d.deal_no,d.deal_date,p.farmer_id AS party_id,pa.name AS party_name,c.name AS crop_name,
    MAX(p.balance_amount) AS outstanding,'farmer_payment' AS reminder_type
    FROM purchases p JOIN deals d ON d.id=p.deal_id AND d.shop_id=p.shop_id
    JOIN parties pa ON pa.id=p.farmer_id AND pa.shop_id=p.shop_id
    JOIN crops c ON c.id=p.crop_id AND c.shop_id=p.shop_id
    WHERE p.shop_id=? AND p.balance_amount>0
    GROUP BY d.id,p.id,pa.name,c.name ORDER BY d.deal_date LIMIT 500`).bind(user.shopId).all(),
   env.DB.prepare(`SELECT d.id AS deal_id,d.deal_no,d.deal_date,d.miller_id AS party_id,pa.name AS party_name,c.name AS crop_name,
    MAX(sa.total-COALESCE(pm.paid,0)) AS outstanding,'miller_sale_receipt' AS reminder_type
    FROM deals d JOIN parties pa ON pa.id=d.miller_id AND pa.shop_id=d.shop_id
    JOIN crops c ON c.id=d.crop_id AND c.shop_id=d.shop_id
    JOIN (SELECT deal_id,SUM(gross_amount) total FROM sales GROUP BY deal_id) sa ON sa.deal_id=d.id
    LEFT JOIN (SELECT deal_id,SUM(amount) paid FROM payments WHERE shop_id=? AND payment_type='miller_payment' AND (notes IS NULL OR notes NOT LIKE '[commission_receipt]%') AND status='completed' GROUP BY deal_id) pm ON pm.deal_id=d.id
    WHERE d.shop_id=? AND sa.total>COALESCE(pm.paid,0)
    GROUP BY d.id,pa.name,c.name ORDER BY d.deal_date LIMIT 500`).bind(user.shopId,user.shopId).all(),
   env.DB.prepare(`SELECT d.id AS deal_id,d.deal_no,d.deal_date,d.miller_id AS party_id,pa.name AS party_name,c.name AS crop_name,
    MAX(cc.total_commission-COALESCE(pm.paid,0)) AS outstanding,'commission_receipt' AS reminder_type
    FROM commission_calculations cc JOIN deals d ON d.id=cc.deal_id AND d.shop_id=cc.shop_id
    JOIN parties pa ON pa.id=d.miller_id AND pa.shop_id=d.shop_id
    JOIN crops c ON c.id=d.crop_id AND c.shop_id=d.shop_id
    LEFT JOIN (SELECT deal_id,SUM(amount) paid FROM payments WHERE shop_id=? AND payment_type='miller_payment' AND notes LIKE '[commission_receipt]%' AND status='completed' GROUP BY deal_id) pm ON pm.deal_id=d.id
    WHERE cc.shop_id=? AND cc.total_commission>COALESCE(pm.paid,0)
    GROUP BY d.id,pa.name,c.name ORDER BY d.deal_date LIMIT 500`).bind(user.shopId,user.shopId).all(),
   env.DB.prepare(`SELECT id,entity_id,created_at,new_values FROM audit_logs
    WHERE shop_id=? AND entity_type='payment_reminder' ORDER BY created_at DESC LIMIT 150`).bind(user.shopId).all()
  ]);
  const pending=[...(farmer.results||[]),...(miller.results||[]),...(commission.results||[])].map(x=>({...x,outstanding:round2(x.outstanding)})).filter(x=>x.outstanding>0.009);
  return json({ok:true,pending,history:(history.results||[]).map(x=>({id:x.id,deal_id:x.entity_id,created_at:x.created_at,...(()=>{try{return JSON.parse(x.new_values||"{}")}catch{return {}}})()}))});
 }catch(e){console.error("Reminders GET failed:",e);return json({ok:false,error:"Reminder डेटा लोड नहीं हुआ।",detail:String(e?.message||e).slice(0,350)},503);}
}

export async function onRequestPost({request,env}){
 const user=await getSession(request,env);if(!user)return json({ok:false,error:"Login required."},401);
 let b;try{b=await request.json();}catch{return json({ok:false,error:"Invalid request."},400);}
 const dealId=clean(b.dealId,80),partyId=clean(b.partyId,80),type=clean(b.reminderType,40);
 const followupDate=clean(b.followupDate,10),status=clean(b.status,30),note=clean(b.note,500),amount=round2(b.outstanding);
 if(!dealId||!partyId||!["farmer_payment","miller_sale_receipt","commission_receipt"].includes(type)||!/^\d{4}-\d{2}-\d{2}$/.test(followupDate)||!["called","promised","visit","pending"].includes(status)||!Number.isFinite(amount)||amount<=0)
  return json({ok:false,error:"पार्टी, बकाया, अगली तारीख और Follow-up स्थिति सही भरें।"},400);
 try{
  const party=await env.DB.prepare("SELECT id,name,party_type FROM parties WHERE id=? AND shop_id=?").bind(partyId,user.shopId).first();
  const deal=await env.DB.prepare("SELECT id,deal_no,farmer_id,miller_id FROM deals WHERE id=? AND shop_id=?").bind(dealId,user.shopId).first();
  if(!party||!deal)return json({ok:false,error:"पार्टी या डील नहीं मिली।"},404);
  if((type==="farmer_payment"&&deal.farmer_id!==partyId)||(type!=="farmer_payment"&&deal.miller_id!==partyId))return json({ok:false,error:"इस डील और पार्टी का मिलान नहीं हुआ।"},400);
  const id=crypto.randomUUID();
  const payload={dealId,dealNo:deal.deal_no,partyId,partyName:party.name,partyType:party.party_type,reminderType:type,outstanding:amount,followupDate,status,note,createdBy:user.name};
  await env.DB.prepare(`INSERT INTO audit_logs (id,shop_id,user_id,action,entity_type,entity_id,old_values,new_values)
   VALUES (?,?,?,'follow_up','payment_reminder',?,NULL,?)`).bind(id,user.shopId,user.id,dealId,JSON.stringify(payload)).run();
  return json({ok:true,reminder:{id,...payload}},201);
 }catch(e){console.error("Reminders POST failed:",e);return json({ok:false,error:"Reminder सेव नहीं हुआ।",detail:String(e?.message||e).slice(0,350)},500);}
}
