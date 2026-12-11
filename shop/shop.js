/* shop/shop.js - the shop logic. You normally do not need to edit this file. */
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const peso=n=>'₱'+Number(n).toLocaleString('en-PH');
const sb=window.supabase.createClient(SHOP.SUPABASE_URL,SHOP.SUPABASE_KEY);
const sbMain=SHOP.SUPABASE_URL===SHOP.MAIN_URL?sb:window.supabase.createClient(SHOP.MAIN_URL,SHOP.MAIN_KEY);   // referral codes live with the cards
let cfg={...SHOP.DEFAULTS};
const MIND=['090000000','100000000','110000000','120000000','160000000','190000000'];
const REGIONS=[['130000000','NCR - National Capital Region'],['140000000','CAR - Cordillera'],['010000000','Region I - Ilocos'],['020000000','Region II - Cagayan Valley'],['030000000','Region III - Central Luzon'],['040000000','Region IV-A - CALABARZON'],['170000000','Region IV-B - MIMAROPA'],['050000000','Region V - Bicol'],['060000000','Region VI - Western Visayas'],['070000000','Region VII - Central Visayas'],['080000000','Region VIII - Eastern Visayas'],['090000000','Region IX - Zamboanga Peninsula'],['100000000','Region X - Northern Mindanao'],['110000000','Region XI - Davao Region'],['120000000','Region XII - SOCCSKSARGEN'],['160000000','Region XIII - Caraga'],['190000000','BARMM - Bangsamoro']];
const num=k=>Number(cfg[k])||0;

/* ---------- cart (saved in this browser) ----------
   items: {"d1|business":2}  = design d1 on the Business plan, 2 cards.   custom: {"premium":3,"student_pro":2} = customized cards per plan. */
let cart={items:{},custom:{},plan:'student_pro'};
try{const c=JSON.parse(localStorage.getItem('lynq_cart')||'null');if(c&&c.items){cart=c;
  /* older carts: one plan for everything */
  if(typeof cart.custom==='number'){const n=cart.custom;cart.custom={};if(n>0)cart.custom[cart.plan||'student_pro']=n}
  if(!cart.custom)cart.custom={};
  Object.keys(cart.items).forEach(k=>{if(k.indexOf('|')<0){cart.items[k+'|'+(cart.plan||'student_pro')]=cart.items[k];delete cart.items[k]}})}}catch(_e){}
if(!cart.plan)cart.plan='student_pro';
const save=()=>{try{localStorage.setItem('lynq_cart',JSON.stringify(cart))}catch(_e){}};
const PLANS=[['student_pro','Basic','For students and young professionals'],['business','Business','For shops, freelancers and small businesses'],['premium','Premium','Two profiles on one card, unlimited links, any color']];
const planAdd=p=>p==='business'?num('plan_business_add'):p==='premium'?num('plan_premium_add'):0;
const planName=p=>(PLANS.find(x=>x[0]===p)||PLANS[0])[1];
/* what each plan includes (same list as inside the LYNQ app): [feature, Basic, Business, Premium] */
const FEATURES=[['Links on your profile','3','6','Unlimited'],['Profiles on one card','1 profile','1 profile','2 profiles'],['Preset and special themes',1,1,1],['Education and work',1,1,1],['Your QR code and share link',1,1,1],['Contact inbox and referral code',1,1,1],['Business mode with prices and photos',0,1,1],['Book or Order button',0,1,1],['Analytics: taps and clicked links',0,1,1],['Any custom color',0,0,1],['Badge on your profile',0,'Business','Premium']];
const customQty=()=>Object.values(cart.custom).reduce((a,b)=>a+b,0);
const isCustom=()=>customQty()>0;
const totalQty=()=>isCustom()?customQty():Object.values(cart.items).reduce((a,b)=>a+b,0);
const baseOf=k=>k.split('|')[0],planOf=k=>k.split('|')[1]||'student_pro';
const unitFor=(custom,plan)=>(custom?num('custom_price'):num('price'))+planAdd(plan);
/* every cart line as {key,id,plan,q,custom} */
const cartLines=()=>isCustom()?Object.keys(cart.custom).filter(p=>cart.custom[p]>0).map(p=>({key:'custom|'+p,id:'custom',plan:p,q:cart.custom[p],custom:true})):Object.keys(cart.items).map(k=>({key:k,id:baseOf(k),plan:planOf(k),q:cart.items[k],custom:false}));
let ref={code:'',ok:false,off:0,at:null};
let addr={rc:'',provs:[],cities:[],brgys:[],pCode:'',cCode:''};
const regionCode=()=>$('region').value;

