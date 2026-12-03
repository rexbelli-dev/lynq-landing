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

/* ---------- cart (saved in this browser) ---------- */
let cart={items:{},custom:0,plan:'student_pro'};
try{const c=JSON.parse(localStorage.getItem('lynq_cart')||'null');if(c&&c.items)cart=c}catch(_e){}
if(!cart.plan)cart.plan='student_pro';
const save=()=>{try{localStorage.setItem('lynq_cart',JSON.stringify(cart))}catch(_e){}};
const PLANS=[['student_pro','Basic','For students and young professionals'],['business','Business','For shops, freelancers and small businesses'],['premium','Premium','The most links, custom colors and everything in Business']];
const planAdd=p=>p==='business'?num('plan_business_add'):p==='premium'?num('plan_premium_add'):0;
const planName=p=>(PLANS.find(x=>x[0]===p)||PLANS[0])[1];
const totalQty=()=>cart.custom||Object.values(cart.items).reduce((a,b)=>a+b,0);
let ref={code:'',ok:false,off:0,at:null};
let addr={rc:'',provs:[],cities:[],brgys:[],pCode:'',cCode:''};
const regionCode=()=>$('region').value;

/* ---------- price rules (the server repeats this; it is the final word) ---------- */
const isDavaoCity=c=>{c=String(c||'').toLowerCase();return c.includes('davao city')||c.includes('city of davao')};
function zone(){const rc=regionCode();if(!rc)return '';if(rc==='110000000'&&isDavaoCity($('city').value))return 'davao';return MIND.includes(rc)?'mind':'far'}
function calc(){
  const q=totalQty(),custom=cart.custom>0,unit=(custom?num('custom_price'):num('price'))+planAdd(cart.plan),sub=unit*q;
  const z=zone(),known=!!z;
  let ship=0,disc=0;
  if(z==='davao'){ship=num('ship_davao');if(q>=num('ship_davao_free_qty'))disc=ship}
  else if(z){ship=z==='mind'?num('ship_mindanao'):num('ship_fee');if(q>=num('ship_free_qty'))disc=ship;else if(q>=num('ship_half_qty'))disc=Math.round(ship*num('ship_half_pct')/100)}
  const rd=ref.ok?ref.off:0;
  return{q,custom,unit,sub,ship,disc,rd,known,z,total:Math.max(0,sub+ship-disc-rd)};
}
function rows(c){
  let h=`<div class="sr"><span>Cards (${c.q} &times; ${peso(c.unit)}${cart.plan&&cart.plan!=='student_pro'?', '+planName(cart.plan)+' plan':''})</span><span>${peso(c.sub)}</span></div>`;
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
  $('rules').innerHTML=`<span><b>${peso(num('price'))}</b> per card</span><span>Davao City: <b>${peso(num('ship_davao'))}</b> shipping, <b>free</b> at ${num('ship_davao_free_qty')}+ cards</span><span>Rest of Mindanao: <b>${peso(num('ship_mindanao'))}</b></span><span>Elsewhere: <b>${peso(num('ship_fee'))}</b></span><span><b>${num('ship_half_pct')}% off</b> shipping at ${num('ship_half_qty')}+ cards</span><span><b>Free shipping</b> at ${num('ship_free_qty')}+ cards</span>`;
  document.querySelectorAll('.cmin').forEach(e=>e.textContent=num('custom_min'));
}
function drawGrid(){
  const card=(id,name,desc,img,price,cls,btn)=>`<article class="pc ${cls}"><img src="${esc(img)}" alt="${esc(name)}" loading="lazy"><div class="in"><h3>${esc(name)}</h3><p>${esc(desc)}</p><div class="bt"><span class="price">${peso(price)} <small>each</small></span>${btn}</div></div></article>`;
  $('grid').innerHTML=PRODUCTS.map(p=>card(p.id,p.name,p.desc,p.image,num('price'),'',`<button class="btn pink sm" data-add="${esc(p.id)}" type="button">Add to cart</button>`)).join('')+
   card('custom',CUSTOM.name,CUSTOM.desc+` Minimum ${num('custom_min')} cards.`,CUSTOM.image,num('custom_price'),'custom',`<button class="btn pink sm" data-addc="1" type="button">Design yours</button>`);
}
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2200)}
function add(id){
  if(cart.custom&&!confirm('Your cart has a customized design. Replace it with this card?'))return;
  cart.custom=0;cart.items[id]=Math.min(200,(cart.items[id]||0)+1);save();upd();toast(pname(id)+' added to cart');
}
function addCustom(){
  if(Object.keys(cart.items).length&&!confirm('This replaces the cards in your cart with a customized order. Continue?'))return;
  cart.items={};cart.custom=Math.max(cart.custom,num('custom_min'));save();upd();openCart();
}
function setQty(id,d){
  if(id==='custom'){const n=cart.custom+d;if(n<num('custom_min')){toast('Customized orders start at '+num('custom_min')+' cards');return}cart.custom=Math.min(500,n)}
  else{const n=(cart.items[id]||0)+d;if(n<=0)delete cart.items[id];else cart.items[id]=Math.min(200,n)}
  save();upd();
}
function removeLine(id){if(id==='custom')cart.custom=0;else delete cart.items[id];save();upd()}
function lineList(edit){
  const L=cart.custom?[{id:'custom',name:CUSTOM.name,img:CUSTOM.image,q:cart.custom}]:Object.keys(cart.items).map(id=>({id,name:pname(id),img:pimg(id),q:cart.items[id]}));
  return L.map(l=>`<div class="ln"><img src="${esc(l.img)}" alt=""><div class="nm">${esc(l.name)}<small>${peso((l.id==='custom'?num('custom_price'):num('price'))+planAdd(cart.plan))} each</small></div>${edit?`<div class="step"><button type="button" data-d="-1" data-id="${esc(l.id)}">&minus;</button><span>${l.q}</span><button type="button" data-d="1" data-id="${esc(l.id)}">+</button></div><button class="rm" type="button" data-rm="${esc(l.id)}" aria-label="Remove">&times;</button>`:`<b>&times;${l.q}</b>`}</div>`).join('');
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
  $('planPick').innerHTML=PLANS.map(p=>{const price=(c.custom?num('custom_price'):num('price'))+planAdd(p[0]);return `<label class="plopt${cart.plan===p[0]?' on':''}"><input type="radio" name="plan" value="${p[0]}"${cart.plan===p[0]?' checked':''}><span><b>${p[1]}</b><small>${esc(p[2])}</small></span><em>${peso(price)}</em></label>`}).join('');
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
  const btn=$('placeBtn');btn.disabled=true;btn.textContent='Sending your order...';
  try{
    const proof=await upload('proof',$('proofFile').files[0]);
    const design=c.custom?await upload('design',$('designFile').files[0]):null;
    const items=c.custom?[{id:'custom',name:CUSTOM.name,qty:cart.custom}]:Object.keys(cart.items).map(id=>({id,name:pname(id),qty:cart.items[id]}));
    const{data,error}=await sb.rpc('place_order',{p:{items,is_custom:c.custom,design_path:design,design_notes:$('designNotes').value.trim(),
      full_name:$('name').value.trim(),phone:$('phone').value.trim(),email:em,region_code:regionCode(),region:$('region').selectedOptions[0].textContent,
      province:$('province').value.trim(),city:$('city').value.trim(),barangay:$('brgy').value.trim(),street:$('street').value.trim(),postal_code:zip,
      payment_ref:$('payref').value.trim(),proof_path:proof,plan:cart.plan||'student_pro',referral_code:ref.ok?ref.code:'',referral_applied_at:ref.ok?ref.at:''}});
    if(error)throw new Error(error.message.replace(/^.*?:\s*/,''));
    cart={items:{},custom:0,plan:'student_pro'};save();try{localStorage.removeItem('lynq_ref')}catch(_e){}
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
  else if(t.dataset.d)setQty(t.dataset.id,+t.dataset.d);
  else if(t.dataset.rm)removeLine(t.dataset.rm);
  else if(t.id==='goCheckout')goCheckout();
});
$('cartBtn').onclick=openCart;$('closeCart').onclick=closeCart;$('dim').onclick=closeCart;
$('backShop').onclick=()=>show('vShop');
$('region').onchange=onRegion;$('province').addEventListener('input',onProvince);$('city').addEventListener('input',onCity);
$('zip').addEventListener('input',()=>{$('zip').dataset.auto=''});
$('planPick').addEventListener('change',e=>{if(e.target.name==='plan'){cart.plan=e.target.value;save();drawCheckout();upd()}});
$('refBtn').onclick=applyRef;$('form').addEventListener('submit',place);
picker('designFile','designTxt','designPrev','Choose your design image');picker('proofFile','proofTxt','proofPrev','Upload your payment screenshot');
init();
})();
