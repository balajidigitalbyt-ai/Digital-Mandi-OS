import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Activity, ArrowDownLeft, ArrowUpRight, BarChart3, Bell, BookOpen, Boxes, CalendarDays, Check, ChevronDown, ChevronRight, CircleHelp, ClipboardList, Command, CreditCard, Download, FilePlus2, FileText, Filter, Home, IndianRupee, Leaf, Menu, MoreHorizontal, PackageCheck, Plus, Printer, Scale, Search, Settings2, ShieldCheck, Sprout, Truck, Users, Wheat, X } from 'lucide-react';

type Section = 'Overview'|'Farmers'|'Millers'|'Purchase'|'Stock'|'Sales & Dispatch'|'Weight Reconciliation'|'Payments'|'Payment Reminders'|'Cash Book'|'Expenses'|'Ledger'|'Commission'|'Slip Center'|'Reports'|'Backup & Restore';
const nav:{label:Section;icon:any;group:string}[]=[
 {label:'Overview',icon:Home,group:'WORKSPACE'},
 {label:'Farmers',icon:Users,group:'PARTIES'},{label:'Millers',icon:Users,group:'PARTIES'},
 {label:'Purchase',icon:ArrowDownLeft,group:'OPERATIONS'},{label:'Stock',icon:Boxes,group:'OPERATIONS'},{label:'Sales & Dispatch',icon:Truck,group:'OPERATIONS'},{label:'Weight Reconciliation',icon:Scale,group:'OPERATIONS'},
 {label:'Payments',icon:CreditCard,group:'ACCOUNTS'},{label:'Payment Reminders',icon:Bell,group:'ACCOUNTS'},{label:'Cash Book',icon:IndianRupee,group:'ACCOUNTS'},{label:'Expenses',icon:ClipboardList,group:'ACCOUNTS'},{label:'Ledger',icon:BookOpen,group:'ACCOUNTS'},{label:'Commission',icon:IndianRupee,group:'ACCOUNTS'},
 {label:'Slip Center',icon:FileText,group:'DOCUMENTS'},{label:'Reports',icon:BarChart3,group:'INSIGHTS'},{label:'Backup & Restore',icon:ShieldCheck,group:'SETTINGS'}
];
const money=(n:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
type AuthUser = { id:string; shopId:string; name:string; email:string; role:string };
function App(){
 const [authMode,setAuthMode]=useState<'loading'|'setup'|'login'|'ready'>('loading');
 const [authUser,setAuthUser]=useState<AuthUser|null>(null);
 useEffect(()=>{let alive=true;(async()=>{try{const me=await fetch('/api/auth/me');if(me.ok){const d=await me.json();if(alive){setAuthUser(d.user);setAuthMode('ready');}return;}const sr=await fetch('/api/setup-status');const s=await sr.json();if(alive)setAuthMode(s.needsOwnerSetup?'setup':'login');}catch{if(alive)setAuthMode('login');}})();return()=>{alive=false;};},[]);
 if(authMode!=='ready'||!authUser) return <AuthGate mode={authMode==='setup'?'setup':'login'} onAuth={u=>{setAuthUser(u);setAuthMode('ready');}}/>;
 return <Dashboard authUser={authUser}/>;
}
function Dashboard({authUser}:{authUser:AuthUser}){
 const [section,setSection]=useState<Section>('Overview'); const [mobileOpen,setMobileOpen]=useState(false);
 const [slipType,setSlipType]=useState<'farmer'|'miller'>('farmer'); const [toast,setToast]=useState('');
 const [dashboardData,setDashboardData]=useState<any>(null); const [dashboardError,setDashboardError]=useState('');
 useEffect(()=>{let active=true;const now=new Date();const localDate=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');fetch('/api/dashboard?date='+localDate).then(async r=>{const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||'Dashboard डेटा नहीं मिला');if(active){setDashboardData(d);setDashboardError('');}}).catch(e=>{if(active)setDashboardError(e instanceof Error?e.message:'Dashboard डेटा लोड नहीं हुआ');});return()=>{active=false;};},[]);
 const dash=dashboardData?.summary||{}; const q=(kg:number)=>((Number(kg)||0)/100).toFixed(2); const currentDateLabel=new Intl.DateTimeFormat('hi-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());
 const notify=(s:string)=>{setToast(s);window.setTimeout(()=>setToast(''),2600)};
 const pageTitle=section==='Overview'?'नमस्कार, आज का कारोबार':section;
 const groups=[...new Set(nav.map(n=>n.group))];
 return <div className="shell">
  <aside className={'sidebar '+(mobileOpen?'open':'')}>
   <div className="brand"><div className="brand-mark"><Sprout size={23}/></div><div><b>Digital Mandi <span>OS</span></b><small>MANDI BUSINESS SUITE</small></div><button className="mobile-close" onClick={()=>setMobileOpen(false)}><X size={18}/></button></div>
   <div className="workspace"><div className="workspace-icon">BM</div><div><b>Balaji Mandi</b><small>मुख्य कारोबार</small></div><ChevronDown size={15}/></div>
   <div className="nav-scroll">{groups.map(g=><div className="nav-group" key={g}><label>{g}</label>{nav.filter(n=>n.group===g).map(n=><button key={n.label} className={'nav-link '+(section===n.label?'active':'')} onClick={()=>{setSection(n.label);setMobileOpen(false)}}><n.icon size={17}/><span>{n.label}</span></button>)}</div>)}</div>
   <div className="sidebar-bottom"><div className="secure"><ShieldCheck size={17}/><div><b>आपका डेटा सुरक्षित है</b><small>लोकल वर्कस्पेस · MVP</small></div></div><button className="nav-link" onClick={()=>notify('सेटिंग्स मॉड्यूल अगले चरण में आएगा')}><Settings2 size={17}/>Settings</button><div className="profile"><div className="avatar">DM</div><div><b>{authUser.name}</b><small>{authUser.role} · Admin</small></div><MoreHorizontal size={18}/></div></div>
  </aside>
  <main className="main">
   <header className="topbar"><button className="icon-btn menu-btn" onClick={()=>setMobileOpen(true)}><Menu size={20}/></button><div className="crumb">Balaji Mandi <ChevronRight size={14}/><b>{section}</b></div><div className="top-actions"><button className="btn-secondary compact" onClick={async()=>{await fetch('/api/auth/logout',{method:'POST'});window.location.reload();}}>Logout</button><div className="date-pill"><CalendarDays size={15}/> {currentDateLabel}</div><button className="icon-btn" onClick={()=>notify('अभी कोई नई सूचना नहीं है')}><Bell size={18}/><em/></button><div className="top-avatar">DM</div></div></header>
   <div className="content">
    <div className="welcome-row"><div><div className="eyebrow"><span className="live-dot"/> MANDI OPERATIONS · LIVE WORKSPACE</div><h1>{pageTitle}</h1><p>{section==='Overview'?'आज की खरीद, सप्लाई और हिसाब-किताब एक ही जगह।':section==='Slip Center'?'किसान और मिलर की पर्चियाँ बनाएँ, खोजें और प्रिंट करें।': 'अपने कारोबार का रिकॉर्ड और गतिविधियाँ यहाँ मैनेज करें।'}</p></div><div className="quick-actions"><button className="btn-secondary" onClick={()=>{setSlipType('farmer');setSection('Slip Center')}}><FilePlus2 size={16}/> किसान पर्ची</button><button className="btn-primary" onClick={()=>{setSlipType('miller');setSection('Slip Center')}}><Plus size={17}/> नई एंट्री</button></div></div>
    {section==='Overview'?<>
     <div className="hero-strip"><div className="hero-copy"><div className="hero-kicker"><Leaf size={14}/> TODAY AT A GLANCE</div><h2>कारोबार की हर चाल,<br/><span>अब आपके कंट्रोल में।</span></h2><p>खरीद से लेकर मिलर पेमेंट तक — हर एंट्री का पूरा हिसाब।</p><button onClick={()=>setSection('Purchase')}>आज की खरीद देखें <ChevronRight size={16}/></button></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="grain-icon"><Wheat size={68}/></div><div className="floating-tag tag-a"><span className="tag-dot green"/> उपलब्ध स्टॉक <b>{q(dash.stockKg)} Q</b></div><div className="floating-tag tag-b"><span className="tag-dot gold"/> आज की खरीद <b>{dash.purchaseEntries||0}</b></div><div className="hero-grid"/></div><div className="hero-date"><span>27</span><small>NOV<br/>2026</small></div></div>
     <div className="section-heading"><div><h3>कारोबार का सारांश</h3><p>आज का वित्तीय और ऑपरेशनल स्नैपशॉट</p></div><button className="text-action" onClick={()=>setSection('Reports')}>पूरी रिपोर्ट <ChevronRight size={15}/></button></div>
     {dashboardError&&<div className="auth-error">{dashboardError}</div>}<div className="metrics"><Metric title="आज की खरीद" value={money(dash.todayPurchase||0)} change={String(dash.purchaseEntries||0)+' एंट्री'} note="आज की खरीद राशि" icon={<ArrowDownLeft/>} tone="green"/><Metric title="मिलर सप्लाई" value={money(dash.todaySales||0)} change={String(dash.salesEntries||0)+' एंट्री'} note="आज की बिक्री राशि" icon={<Truck/>} tone="blue"/><Metric title="किसान भुगतान बाकी" value={money(dash.farmerDue||0)} change={String(dash.farmerDueParties||0)+' बकाया रिकॉर्ड'} note="खरीद के शेष बैलेंस" icon={<Users/>} tone="orange"/><Metric title="मिलर से लेना है" value={money(dash.millerReceivable||0)} change="Posted Ledger" note="मिलर बिक्री + कमीशन प्राप्य" icon={<IndianRupee/>} tone="purple"/></div>
     <div className="lower-grid"><section className="panel activity-panel"><div className="panel-head"><div><h3>हाल की गतिविधियाँ</h3><p>आज के लेन-देन और एंट्री</p></div><button className="dots-btn" onClick={()=>setSection('Slip Center')}><MoreHorizontal/></button></div><div className="activity-list">{(dashboardData?.recent||[]).length?(dashboardData.recent||[]).map((item:any,index:number)=><ActivityRow key={item.kind+'-'+item.deal_no+'-'+index} icon={item.kind==='purchase'?<ArrowDownLeft/>:<Truck/>} title={item.kind==='purchase'?'किसान खरीद':'मिलर बिक्री'} sub={(item.party_name||'—')+' · '+(item.deal_no||'')} amount={money(item.amount||0)} time={item.entry_date||'—'} tone={item.kind==='purchase'?'green':'blue'}/>):<div className="empty">अभी कोई खरीद या बिक्री एंट्री नहीं है।</div>}</div><button className="full-link" onClick={()=>setSection('Slip Center')}>सभी गतिविधियाँ देखें <ChevronRight size={15}/></button></section>
      <section className="panel crop-panel"><div className="panel-head"><div><h3>फसल के अनुसार स्टॉक</h3><p>कुल उपलब्ध वजन · क्विंटल</p></div><button className="dots-btn" onClick={()=>setSection('Stock')}><MoreHorizontal/></button></div><div className="stock-total"><b>{q(dash.stockKg)} <small>Q</small></b><span><i/> कुल स्टॉक</span></div><div className="crop-bars"><CropBar name="अपना स्टॉक" amount={q(dash.ownStockKg)+" Q"} percent={dash.stockKg?Math.round((dash.ownStockKg/dash.stockKg)*100):0} color="mint"/><CropBar name="कमीशन स्टॉक" amount={q(dash.commissionStockKg)+" Q"} percent={dash.stockKg?Math.round((dash.commissionStockKg/dash.stockKg)*100):0} color="bluebar"/></div><div className="stock-foot"><span><span className="tiny-dot mint-bg"/> अपना स्टॉक <b>{q(dash.ownStockKg)} Q</b></span><span><span className="tiny-dot gold-bg"/> कमीशन स्टॉक <b>{q(dash.commissionStockKg)} Q</b></span></div></section></div>
     <div className="bottom-grid"><section className="panel"><div className="panel-head"><div><h3>क्विक एक्सेस</h3><p>रोज़ के काम तुरंत शुरू करें</p></div></div><div className="quick-grid"><Quick icon={<Users/>} label="किसान जोड़ें" onClick={()=>setSection('Farmers')}/><Quick icon={<PackageCheck/>} label="खरीद एंट्री" onClick={()=>setSection('Purchase')}/><Quick icon={<FileText/>} label="किसान पर्ची" onClick={()=>{setSlipType('farmer');setSection('Slip Center')}}/><Quick icon={<FilePlus2/>} label="मिलर पर्ची" onClick={()=>{setSlipType('miller');setSection('Slip Center')}}/></div></section><section className="panel commission-panel"><div className="panel-head"><div><h3>कमीशन ट्रैकर</h3><p>मिलर से मिलने वाला कमीशन</p></div><span className="status-chip">इस माह</span></div><div className="commission-number">{money(dash.todayCommission||0)} <span>आज</span></div><div className="commission-track"><i style={{width:dash.todayCommission?"100%":"0%"}}/></div><div className="commission-meta"><span>आज अर्जित कमीशन</span><b>{money(dash.todayCommission||0)}</b></div><button className="full-link" onClick={()=>setSection('Commission')}>कमीशन का हिसाब देखें <ChevronRight size={15}/></button></section></div>
    </>:section==='Farmers'||section==='Millers'?<PartyModule type={section==='Farmers'?'farmer':'miller'}/>:section==='Purchase'?<PurchaseModule/>:section==='Stock'?<StockModule/>:section==='Sales & Dispatch'?<SalesDispatchModule/>:section==='Weight Reconciliation'?<WeightReconciliationModule/>:section==='Payments'?<PaymentsModule/>:section==='Payment Reminders'?<PaymentReminderModule/>:section==='Cash Book'?<CashBookModule/>:section==='Expenses'?<ExpensesModule/>:section==='Ledger'?<LedgerModule/>:section==='Commission'?<CommissionModule/>:section==='Reports'?<ReportsCenterModule/>:section==='Slip Center'?<SlipCenterModule initialType={slipType}/>:section==='Backup & Restore'?<BackupRestoreModule/>:<section className="panel module-placeholder"><div className="placeholder-icon"><Command size={28}/></div><h2>{section} मॉड्यूल तैयार हो रहा है</h2><p>इस सेक्शन को अगले चरण में वास्तविक डेटा, फॉर्म और अकाउंटिंग लॉजिक से जोड़ा जाएगा। अभी Slip Center में किसान और मिलर पर्ची की एंट्री देख सकते हैं।</p><button className="btn-primary" onClick={()=>setSection('Slip Center')}>Slip Center खोलें <ChevronRight size={16}/></button></section>}
    <footer><span>© 2026 Digital Mandi OS</span><span><span className="live-dot"/> D1 connected · modules in rollout</span><span>Made for Indian Mandis <Leaf size={13}/></span></footer>
   </div>
  </main>
  {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
 </div>
}



function SlipCenterModule({initialType}:{initialType:'farmer'|'miller'}){
 const [type,setType]=useState<'farmer'|'miller'>(initialType);
 const [farmerSources,setFarmerSources]=useState<any[]>([]);const [millerSources,setMillerSources]=useState<any[]>([]);
 const [slips,setSlips]=useState<any[]>([]);const [shop,setShop]=useState<any>({});const [selectedSource,setSelectedSource]=useState('');
 const [query,setQuery]=useState('');const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);
 const [error,setError]=useState('');const [success,setSuccess]=useState('');
 useEffect(()=>{setType(initialType);},[initialType]);
 const sources=type==='farmer'?farmerSources:millerSources;
 const filtered=useMemo(()=>slips.filter(x=>[x.slip_no,x.party_name,x.deal_no,x.slip_type].join(' ').toLowerCase().includes(query.toLowerCase())),[slips,query]);
 const load=async()=>{setLoading(true);setError('');try{const r=await fetch('/api/slips');const d=await r.json();if(!r.ok)throw new Error(d.error||'पर्ची डेटा लोड नहीं हुआ');setFarmerSources(d.farmerSources||[]);setMillerSources(d.millerSources||[]);setSlips(d.slips||[]);setShop(d.shop||{});}catch(e){setError(e instanceof Error?e.message:'पर्ची डेटा लोड नहीं हुआ');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 useEffect(()=>{setSelectedSource(sources[0]?.source_id||'');},[type,farmerSources,millerSources]);
 const create=async()=>{if(!selectedSource){setError(type==='farmer'?'पहले किसान की खरीद चुनें।':'पहले मिलर का डिस्पैच चुनें।');return;}setSaving(true);setError('');setSuccess('');try{const r=await fetch('/api/slips',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slipType:type,sourceId:selectedSource})});const d=await r.json();if(!r.ok)throw new Error([d.error||'पर्ची सेव नहीं हुई',d.detail].filter(Boolean).join(' — '));setSuccess('पर्ची D1 में सेव हो गई: '+d.slip.slip_no);await load();}catch(e){setError(e instanceof Error?e.message:'पर्ची सेव नहीं हुई');}finally{setSaving(false);}};
 const esc=(v:any)=>String(v??'—').replace(/[&<>"']/g,ch=>(({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' } as Record<string,string>)[ch]||ch));
 const snapshot=(row:any)=>{try{return JSON.parse(row.snapshot_json||'{}')}catch{return {}}};
 const printSlip=(row:any)=>{const x=snapshot(row);const fields=row.slip_type==='farmer'?
  [['किसान',x.party?.name],['गाँव',x.party?.village],['मोबाइल',x.party?.mobile],['फसल',x.crop],['किस्म',x.variety],['बोरियाँ',x.bags],['सकल वजन (Q)',x.grossWeight],['बारदाना/कटौती वजन (Q)',x.tareWeight],['नेट वजन (Q)',x.netWeight],['रेट (₹/Q)',x.ratePerQuintal],['कुल रकम',x.grossAmount],['अन्य कटौती',x.deduction],['देय रकम',x.payable],['भुगतान',x.paid],['बाकी',x.balance],['व्यापार प्रकार',x.purchaseMode]]:
  [['मिलर',x.party?.name],['मोबाइल',x.party?.mobile],['फसल',x.crop],['किस्म',x.variety],['गाड़ी नंबर',x.vehicleNumber],['ड्राइवर',x.driverName],['बोरियाँ',x.bags],['डिस्पैच वजन (Q)',x.dispatchWeight],['स्वीकृत वजन (Q)',x.acceptedWeight],['वजन अंतर (Q)',x.weightDifference],['बिक्री रेट (₹/Q)',x.ratePerQuintal],['बिक्री रकम',x.saleAmount],['कुल कमीशन',x.commission],['कमीशन प्राप्त',x.commissionPaid],['कमीशन बाकी',x.commissionBalance],['बिक्री वसूली',x.saleReceived],['बिक्री बाकी',x.saleBalance]];
  const w=window.open('','_blank','width=900,height=700');if(!w){setError('Print window खुल नहीं पाई। Browser में pop-up अनुमति दें।');return;}
  w.document.write('<!doctype html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(shop.name||'व्यापार')+' · '+esc(row.slip_no)+'</title><style>'+ 
 '*{box-sizing:border-box}body{font-family:"Noto Sans Devanagari",Arial,sans-serif;color:#17251e;margin:0;background:#eef2ee;padding:24px}.paper{max-width:850px;margin:auto;background:#fff;padding:34px 38px;border:1px solid #d8e1da;box-shadow:0 8px 30px #17251e12}.topline{height:7px;background:#174c36;margin:-34px -38px 25px}.head{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;border-bottom:2px solid #174c36;padding-bottom:18px}.firm{font-size:27px;font-weight:800;color:#174c36;line-height:1.25}.firm small{display:block;font-size:12px;font-weight:500;color:#63746a;margin-top:6px}.meta{text-align:right;font-size:12px;color:#63746a;line-height:1.9}.meta strong{display:block;font-size:16px;color:#174c36}.slip-title{display:flex;justify-content:space-between;align-items:center;margin:22px 0 16px}.slip-title h2{margin:0;font-size:22px}.pill{background:#e8f2eb;color:#174c36;border-radius:30px;padding:6px 12px;font-size:12px;font-weight:700}.party{background:#f5f8f5;border:1px solid #e0e8e1;border-radius:10px;padding:14px 16px;margin-bottom:20px}.party strong{font-size:18px}.party span{display:block;color:#63746a;font-size:12px;margin-top:5px}.section-label{font-size:11px;font-weight:800;letter-spacing:.08em;color:#688073;margin:18px 0 5px;text-transform:uppercase}.grid{display:grid;grid-template-columns:1fr 1fr;column-gap:30px}.item{padding:10px 2px;border-bottom:1px solid #e6ece7;display:flex;justify-content:space-between;gap:12px;font-size:13px}.item span{color:#627268}.item b{text-align:right;color:#17251e}.foot{display:flex;justify-content:space-between;gap:24px;margin-top:45px;padding-top:18px;border-top:1px solid #dce5de;font-size:12px}.foot span{min-width:42%;text-align:center;padding-top:28px;border-top:1px solid #9aa99f}.fine{margin-top:22px;text-align:center;color:#87948b;font-size:10px}@media print{body{background:#fff;padding:0}.paper{border:0;box-shadow:none;max-width:none;padding:20px}.topline{margin:-20px -20px 22px}@page{size:A4;margin:12mm}}@media(max-width:600px){.paper{padding:22px 18px}.topline{margin:-22px -18px 20px}.head{flex-direction:column}.meta{text-align:left}.grid{grid-template-columns:1fr}.slip-title{align-items:flex-start;gap:10px;flex-direction:column}}</style></head><body><main class="paper"><div class="topline"></div><header class="head"><div><div class="firm">'+esc(shop.name||'आपकी फर्म')+'</div><small>'+esc(shop.address||'')+(shop.phone?' · मोबाइल: '+esc(shop.phone):'')+'</small><small style="display:block;color:#63746a;margin-top:5px">स्वामित्व: '+esc(shop.owner_name||'')+'</small></div><div class="meta"><strong>'+esc(row.slip_no)+'</strong>दिनांक: '+esc(x.date)+'<br>डील नंबर: '+esc(x.dealNo||'—')+'<br>संस्करण: '+esc(row.version)+'</div></header><div class="slip-title"><h2>'+esc(x.title)+'</h2><span class="pill">'+(row.slip_type==='farmer'?'किसान रिकॉर्ड':'मिलर रिकॉर्ड')+'</span></div><section class="party"><strong>'+esc(x.party?.name)+'</strong><span>'+(row.slip_type==='farmer'?'गाँव: ':'')+esc(x.party?.village||'')+(x.party?.mobile?' · मोबाइल: '+esc(x.party.mobile):'')+(x.party?.address?' · पता: '+esc(x.party.address):'')+'</span></section><div class="section-label">लेन-देन का विवरण · Transaction Details</div><div class="grid">'+fields.map(a=>'<div class="item"><span>'+esc(a[0])+'</span><b>'+esc(a[1])+'</b></div>').join('')+'</div><div class="foot"><span>पार्टी / प्राप्तकर्ता के हस्ताक्षर</span><span>अधिकृत हस्ताक्षर एवं मुहर</span></div><div class="fine">यह पर्ची '+esc(shop.name||'आपकी फर्म')+' द्वारा जारी की गई है · सुरक्षित रिकॉर्ड: '+esc(row.slip_no)+'</div></main></body></html>');
  w.document.close();w.focus();w.print();};
 const shareSlip=(row:any)=>{const x=snapshot(row);const text=(shop.name||'आपकी फर्म')+' · '+x.title+'\nपर्ची: '+row.slip_no+'\nडील: '+(x.dealNo||'—')+'\nपार्टी: '+(x.party?.name||'—')+'\nफसल: '+(x.crop||'—')+'\n'+(row.slip_type==='farmer'?'नेट वजन: '+x.netWeight+' Q\nदेय: ₹'+x.payable:'स्वीकृत वजन: '+x.acceptedWeight+' Q\nबिक्री: ₹'+x.saleAmount+'\nकमीशन: ₹'+x.commission);const phone=String(x.party?.mobile||'').replace(/\D/g,'');window.open('https://wa.me/'+(phone.length>=10?phone.slice(-10):'')+'?text='+encodeURIComponent(text),'_blank','noopener,noreferrer');};
 return <section className="panel slips-panel">
  <div className="party-head"><div><h2>Slip Center · स्थायी पर्ची रिकॉर्ड</h2><p>खरीद और डिस्पैच से सीधे D1 में पर्ची बनाएँ, खोजें और दोबारा प्रिंट करें।</p></div><button className="btn-secondary compact" onClick={load} disabled={loading}>Refresh</button></div>
  {error&&<div className="auth-error">{error}</div>}{success&&<div className="purchase-success"><Check size={16}/>{success}</div>}
  <div className="slip-tabs"><button className={type==='farmer'?'selected':''} onClick={()=>{setType('farmer');setError('');setSuccess('')}}>किसान पर्ची</button><button className={type==='miller'?'selected':''} onClick={()=>{setType('miller');setError('');setSuccess('')}}>मिलर पर्ची</button></div>
  <div className="purchase-form" style={{padding:'16px 0'}}>
   <label className="purchase-wide">{type==='farmer'?'किसान की खरीद चुनें':'मिलर का डिस्पैच चुनें'} *<select value={selectedSource} onChange={e=>setSelectedSource(e.target.value)}><option value="">रिकॉर्ड चुनें</option>{sources.map(x=><option key={x.source_id} value={x.source_id}>{x.deal_no} · {x.party_name} · {x.crop_name} · {x.document_date} · {type==='farmer'?'नेट '+Number(x.net_weight||0)+' Q':'स्वीकृत '+Number(x.accepted_weight||0)+' Q'}</option>)}</select></label>
   <div className="purchase-wide modal-note"><ShieldCheck size={16}/> पर्ची चुने गए वास्तविक रिकॉर्ड का snapshot लेकर बनेगी। जारी पर्ची का पुराना डेटा नहीं बदलेगा; दोबारा जारी करने पर नया संस्करण बनेगा।</div>
   <div className="purchase-wide party-form-actions"><button className="btn-primary" onClick={create} disabled={saving||!selectedSource}>{saving?'सेव हो रही है…':type==='farmer'?'किसान पर्ची बनाएँ':'मिलर पर्ची बनाएँ'}</button></div>
  </div>
  <div className="slip-tools"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="पर्ची नंबर, पार्टी या डील नंबर खोजें..."/></div><span className="status-chip">{filtered.length} रिकॉर्ड</span></div>
  <div className="table-wrap"><table><thead><tr><th>पर्ची नंबर</th><th>प्रकार</th><th>पार्टी</th><th>डील</th><th>तारीख</th><th>संस्करण</th><th>स्थिति</th><th>कार्य</th></tr></thead><tbody>
   {filtered.map(row=><tr key={row.id}><td className="id-cell">{row.slip_no}</td><td><span className={'type-pill '+(row.slip_type==='farmer'?'farmer':'miller')}>{row.slip_type==='farmer'?'किसान पर्ची':'मिलर पर्ची'}</span></td><td className="party-cell">{row.party_name}</td><td>{row.deal_no||'—'}</td><td>{String(row.created_at||'').slice(0,10)}</td><td>{row.version}</td><td><span className="status-text"><i/> {row.status}</span></td><td><div style={{display:'flex',gap:6}}><button className="btn-secondary compact" onClick={()=>printSlip(row)} title="Print"><Printer size={14}/></button><button className="btn-secondary compact" onClick={()=>shareSlip(row)} title="WhatsApp"><span>WA</span></button></div></td></tr>)}
  </tbody></table>{loading?<div className="empty">D1 से पर्चियाँ लोड हो रही हैं…</div>:filtered.length===0?<div className="empty">अभी इस खोज से कोई पर्ची नहीं मिली। ऊपर खरीद या डिस्पैच चुनकर नई पर्ची बनाएँ।</div>:null}</div>
  <p className="auth-hint">पर्ची रिकॉर्ड D1 में shop-scoped हैं। Print और WhatsApp शेयर उसी सेव किए गए snapshot से होते हैं; पर्ची दोबारा प्रिंट करने से नया रिकॉर्ड नहीं बनता।</p>
 </section>;
}

function PurchaseModule(){
 const [farmers,setFarmers]=useState<any[]>([]);const [crops,setCrops]=useState<any[]>([]);const [rows,setRows]=useState<any[]>([]);
 const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [error,setError]=useState('');const [success,setSuccess]=useState('');
 const [farmerId,setFarmerId]=useState('');const [cropId,setCropId]=useState('');const [mode,setMode]=useState<'commission'|'own_trade'>('commission');
 const [date,setDate]=useState(new Date().toISOString().slice(0,10));const [bags,setBags]=useState('');const [gross,setGross]=useState('');const [tare,setTare]=useState('0');const [rate,setRate]=useState('');const [deduction,setDeduction]=useState('0');const [notes,setNotes]=useState('');
 const net=Math.max(0,(Number(gross)||0)-(Number(tare)||0));const total=net*(Number(rate)||0);const payable=Math.max(0,total-(Number(deduction)||0));
 const load=async()=>{setLoading(true);setError('');try{const r=await fetch('/api/purchases');const d=await r.json();if(!r.ok)throw new Error(d.error||'खरीद सूची लोड नहीं हुई');setFarmers(d.farmers||[]);setCrops(d.crops||[]);setRows(d.purchases||[]);if(!cropId&&d.crops?.[0])setCropId(d.crops[0].id);}catch(e){setError(e instanceof Error?e.message:'डेटा लोड नहीं हुआ');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const save=async(e:React.FormEvent)=>{e.preventDefault();setSaving(true);setError('');setSuccess('');try{const r=await fetch('/api/purchases',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({farmerId,cropId,mode,date,bags:Number(bags)||0,grossWeight:Number(gross),tareWeight:Number(tare)||0,rate:Number(rate),deduction:Number(deduction)||0,notes})});const d=await r.json();if(!r.ok)throw new Error(d.error||'खरीद सेव नहीं हुई');setRows(current=>[d.purchase,...current]);setSuccess('खरीद एंट्री सेव हो गई और स्टॉक अपडेट हो गया।');setBags('');setGross('');setTare('0');setRate('');setDeduction('0');setNotes('');}catch(e){setError(e instanceof Error?e.message:'खरीद सेव नहीं हुई');}finally{setSaving(false);}};
 return <section className="purchase-workspace"><div className="panel purchase-panel"><div className="party-head"><div><h2>नई खरीद एंट्री</h2><p>किसान से खरीदी गई फसल का वजन और भुगतान योग्य राशि दर्ज करें।</p></div><span className="status-chip">D1 DATABASE</span></div>
 {error&&<div className="auth-error">{error}</div>}{success&&<div className="purchase-success"><Check size={16}/>{success}</div>}
 <form className="purchase-form" onSubmit={save}>
 <label>खरीद का प्रकार<select value={mode} onChange={e=>setMode(e.target.value as 'commission'|'own_trade')}><option value="commission">कमीशन मॉडल · किसान का माल</option><option value="own_trade">अपना व्यापार · खुद की खरीद</option></select></label>
 <label>किसान *<select required value={farmerId} onChange={e=>setFarmerId(e.target.value)}><option value="">किसान चुनें</option>{farmers.map(p=><option key={p.id} value={p.id}>{p.name}{p.village?' · '+p.village:''}</option>)}</select></label>
 <label>फसल *<select required value={cropId} onChange={e=>setCropId(e.target.value)}><option value="">फसल चुनें</option>{crops.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
 <label>खरीद तारीख *<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
 <label>बोरियों की संख्या<input type="number" min="0" step="1" value={bags} onChange={e=>setBags(e.target.value)} placeholder="जैसे 120"/></label>
 <label>कुल वजन (क्विंटल) *<input required type="number" min="0.01" step="0.01" value={gross} onChange={e=>setGross(e.target.value)} placeholder="कुल वजन"/></label>
 <label>बारदाना / कटौती वजन (क्विंटल)<input type="number" min="0" step="0.01" value={tare} onChange={e=>setTare(e.target.value)}/></label>
 <label>खरीद रेट (₹ / क्विंटल) *<input required type="number" min="0.01" step="0.01" value={rate} onChange={e=>setRate(e.target.value)} placeholder="रेट"/></label>
 <label>अन्य कटौती (₹)<input type="number" min="0" step="0.01" value={deduction} onChange={e=>setDeduction(e.target.value)}/></label>
 <label className="purchase-wide">नोट / विवरण<input value={notes} onChange={e=>setNotes(e.target.value)} placeholder="वैकल्पिक जानकारी"/></label>
 <div className="purchase-summary"><div><small>नेट वजन</small><b>{net.toFixed(2)} Q</b></div><div><small>कुल रकम</small><b>{money(total)}</b></div><div><small>किसान को देय</small><b className="payable">{money(payable)}</b></div></div>
 <div className="purchase-wide purchase-hint"><ShieldCheck size={15}/> कमीशन मॉडल में किसान की देय रकम से मिलर का कमीशन नहीं कटेगा। कमीशन अलग से मिलर के खाते में बनेगा।</div>
 <div className="purchase-wide purchase-actions"><button type="submit" className="btn-primary" disabled={saving||!farmers.length||!crops.length}>{saving?'सेव हो रहा है…':'खरीद सेव करें'}</button><span>सेव करने पर खरीद और स्टॉक रिकॉर्ड एक साथ बनेंगे।</span></div>
 </form></div>
 <div className="panel purchase-list"><div className="panel-head"><div><h3>हाल की खरीद</h3><p>कुल रिकॉर्ड: {rows.length}</p></div><button className="btn-secondary compact" onClick={load}>Refresh</button></div>
 <div className="table-wrap"><table><thead><tr><th>तारीख</th><th>किसान</th><th>फसल</th><th>प्रकार</th><th>नेट वजन</th><th>रेट</th><th>किसान को देय</th></tr></thead><tbody>{rows.map(p=><tr key={p.id}><td>{p.purchase_date}</td><td className="party-cell">{p.farmer_name}</td><td>{p.crop_name}</td><td>{p.purchase_mode==='commission'?'कमीशन':'अपना व्यापार'}</td><td className="weight-cell">{Number(p.net_weight).toFixed(2)} Q</td><td>{money(Number(p.purchase_rate))}</td><td className="weight-cell">{money(Number(p.payable_amount))}</td></tr>)}</tbody></table>{loading?<div className="empty">खरीद सूची लोड हो रही है…</div>:rows.length===0?<div className="empty">अभी कोई खरीद एंट्री नहीं है। ऊपर से पहली एंट्री करें।</div>:null}</div></div></section>;
}



function SalesDispatchModule(){
 const [millers,setMillers]=useState<any[]>([]);const [lots,setLots]=useState<any[]>([]);const [sales,setSales]=useState<any[]>([]);
 const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [error,setError]=useState('');const [success,setSuccess]=useState('');
 const [stockLotId,setStockLotId]=useState('');const [millerId,setMillerId]=useState('');const [dispatchDate,setDispatchDate]=useState(new Date().toISOString().slice(0,10));
 const [dispatchWeight,setDispatchWeight]=useState('');const [acceptedWeight,setAcceptedWeight]=useState('');const [rate,setRate]=useState('');
 const [vehicleNumber,setVehicleNumber]=useState('');const [driverName,setDriverName]=useState('');const [driverMobile,setDriverMobile]=useState('');const [notes,setNotes]=useState('');
 const selected=lots.find(l=>l.id===stockLotId);
 const load=async()=>{setLoading(true);setError('');try{const r=await fetch('/api/sales-dispatch');const d=await r.json();if(!r.ok)throw new Error(d.error||'बिक्री डेटा लोड नहीं हुआ');setMillers(d.millers||[]);setLots(d.lots||[]);setSales(d.sales||[]);if(!stockLotId||!(d.lots||[]).some((l:any)=>l.id===stockLotId))setStockLotId(d.lots?.[0]?.id||'');}catch(e){setError(e instanceof Error?e.message:'डेटा लोड नहीं हुआ');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const q=(kg:number)=>((Number(kg)||0)/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
 const amount=(Number(acceptedWeight)||0)*(Number(rate)||0);
 const save=async(e:React.FormEvent)=>{e.preventDefault();setSaving(true);setError('');setSuccess('');try{const r=await fetch('/api/sales-dispatch',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({stockLotId,millerId,dispatchDate,dispatchWeight:Number(dispatchWeight),acceptedWeight:Number(acceptedWeight),ratePerQuintal:Number(rate),vehicleNumber,driverName,driverMobile,notes})});const d=await r.json();if(!r.ok)throw new Error(d.error||'बिक्री सेव नहीं हुई');setSuccess('बिक्री और डिस्पैच सेव हो गए। स्टॉक से डिस्पैच वजन घटा दिया गया है।');setDispatchWeight('');setAcceptedWeight('');setRate('');setVehicleNumber('');setDriverName('');setDriverMobile('');setNotes('');await load();}catch(e){setError(e instanceof Error?e.message:'बिक्री सेव नहीं हुई');}finally{setSaving(false);}};
 return <section className="purchase-workspace">
  <div className="panel purchase-panel"><div className="party-head"><div><h2>नई बिक्री / मिलर डिस्पैच</h2><p>उपलब्ध स्टॉक से मिलर को माल भेजें और स्वीकृत वजन दर्ज करें।</p></div><span className="status-chip">D1 DATABASE</span></div>
   {error&&<div className="auth-error">{error}</div>}{success&&<div className="purchase-success"><Check size={16}/>{success}</div>}
   <form className="purchase-form" onSubmit={save}>
    <label className="purchase-wide">स्टॉक लॉट *<select required value={stockLotId} onChange={e=>setStockLotId(e.target.value)}><option value="">स्टॉक चुनें</option>{lots.map(l=><option key={l.id} value={l.id}>{l.crop_name} · {l.owner_type==='commission_stock'?'कमीशन स्टॉक':'अपना स्टॉक'} · {l.owner_name||'दुकान'} · {q(l.available_kg)} Q उपलब्ध · {l.deal_no}</option>)}</select></label>
    <label>मिलर / राइस मिल *<select required value={millerId} onChange={e=>setMillerId(e.target.value)}><option value="">मिलर चुनें</option>{millers.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
    <label>डिस्पैच तारीख *<input required type="date" value={dispatchDate} onChange={e=>setDispatchDate(e.target.value)}/></label>
    <label>डिस्पैच वजन (क्विंटल) *<input required type="number" min="0.01" step="0.01" max={selected?(Number(selected.available_kg)/100).toFixed(2):undefined} value={dispatchWeight} onChange={e=>{setDispatchWeight(e.target.value);if(!acceptedWeight)setAcceptedWeight(e.target.value);}} placeholder="भेजा गया वजन"/></label>
    <label>मिलर द्वारा स्वीकृत वजन (क्विंटल) *<input required type="number" min="0.01" step="0.01" max={dispatchWeight||undefined} value={acceptedWeight} onChange={e=>setAcceptedWeight(e.target.value)} placeholder="स्वीकृत वजन"/></label>
    <label>बिक्री रेट (₹ / क्विंटल) *<input required type="number" min="0.01" step="0.01" value={rate} onChange={e=>setRate(e.target.value)} placeholder="रेट"/></label>
    <label>गाड़ी नंबर *<input required value={vehicleNumber} onChange={e=>setVehicleNumber(e.target.value)} placeholder="जैसे CG 22 AB 1234"/></label>
    <label>ड्राइवर का नाम<input value={driverName} onChange={e=>setDriverName(e.target.value)}/></label>
    <label>ड्राइवर मोबाइल<input value={driverMobile} onChange={e=>setDriverMobile(e.target.value)}/></label>
    <label className="purchase-wide">नोट / विवरण<input value={notes} onChange={e=>setNotes(e.target.value)} placeholder="वैकल्पिक जानकारी"/></label>
    <div className="purchase-summary"><div><small>स्टॉक उपलब्ध</small><b>{selected?q(selected.available_kg)+' Q':'—'}</b></div><div><small>वजन अंतर</small><b>{Math.max(0,(Number(dispatchWeight)||0)-(Number(acceptedWeight)||0)).toFixed(2)} Q</b></div><div><small>बिक्री रकम · स्वीकृत वजन पर</small><b className="payable">{money(amount)}</b></div></div>
    <div className="purchase-wide purchase-hint"><ShieldCheck size={15}/> स्टॉक से डिस्पैच वजन घटेगा; बिक्री रकम मिलर के स्वीकृत वजन × रेट से बनेगी। कमीशन की गणना अलग मॉड्यूल में होगी।</div>
    <div className="purchase-wide purchase-actions"><button type="submit" className="btn-primary" disabled={saving||!lots.length||!millers.length}>{saving?'सेव हो रहा है…':'बिक्री और डिस्पैच सेव करें'}</button><span>एक ही एंट्री से बिक्री, गाड़ी और वजन अंतर रिकॉर्ड होगा।</span></div>
   </form>
  </div>
  <div className="panel purchase-list"><div className="panel-head"><div><h3>हाल की बिक्री और डिस्पैच</h3><p>कुल रिकॉर्ड: {sales.length}</p></div><button className="btn-secondary compact" onClick={load} disabled={loading}>Refresh</button></div>
   <div className="table-wrap"><table><thead><tr><th>तारीख</th><th>डील प्रकार</th><th>डील नंबर</th><th>मिलर</th><th>फसल</th><th>गाड़ी नंबर</th><th>डिस्पैच</th><th>स्वीकृत</th><th>अंतर</th><th>रेट</th><th>बिक्री रकम</th></tr></thead><tbody>{sales.map(s=><tr key={s.id}><td>{s.created_at?new Date(s.created_at.replace(' ','T')+'Z').toLocaleDateString('en-IN'):'—'}</td><td>{s.deal_type==='commission'?'कमीशन':s.deal_type==='own_trade'?'अपना व्यापार':'—'}</td><td>{s.deal_no||'—'}</td><td className="party-cell">{s.miller_name}</td><td>{s.crop_name}</td><td>{s.vehicle_number||'—'}</td><td>{Number(s.dispatch_weight||0).toFixed(2)} Q</td><td className="weight-cell">{Number(s.accepted_weight||0).toFixed(2)} Q</td><td>{Number(s.weight_difference||0).toFixed(2)} Q</td><td>{money(Number(s.rate_per_quintal))}</td><td className="weight-cell">{money(Number(s.gross_amount))}</td></tr>)}</tbody></table>{loading?<div className="empty">बिक्री रिकॉर्ड लोड हो रहे हैं…</div>:sales.length===0?<div className="empty">अभी बिक्री रिकॉर्ड नहीं है। ऊपर से मिलर डिस्पैच दर्ज करें।</div>:null}</div>
  </div>
 </section>;
}


function WeightReconciliationModule(){
 const [dispatches,setDispatches]=useState<any[]>([]);
 const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);
 const [error,setError]=useState('');const [success,setSuccess]=useState('');
 const [selectedId,setSelectedId]=useState('');const [reason,setReason]=useState('');const [confirmed,setConfirmed]=useState(false);
 const load=async()=>{setLoading(true);setError('');try{const r=await fetch('/api/weight-reconciliation');const d=await r.json();if(!r.ok)throw new Error(d.error||'वजन मिलान डेटा लोड नहीं हुआ');setDispatches(d.dispatches||[]);setSelectedId(current=>current&& (d.dispatches||[]).some((x:any)=>x.id===current&&!String(x.notes||'').includes('[WEIGHT_RECONCILED]'))?current:((d.dispatches||[]).find((x:any)=>!String(x.notes||'').includes('[WEIGHT_RECONCILED]'))?.id||''));}catch(e){setError(e instanceof Error?e.message:'वजन मिलान डेटा लोड नहीं हुआ');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const pending=dispatches.filter(x=>!String(x.notes||'').includes('[WEIGHT_RECONCILED]'));
 const reconciled=dispatches.filter(x=>String(x.notes||'').includes('[WEIGHT_RECONCILED]'));
 const selected=pending.find(x=>x.id===selectedId);
 const q=(n:number)=>Number(n||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
 const save=async(e:FormEvent)=>{e.preventDefault();if(!selected)return;setSaving(true);setError('');setSuccess('');try{const r=await fetch('/api/weight-reconciliation',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({dispatchId:selectedId,reason,confirmed})});const d=await r.json();if(!r.ok)throw new Error(d.error||'वजन मिलान सेव नहीं हुआ');setSuccess(d.message||'वजन मिलान सेव हो गया।');setReason('');setConfirmed(false);await load();}catch(e){setError(e instanceof Error?e.message:'वजन मिलान सेव नहीं हुआ');}finally{setSaving(false);}};
 return <section className="purchase-workspace">
  <div className="stock-summary-grid">
   <div className="panel stock-summary-card"><small>मिलान बाकी डिस्पैच</small><strong>{pending.length}</strong><span>अंतर वाले रिकॉर्ड</span></div>
   <div className="panel stock-summary-card commission"><small>कुल वजन अंतर</small><strong>{q(pending.reduce((n,x)=>n+Math.abs(Number(x.weight_difference)||0),0))} Q</strong><span>अभी मिलान बाकी</span></div>
   <div className="panel stock-summary-card own"><small>मिलान पूरे</small><strong>{reconciled.length}</strong><span>कारण और पुष्टि दर्ज</span></div>
  </div>
  <div className="panel purchase-panel">
   <div className="party-head"><div><h2>वजन अंतर का मिलान</h2><p>डिस्पैच और मिलर की स्वीकृत तौल का अंतर जाँचें। कारण दर्ज करने पर रिकॉर्ड Audit Log में सुरक्षित होगा।</p></div><button className="btn-secondary compact" onClick={load} disabled={loading}>Refresh</button></div>
   {error&&<div className="auth-error">{error}</div>}{success&&<div className="purchase-success"><Check size={16}/>{success}</div>}
   {pending.length>0?<form className="purchase-form" onSubmit={save}>
    <label className="purchase-wide">मिलान के लिए डिस्पैच चुनें *<select required value={selectedId} onChange={e=>setSelectedId(e.target.value)}><option value="">डिस्पैच चुनें</option>{pending.map(x=><option key={x.id} value={x.id}>{x.deal_no} · {x.miller_name||'मिलर'} · {x.vehicle_number} · अंतर {q(x.weight_difference)} Q</option>)}</select></label>
    {selected&&<div className="purchase-wide modal-note"><Scale size={17}/> भेजा गया: <b>{q(selected.dispatch_weight)} Q</b> · मिलर ने माना: <b>{q(selected.accepted_weight)} Q</b> · अंतर: <b>{q(selected.weight_difference)} Q</b> · किसान: {selected.farmer_name||'—'} · फसल: {selected.crop_name||'—'}</div>}
    <label className="purchase-wide">अंतर का कारण / मिलर की पर्ची के अनुसार विवरण *<textarea required minLength={10} maxLength={500} rows={3} value={reason} onChange={e=>setReason(e.target.value)} placeholder="जैसे मिलर कांटे की पर्ची में 0.35 Q कम वजन दर्ज है; पर्ची नंबर/जाँच का विवरण लिखें"/></label>
    <label className="purchase-wide" style={{display:'flex',alignItems:'center',gap:10}}><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> मैंने मिलर की तौल / पर्ची जाँच ली है और Owner/Admin के रूप में इस कारण की पुष्टि करता हूँ।</label>
    <div className="purchase-wide modal-note">महत्वपूर्ण: यह कार्रवाई केवल कारण और पुष्टि रिकॉर्ड करेगी। मूल डिस्पैच वजन, स्वीकृत वजन, बिक्री रकम, स्टॉक और Ledger में कोई बदलाव नहीं होगा।</div>
    <div className="purchase-wide party-form-actions"><button type="button" className="btn-secondary" onClick={()=>{setReason('');setConfirmed(false);}}>Clear</button><button className="btn-primary" disabled={saving||!selected||!confirmed||reason.trim().length<10}>{saving?'सेव हो रहा है…':'मिलान की पुष्टि सेव करें'}</button></div>
   </form>:<div className="empty">{loading?'वजन अंतर लोड हो रहा है…':'अभी कोई वजन अंतर मिलान के लिए बाकी नहीं है।'}</div>}
  </div>
  <div className="panel stock-inventory">
   <div className="panel-head"><div><h3>वजन अंतर रिकॉर्ड</h3><p>मिलान बाकी और मिलान पूरे डिस्पैच · {dispatches.length} रिकॉर्ड</p></div></div>
   <div className="table-wrap"><table><thead><tr><th>डिस्पैच तारीख</th><th>डील</th><th>मिलर</th><th>गाड़ी</th><th>भेजा (Q)</th><th>स्वीकृत (Q)</th><th>अंतर (Q)</th><th>स्थिति</th></tr></thead><tbody>{dispatches.map(x=>{const done=String(x.notes||'').includes('[WEIGHT_RECONCILED]');return <tr key={x.id}><td>{x.dispatch_date}</td><td className="id-cell">{x.deal_no}</td><td>{x.miller_name||'—'}</td><td>{x.vehicle_number||'—'}</td><td>{q(x.dispatch_weight)}</td><td>{q(x.accepted_weight)}</td><td className="weight-cell">{q(x.weight_difference)}</td><td>{done?<span className="status-text"><i style={{background:'#a8d96b'}}/>मिलान पूरा</span>:<span className="status-text"><i style={{background:'#e0ad5a'}}/>मिलान बाकी</span>}</td></tr>;})}</tbody></table>{!loading&&dispatches.length===0&&<div className="empty">अभी कोई वजन अंतर वाला डिस्पैच रिकॉर्ड नहीं है।</div>}</div>
  </div>
 </section>;
}


function CommissionModule(){
 const [millers,setMillers]=useState<any[]>([]);const [rules,setRules]=useState<any[]>([]);const [pending,setPending]=useState<any[]>([]);const [calculations,setCalculations]=useState<any[]>([]);
 const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [error,setError]=useState('');const [success,setSuccess]=useState('');
 const [millerId,setMillerId]=useState('');const [ruleName,setRuleName]=useState('Default');
 const [fixedRate,setFixedRate]=useState('10');const [percentageRate,setPercentageRate]=useState('0.5');
 const [weightBasis,setWeightBasis]=useState('accepted');const [percentageBasis,setPercentageBasis]=useState('sale_amount');const [effectiveFrom,setEffectiveFrom]=useState(new Date().toISOString().slice(0,10));
 const [dealId,setDealId]=useState('');const [ruleId,setRuleId]=useState('');const [customWeight,setCustomWeight]=useState('');const [customWeightReason,setCustomWeightReason]=useState('');const [customAmount,setCustomAmount]=useState('');
 const selectedDeal=pending.find(x=>x.deal_id===dealId);
 const matchingRules=rules.filter(r=>r.miller_id===selectedDeal?.miller_id&&Number(r.active)===1);
 const load=async()=>{setLoading(true);setError('');try{const r=await fetch('/api/commission');const d=await r.json();if(!r.ok)throw new Error(d.error||'कमीशन डेटा लोड नहीं हुआ');setMillers(d.millers||[]);setRules(d.rules||[]);setPending(d.pending||[]);setCalculations(d.calculations||[]);setDealId(current=>(d.pending||[]).some((x:any)=>x.deal_id===current)?current:(d.pending?.[0]?.deal_id||''));}catch(e){setError(e instanceof Error?e.message:'कमीशन डेटा लोड नहीं हुआ');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 useEffect(()=>{if(!millerId&&millers[0])setMillerId(millers[0].id);},[millers,millerId]);
 useEffect(()=>{if(selectedDeal){const found=rules.find(r=>r.miller_id===selectedDeal.miller_id&&Number(r.active)===1);setRuleId(found?.id||'');}},[dealId,rules]);
 const saveRule=async(e:React.FormEvent)=>{e.preventDefault();setSaving(true);setError('');setSuccess('');try{const r=await fetch('/api/commission',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'save_rule',millerId,ruleName,fixedRatePerQuintal:Number(fixedRate)||0,percentageRate:Number(percentageRate)||0,weightBasis,percentageBasis,effectiveFrom})});const d=await r.json();if(!r.ok)throw new Error(d.error||'नियम सेव नहीं हुआ');setSuccess('मिलर का कमीशन नियम सेव हो गया। पुराने calculate किए गए कमीशन पर इसका असर नहीं होगा।');await load();}catch(e){setError(e instanceof Error?e.message:'नियम सेव नहीं हुआ');}finally{setSaving(false);}};
 const calculate=async(e:React.FormEvent)=>{e.preventDefault();setSaving(true);setError('');setSuccess('');try{const r=await fetch('/api/commission',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'calculate',dealId,ruleId,customWeight:Number(customWeight)||0,customWeightReason,customAmount:Number(customAmount)||0})});const d=await r.json();if(!r.ok)throw new Error(d.error||'कमीशन calculate नहीं हुआ');setSuccess('कमीशन calculate होकर मिलर के Receivable और Commission Income Ledger में Journal Entry सहित पोस्ट हो गया।');setCustomWeight('');setCustomWeightReason('');setCustomAmount('');await load();}catch(e){setError(e instanceof Error?e.message:'कमीशन calculate नहीं हुआ');}finally{setSaving(false);}};
 const q=(n:number)=>Number(n||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
 const basisLabel=(v:string)=>v==='dispatch'?'Dispatch वजन':v==='accepted'?'Miller Accepted वजन':'Custom वजन';
 return <section className="commission-workspace">
  <div className="panel purchase-panel">
   <div className="party-head"><div><h2>मिलर कमीशन नियम</h2><p>फिक्स ₹/क्विंटल और बिक्री रकम पर प्रतिशत — दोनों एक साथ लागू हो सकते हैं।</p></div><span className="status-chip">D1 DATABASE</span></div>
   {error&&<div className="auth-error">{error}</div>}{success&&<div className="purchase-success"><Check size={16}/>{success}</div>}
   <form className="purchase-form" onSubmit={saveRule}>
    <label>मिलर / राइस मिल *<select required value={millerId} onChange={e=>setMillerId(e.target.value)}><option value="">मिलर चुनें</option>{millers.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
    <label>नियम का नाम<input value={ruleName} onChange={e=>setRuleName(e.target.value)} placeholder="जैसे सामान्य कमीशन"/></label>
    <label>फिक्स कमीशन (₹ / क्विंटल)<input type="number" min="0" step="0.01" value={fixedRate} onChange={e=>setFixedRate(e.target.value)}/></label>
    <label>प्रतिशत कमीशन (%)<input type="number" min="0" step="0.001" value={percentageRate} onChange={e=>setPercentageRate(e.target.value)}/></label>
    <label>फिक्स कमीशन का वजन आधार<select value={weightBasis} onChange={e=>setWeightBasis(e.target.value)}><option value="dispatch">Dispatch वजन</option><option value="accepted">Miller Accepted वजन</option><option value="custom">Custom वजन · कारण जरूरी</option></select></label>
    <label>प्रतिशत किस रकम पर लगेगा?<select value={percentageBasis} onChange={e=>setPercentageBasis(e.target.value)}><option value="sale_amount">मिलर बिक्री रकम</option><option value="purchase_amount">किसान खरीद की कुल रकम</option><option value="custom_amount">Custom रकम</option></select></label>
    <label>नियम लागू होने की तारीख<input type="date" value={effectiveFrom} onChange={e=>setEffectiveFrom(e.target.value)}/></label>
    <div className="purchase-wide purchase-hint"><ShieldCheck size={15}/> नया नियम सेव करने पर उसी मिलर का पिछला नियम inactive होगा। पहले से calculate किए गए कमीशन का snapshot नहीं बदलेगा।</div>
    <div className="purchase-wide purchase-actions"><button className="btn-primary" disabled={saving||!millers.length}>{saving?'सेव हो रहा है…':'कमीशन नियम सेव करें'}</button><span>कम से कम एक दर शून्य से अधिक रखें।</span></div>
   </form>
  </div>
  <div className="panel purchase-list">
   <div className="panel-head"><div><h3>सक्रिय कमीशन नियम</h3><p>मिलर के अनुसार लागू नियम · {rules.filter(r=>Number(r.active)===1).length} सक्रिय</p></div><button className="btn-secondary compact" onClick={load} disabled={loading}>Refresh</button></div>
   <div className="table-wrap"><table><thead><tr><th>मिलर</th><th>नियम</th><th>फिक्स / Q</th><th>प्रतिशत</th><th>वजन आधार</th><th>प्रतिशत आधार</th><th>स्थिति</th></tr></thead><tbody>{rules.map(r=><tr key={r.id}><td className="party-cell">{r.miller_name}</td><td>{r.rule_name}</td><td>{money(Number(r.fixed_rate_per_quintal))}</td><td>{q(r.percentage_rate)}%</td><td>{basisLabel(r.weight_basis)}</td><td>{r.percentage_basis==='sale_amount'?'बिक्री रकम':r.percentage_basis==='purchase_amount'?'खरीद रकम':'Custom रकम'}</td><td><span className="status-text"><i style={{background:Number(r.active)===1?'#a8d96b':'#87938b'}}/>{Number(r.active)===1?'सक्रिय':'पुराना'}</span></td></tr>)}</tbody></table>{!loading&&rules.length===0&&<div className="empty">अभी कोई कमीशन नियम नहीं है। ऊपर से पहला नियम सेव करें।</div>}</div>
  </div>
  <div className="panel purchase-panel">
   <div className="party-head"><div><h2>कमीशन calculate करें</h2><p>कमीशन मॉडल की बिक्री डील चुनें। किसान की देय रकम से कमीशन नहीं कटेगा।</p></div><span className="status-chip">{pending.length} Pending</span></div>
   {pending.length===0?<div className="empty">कमीशन calculate करने के लिए कोई नई commission-model बिक्री उपलब्ध नहीं है। पहले मिलर का नियम सेव करें और बिक्री एंट्री करें।</div>:<form className="purchase-form" onSubmit={calculate}>
    <label className="purchase-wide">डील / बिक्री चुनें *<select required value={dealId} onChange={e=>setDealId(e.target.value)}>{pending.map(d=><option key={d.deal_id} value={d.deal_id}>{d.deal_no} · {d.miller_name} · {d.crop_name} · बिक्री {money(Number(d.sale_amount))}</option>)}</select></label>
    <label>कमीशन नियम *<select required value={ruleId} onChange={e=>setRuleId(e.target.value)}><option value="">इस मिलर का नियम चुनें</option>{matchingRules.map(r=><option key={r.id} value={r.id}>{r.rule_name} · ₹{q(r.fixed_rate_per_quintal)}/Q + {q(r.percentage_rate)}%</option>)}</select></label>
    <div className="commission-base-preview"><span>Dispatch: <b>{q(selectedDeal?.dispatch_weight)} Q</b></span><span>Accepted: <b>{q(selectedDeal?.accepted_weight)} Q</b></span><span>Sale: <b>{money(Number(selectedDeal?.sale_amount||0))}</b></span><span>Purchase: <b>{money(Number(selectedDeal?.purchase_amount||0))}</b></span></div>
    {matchingRules.find(r=>r.id===ruleId)?.weight_basis==='custom'&&<><label>Custom वजन (क्विंटल) *<input required type="number" min="0.01" step="0.01" value={customWeight} onChange={e=>setCustomWeight(e.target.value)}/></label><label>Custom वजन का कारण *<input required maxLength={250} value={customWeightReason} onChange={e=>setCustomWeightReason(e.target.value)} placeholder="कारण लिखें"/></label></>}
    {matchingRules.find(r=>r.id===ruleId)?.percentage_basis==='custom_amount'&&<label className="purchase-wide">प्रतिशत के लिए Custom रकम (₹) *<input required type="number" min="0.01" step="0.01" value={customAmount} onChange={e=>setCustomAmount(e.target.value)}/></label>}
    <div className="purchase-wide purchase-hint"><ShieldCheck size={15}/> Calculate करने पर नियम, वजन, रकम और दर का immutable snapshot सेव होगा। Calculate करने पर मिलर के नाम Debit Receivable और Commission Income Credit की balanced Journal Entry बनेगी।</div>
    <div className="purchase-wide purchase-actions"><button className="btn-primary" disabled={saving||!ruleId}>{saving?'Calculate हो रहा है…':'कमीशन calculate और सेव करें'}</button></div>
   </form>}
  </div>
  <div className="panel purchase-list">
   <div className="panel-head"><div><h3>Calculate किया गया कमीशन</h3><p>मिलर से प्राप्त होने वाला कमीशन · {calculations.length} रिकॉर्ड</p></div></div>
   <div className="table-wrap"><table><thead><tr><th>डील</th><th>मिलर</th><th>वजन</th><th>फिक्स कमीशन</th><th>प्रतिशत कमीशन</th><th>कुल कमीशन</th><th>Ledger Posting</th><th>तारीख</th></tr></thead><tbody>{calculations.map(x=><tr key={x.id}><td className="id-cell">{x.deal_no}</td><td className="party-cell">{x.miller_name}</td><td>{q(x.weight_quintals)} Q</td><td>{money(Number(x.fixed_commission))}</td><td>{money(Number(x.percentage_commission))}</td><td className="weight-cell">{money(Number(x.total_commission))}</td><td>{x.journal_status==='posted'?<span className="status-text"><i style={{background:'#a8d96b'}}/>Posted · {x.journal_entry_no}</span>:<span className="status-text"><i style={{background:'#e0ad5a'}}/>Pending</span>}</td><td>{x.calculated_at?new Date(x.calculated_at.replace(' ','T')+'Z').toLocaleDateString('en-IN'):'—'}</td></tr>)}</tbody></table>{!loading&&calculations.length===0&&<div className="empty">अभी कमीशन calculate नहीं हुआ है।</div>}</div>
  </div>
 </section>;
}



function PaymentReminderModule(){
 const localToday=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
 const [pending,setPending]=useState<any[]>([]);const [history,setHistory]=useState<any[]>([]);
 const [selectedKey,setSelectedKey]=useState('');const [followupDate,setFollowupDate]=useState(localToday());const [status,setStatus]=useState('called');const [note,setNote]=useState('');
 const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [error,setError]=useState('');const [success,setSuccess]=useState('');
 const selected=pending.find(x=>x.deal_id+'|'+x.reminder_type===selectedKey);
 const load=async()=>{setLoading(true);setError('');try{const r=await fetch('/api/reminders');const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||d.detail||'Reminder डेटा लोड नहीं हुआ');setPending(d.pending||[]);setHistory(d.history||[]);setSelectedKey(cur=>(d.pending||[]).some((x:any)=>x.deal_id+'|'+x.reminder_type===cur)?cur:((d.pending||[])[0]?d.pending[0].deal_id+'|'+d.pending[0].reminder_type:''));}catch(e){setError(e instanceof Error?e.message:'Reminder डेटा लोड नहीं हुआ');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const typeLabel=(t:string)=>t==='farmer_payment'?'किसान भुगतान':t==='miller_sale_receipt'?'मिलर बिक्री वसूली':'मिलर कमीशन वसूली';
 const save=async(e:React.FormEvent)=>{e.preventDefault();if(!selected)return;setSaving(true);setError('');setSuccess('');try{const r=await fetch('/api/reminders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({dealId:selected.deal_id,partyId:selected.party_id,reminderType:selected.reminder_type,outstanding:selected.outstanding,followupDate,status,note})});const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||d.detail||'Follow-up सेव नहीं हुआ');setSuccess('Follow-up रिकॉर्ड सेव हो गया। यह केवल रिमाइंडर लॉग है, भुगतान एंट्री नहीं।');setNote('');await load();}catch(e){setError(e instanceof Error?e.message:'Follow-up सेव नहीं हुआ');}finally{setSaving(false);}};
 return <section className="purchase-workspace">
  <div className="metrics">
   <Metric title="कुल बकाया रिकॉर्ड" value={String(pending.length)} change="किसान + मिलर" note="जिन पर Follow-up बाकी है" icon={<Bell/>} tone="orange"/>
   <Metric title="कुल बकाया रकम" value={money(pending.reduce((n,x)=>n+Number(x.outstanding||0),0))} change="Live due" note="Payments डेटा से" icon={<IndianRupee/>} tone="green"/>
   <Metric title="Follow-up रिकॉर्ड" value={String(history.length)} change="Audit Log" note="अब तक दर्ज संपर्क" icon={<ClipboardList/>} tone="blue"/>
  </div>
  <div className="panel purchase-panel"><div className="party-head"><div><h2>Payment Follow-up दर्ज करें</h2><p>किसान का भुगतान या मिलर से वसूली याद रखने के लिए अगली तारीख और संपर्क स्थिति दर्ज करें।</p></div><span className="status-chip">REMINDER TRACKER</span></div>
   {error&&<div className="auth-error">{error}</div>}{success&&<div className="purchase-success"><Check size={16}/>{success}</div>}
   <form className="purchase-form" onSubmit={save}>
    <label className="purchase-wide">बकाया रिकॉर्ड चुनें *<select required value={selectedKey} onChange={e=>setSelectedKey(e.target.value)}><option value="">रिकॉर्ड चुनें</option>{pending.map(x=><option key={x.deal_id+'|'+x.reminder_type} value={x.deal_id+'|'+x.reminder_type}>{typeLabel(x.reminder_type)} · {x.party_name} · {x.deal_no} · बाकी {money(Number(x.outstanding)||0)}</option>)}</select></label>
    {selected&&<div className="purchase-wide modal-note"><ShieldCheck size={16}/> {selected.party_name} · {selected.crop_name} · {selected.deal_no} · वर्तमान बकाया {money(Number(selected.outstanding)||0)}</div>}
    <label>अगली Follow-up तारीख *<input type="date" required value={followupDate} onChange={e=>setFollowupDate(e.target.value)}/></label>
    <label>संपर्क स्थिति *<select value={status} onChange={e=>setStatus(e.target.value)}><option value="called">फोन पर बात हुई</option><option value="promised">भुगतान का वादा मिला</option><option value="visit">मुलाकात / विजिट तय</option><option value="pending">संपर्क बाकी</option></select></label>
    <label className="purchase-wide">बातचीत / Follow-up नोट<input value={note} onChange={e=>setNote(e.target.value)} placeholder="जैसे शुक्रवार तक भुगतान करने को कहा"/></label>
    <div className="purchase-wide party-form-actions"><button type="button" className="btn-secondary" onClick={()=>{setNote('');setFollowupDate(localToday());}}>Clear</button><button className="btn-primary" disabled={saving||!selected}>{saving?'सेव हो रहा है…':'Follow-up सेव करें'}</button></div>
   </form>
   {!loading&&pending.length===0&&<div className="empty">अभी कोई बकाया रिकॉर्ड नहीं है। Payments मॉड्यूल से लाइव बकाया यहाँ दिखेगा।</div>}
  </div>
  <div className="panel purchase-panel"><div className="party-head"><div><h2>Follow-up इतिहास</h2><p>दर्ज कॉल, वादे और अगली तारीख · {history.length} रिकॉर्ड</p></div><button className="btn-secondary compact" onClick={load} disabled={loading}>Refresh</button></div>
   <div className="table-wrap"><table><thead><tr><th>तारीख</th><th>पार्टी</th><th>डील</th><th>प्रकार</th><th>अगली तारीख</th><th>स्थिति</th><th>नोट</th></tr></thead><tbody>{history.map(x=><tr key={x.id}><td>{String(x.created_at||'').slice(0,10)||'—'}</td><td className="party-cell">{x.partyName||'—'}</td><td>{x.dealNo||'—'}</td><td>{typeLabel(x.reminderType)}</td><td>{x.followupDate||'—'}</td><td>{({called:'बात हुई',promised:'भुगतान का वादा',visit:'मुलाकात तय',pending:'संपर्क बाकी'} as any)[x.status]||x.status||'—'}</td><td>{x.note||'—'}</td></tr>)}</tbody></table>{loading?<div className="empty">Reminder लोड हो रहे हैं…</div>:history.length===0?<div className="empty">अभी कोई Follow-up रिकॉर्ड नहीं है।</div>:null}</div>
  </div>
  <p className="auth-hint">यह मॉड्यूल अपने आप WhatsApp/SMS नहीं भेजता और न ही Ledger में भुगतान दर्ज करता है। यह केवल Follow-up का रिकॉर्ड रखता है; असली भुगतान Payments मॉड्यूल में ही दर्ज करें।</p>
 </section>;
}

function CashBookModule(){
 const localToday=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
 const [date,setDate]=useState(localToday());const [data,setData]=useState<any>(null);const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [error,setError]=useState('');const [success,setSuccess]=useState('');
 const [cashCount,setCashCount]=useState('');const [bankCount,setBankCount]=useState('');
 const load=async()=>{setLoading(true);setError('');setSuccess('');try{const r=await fetch('/api/cash-book?date='+date);const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||d.detail||'Cash Book डेटा लोड नहीं हुआ');setData(d);setCashCount(String(Number(d.accounts?.['1001']?.closing||0).toFixed(2)));setBankCount(String(Number(d.accounts?.['1002']?.closing||0).toFixed(2)));}catch(e){setError(e instanceof Error?e.message:'Cash Book डेटा लोड नहीं हुआ');setData(null);}finally{setLoading(false);}};
 useEffect(()=>{load();},[date]);
 const fmt=(v:number)=>money(Number(v)||0);
 const closeDay=async(e:React.FormEvent)=>{e.preventDefault();setSaving(true);setError('');setSuccess('');try{const r=await fetch('/api/cash-book',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({date,cashCount:Number(cashCount),bankCount:Number(bankCount)})});const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||d.detail||'Day Closing सेव नहीं हुई');setSuccess('Day Closing सेव हो गई। Cash अंतर: '+fmt(d.closing.cashDifference)+' · Bank अंतर: '+fmt(d.closing.bankDifference));await load();}catch(e){setError(e instanceof Error?e.message:'Day Closing सेव नहीं हुई');}finally{setSaving(false);}};
 const cash=data?.accounts?.['1001'],bank=data?.accounts?.['1002'];const rows=[...(cash?.entries||[]).map((x:any)=>({...x,account:'Cash'})),...(bank?.entries||[]).map((x:any)=>({...x,account:'Bank / UPI'}))].sort((a:any,b:any)=>(a.entry_no||'').localeCompare(b.entry_no||''));
 return <section className="purchase-workspace">
  <div className="panel purchase-panel"><div className="party-head"><div><h2>Daily Cash Book</h2><p>Posted Journal के आधार पर Cash और Bank/UPI का रोज़ का हिसाब।</p></div><span className="status-chip">LIVE LEDGER</span></div>
   <div className="purchase-form"><label>दिनांक<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><div className="purchase-wide party-form-actions"><button className="btn-secondary" type="button" onClick={load} disabled={loading}>Refresh</button><span className="modal-note">चुनी हुई तारीख: {date}</span></div></div>
   {error&&<div className="auth-error">{error}</div>}{success&&<div className="purchase-success"><Check size={16}/>{success}</div>}
  </div>
  {data&&<><div className="metrics">
   <Metric title="Opening Balance" value={fmt(data.totals.opening)} change="दिन की शुरुआत" note="Cash + Bank" icon={<ArrowDownLeft/>} tone="blue"/>
   <Metric title="आज प्राप्त" value={fmt(data.totals.received)} change="Debit to Cash/Bank" note="कुल आवक" icon={<ArrowDownLeft/>} tone="green"/>
   <Metric title="आज भुगतान" value={fmt(data.totals.paid)} change="Credit to Cash/Bank" note="कुल जावक" icon={<ArrowUpRight/>} tone="orange"/>
   <Metric title="Closing Balance" value={fmt(data.totals.closing)} change="Expected balance" note="Cash + Bank" icon={<IndianRupee/>} tone="purple"/>
  </div>
  <div className="panel purchase-panel"><div className="party-head"><div><h2>Cash और Bank का अलग हिसाब</h2><p>दिन की Opening + आवक − जावक = Closing</p></div></div>
   <div className="stock-summary-grid"><div className="panel stock-summary-card"><small>Cash · Opening</small><strong>{fmt(cash?.opening||0)}</strong><small>आवक {fmt(cash?.received||0)} · जावक {fmt(cash?.paid||0)}</small><strong>Closing {fmt(cash?.closing||0)}</strong></div><div className="panel stock-summary-card"><small>Bank / UPI · Opening</small><strong>{fmt(bank?.opening||0)}</strong><small>आवक {fmt(bank?.received||0)} · जावक {fmt(bank?.paid||0)}</small><strong>Closing {fmt(bank?.closing||0)}</strong></div></div>
   <div className="table-wrap"><table><thead><tr><th>Entry No.</th><th>विवरण</th><th>खाता</th><th>प्राप्त (₹)</th><th>भुगतान (₹)</th></tr></thead><tbody>{rows.map((x:any,i:number)=><tr key={x.entry_no+'-'+i}><td className="id-cell">{x.entry_no}</td><td>{x.description||x.reference_type||'लेन-देन'}</td><td>{x.account}</td><td>{fmt(x.debit)}</td><td>{fmt(x.credit)}</td></tr>)}</tbody></table>{rows.length===0?<div className="empty">इस तारीख को Cash/Bank में कोई posted लेन-देन नहीं है।</div>:null}</div>
  </div>
  <div className="panel purchase-panel"><div className="party-head"><div><h2>Day Closing · वास्तविक बैलेंस मिलान</h2><p>Cash गिनकर और Bank statement देखकर वास्तविक रकम भरें।</p></div><span className="status-chip">AUDIT LOG</span></div>
   <form className="purchase-form" onSubmit={closeDay}>
    <label>वास्तविक Cash (₹) *<input required type="number" min="0" step="0.01" value={cashCount} onChange={e=>setCashCount(e.target.value)}/></label>
    <label>वास्तविक Bank / UPI (₹) *<input required type="number" min="0" step="0.01" value={bankCount} onChange={e=>setBankCount(e.target.value)}/></label>
    <div className="purchase-wide modal-note"><ShieldCheck size={16}/> Expected Cash {fmt(cash?.closing||0)} · Expected Bank {fmt(bank?.closing||0)}. अंतर होने पर उसे Audit Log में सुरक्षित रखा जाएगा; Ledger में अपने आप adjustment नहीं होगा।</div>
    <div className="purchase-wide party-form-actions"><button className="btn-primary" disabled={saving||!data}>{saving?'सेव हो रहा है…':'दिन का हिसाब बंद करें'}</button></div>
   </form>
   {data.lastClose&&<div className="purchase-success" style={{marginTop:12}}>पिछली Closing: {data.lastClose.closedBy||'—'} · Cash अंतर {fmt(data.lastClose.cashDifference)} · Bank अंतर {fmt(data.lastClose.bankDifference)}</div>}
  </div></>}
  <p className="auth-hint">Cash Book में सिर्फ posted Journal entries जुड़ती हैं। Day Closing एक audit snapshot है; यह पुराने लेन-देन को lock, edit या delete नहीं करती।</p>
 </section>;
}

function PaymentsModule(){
 const [pending,setPending]=useState<any[]>([]);const [payments,setPayments]=useState<any[]>([]);
 const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [error,setError]=useState('');const [success,setSuccess]=useState('');
 const [selectedKey,setSelectedKey]=useState('');const [amount,setAmount]=useState('');const [method,setMethod]=useState('cash');const [date,setDate]=useState(new Date().toISOString().slice(0,10));const [reference,setReference]=useState('');const [notes,setNotes]=useState('');
 const selected=pending.find(x=>x.deal_id+'|'+x.payment_type===selectedKey);
 const load=async()=>{setLoading(true);setError('');try{const r=await fetch('/api/payments');const d=await r.json();if(!r.ok)throw new Error(d.error||'Payments डेटा लोड नहीं हुआ');const list=d.pending||[];setPending(list);setPayments(d.payments||[]);setSelectedKey(current=>list.some((x:any)=>x.deal_id+'|'+x.payment_type===current)?current:(list[0]?list[0].deal_id+'|'+list[0].payment_type:''));}catch(e){setError(e instanceof Error?e.message:'Payments डेटा लोड नहीं हुआ');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 useEffect(()=>{if(selected)setAmount(String(Number(selected.outstanding||0).toFixed(2)));},[selectedKey,pending]);
 const typeLabel=(t:string)=>t==='farmer_payment'?'किसान को भुगतान':t==='miller_sale_receipt'?'मिलर से बिक्री वसूली':'मिलर से कमीशन वसूली';
 const save=async(e:React.FormEvent)=>{e.preventDefault();if(!selected)return;setSaving(true);setError('');setSuccess('');try{const r=await fetch('/api/payments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({dealId:selected.deal_id,partyId:selected.party_id,paymentType:selected.payment_type,amount:Number(amount),paymentMethod:method,paymentDate:date,transactionReference:reference,notes})});const d=await r.json();if(!r.ok)throw new Error([d.error||'भुगतान सेव नहीं हुआ',d.detail].filter(Boolean).join(' — '));setSuccess('भुगतान सेव और Ledger में पोस्ट हो गया। शेष बकाया: '+money(Number(d.remainingDue)||0));setReference('');setNotes('');await load();}catch(e){setError(e instanceof Error?e.message:'भुगतान सेव नहीं हुआ');}finally{setSaving(false);}};
 return <section className="purchase-workspace">
  <div className="panel purchase-panel"><div className="party-head"><div><h2>नया भुगतान / वसूली</h2><p>किसान भुगतान, मिलर बिक्री वसूली और कमीशन वसूली अलग-अलग दर्ज करें।</p></div><span className="status-chip">DOUBLE-ENTRY LEDGER</span></div>
   {error&&<div className="auth-error">{error}</div>}{success&&<div className="purchase-success"><Check size={16}/>{success}</div>}
   <form className="purchase-form" onSubmit={save}>
    <label className="purchase-wide">बकाया डील चुनें *<select required value={selectedKey} onChange={e=>setSelectedKey(e.target.value)}><option value="">डील चुनें</option>{pending.map(x=><option key={x.deal_id+'|'+x.payment_type} value={x.deal_id+'|'+x.payment_type}>{typeLabel(x.payment_type)} · {x.party_name} · {x.crop_name} · {x.deal_no} · बाकी {money(Number(x.outstanding)||0)}</option>)}</select></label>
    <label>भुगतान रकम (₹) *<input required type="number" min="0.01" step="0.01" max={selected?.outstanding||undefined} value={amount} onChange={e=>setAmount(e.target.value)} placeholder="रकम"/></label>
    <label>तारीख *<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
    <label>भुगतान तरीका *<select value={method} onChange={e=>setMethod(e.target.value)}><option value="cash">Cash</option><option value="bank">Bank</option><option value="upi">UPI</option><option value="cheque">Cheque</option><option value="other">Other</option></select></label>
    <label>UTR / Transaction Ref<input value={reference} onChange={e=>setReference(e.target.value)} placeholder="वैकल्पिक"/></label>
    <label className="purchase-wide">नोट / विवरण<input value={notes} onChange={e=>setNotes(e.target.value)} placeholder="वैकल्पिक विवरण"/></label>
    {selected&&<div className="purchase-wide modal-note"><ShieldCheck size={16}/> {typeLabel(selected.payment_type)} · {selected.party_name} · कुल बकाया {money(Number(selected.outstanding)||0)}. किसान की खरीद पर भुगतान दर्ज होने से Purchase का बकाया भी अपडेट होगा।</div>}
    <div className="purchase-wide party-form-actions"><button type="button" className="btn-secondary" onClick={()=>{setAmount('');setReference('');setNotes('');}}>Clear</button><button className="btn-primary" disabled={saving||!selected}>{saving?'सेव हो रहा है…':'भुगतान सेव करें'}</button></div>
   </form>
  </div>
  <div className="panel purchase-panel"><div className="party-head"><div><h2>हाल के भुगतान और वसूली</h2><p>Database रिकॉर्ड · {payments.length} हालिया एंट्री</p></div><button className="btn-secondary compact" onClick={load} disabled={loading}>Refresh</button></div>
   <div className="table-wrap"><table><thead><tr><th>तारीख</th><th>पर्ची नंबर</th><th>पार्टी</th><th>डील</th><th>प्रकार</th><th>तरीका</th><th>रकम</th><th>स्थिति</th></tr></thead><tbody>{payments.map(p=><tr key={p.id}><td>{p.payment_date}</td><td className="id-cell">{p.payment_no}</td><td className="party-cell">{p.party_name}</td><td>{p.deal_no||'—'}</td><td>{typeLabel(p.payment_type)}</td><td>{String(p.payment_method||'').toUpperCase()}</td><td className="weight-cell">{money(Number(p.amount)||0)}</td><td>{p.status}</td></tr>)}</tbody></table>{loading?<div className="empty">Payments लोड हो रहे हैं…</div>:payments.length===0?<div className="empty">अभी कोई भुगतान या वसूली दर्ज नहीं है।</div>:null}</div>
  </div>
  <p className="auth-hint">हर भुगतान के साथ Journal Entry बनेगी: किसान भुगतान में Farmer Payable घटेगा; मिलर बिक्री वसूली में Sales Receivable घटेगा; कमीशन वसूली में Commission Receivable घटेगा। पुराने रिकॉर्ड delete नहीं होंगे।</p>
 </section>;
}



function LedgerModule(){
 const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
 const [data,setData]=useState<any>({accounts:[],parties:[],unbalanced:[],totals:{debit:0,credit:0}});
 const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 const [partyId,setPartyId]=useState('');const [from,setFrom]=useState(today().slice(0,8)+'01');const [to,setTo]=useState(today());
 const [statement,setStatement]=useState<any>(null);const [statementLoading,setStatementLoading]=useState(false);const [statementError,setStatementError]=useState('');
 const load=async()=>{setLoading(true);setError('');try{const r=await fetch('/api/ledger');const d=await r.json();if(!r.ok)throw new Error(d.error||'Ledger डेटा लोड नहीं हुआ');setData(d);}catch(e){setError(e instanceof Error?e.message:'Ledger डेटा लोड नहीं हुआ');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const fmt=(n:number)=>money(Number(n)||0);
 const difference=Math.abs((Number(data.totals?.debit)||0)-(Number(data.totals?.credit)||0));
 const unbalancedEntries=(data.unbalanced||[]).filter((j:any)=>Math.round(Math.abs((Number(j.debit)||0)-(Number(j.credit)||0))*100)/100>0);
 const fetchStatement=async()=>{if(!partyId||!from||!to||from>to){setStatementError('पार्टी और सही तारीख की अवधि चुनें।');return;}setStatementLoading(true);setStatementError('');setStatement(null);try{const r=await fetch('/api/ledger?partyId='+encodeURIComponent(partyId)+'&from='+encodeURIComponent(from)+'&to='+encodeURIComponent(to));const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||'Ledger Statement लोड नहीं हुई');setStatement(d.statement);}catch(e){setStatementError(e instanceof Error?e.message:'Ledger Statement लोड नहीं हुई');}finally{setStatementLoading(false);}};
 const printStatement=()=>{
  if(!statement)return;
  const esc=(v:any)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] as string));
  let balance=Number(statement.opening||0);
  const rows=(statement.entries||[]).map((x:any)=>{const dr=Number(x.debit||0),cr=Number(x.credit||0);balance+=dr-cr;return '<tr><td>'+esc(x.entry_date)+'</td><td>'+esc(x.entry_no)+'</td><td>'+esc(x.description||x.account_name||'लेन-देन')+'</td><td class="num">'+fmt(dr)+'</td><td class="num">'+fmt(cr)+'</td><td class="num">'+fmt(balance)+'</td></tr>';}).join('');
  const closing=Number(statement.closing||0),side=closing>=0?'Dr':'Cr';
  const html='<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>Party Ledger Statement</title><style>body{font-family:Arial,sans-serif;color:#17251e;margin:28px}h1{margin:0 0 5px;font-size:24px}p{margin:4px 0;color:#526158}.head{display:flex;justify-content:space-between;border-bottom:2px solid #294b39;padding-bottom:14px}.meta{margin:18px 0;display:grid;grid-template-columns:1fr 1fr;gap:8px}.summary{display:flex;gap:18px;margin:14px 0;padding:12px;background:#f1f5f1}.summary div{flex:1}table{width:100%;border-collapse:collapse;margin-top:16px;font-size:12px}th,td{border:1px solid #ccd5ce;padding:8px;text-align:left}th{background:#edf2ed}.num{text-align:right;white-space:nowrap}.closing{margin-top:18px;text-align:right;font-size:18px;font-weight:bold}.sign{display:flex;justify-content:space-between;margin-top:70px}@media print{body{margin:12mm}}</style></head><body><div class="head"><div><h1>'+esc(statement.shop?.name||'व्यापार Ledger')+'</h1><p>'+esc(statement.shop?.address||'')+' · '+esc(statement.shop?.phone||'')+'</p><p>खाता-बही विवरण / PARTY LEDGER STATEMENT</p></div><div><b>अवधि</b><p>'+esc(statement.from)+' से '+esc(statement.to)+'</p><p>प्रिंट: '+new Date().toLocaleDateString('en-IN')+'</p></div></div><div class="meta"><div><b>पार्टी:</b> '+esc(statement.party?.name)+'</div><div><b>प्रकार:</b> '+esc(statement.party?.party_type)+'</div><div><b>गाँव:</b> '+esc(statement.party?.village||'—')+'</div><div><b>मोबाइल:</b> '+esc(statement.party?.mobile||'—')+'</div></div><div class="summary"><div><small>Opening Balance</small><br><b>'+fmt(statement.opening)+'</b></div><div><small>कुल Debit</small><br><b>'+fmt(statement.periodDebit)+'</b></div><div><small>कुल Credit</small><br><b>'+fmt(statement.periodCredit)+'</b></div></div><table><thead><tr><th>तारीख</th><th>Entry No.</th><th>विवरण / खाता</th><th class="num">Debit</th><th class="num">Credit</th><th class="num">चलता बैलेंस (Dr − Cr)</th></tr></thead><tbody><tr><td>'+esc(statement.from)+'</td><td>—</td><td><b>Opening Balance</b></td><td class="num">—</td><td class="num">—</td><td class="num">'+fmt(statement.opening)+'</td></tr>'+rows+'<tr><th colspan="3">अवधि का कुल</th><th class="num">'+fmt(statement.periodDebit)+'</th><th class="num">'+fmt(statement.periodCredit)+'</th><th></th></tr></tbody></table><div class="closing">Closing Balance: '+fmt(Math.abs(closing))+' '+side+'</div><div class="sign"><span>पार्टी हस्ताक्षर</span><span>अधिकृत हस्ताक्षर</span></div><script>window.onload=()=>window.print()</script></body></html>';
  const w=window.open('','_blank');if(!w){setStatementError('Print window block हो गई। Browser में pop-up allow करें।');return;}w.document.open();w.document.write(html);w.document.close();
 };
 return <section className="purchase-workspace">
  <div className="metrics">
   <Metric title="कुल डेबिट" value={fmt(data.totals?.debit)} change="Posted Journals" note="सभी खातों का कुल Debit" icon={<ArrowDownLeft/>} tone="blue"/>
   <Metric title="कुल क्रेडिट" value={fmt(data.totals?.credit)} change="Posted Journals" note="सभी खातों का कुल Credit" icon={<ArrowUpRight/>} tone="green"/>
   <Metric title="Trial Balance अंतर" value={fmt(difference)} change={difference<0.01?'Balanced':'जाँच जरूरी'} note="Debit और Credit का अंतर" icon={<ShieldCheck/>} tone="purple"/>
   <Metric title="असंतुलित Journal" value={String(unbalancedEntries.length)} change="Entry check" note="जहाँ Debit ≠ Credit" icon={<Activity/>} tone="orange"/>
  </div>
  <div className="panel purchase-panel"><div className="party-head"><div><h2>खाता-बही · Trial Balance</h2><p>केवल posted journal entries · D1 से लाइव डेटा</p></div><button className="btn-secondary compact" onClick={load} disabled={loading}>Refresh</button></div>
   {error&&<div className="auth-error">{error}</div>}
   <div className="table-wrap"><table><thead><tr><th>खाता कोड</th><th>खाते का नाम</th><th>प्रकार</th><th>Debit</th><th>Credit</th><th>बैलेंस</th></tr></thead><tbody>{(data.accounts||[]).map((a:any)=><tr key={a.id}><td className="id-cell">{a.account_code}</td><td className="party-cell">{a.account_name}</td><td>{a.account_type}</td><td>{fmt(a.debit)}</td><td>{fmt(a.credit)}</td><td className="weight-cell">{fmt(a.balance)}</td></tr>)}</tbody></table>{loading?<div className="empty">Ledger लोड हो रहा है…</div>:!data.accounts?.length?<div className="empty">अभी कोई Ledger account या posted journal नहीं है।</div>:null}</div>
  </div>
  <div className="panel purchase-panel"><div className="party-head"><div><h2>पार्टी के अनुसार Ledger</h2><p>Journal में party_id से जुड़े डेबिट और क्रेडिट</p></div></div>
   <div className="table-wrap"><table><thead><tr><th>पार्टी</th><th>प्रकार</th><th>Debit</th><th>Credit</th><th>नेट बैलेंस (Dr − Cr)</th></tr></thead><tbody>{(data.parties||[]).map((p:any)=><tr key={p.party_id}><td className="party-cell">{p.party_name}</td><td>{p.party_type}</td><td>{fmt(p.debit)}</td><td>{fmt(p.credit)}</td><td className="weight-cell">{fmt(p.balance)}</td></tr>)}</tbody></table>{!loading&&!data.parties?.length?<div className="empty">अभी किसी पार्टी के नाम से Journal posting नहीं है।</div>:null}</div>
  </div>
  <div className="panel purchase-panel"><div className="party-head"><div><h2>किसान / मिलर Ledger Statement</h2><p>तारीख के हिसाब से Opening, लेन-देन और Closing Balance · प्रिंट / PDF</p></div><Printer size={22}/></div>
   <div className="purchase-form">
    <label>किसान / मिलर चुनें<select value={partyId} onChange={e=>{setPartyId(e.target.value);setStatement(null);}}><option value="">पार्टी चुनें</option>{(data.parties||[]).map((p:any)=><option key={p.party_id} value={p.party_id}>{p.party_name} · {p.party_type}</option>)}</select></label>
    <label>से तारीख<input type="date" value={from} max={to} onChange={e=>setFrom(e.target.value)}/></label>
    <label>तक तारीख<input type="date" value={to} min={from} onChange={e=>setTo(e.target.value)}/></label>
    <div className="purchase-wide party-form-actions"><button className="btn-primary" type="button" disabled={statementLoading||!partyId||!from||!to||from>to} onClick={fetchStatement}>{statementLoading?'लोड हो रहा है…':'Statement देखें'}</button><button className="btn-secondary" type="button" disabled={!statement} onClick={printStatement}><Printer size={15}/> Print / Save PDF</button></div>
   </div>
   {statementError&&<div className="auth-error">{statementError}</div>}
   {statement&&<><div className="stock-summary-grid" style={{marginTop:16}}><div className="panel stock-summary-card"><small>Opening Balance</small><strong>{fmt(statement.opening)}</strong></div><div className="panel stock-summary-card"><small>अवधि Debit</small><strong>{fmt(statement.periodDebit)}</strong></div><div className="panel stock-summary-card"><small>अवधि Credit</small><strong>{fmt(statement.periodCredit)}</strong></div><div className="panel stock-summary-card"><small>Closing Balance (Dr − Cr)</small><strong>{fmt(statement.closing)}</strong></div></div><div className="table-wrap"><table><thead><tr><th>तारीख</th><th>Entry No.</th><th>विवरण / खाता</th><th>Debit</th><th>Credit</th></tr></thead><tbody>{(statement.entries||[]).map((x:any,i:number)=><tr key={x.entry_no+'-'+i}><td>{x.entry_date}</td><td className="id-cell">{x.entry_no}</td><td className="party-cell">{x.description||x.account_name||'लेन-देन'}{x.account_name?' · '+x.account_name:''}</td><td>{fmt(x.debit)}</td><td>{fmt(x.credit)}</td></tr>)}</tbody></table>{!statement.entries?.length?<div className="empty">इस अवधि में कोई Journal लेन-देन नहीं है। Opening balance फिर भी ऊपर दिखेगा।</div>:null}</div></>}
  </div>
  <div className="panel purchase-panel"><div className="party-head"><div><h2>Journal जाँच</h2><p>जिन entries में Debit और Credit बराबर नहीं हैं</p></div></div>
   <div className="table-wrap"><table><thead><tr><th>Entry No.</th><th>तारीख</th><th>विवरण</th><th>Debit</th><th>Credit</th><th>अंतर</th></tr></thead><tbody>{unbalancedEntries.map((j:any)=><tr key={j.id}><td className="id-cell">{j.entry_no}</td><td>{j.entry_date}</td><td>{j.description}</td><td>{fmt(j.debit)}</td><td>{fmt(j.credit)}</td><td className="weight-cell">{fmt(Number(j.debit)-Number(j.credit))}</td></tr>)}</tbody></table>{!loading&&!unbalancedEntries.length?<div className="empty">सभी जाँची गई posted Journal entries संतुलित हैं।</div>:null}</div>
  </div>
  <p className="auth-hint">नोट: Statement केवल posted Journal में party_id से जुड़े लेन-देन दिखाती है। जिस रिकॉर्ड की Ledger posting नहीं हुई है, वह यहाँ नहीं आएगा।</p>
 </section>;
}

function BackupRestoreModule(){
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const [error,setError]=useState('');
 const exportBackup=async()=>{setBusy(true);setMessage('');setError('');try{const r=await fetch('/api/backup');const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||'Backup तैयार नहीं हुआ');const blob=new Blob([JSON.stringify(d.backup,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='digital-mandi-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);setMessage('Backup file डाउनलोड हो गई। इसे सुरक्षित जगह पर रखें।');}catch(e){setError(e instanceof Error?e.message:'Backup डाउनलोड नहीं हुआ');}finally{setBusy(false);}};
 const importBackup=async(file:File|null)=>{if(!file)return;if(!file.name.toLowerCase().endsWith('.json')){setError('केवल Digital Mandi OS की .json backup file चुनें।');return;}if(!window.confirm('Restore मौजूदा रिकॉर्ड को overwrite या delete नहीं करेगा। यह backup के missing रिकॉर्ड जोड़ देगा। क्या जारी रखें?'))return;setBusy(true);setMessage('');setError('');try{const content=await file.text();const r=await fetch('/api/backup',{method:'POST',headers:{'Content-Type':'application/json'},body:content});const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.detail?[d.error,d.detail].filter(Boolean).join(' — '):d.error||'Restore नहीं हुआ');setMessage('Restore पूरा हुआ। '+d.inserted+' नए रिकॉर्ड जोड़े गए। मौजूदा रिकॉर्ड सुरक्षित रहे।');}catch(e){setError(e instanceof Error?e.message:'Restore पूरा नहीं हुआ');}finally{setBusy(false);}};
 return <div className="module-stack"><section className="panel"><div className="panel-head"><div><h3>डेटा Backup & Restore</h3><p>अपने मंडी कारोबार का पूरा रिकॉर्ड JSON फाइल में सुरक्षित रखें</p></div><ShieldCheck size={24}/></div><div className="modal-note">Backup में दुकान, किसान-मिलर, खरीद, स्टॉक, बिक्री, भुगतान, खर्च, पर्चियाँ और Ledger रिकॉर्ड शामिल हैं। इसमें लॉगिन से जुड़ा संवेदनशील डेटा भी हो सकता है—फाइल किसी अनजान व्यक्ति को न भेजें।</div><div className="party-form-actions" style={{marginTop:18}}><button className="btn-primary" disabled={busy} onClick={exportBackup}><Download size={16}/> {busy?'कृपया प्रतीक्षा करें':'पूरा Backup डाउनलोड करें'}</button></div></section>
 <section className="panel"><div className="panel-head"><div><h3>Backup से Restore करें</h3><p>पहले डाउनलोड की गई Digital Mandi OS JSON फाइल चुनें</p></div><PackageCheck size={23}/></div><div className="modal-note">सुरक्षित Merge Restore: मौजूदा रिकॉर्ड न तो बदले जाएँगे और न डिलीट होंगे। केवल missing रिकॉर्ड जोड़े जाएँगे। यह backup उसी दुकान / account का होना चाहिए।</div><div className="purchase-form" style={{marginTop:16}}><label>Backup JSON फाइल<input type="file" accept=".json,application/json" disabled={busy} onChange={e=>{const file=e.target.files?.[0]||null;void importBackup(file);e.currentTarget.value='';}}/></label></div></section>
 {message&&<div className="purchase-success"><Check size={16}/>{message}</div>}{error&&<div className="auth-error">{error}</div>}</div>;
}
function ExpensesModule(){
 const [expenses,setExpenses]=useState<any[]>([]);const [deals,setDeals]=useState<any[]>([]);
 const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [error,setError]=useState('');const [success,setSuccess]=useState('');
 const [category,setCategory]=useState('labour');const [description,setDescription]=useState('');const [amount,setAmount]=useState('');
 const [date,setDate]=useState(new Date().toISOString().slice(0,10));const [method,setMethod]=useState('cash');const [dealId,setDealId]=useState('');
 const [paidTo,setPaidTo]=useState('');const [reference,setReference]=useState('');
 const load=async()=>{setLoading(true);setError('');try{const r=await fetch('/api/expenses');const d=await r.json();if(!r.ok)throw new Error(d.error||'खर्च डेटा लोड नहीं हुआ');setExpenses(d.expenses||[]);setDeals(d.deals||[]);}catch(e){setError(e instanceof Error?e.message:'खर्च डेटा लोड नहीं हुआ');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const save=async(e:React.FormEvent)=>{e.preventDefault();setSaving(true);setError('');setSuccess('');try{const r=await fetch('/api/expenses',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({category,description,amount:Number(amount),expenseDate:date,paymentMethod:method,dealId,paidTo,transactionReference:reference})});const d=await r.json();if(!r.ok)throw new Error([d.error||'खर्च सेव नहीं हुआ',d.detail].filter(Boolean).join(' — '));setSuccess('खर्च सेव हो गया और Ledger में पोस्ट हो गया। पर्ची नंबर: '+d.expense.expense_no);setDescription('');setAmount('');setPaidTo('');setReference('');await load();}catch(e){setError(e instanceof Error?e.message:'खर्च सेव नहीं हुआ');}finally{setSaving(false);}};
 const categoryLabel=(v:string)=>({labour:'मजदूरी',handling:'हमाली',transport:'गाड़ी भाड़ा',bags:'बोरी / पैकिंग',mandi:'मंडी खर्च',other:'अन्य खर्च'} as any)[v]||v;
 return <section className="purchase-workspace">
  <div className="panel purchase-panel"><div className="party-head"><div><h2>नया कारोबार खर्च</h2><p>मजदूरी, हमाली, भाड़ा और अन्य खर्च दर्ज करें। हर एंट्री Ledger में जाएगी।</p></div><span className="status-chip">DOUBLE-ENTRY LEDGER</span></div>
   {error&&<div className="auth-error">{error}</div>}{success&&<div className="purchase-success"><Check size={16}/>{success}</div>}
   <form className="purchase-form" onSubmit={save}>
    <label>खर्च का प्रकार *<select required value={category} onChange={e=>setCategory(e.target.value)}><option value="labour">मजदूरी</option><option value="handling">हमाली</option><option value="transport">गाड़ी भाड़ा</option><option value="bags">बोरी / पैकिंग</option><option value="mandi">मंडी खर्च</option><option value="other">अन्य खर्च</option></select></label>
    <label>रकम (₹) *<input required type="number" min="0.01" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="खर्च की रकम"/></label>
    <label>खर्च तारीख *<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
    <label>भुगतान तरीका *<select value={method} onChange={e=>setMethod(e.target.value)}><option value="cash">Cash</option><option value="bank">Bank</option><option value="upi">UPI</option><option value="cheque">Cheque</option><option value="other">Other</option></select></label>
    <label className="purchase-wide">विवरण *<input required value={description} onChange={e=>setDescription(e.target.value)} placeholder="जैसे 2 मजदूरों की हमाली / ट्रक भाड़ा"/></label>
    <label>किसे भुगतान किया<input value={paidTo} onChange={e=>setPaidTo(e.target.value)} placeholder="नाम / फर्म"/></label>
    <label>संबंधित डील (वैकल्पिक)<select value={dealId} onChange={e=>setDealId(e.target.value)}><option value="">किसी डील से नहीं</option>{deals.map(d=><option key={d.id} value={d.id}>{d.deal_no} · {d.deal_type==='own_trade'?'अपना व्यापार':'कमीशन'} · {d.deal_date}</option>)}</select></label>
    <label className="purchase-wide">UTR / Transaction Ref<input value={reference} onChange={e=>setReference(e.target.value)} placeholder="वैकल्पिक"/></label>
    <div className="purchase-wide modal-note"><ShieldCheck size={16}/> खर्च सेव होने पर Expense Account Debit और Cash/Bank Credit होगा। डील से जोड़ने पर Own Trade Profit & Loss में खर्च घटेगा।</div>
    <div className="purchase-wide party-form-actions"><button type="button" className="btn-secondary" onClick={()=>{setDescription('');setAmount('');setPaidTo('');setReference('');setDealId('');}}>Clear</button><button className="btn-primary" disabled={saving}>{saving?'सेव हो रहा है…':'खर्च सेव करें'}</button></div>
   </form>
  </div>
  <div className="panel purchase-panel"><div className="party-head"><div><h2>हाल के खर्च</h2><p>कुल रिकॉर्ड: {expenses.length} · D1 Database</p></div><button className="btn-secondary compact" onClick={load} disabled={loading}>Refresh</button></div>
   <div className="table-wrap"><table><thead><tr><th>तारीख</th><th>पर्ची नंबर</th><th>प्रकार</th><th>विवरण</th><th>डील</th><th>भुगतान तरीका</th><th>रकम</th></tr></thead><tbody>{expenses.map(x=><tr key={x.id}><td>{x.expense_date}</td><td className="id-cell">{x.expense_no}</td><td>{x.expense_category}</td><td className="party-cell">{x.description}{x.paid_to?' · '+x.paid_to:''}</td><td>{x.deal_no||'—'}</td><td>{String(x.payment_method||'').toUpperCase()}</td><td className="weight-cell">{money(Number(x.amount)||0)}</td></tr>)}</tbody></table>{loading?<div className="empty">खर्च लोड हो रहे हैं…</div>:expenses.length===0?<div className="empty">अभी कोई खर्च दर्ज नहीं है। पहली एंट्री ऊपर से करें।</div>:null}</div>
  </div>
  <p className="auth-hint">पुरानी एंट्री हटाई नहीं जाती। हर खर्च के साथ संतुलित Journal और Audit Log बनता है। डील से जुड़े खर्च अपने व्यापार की रिपोर्ट में भी दिखाई देंगे।</p>
 </section>;
}


function ReportsCenterModule(){
 const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
 const monthStart=()=>today().slice(0,8)+'01';
 const [from,setFrom]=useState(monthStart());const [to,setTo]=useState(today());
 const [tab,setTab]=useState<'overview'|'purchases'|'sales'|'expenses'|'commission'|'owntrade'>('overview');
 const [data,setData]=useState<any>(null);const [own,setOwn]=useState<any>(null);const [loading,setLoading]=useState(false);const [error,setError]=useState('');
 const load=async()=>{setLoading(true);setError('');try{
  const [r,o]=await Promise.all([fetch('/api/reports?from='+encodeURIComponent(from)+'&to='+encodeURIComponent(to)),fetch('/api/own-trade-report')]);
  const d=await r.json();const od=await o.json();if(!r.ok||!d.ok)throw new Error(d.error||'रिपोर्ट लोड नहीं हुई');
  if(!o.ok||!od.ok)throw new Error(od.error||'अपना व्यापार रिपोर्ट लोड नहीं हुई');
  setData(d);setOwn(od);
 }catch(e){setError(e instanceof Error?e.message:'रिपोर्ट लोड नहीं हुई');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const m=data?.summary||{};const q=(n:number)=>(Number(n||0)/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
 const tabs:[typeof tab,string][]=[['overview','सारांश'],['purchases','खरीद'],['sales','बिक्री / सप्लाई'],['expenses','खर्च'],['commission','कमीशन'],['owntrade','अपना व्यापार P&L']];
 const table=(headers:string[],rows:any[],render:(x:any)=>any,empty:string)=><div className="table-wrap"><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((x:any,i)=><tr key={x.id||x.deal_id||x.expense_no||i}>{render(x)}</tr>)}</tbody></table>{loading?<div className="empty">रिपोर्ट लोड हो रही है…</div>:!rows.length?<div className="empty">{empty}</div>:null}</div>;
 return <section className="purchase-workspace">
  <div className="panel purchase-panel">
   <div className="party-head"><div><h2>व्यापार रिपोर्ट सेंटर</h2><p>खरीद, बिक्री, खर्च, कमीशन, बकाया और अपना व्यापार — D1 के वास्तविक रिकॉर्ड</p></div><button className="btn-secondary compact" onClick={load} disabled={loading}>{loading?'लोड हो रहा है…':'Refresh रिपोर्ट'}</button></div>
   <div className="party-form" style={{display:'flex',alignItems:'end',gap:12,flexWrap:'wrap'}}>
    <label>से तारीख<input type="date" value={from} max={to} onChange={e=>setFrom(e.target.value)}/></label>
    <label>तक तारीख<input type="date" value={to} min={from} onChange={e=>setTo(e.target.value)}/></label>
    <button className="btn-primary" onClick={load} disabled={loading||!from||!to||from>to}>रिपोर्ट देखें</button>
   </div>
   {error&&<div className="auth-error">{error}</div>}
   {data&&<><div className="metrics">
    <Metric title="कुल खरीद" value={money(m.purchaseAmount)} change={m.purchaseEntries+' एंट्री'} note={q(m.purchaseQuantityQ*100)+' Q खरीद'} icon={<ArrowDownLeft/>} tone="green"/>
    <Metric title="कुल बिक्री" value={money(m.salesAmount)} change={m.salesEntries+' एंट्री'} note={q(m.salesQuantityQ*100)+' Q सप्लाई'} icon={<Truck/>} tone="blue"/>
    <Metric title="कुल खर्च" value={money(m.expenseAmount)} change={m.expenseEntries+' एंट्री'} note="चुनी गई अवधि" icon={<ClipboardList/>} tone="orange"/>
    <Metric title="कमीशन अर्जित" value={money(m.commissionAmount)} change={m.commissionEntries+' गणना'} note="मिलर से प्राप्य कमीशन" icon={<IndianRupee/>} tone="purple"/>
   </div>
   <div className="stock-summary-grid">
    <div className="panel stock-summary-card"><small>किसान को भुगतान बाकी</small><strong>{money(m.farmerDue)}</strong><span>{m.farmerDueParties} किसान · वर्तमान बकाया</span></div>
    <div className="panel stock-summary-card"><small>मिलर बिक्री वसूली बाकी</small><strong>{money(m.millerSalesDue)}</strong><span>Posted Ledger · वर्तमान बकाया</span></div>
    <div className="panel stock-summary-card"><small>मिलर कमीशन बाकी</small><strong>{money(m.millerCommissionDue)}</strong><span>Posted Ledger · वर्तमान बकाया</span></div>
    <div className="panel stock-summary-card"><small>उपलब्ध स्टॉक</small><strong>{q(m.stockKg)} Q</strong><span>अपना {q(m.ownStockKg)} Q · कमीशन {q(m.commissionStockKg)} Q</span></div>
   </div>
   <div className="nav-group" style={{display:'flex',gap:8,flexWrap:'wrap',margin:'22px 0 14px'}}>{tabs.map(([key,label])=><button key={key} className={'btn-secondary compact '+(tab===key?'active':'')} onClick={()=>setTab(key)}>{label}</button>)}</div>
   {tab==='overview'?<div className="panel stock-inventory"><div className="panel-head"><div><h3>चुनी गई अवधि का सारांश</h3><p>{data.from} से {data.to} तक</p></div></div><div className="stock-summary-grid">
    <div className="panel stock-summary-card"><small>खरीद में किसान को देय</small><strong>{money(m.purchasePayable)}</strong><span>भुगतान दर्ज {money(m.purchasePaid)}</span></div>
    <div className="panel stock-summary-card"><small>कुल व्यापार खर्च</small><strong>{money(m.expenseAmount)}</strong><span>सभी दर्ज खर्च</span></div>
    <div className="panel stock-summary-card"><small>मिलर से कुल लेना</small><strong>{money(m.millerTotalDue)}</strong><span>बिक्री + कमीशन</span></div>
    <div className="panel stock-summary-card"><small>कमीशन स्टॉक</small><strong>{q(m.commissionStockKg)} Q</strong><span>किसान का माल</span></div>
   </div><p className="auth-hint">तारीख की अवधि खरीद, बिक्री, खर्च और कमीशन के लेन-देन पर लागू है। किसान/मिलर बकाया और स्टॉक वर्तमान स्थिति दिखाते हैं। अपना व्यापार P&amp;L अलग टैब में उपलब्ध है।</p></div>
   :tab==='purchases'?<>{table(['तारीख','डील नंबर','किसान','फसल','मॉडल','मात्रा','रेट','कुल रकम','बाकी'],data.purchases,(x:any)=><><td>{x.purchase_date}</td><td className="id-cell">{x.deal_no}</td><td>{x.farmer_name||'—'}</td><td>{x.crop_name||'—'}</td><td>{x.deal_type==='own_trade'?'अपना व्यापार':'कमीशन'}</td><td>{Number(x.net_weight||0).toFixed(2)} Q</td><td>{money(x.purchase_rate)}</td><td>{money(x.total_amount)}</td><td>{money(x.balance_amount)}</td></>, 'इस अवधि में खरीद रिकॉर्ड नहीं है।')}</>
   :tab==='sales'?table(['तारीख','डील नंबर','मिलर','फसल','मॉडल','मात्रा','रेट / Q','बिक्री रकम'],data.sales,(x:any)=><><td>{x.created_at?new Date(String(x.created_at).replace(' ','T')+'Z').toLocaleDateString('en-IN'):'—'}</td><td className="id-cell">{x.deal_no}</td><td>{x.miller_name||'—'}</td><td>{x.crop_name||'—'}</td><td>{x.deal_type==='own_trade'?'अपना व्यापार':'कमीशन'}</td><td>{q(x.quantity_kg)} Q</td><td>{money(x.rate_per_quintal)}</td><td>{money(x.gross_amount)}</td></>, 'इस अवधि में बिक्री रिकॉर्ड नहीं है।')
   :tab==='expenses'?table(['तारीख','खर्च नंबर','विवरण','श्रेणी','डील','भुगतान तरीका','रकम'],data.expenses,(x:any)=><><td>{x.expense_date}</td><td className="id-cell">{x.expense_no}</td><td>{x.description||'—'}</td><td>{x.expense_category}</td><td>{x.deal_no||'सामान्य'}</td><td>{x.payment_method}</td><td>{money(x.amount)}</td></>, 'इस अवधि में खर्च रिकॉर्ड नहीं है।')
   :tab==='commission'?table(['तारीख','डील नंबर','मिलर','फसल','वजन','फिक्स्ड कमीशन','प्रतिशत कमीशन','कुल कमीशन'],data.commissions,(x:any)=><><td>{x.calculated_at?new Date(String(x.calculated_at).replace(' ','T')+'Z').toLocaleDateString('en-IN'):'—'}</td><td className="id-cell">{x.deal_no}</td><td>{x.miller_name||'—'}</td><td>{x.crop_name||'—'}</td><td>{Number(x.weight_quintals||0).toFixed(2)} Q</td><td>{money(x.fixed_commission)}</td><td>{money(x.percentage_commission)}</td><td>{money(x.total_commission)}</td></>, 'इस अवधि में कमीशन गणना नहीं है।')
   :<><div className="stock-summary-grid"><div className="panel stock-summary-card"><small>अपना व्यापार बिक्री</small><strong>{money(own?.totals?.sales||0)}</strong><span>सभी Own Trade डील</span></div><div className="panel stock-summary-card"><small>बिकी मात्रा की लागत</small><strong>{money(own?.totals?.purchaseCost||0)}</strong><span>अनुपातिक खरीद लागत</span></div><div className="panel stock-summary-card"><small>सकल लाभ</small><strong>{money(own?.totals?.grossProfit||0)}</strong><span>बिक्री − खरीद लागत</span></div><div className="panel stock-summary-card"><small>शुद्ध लाभ</small><strong>{money(own?.totals?.netProfit||0)}</strong><span>खर्च घटाकर</span></div></div>{table(['डील नंबर','तारीख','किसान','फसल','खरीदा','बिका','बिक्री रकम','खरीद लागत','खर्च','शुद्ध लाभ'],own?.rows||[],(x:any)=><><td className="id-cell">{x.deal_no}</td><td>{x.deal_date}</td><td>{x.farmer_name}</td><td>{x.crop_name}</td><td>{q(x.purchased_kg)} Q</td><td>{q(x.sold_kg)} Q</td><td>{money(x.sales_amount)}</td><td>{money(x.purchase_cost_allocated)}</td><td>{money(x.expense_amount)}</td><td className="weight-cell">{money(x.net_profit)}</td></>, 'अभी अपना व्यापार डील उपलब्ध नहीं है।')}<p className="auth-hint">ध्यान दें: अपना व्यापार लाभ उपलब्ध खरीद और बिक्री मात्रा के अनुपात से अनुमानित है; अभी प्रति-लॉट लागत मिलान नहीं है।</p></>}
   </>}
  </div>
 </section>;
}

function OwnTradeReportModule(){
 const [rows,setRows]=useState<any[]>([]);const [totals,setTotals]=useState<any>({purchaseCost:0,sales:0,expenses:0,grossProfit:0,netProfit:0,inventoryValue:0});
 const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 const load=async()=>{setLoading(true);setError('');try{const r=await fetch('/api/own-trade-report');const d=await r.json();if(!r.ok)throw new Error(d.error||'रिपोर्ट लोड नहीं हुई');setRows(d.rows||[]);setTotals(d.totals||{});}catch(e){setError(e instanceof Error?e.message:'रिपोर्ट लोड नहीं हुई');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const q=(kg:number)=>((Number(kg)||0)/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
 return <section className="purchase-workspace">
  <div className="metrics">
   <Metric title="कुल बिक्री" value={money(Number(totals.sales)||0)} change="Own Trade" note="स्वीकृत वजन के आधार पर" icon={<Truck/>} tone="blue"/>
   <Metric title="बिकी मात्रा की खरीद लागत" value={money(Number(totals.purchaseCost)||0)} change="Allocated Cost" note="बिकी मात्रा के अनुपात में" icon={<ArrowDownLeft/>} tone="orange"/>
   <Metric title="सकल व्यापार लाभ" value={money(Number(totals.grossProfit)||0)} change="बिक्री − लागत" note="अन्य खर्च से पहले" icon={<BarChart3/>} tone="green"/>
   <Metric title="शुद्ध व्यापार लाभ" value={money(Number(totals.netProfit)||0)} change="खर्च घटाकर" note={money(Number(totals.expenses)||0)+' कुल खर्च'} icon={<IndianRupee/>} tone="purple"/>
  </div>
  <div className="panel purchase-panel">
   <div className="party-head"><div><h2>अपना व्यापार · Profit & Loss</h2><p>केवल Own Trade डील शामिल हैं। कमीशन कारोबार इस रिपोर्ट से अलग है।</p></div><button className="btn-secondary compact" onClick={load} disabled={loading}>Refresh</button></div>
   {error&&<div className="auth-error">{error}</div>}
   <div className="stock-summary-grid">
    <div className="panel stock-summary-card"><small>बाकी स्टॉक की अनुमानित लागत</small><strong>{money(Number(totals.inventoryValue)||0)}</strong><span>उपलब्ध मात्रा पर</span></div>
    <div className="panel stock-summary-card"><small>कुल सीधे खर्च</small><strong>{money(Number(totals.expenses)||0)}</strong><span>Deal से जुड़े खर्च</span></div>
   </div>
   <div className="table-wrap"><table><thead><tr><th>डील नंबर</th><th>तारीख</th><th>किसान</th><th>फसल</th><th>खरीदा</th><th>बिका</th><th>बिक्री रकम</th><th>खरीद लागत</th><th>खर्च</th><th>शुद्ध लाभ</th></tr></thead><tbody>
    {rows.map(x=><tr key={x.deal_id}><td className="id-cell">{x.deal_no}</td><td>{x.deal_date}</td><td className="party-cell">{x.farmer_name}</td><td>{x.crop_name}</td><td>{q(Number(x.purchased_kg))} Q</td><td>{q(Number(x.sold_kg))} Q</td><td>{money(Number(x.sales_amount)||0)}</td><td>{money(Number(x.purchase_cost_allocated)||0)}</td><td>{money(Number(x.expense_amount)||0)}</td><td className="weight-cell">{money(Number(x.net_profit)||0)}</td></tr>)}
   </tbody></table>{loading?<div className="empty">रिपोर्ट लोड हो रही है…</div>:rows.length===0?<div className="empty">अभी कोई Own Trade डील नहीं है। Purchase में प्रकार “अपना व्यापार” चुनकर खरीद दर्ज करें।</div>:null}</div>
   <p className="auth-hint">हिसाब का आधार: खरीद लागत = किसान को देय रकम × बिकी मात्रा ÷ खरीदी मात्रा। शुद्ध लाभ = बिक्री रकम − बिकी मात्रा की खरीद लागत − डील से जुड़े खर्च। बाकी स्टॉक की लागत अलग दिखाई गई है।</p>
  </div>
 </section>;
}


function StockModule(){
 const [lots,setLots]=useState<any[]>([]);
 const [summary,setSummary]=useState<any>({totalKg:0,commissionKg:0,ownKg:0,transitKg:0,byCrop:{}});
 const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 const load=async()=>{setLoading(true);setError('');try{const r=await fetch('/api/stock');const d=await r.json();if(!r.ok)throw new Error(d.error||'स्टॉक डेटा लोड नहीं हुआ');setLots(d.lots||[]);setSummary(d.summary||{totalKg:0,commissionKg:0,ownKg:0,transitKg:0,byCrop:{}});}catch(e){setError(e instanceof Error?e.message:'स्टॉक डेटा लोड नहीं हुआ');}finally{setLoading(false);}};
 useEffect(()=>{load();},[]);
 const q=(kg:number)=>((Number(kg)||0)/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})+' Q';
 const owner=(type:string)=>type==='commission_stock'?'कमीशन स्टॉक':type==='own_stock'?'अपना स्टॉक':type==='in_transit'?'रास्ते में':'—';
 return <section className="stock-workspace">
  <div className="stock-summary-grid">
   <div className="panel stock-summary-card"><small>कुल उपलब्ध स्टॉक</small><strong>{q(summary.totalKg)}</strong><span>क्विंटल</span></div>
   <div className="panel stock-summary-card commission"><small>कमीशन स्टॉक · किसान का माल</small><strong>{q(summary.commissionKg)}</strong><span>क्विंटल</span></div>
   <div className="panel stock-summary-card own"><small>अपना खरीदा हुआ स्टॉक</small><strong>{q(summary.ownKg)}</strong><span>क्विंटल</span></div>
   <div className="panel stock-summary-card transit"><small>रास्ते में</small><strong>{q(summary.transitKg)}</strong><span>क्विंटल</span></div>
  </div>
  <div className="panel stock-inventory">
   <div className="panel-head"><div><h3>स्टॉक की पूरी सूची</h3><p>खरीद से बने वास्तविक D1 स्टॉक रिकॉर्ड · {lots.length} लॉट</p></div><button className="btn-secondary compact" onClick={load} disabled={loading}>Refresh</button></div>
   {error&&<div className="auth-error">{error}</div>}
   <div className="table-wrap"><table><thead><tr><th>फसल</th><th>स्टॉक का प्रकार</th><th>मालिक / किसान</th><th>डील नंबर</th><th>कुल मात्रा</th><th>उपलब्ध मात्रा</th><th>स्थिति</th><th>तारीख</th></tr></thead><tbody>
    {lots.map(l=><tr key={l.id}><td className="party-cell">{l.crop_name}</td><td><span className={'stock-type '+l.owner_type}>{owner(l.owner_type)}</span></td><td>{l.owner_name||'दुकान का स्टॉक'}</td><td className="id-cell">{l.deal_no}</td><td>{q(l.quantity_kg)}</td><td className="weight-cell">{q(l.available_kg)}</td><td>{l.status==='available'?'उपलब्ध':l.status}</td><td>{l.created_at?new Date(l.created_at.replace(' ','T')+'Z').toLocaleDateString('en-IN'):'—'}</td></tr>)}
   </tbody></table>{loading?<div className="empty">स्टॉक लोड हो रहा है…</div>:lots.length===0?<div className="empty">अभी कोई स्टॉक रिकॉर्ड नहीं है। Purchase में खरीद सेव करने पर स्टॉक यहाँ दिखाई देगा।</div>:null}</div>
  </div>
  <div className="panel stock-crop-breakdown"><div className="panel-head"><div><h3>फसल के अनुसार स्टॉक</h3><p>उपलब्ध मात्रा · क्विंटल</p></div></div><div className="stock-crop-grid">{Object.entries(summary.byCrop||{}).map(([name,value]:[string,any])=><div className="stock-crop-item" key={name}><b>{name}</b><strong>{q(value.kg)}</strong><small>कमीशन {q(value.commissionKg)} · अपना {q(value.ownKg)}</small></div>)}</div>{!loading&&Object.keys(summary.byCrop||{}).length===0&&<div className="empty">फसलवार स्टॉक उपलब्ध नहीं है।</div>}</div>
 </section>;
}

function AuthGate({mode,onAuth}:{mode:'setup'|'login';onAuth:(user:AuthUser)=>void}){
 const [shopName,setShopName]=useState('');const [ownerName,setOwnerName]=useState('');const [phone,setPhone]=useState('');const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 const submit=async(e:FormEvent)=>{e.preventDefault();setBusy(true);setError('');try{const endpoint='/api/owner-setup';const payload=mode==='setup'?{shopName,ownerName,phone,email,password}:{action:'login',email,password};const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},credentials:'same-origin',body:JSON.stringify(payload)});const raw=await r.text();let d:any;try{d=JSON.parse(raw);}catch{throw new Error('Server API response JSON नहीं है (HTTP '+r.status+'). पेज refresh करके दोबारा कोशिश करें; समस्या बनी रहे तो स्क्रीनशॉट भेजें।');}if(!r.ok)throw new Error(d.error||'प्रक्रिया पूरी नहीं हुई (HTTP '+r.status+').');onAuth(d.user);}catch(e){setError(e instanceof Error?e.message:'कनेक्शन में समस्या है।');}finally{setBusy(false);}};
 return <div className="auth-shell"><form className="auth-card" onSubmit={submit}><div className="brand-mark auth-mark"><Sprout size={24}/></div><div className="eyebrow">DIGITAL MANDI OS · SECURE WORKSPACE</div><h1>{mode==='setup'?'अपना मंडी अकाउंट बनाएँ':'वापस स्वागत है'}</h1><p>{mode==='setup'?'पहली बार दुकान और Owner login सेट करें।':'अपने कारोबार में सुरक्षित लॉगिन करें।'}</p>{mode==='setup'&&<><label>दुकान / फर्म का नाम<input required minLength={2} maxLength={100} value={shopName} onChange={e=>setShopName(e.target.value)} placeholder="Balaji Mandi"/></label><label>मालिक का नाम<input required minLength={2} maxLength={80} value={ownerName} onChange={e=>setOwnerName(e.target.value)} placeholder="आपका नाम"/></label><label>मोबाइल (वैकल्पिक)<input value={phone} onChange={e=>setPhone(e.target.value)}/></label></>}<label>ईमेल<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label><label>पासवर्ड<input required type="password" minLength={mode==='setup'?12:1} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==='setup'?'कम से कम 12 अक्षर':'पासवर्ड'}/></label>{mode==='setup'&&<small className="auth-hint">पासवर्ड कम से कम 12 अक्षरों का रखें और सुरक्षित रखें।</small>}{error&&<div className="auth-error">{error}</div>}<button className="btn-primary auth-submit" disabled={busy}>{busy?'कृपया प्रतीक्षा करें…':mode==='setup'?'Owner अकाउंट बनाएँ':'Login करें'}</button><div className="auth-foot"><ShieldCheck size={15}/> सुरक्षित लॉगिन · आपका डेटा आपके मंडी अकाउंट में</div></form></div>;
}
function PartyModule({type}:{type:'farmer'|'miller'}){
 const [rows,setRows]=useState<any[]>([]);const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);const [error,setError]=useState('');const [name,setName]=useState('');const [village,setVillage]=useState('');const [mobile,setMobile]=useState('');const [address,setAddress]=useState('');const [showForm,setShowForm]=useState(false);
 const load=async()=>{setLoading(true);try{const r=await fetch('/api/parties?type='+type);const d=await r.json();if(!r.ok)throw new Error(d.error||'सूची नहीं खुली');setRows(d.parties||[]);setError('');}catch(e){setError(e instanceof Error?e.message:'डेटा लोड नहीं हुआ');}finally{setLoading(false);}};
 useEffect(()=>{load();},[type]);
 const save=async(e:React.FormEvent)=>{e.preventDefault();setSaving(true);setError('');try{const r=await fetch('/api/parties',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type,name,village,mobile,address})});const d=await r.json();if(!r.ok)throw new Error(d.error||'सेव नहीं हुआ');setRows(current=>[d.party,...current]);setName('');setVillage('');setMobile('');setAddress('');setShowForm(false);}catch(e){setError(e instanceof Error?e.message:'सेव नहीं हुआ');}finally{setSaving(false);}};
 return <section className="panel party-panel"><div className="party-head"><div><h2>{type==='farmer'?'किसान सूची':'मिलर सूची'}</h2><p>सुरक्षित D1 database · कुल रिकॉर्ड: {rows.length}</p></div><button className="btn-primary" onClick={()=>setShowForm(v=>!v)}><Plus size={16}/>{type==='farmer'?'किसान जोड़ें':'मिलर जोड़ें'}</button></div>{error&&<div className="auth-error">{error}</div>}{showForm&&<form className="party-form" onSubmit={save}><label>नाम *<input required minLength={2} maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label><label>गाँव / शहर<input value={village} onChange={e=>setVillage(e.target.value)}/></label><label>मोबाइल<input value={mobile} onChange={e=>setMobile(e.target.value)}/></label><label>पता<input value={address} onChange={e=>setAddress(e.target.value)}/></label><div className="party-form-actions"><button type="button" className="btn-secondary" onClick={()=>setShowForm(false)}>रद्द करें</button><button className="btn-primary" disabled={saving}>{saving?'सेव हो रहा है…':'सेव करें'}</button></div></form>}<div className="table-wrap"><table><thead><tr><th>नाम</th><th>गाँव / शहर</th><th>मोबाइल</th><th>ओपनिंग बैलेंस</th><th>जोड़ा गया</th></tr></thead><tbody>{rows.map(p=><tr key={p.id}><td className="party-cell">{p.name}</td><td>{p.village||'—'}</td><td>{p.mobile||'—'}</td><td>{Number(p.opening_balance||0).toLocaleString('en-IN')}</td><td>{p.created_at?new Date(p.created_at).toLocaleDateString('en-IN'):'—'}</td></tr>)}</tbody></table>{loading?<div className="empty">डेटा लोड हो रहा है…</div>:rows.length===0?<div className="empty">अभी कोई रिकॉर्ड नहीं है। ऊपर से पहली एंट्री जोड़ें।</div>:null}</div></section>;
}

function Metric({title,value,change,note,icon,tone}:{title:string;value:string;change:string;note:string;icon:any;tone:string}){return <div className="metric-card"><div className="metric-top"><span>{title}</span><i className={'metric-icon '+tone}>{icon}</i></div><strong>{value}</strong><div className="metric-foot"><b>{change}</b><span>{note}</span></div></div>}
function ActivityRow({icon,title,sub,amount,time,tone}:{icon:any;title:string;sub:string;amount:string;time:string;tone:string}){return <div className="activity-row"><i className={'activity-icon '+tone}>{icon}</i><div className="activity-copy"><b>{title}</b><small>{sub}</small></div><div className="activity-amount"><b>{amount}</b><small>{time}</small></div></div>}
function CropBar({name,amount,percent,color}:{name:string;amount:string;percent:number;color:string}){return <div className="crop-row"><div className="crop-label"><b>{name}</b><span>{amount}</span></div><div className="bar-bg"><i className={color} style={{width:percent+'%'}}/></div></div>}
function Quick({icon,label,onClick}:{icon:any;label:string;onClick:()=>void}){return <button className="quick-item" onClick={onClick}><i>{icon}</i><span>{label}</span><ChevronRight size={15}/></button>}
export default App;