/* ---------- price rules (the server repeats this; it is the final word) ---------- */
const isDavaoCity=c=>{c=String(c||'').toLowerCase();return c.includes('davao city')||c.includes('city of davao')};
function zone(){const rc=regionCode();if(!rc)return '';if(rc==='110000000'&&isDavaoCity($('city').value))return 'davao';return MIND.includes(rc)?'mind':'far'}
function calc(){
  const q=totalQty(),custom=isCustom(),sub=cartLines().reduce((a,l)=>a+unitFor(l.custom,l.plan)*l.q,0),unit=q?sub/q:0;
  const z=zone(),known=!!z;
  let ship=0,disc=0;
  if(z==='davao'){ship=num('ship_davao');if(q>=num('ship_davao_free_qty'))disc=ship}
  else if(z){ship=z==='mind'?num('ship_mindanao'):num('ship_fee');if(q>=num('ship_free_qty'))disc=ship;else if(q>=num('ship_half_qty'))disc=Math.round(ship*num('ship_half_pct')/100)}
  const rd=ref.ok?ref.off:0;
  return{q,custom,unit,sub,ship,disc,rd,known,z,total:Math.max(0,sub+ship-disc-rd)};
}
function rows(c){
  let h=cartLines().map(l=>`<div class="sr"><span>${esc(l.custom?CUSTOM.name:pname(l.id))} &middot; ${planName(l.plan)} (${l.q} &times; ${peso(unitFor(l.custom,l.plan))})</span><span>${peso(unitFor(l.custom,l.plan)*l.q)}</span></div>`).join('');
  if(!c.known)h+=`<div class="sr"><span>Shipping</span><span>Pick your region</span></div>`;
  else{h+=`<div class="sr"><span>Shipping${c.z==='davao'?' (Davao City)':c.z==='mind'?' (Mindanao)':''}</span><span>${peso(c.ship)}</span></div>`;if(c.disc)h+=`<div class="sr g"><span>${c.disc>=c.ship?'Free shipping':'Shipping discount'}</span><span>-${peso(c.disc)}</span></div>`}
  if(c.rd)h+=`<div class="sr g"><span>Referral code</span><span>-${peso(c.rd)}</span></div>`;
  return h+`<div class="sr t"><span>Total</span><span>${peso(c.total)}</span></div>`;
}
function nudge(c){
  if(c.custom&&c.z!=='davao')return '';
  const q=c.q;
  if(c.z==='davao'){const f=num('ship_davao_free_qty');return q<f?`<div class="nudge">Add ${f-q} more card${f-q>1?'s':''} for free shipping within Davao City.</div>`:''}
  const h=num('ship_half_qty'),f=num('ship_free_qty');
  if(q<h)return `<div class="nudge">Add ${h-q} more card${h-q>1?'s':''} to get ${num('ship_half_pct')}% off shipping.</div>`;
  if(q<f)return `<div class="nudge">Add ${f-q} more card${f-q>1?'s':''} for free shipping.</div>`;
  return '';
}
/* pictures: an old website path (starts with /) is used as is, anything else lives in the shop-media storage */
const mediaUrl=p=>!p?'':(/^(\/|https?:)/.test(p)?p:SHOP.SUPABASE_URL+'/storage/v1/object/public/shop-media/'+p.split('/').map(encodeURIComponent).join('/'));
async function loadCatalog(){
  try{const{data}=await sb.rpc('shop_catalog');
    if(!Array.isArray(data)||!data.length)return false;
    const list=data.filter(x=>!x.is_custom).map(x=>({id:x.id,name:x.name,desc:x.desc||'',image:mediaUrl(x.image_path)}));
    const cu=data.find(x=>x.is_custom);
    PRODUCTS.length=0;list.forEach(x=>PRODUCTS.push(x));
    if(cu){CUSTOM.name=cu.name;CUSTOM.desc=cu.desc||CUSTOM.desc;if(cu.image_path)CUSTOM.image=mediaUrl(cu.image_path)}
    return true}catch(_e){return false}
}
const pname=id=>(PRODUCTS.find(p=>p.id===id)||{name:id}).name;
const pimg=id=>(PRODUCTS.find(p=>p.id===id)||{image:''}).image;

