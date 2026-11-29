import { getSession, json } from "../_lib/auth.js";

const round2=n=>Number((Number(n)||0).toFixed(2));
const validDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||""));
const accountBalance=(a,dr,cr)=>round2(Number(a?.opening_balance||0)+(String(a?.balance_side||"debit").toLowerCase()==="credit"?-1:1)*(String(a?.account_type)==="asset"?1:1)*(Number(dr||0)-Number(cr||0)));

export async function onRequestGet({request,env}){
 const user=await getSession(request,env);if(!user)return json({ok:false,error:"Login required."},401);
 const url=new URL(request.url),date=url.searchParams.get("date")||new Date().toISOString().slice(0,10);
 if(!validDate(date))return json({ok:false,error:"सही तारीख चुनें।"},400);
 try{
  const accounts=await env.DB.prepare("SELECT id,account_code,account_name,opening_balance,balance_side,account_type FROM ledger_accounts WHERE shop_id=? AND account_code IN ('1001','1002') AND active=1").bind(user.shopId).all();
  const result={};
  for(const account of accounts.results||[]){
   const [prior,period]=await Promise.all([
    env.DB.prepare(`SELECT COALESCE(SUM(jl.debit),0) debit,COALESCE(SUM(jl.credit),0) credit
     FROM journal_lines jl JOIN journal_entries je ON je.id=jl.journal_entry_id
     WHERE je.shop_id=? AND je.status='posted' AND jl.account_id=? AND je.entry_date<?`).bind(user.shopId,account.id,date).first(),
    env.DB.prepare(`SELECT je.entry_date,je.entry_no,je.description,je.reference_type,je.reference_id,jl.debit,jl.credit
     FROM journal_lines jl JOIN journal_entries je ON je.id=jl.journal_entry_id
     WHERE je.shop_id=? AND je.status='posted' AND jl.account_id=? AND je.entry_date=?
     ORDER BY je.created_at,je.entry_no`).bind(user.shopId,account.id,date).all()
   ]);
   const opening=accountBalance(account,prior?.debit,prior?.credit);
   const received=round2((period.results||[]).reduce((n,x)=>n+Number(x.debit||0),0));
   const paid=round2((period.results||[]).reduce((n,x)=>n+Number(x.credit||0),0));
   result[account.account_code]={accountId:account.id,name:account.account_name,opening,received,paid,closing:round2(opening+received-paid),entries:period.results||[]};
  }
  const [shop,close]=await Promise.all([
   env.DB.prepare("SELECT name,owner_name,address,phone FROM shops WHERE id=?").bind(user.shopId).first(),
   env.DB.prepare(`SELECT id,created_at,new_values FROM audit_logs WHERE shop_id=? AND entity_type='cash_book' AND action='day_close' AND entity_id=? ORDER BY created_at DESC LIMIT 1`).bind(user.shopId,date).first()
  ]);
  let lastClose=null;try{if(close?.new_values)lastClose=JSON.parse(close.new_values);}catch{}
  return json({ok:true,date,shop,accounts:result,totals:{opening:round2(Object.values(result).reduce((n,a)=>n+a.opening,0)),received:round2(Object.values(result).reduce((n,a)=>n+a.received,0)),paid:round2(Object.values(result).reduce((n,a)=>n+a.paid,0)),closing:round2(Object.values(result).reduce((n,a)=>n+a.closing,0))},lastClose});
 }catch(e){console.error("Cash Book GET failed:",e);return json({ok:false,error:"Cash Book डेटा लोड नहीं हुआ।",detail:String(e?.message||e).slice(0,350)},503);}
}

export async function onRequestPost({request,env}){
 const user=await getSession(request,env);if(!user)return json({ok:false,error:"Login required."},401);
 let b;try{b=await request.json();}catch{return json({ok:false,error:"Invalid request."},400);}
 const date=String(b.date||""),cashCount=Number(b.cashCount),bankCount=Number(b.bankCount);
 if(!validDate(date)||!Number.isFinite(cashCount)||cashCount<0||!Number.isFinite(bankCount)||bankCount<0)return json({ok:false,error:"तारीख और Cash/Bank की वास्तविक रकम सही भरें।"},400);
 try{
  const [cash,bank]=await Promise.all([
   env.DB.prepare(`SELECT COALESCE(a.opening_balance,0)*(CASE WHEN lower(COALESCE(a.balance_side,'debit'))='credit' THEN -1 ELSE 1 END)+COALESCE(SUM(CASE WHEN je.status='posted' THEN jl.debit-jl.credit ELSE 0 END),0) balance
    FROM ledger_accounts a LEFT JOIN journal_lines jl ON jl.account_id=a.id
    LEFT JOIN journal_entries je ON je.id=jl.journal_entry_id AND je.shop_id=a.shop_id AND je.entry_date<=?
    WHERE a.shop_id=? AND a.account_code='1001' GROUP BY a.id`).bind(date,user.shopId).first(),
   env.DB.prepare(`SELECT COALESCE(a.opening_balance,0)*(CASE WHEN lower(COALESCE(a.balance_side,'debit'))='credit' THEN -1 ELSE 1 END)+COALESCE(SUM(CASE WHEN je.status='posted' THEN jl.debit-jl.credit ELSE 0 END),0) balance
    FROM ledger_accounts a LEFT JOIN journal_lines jl ON jl.account_id=a.id
    LEFT JOIN journal_entries je ON je.id=jl.journal_entry_id AND je.shop_id=a.shop_id AND je.entry_date<=?
    WHERE a.shop_id=? AND a.account_code='1002' GROUP BY a.id`).bind(date,user.shopId).first()
  ]);
  const expectedCash=Number(cash?.balance||0),expectedBank=Number(bank?.balance||0);
  const payload={date,expectedCash:round2(expectedCash),countedCash:round2(cashCount),cashDifference:round2(cashCount-expectedCash),expectedBank:round2(expectedBank),countedBank:round2(bankCount),bankDifference:round2(bankCount-expectedBank),closedBy:user.name};
  const id=crypto.randomUUID();
  await env.DB.prepare(`INSERT INTO audit_logs (id,shop_id,user_id,action,entity_type,entity_id,old_values,new_values)
   VALUES (?,?,?,'day_close','cash_book',?,NULL,?)`).bind(id,user.shopId,user.id,date,JSON.stringify(payload)).run();
  return json({ok:true,closing:payload},201);
 }catch(e){console.error("Cash Book POST failed:",e);return json({ok:false,error:"Day Closing सेव नहीं हुई।",detail:String(e?.message||e).slice(0,350)},500);}
}