/* ---------- catalog ---------- */
function drawRules(){
  $('rules').innerHTML=`<span><b>${peso(unitFor(false,'student_pro'))}</b> Basic &middot; <b>${peso(unitFor(false,'business'))}</b> Business &middot; <b>${peso(unitFor(false,'premium'))}</b> Premium, per card</span><span>Davao City: <b>${peso(num('ship_davao'))}</b> shipping, <b>free</b> at ${num('ship_davao_free_qty')}+ cards</span><span>Rest of Mindanao: <b>${peso(num('ship_mindanao'))}</b></span><span>Elsewhere: <b>${peso(num('ship_fee'))}</b></span><span><b>${num('ship_half_pct')}% off</b> shipping at ${num('ship_half_qty')}+ cards</span><span><b>Free shipping</b> at ${num('ship_free_qty')}+ cards</span><span><b>QR code</b> printed on the back of every card</span>`;
  document.querySelectorAll('.cmin').forEach(e=>e.textContent=num('custom_min'));
}
function drawPlans(){
  $('planBar').innerHTML=PLANS.map((p,i)=>{const on=cart.plan===p[0],price=unitFor(false,p[0]);
    const f=FEATURES.map(r=>{const v=r[i+1];if(v===0)return `<li class="no"><i>&times;</i>${esc(r[0])}</li>`;return `<li><i>&#10003;</i>${esc(r[0])}${typeof v==='string'?' <b>'+esc(v)+'</b>':''}</li>`}).join('');
    return `<article class="plc${on?' on':''}${p[0]==='premium'?' best':''}">${p[0]==='premium'?'<span class="ribbon">Most complete</span>':''}<h3>${p[1]}</h3><p class="tg">${esc(p[2])}</p><div class="pp">${peso(price)}<small> per card, one time</small></div><ul>${f}</ul><button class="btn ${on?'pink':'ghost'} full" type="button" data-pick="${p[0]}">${on?'&#10003; Selected':'Choose '+p[1]}</button></article>`}).join('');
}
function drawGrid(){
  const pl=cart.plan,pn=planName(pl);
  const card=(id,name,desc,img,price,cls,btn)=>`<article class="pc ${cls}"><img src="${esc(img)}" alt="${esc(name)}" loading="lazy"><div class="in"><h3>${esc(name)}</h3><p>${esc(desc)}</p><div class="bt"><span class="price">${peso(price)} <small>each &middot; ${pn}</small></span>${btn}</div></div></article>`;
  $('grid').innerHTML=PRODUCTS.map(p=>card(p.id,p.name,p.desc,p.image,unitFor(false,pl),'',`<button class="btn pink sm" data-add="${esc(p.id)}" type="button">Add to cart</button>`)).join('')+
   card('custom',CUSTOM.name,CUSTOM.desc+` Minimum ${num('custom_min')} cards in total. Each card can be on a different plan.`,CUSTOM.image,unitFor(true,pl),'custom',`<button class="btn pink sm" data-addc="1" type="button">Design yours</button>`);
  drawPlans();
}
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2200)}
function add(id){
  if(isCustom()&&!confirm('Your cart has a customized design. Replace it with this card?'))return;
  cart.custom={};const k=id+'|'+cart.plan;cart.items[k]=Math.min(200,(cart.items[k]||0)+1);save();upd();toast(pname(id)+' ('+planName(cart.plan)+') added to cart');
}
function addCustom(){
  if(Object.keys(cart.items).length&&!confirm('This replaces the cards in your cart with a customized order. Continue?'))return;
  cart.items={};if(!isCustom())cart.custom={[cart.plan]:num('custom_min')};save();upd();openCart();
}
function setQty(key,d){
  const id=baseOf(key),pl=planOf(key);
  if(id==='custom'){
    const n=(cart.custom[pl]||0)+d,tot=customQty()+d;
    if(d<0&&tot<num('custom_min')){toast('Customized orders need at least '+num('custom_min')+' cards in total. Add cards on another plan first.');return}
    if(n<=0)delete cart.custom[pl];else cart.custom[pl]=Math.min(500,n)}
  else{const n=(cart.items[key]||0)+d;if(n<=0)delete cart.items[key];else cart.items[key]=Math.min(200,n)}
  save();upd();
}
function removeLine(key){
  const id=baseOf(key),pl=planOf(key);
  if(id==='custom'){const rest=customQty()-(cart.custom[pl]||0);if(rest>0&&rest<num('custom_min')){toast('Customized orders need at least '+num('custom_min')+' cards in total. Move these cards to another plan instead.');return}delete cart.custom[pl]}
  else delete cart.items[key];
  save();upd();
}
function setLinePlan(key,np){
  const id=baseOf(key),op=planOf(key);if(np===op)return;
  if(id==='custom'){cart.custom[np]=(cart.custom[np]||0)+(cart.custom[op]||0);delete cart.custom[op]}
  else{const nk=id+'|'+np;cart.items[nk]=Math.min(200,(cart.items[nk]||0)+cart.items[key]);delete cart.items[key]}
  save();upd();
}
const planSel=(l,cls)=>`<select class="lsel ${cls||''}" data-lp="${esc(l.key)}" aria-label="Plan for this card">${PLANS.map(p=>`<option value="${p[0]}"${p[0]===l.plan?' selected':''}>${p[1]} · ${peso(unitFor(l.custom,p[0]))}</option>`).join('')}</select>`;
function lineList(edit){
  const L=cartLines().map(l=>({...l,name:l.custom?CUSTOM.name:pname(l.id),img:l.custom?CUSTOM.image:pimg(l.id)}));
  let h=L.map(l=>`<div class="ln"><img src="${esc(l.img)}" alt=""><div class="nm">${esc(l.name)}<small>${peso(unitFor(l.custom,l.plan))} each</small>${planSel(l)}</div>${edit?`<div class="step"><button type="button" data-d="-1" data-id="${esc(l.key)}">&minus;</button><span>${l.q}</span><button type="button" data-d="1" data-id="${esc(l.key)}">+</button></div><button class="rm" type="button" data-rm="${esc(l.key)}" aria-label="Remove">&times;</button>`:`<b>&times;${l.q}</b>`}</div>`).join('');
  if(isCustom())h+=`<div class="split"><small>Customized cards: at least ${num('custom_min')} in total, and each can be on a different plan. Add cards to a plan:</small><div>${PLANS.map(p=>`<button type="button" class="chipb" data-cadd="${p[0]}">+ ${p[1]}</button>`).join('')}</div></div>`;
  return h;
}
function upd(){
  const q=totalQty();$('cartN').textContent=q;
  $('cartBody').innerHTML=q?lineList(true):'<div class="empty">Your cart is empty.<br>Pick a card design to get started.</div>';
  const c=calc();
  $('cartFoot').innerHTML=q?`<div class="sr"><span>Subtotal</span><span>${peso(c.sub)}</span></div><p class="hint">Shipping is worked out at checkout.</p>${nudge({...c,known:true,z:c.z||'far'})}<button class="btn pink big" id="goCheckout" type="button">Checkout</button>`:'';
  if(!$('vCheckout').hidden)drawCheckout();
}
function openCart(){$('drawer').hidden=false;upd()}
const closeCart=()=>{$('drawer').hidden=true};

/* ---------- views ---------- */
function show(v){['vShop','vCheckout','vDone'].forEach(x=>$(x).hidden=x!==v);window.scrollTo(0,0)}
function goCheckout(){
  if(!totalQty())return;closeCart();show('vCheckout');drawCheckout();if($('ref').value&&!ref.ok)applyRef();
}
function drawCheckout(){
  const c=calc();
  $('lines').innerHTML=lineList(false);
  {const mix={};cartLines().forEach(l=>mix[l.plan]=(mix[l.plan]||0)+l.q);
   $('planPick').innerHTML=PLANS.filter(p=>mix[p[0]]).map(p=>`<div class="plopt on"><span><b>${p[1]} &times; ${mix[p[0]]}</b><small>${esc(p[2])}</small></span><em>${peso(unitFor(c.custom,p[0])*mix[p[0]])}</em></div>`).join('')}
  $('customBox').hidden=!c.custom;
  $('emailLbl').textContent=c.custom?'Email (required for customized orders)':'Email (optional)';
  $('sum').innerHTML=rows(c)+nudge(c);
  $('due').textContent=peso(c.total);
  $('gname').textContent=(cfg.gcash_name?'Account name: '+cfg.gcash_name:'')+(cfg.gcash_number?'  |  '+cfg.gcash_number:'');
  $('qr').src=mediaUrl(cfg.gcash_qr)||SHOP.QR_IMAGE;
}

/* ---------- address (Philippine places load from the PSGC public list; typing still works if it cannot load) ---------- */
const PSGC='https://psgc.gitlab.io/api';
const cache={};
async function psgc(path){
  if(cache[path])return cache[path];
  for(const u of [PSGC+path+'/',PSGC+path+'.json']){
    try{const r=await fetch(u);if(r.ok){const j=await r.json();if(Array.isArray(j)){cache[path]=j;return j}}}catch(_e){}
  }
  return null;
}
const fillList=(id,arr)=>{$(id).innerHTML=(arr||[]).map(x=>`<option value="${esc(x.name)}"></option>`).join('')};
const findBy=(arr,v)=>(arr||[]).find(x=>x.name.toLowerCase()===String(v).trim().toLowerCase());
async function onRegion(){
  const rc=regionCode();addr={rc,provs:[],cities:[],brgys:[],pCode:'',cCode:''};
  ['province','city','brgy'].forEach(i=>$(i).value='');['dlProv','dlCity','dlBrgy'].forEach(i=>$(i).innerHTML='');
  drawCheckout();if(!rc)return;
  const p=await psgc(`/regions/${rc}/provinces`);
  if(regionCode()!==rc)return;
  addr.provs=p||[];fillList('dlProv',addr.provs);
  if(p&&!p.length){ // regions without provinces (NCR): list cities straight away
    const c=await psgc(`/regions/${rc}/cities-municipalities`);if(regionCode()===rc){addr.cities=c||[];fillList('dlCity',addr.cities)}
  }
  $('addrHint').textContent=p===null?'Could not load the places list. Please type your province, city and barangay.':'Pick from the suggestions as you type. If your place is not listed, type it in.';
}
async function onProvince(){
  const m=findBy(addr.provs,$('province').value);addr.pCode=m?m.code:'';
  if(!m)return;
  $('city').value='';$('brgy').value='';$('dlBrgy').innerHTML='';
  const c=await psgc(`/provinces/${m.code}/cities-municipalities`);addr.cities=c||[];fillList('dlCity',addr.cities);
}
async function onCity(){
  const m=findBy(addr.cities,$('city').value);addr.cCode=m?m.code:'';drawCheckout();
  const z=$('zip');const name=$('city').value.toLowerCase();
  if(!z.value||z.dataset.auto){for(const k in SHOP.ZIP){if(name.includes(k)){z.value=SHOP.ZIP[k];z.dataset.auto=1;break}}}
  if(!m)return;
  $('brgy').value='';
  const b=await psgc(`/cities-municipalities/${m.code}/barangays`);addr.brgys=b||[];fillList('dlBrgy',addr.brgys);
}

/* ---------- referral ---------- */
async function applyRef(){
  const code=$('ref').value.trim().toUpperCase();
  if(!code){ref={code:'',ok:false,off:0,at:null};$('refMsg').textContent='';$('refMsg').className='hint';drawCheckout();return}
  $('refBtn').disabled=true;
  try{const{data,error}=await sbMain.rpc('check_referral',{p_code:code});if(error)throw error;
    if(data&&data.ok){ref={code,ok:true,off:Number(data.off)||num('referral_off'),at:new Date().toISOString()};$('refMsg').textContent='Code applied. '+peso(ref.off)+' off your order.';$('refMsg').className='hint ok'}
    else{ref={code:'',ok:false,off:0,at:null};$('refMsg').textContent='That code was not found. Please check it and try again.';$('refMsg').className='hint no'}
  }catch(_e){$('refMsg').textContent='Could not check the code right now. Please try again.';$('refMsg').className='hint no'}
  $('refBtn').disabled=false;drawCheckout();
}

/* ---------- images ---------- */
function shrink(file,max=1600){
  return new Promise((res,rej)=>{
    const img=new Image(),u=URL.createObjectURL(file);
    img.onload=()=>{let w=img.width,h=img.height;const s=Math.min(1,max/Math.max(w,h));w=Math.round(w*s);h=Math.round(h*s);
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(img,0,0,w,h);
      cv.toBlob(b=>{URL.revokeObjectURL(u);b?res(b):rej(new Error('image'))},'image/jpeg',.85)};
    img.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('Could not read that image.'))};img.src=u;
  });
}
async function upload(kind,file){
  const blob=await shrink(file);
  const path=`${kind}/${Date.now()}-${Math.random().toString(36).slice(2,10)}.jpg`;
  const{error}=await sb.storage.from('order-files').upload(path,blob,{contentType:'image/jpeg'});
  if(error)throw new Error('Could not upload your '+(kind==='proof'?'payment screenshot':'design')+'. Please try again.');
  return path;
}
function picker(inputId,txtId,prevId,label){
  $(inputId).addEventListener('change',e=>{
    const f=e.target.files[0],p=$(prevId),t=$(txtId);
    if(!f){p.hidden=true;t.textContent=label;t.parentNode.classList.remove('has');return}
    if(f.size>15*1024*1024){toast('That image is too large (max 15 MB).');e.target.value='';return}
    p.src=URL.createObjectURL(f);p.hidden=false;t.textContent=f.name;t.parentNode.classList.add('has');
  });
}

/* ---------- place the order ---------- */
async function place(e){
  e.preventDefault();const err=$('err');err.textContent='';
  document.querySelectorAll('.bad').forEach(x=>x.classList.remove('bad'));
  const c=calc(),bad=(id,m)=>{$(id).classList.add('bad');$(id).focus();err.textContent=m;return false};
  if(!c.q)return bad('name','Your cart is empty.');
  if(c.custom&&c.q<num('custom_min'))return err.textContent='Customized orders need at least '+num('custom_min')+' cards.';
  if($('name').value.trim().length<2)return bad('name','Please enter your full name.');
  if($('phone').value.replace(/\D/g,'').length<10)return bad('phone','Please enter a valid mobile number.');
  const em=$('email').value.trim();
  if((c.custom||em)&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return bad('email',c.custom?'Please enter your email so we can talk about your design.':'That email does not look right.');
  if(!regionCode())return bad('region','Please choose your region.');
  if(!$('city').value.trim())return bad('city','Please enter your city or municipality.');
  if($('street').value.trim().length<3)return bad('street','Please enter your street address.');
  const zip=$('zip').value.trim();if(zip&&!/^\d{4}$/.test(zip))return bad('zip','Postal codes have 4 digits.');
  if(c.custom&&!$('designFile').files[0])return err.textContent='Please upload your design image.';
  if(!$('proofFile').files[0])return err.textContent='Please upload your GCash payment screenshot.';
  if(!$('agree').checked){$('agreeBox').classList.add('bad');$('agreeBox').scrollIntoView({block:'center'});return err.textContent='Please tick the box to agree to the Terms and Privacy Policy.'}
  const btn=$('placeBtn');btn.disabled=true;btn.textContent='Sending your order...';
  try{
    const proof=await upload('proof',$('proofFile').files[0]);
    const design=c.custom?await upload('design',$('designFile').files[0]):null;
    const items=cartLines().map(l=>({id:l.id,name:l.custom?CUSTOM.name:pname(l.id),qty:l.q,plan:l.plan}));
    const{data,error}=await sb.rpc('place_order',{p:{items,is_custom:c.custom,design_path:design,design_notes:$('designNotes').value.trim(),
      full_name:$('name').value.trim(),phone:$('phone').value.trim(),email:em,region_code:regionCode(),region:$('region').selectedOptions[0].textContent,
      province:$('province').value.trim(),city:$('city').value.trim(),barangay:$('brgy').value.trim(),street:$('street').value.trim(),postal_code:zip,
      payment_ref:$('payref').value.trim(),proof_path:proof,plan:(items.length&&items.every(x=>x.plan===items[0].plan))?items[0].plan:'mixed',referral_code:ref.ok?ref.code:'',referral_applied_at:ref.ok?ref.at:''}});
    if(error)throw new Error(error.message.replace(/^.*?:\s*/,''));
    cart={items:{},custom:{},plan:'student_pro'};save();try{localStorage.removeItem('lynq_ref')}catch(_e){}
    $('doneNo').textContent=data.order_no;$('doneTotal').textContent=peso(data.total);$('doneCustom').hidden=!c.custom;
    $('doneSum').innerHTML=rows({q:data.qty,unit:data.subtotal/data.qty,sub:data.subtotal,known:true,z:data.zone,ship:data.shipping,disc:data.shipping_discount,rd:data.referral_discount,total:data.total});
    $('doneMsg').href=SHOP.CONTACT_URL;upd();show('vDone');
  }catch(ex){err.textContent=ex.message||'Something went wrong. Please try again.';btn.disabled=false;btn.textContent='Place order'}
}

/* ---------- start ---------- */
async function init(){
  $('region').innerHTML='<option value="">Choose your region</option>'+REGIONS.map(r=>`<option value="${r[0]}">${esc(r[1])}</option>`).join('');
  drawRules();drawGrid();upd();
  try{const{data}=await sb.rpc('shop_config');if(data){Object.keys(data).forEach(k=>cfg[k]=data[k]);drawRules();drawGrid();upd()}}catch(_e){}
  if(await loadCatalog()){drawGrid();upd()}
  const q=new URLSearchParams(location.search).get('ref');let code=q;
  try{if(q)localStorage.setItem('lynq_ref',q);else code=localStorage.getItem('lynq_ref')}catch(_e){}
  if(code){$('ref').value=String(code).toUpperCase().slice(0,12)}
  if(location.hash==='#checkout'&&totalQty())goCheckout();
}
document.addEventListener('click',e=>{
  const t=e.target.closest('button,[data-add]');if(!t)return;
  if(t.dataset.add)add(t.dataset.add);
  else if(t.dataset.addc)addCustom();
  else if(t.dataset.pick){cart.plan=t.dataset.pick;save();drawGrid();toast(planName(cart.plan)+' plan selected. New cards you add use it.')}
  else if(t.dataset.cadd){cart.custom[t.dataset.cadd]=(cart.custom[t.dataset.cadd]||0)+1;save();upd()}
  else if(t.dataset.d)setQty(t.dataset.id,+t.dataset.d);
  else if(t.dataset.rm)removeLine(t.dataset.rm);
  else if(t.id==='goCheckout')goCheckout();
});
$('cartBtn').onclick=openCart;$('closeCart').onclick=closeCart;$('dim').onclick=closeCart;
$('backShop').onclick=()=>show('vShop');
$('region').onchange=onRegion;$('province').addEventListener('input',onProvince);$('city').addEventListener('input',onCity);
$('zip').addEventListener('input',()=>{$('zip').dataset.auto=''});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.lp){setLinePlan(t.dataset.lp,t.value)}});
$('refBtn').onclick=applyRef;$('form').addEventListener('submit',place);
picker('designFile','designTxt','designPrev','Choose your design image');picker('proofFile','proofTxt','proofPrev','Upload your payment screenshot');
init();
})();
