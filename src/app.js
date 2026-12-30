/* =========================================================
   SOOMER — App core: utils, state, icons, shell, router
   ========================================================= */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const FA='۰۱۲۳۴۵۶۷۸۹';
const fa=v=>IS_EN?String(v):String(v).replace(/\d/g,d=>FA[d]);
const toEn=s=>String(s||'').replace(/[۰-۹]/g,d=>FA.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const nf=new Intl.NumberFormat(IS_EN?'en-US':'fa-IR');
const money=n=>`${nf.format(Math.round(n))} <small>${IS_EN?'Toman':'تومان'}</small>`;
const moneyT=n=>`${nf.format(Math.round(n))} ${IS_EN?'Toman':'تومان'}`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[‌\s]+/g,' ').trim().toLowerCase();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const byId=id=>PRODUCTS.find(p=>p.id===id);
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const dimsText=p=>ART.is3D(p)?`ارتفاع ${fa(p.h)} سانتی‌متر`:`${fa(p.w)} × ${fa(p.h)} سانتی‌متر`;
const priceWithFrame=(p,frame)=>{const f=FRAMES.find(x=>x.id===frame);return Math.round(p.price*(1+(f?f.add:0))/10000)*10000};

/* ---------- Telegram: the single contact channel ---------- */
const TG={id:'m_banihosseini',url:'https://t.me/m_banihosseini'};
const tgLink=text=>TG.url+(text?'?text='+encodeURIComponent(text):'');
function tgSend(text){try{navigator.clipboard&&navigator.clipboard.writeText(text).catch(()=>{})}catch(e){}let w=null;try{w=window.open(tgLink(text),'_blank');if(w)w.opener=null}catch(e){}if(!w){try{location.href=tgLink(text)}catch(e){}}}
const tgBtn=(msg,label='ارسال در تلگرام',cls='btn btn-tg')=>`<button type="button" class="${cls}" data-act="tg" data-msg="${esc(msg)}">${icon('telegram')}${label}</button>`;

/* ---------- persistent state ---------- */
const store={get(k,d){try{const v=localStorage.getItem('soomer.'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('soomer.'+k,JSON.stringify(v))}catch(e){}}};
const S={cart:(store.get('cart',[])||[]).filter(x=>x&&byId(x.id)).map(x=>({key:x.key||x.id+'|'+(x.frame||'none'),id:x.id,frame:x.frame||'none',qty:Math.max(1,+(x.qty||x.q)||1)})),wish:store.get('wish',[]),orders:store.get('orders',[]),reqs:store.get('reqs',[]),user:store.get('user',null),coupon:store.get('coupon',null),roomView:store.get('roomView',false)};
const save=k=>store.set(k,S[k]);

/* ---------- site settings ----------
   formKey: a free Web3Forms access key (web3forms.com → enter the studio's email).
            When set, every request/order is emailed to the studio automatically and the
            customer is told "we'll call / message you". Empty = the customer sends it via Telegram.
   phone:   optional studio phone (e.g. '+989121234567') to show a "call Soomer" button. */
const CONFIG={formKey:'',phone:''};
const TYPE_T={custom:'سفارش اختصاصی',consult:'مشاوره',collab:'همکاری',order:'سفارش خرید'};

/* ---------- backend hooks ---------- */
const API={
  async submitRequest(type,data){let sent=false;
    if(CONFIG.formKey){try{const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:CONFIG.formKey,subject:`سومر · ${TYPE_T[type]||type} · ${data.code||''}`,from_name:'Soomer website',...data})});const j=await r.json();sent=!!j.success}catch(e){sent=false}}
    else await wait(600);
    S.reqs.unshift({code:data.code,type,date:Date.now(),sent});S.reqs=S.reqs.slice(0,20);save('reqs');return {ok:true,sent}},
  async placeOrder(order){await wait(700);const code=genCode('SM');S.orders.unshift({...order,code,date:Date.now(),stage:1});save('orders');return {ok:true,code}},
  async subscribe(email){await wait(500);return {ok:true}},
};
function genCode(prefix){return `${prefix}-${String(Date.now()).slice(-5)}${Math.floor(Math.random()*9)}`}

/* ---------- icons ---------- */
const ICONS={
moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',sunrise:'<path d="M12 3v6M8.5 6.5 12 3l3.5 3.5M4.9 11.9l1.4 1.4M19.1 11.9l-1.4 1.4M2.5 18h2M19.5 18h2M2.5 21.5h19M16 18a4 4 0 0 0-8 0"/>',sunset:'<path d="M12 9V3M8.5 5.5 12 9l3.5-3.5M4.9 11.9l1.4 1.4M19.1 11.9l-1.4 1.4M2.5 18h2M19.5 18h2M2.5 21.5h19M16 18a4 4 0 0 0-8 0"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',bag:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',arrow:'<path d="M19 12H5M11 6l-6 6 6 6"/>',arrowR:'<path d="M5 12h14M13 6l6 6-6 6"/>',chev:'<path d="m6 9 6 6 6-6"/>',chevL:'<path d="m15 6-6 6 6 6"/>',chevR:'<path d="m9 6 6 6-6 6"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
close:'<path d="M6 6l12 12M18 6 6 18"/>',menu:'<path d="M4 7h16M4 12h16M4 17h10"/>',filter:'<path d="M4 6h16M7 12h10M10 18h4"/>',sort:'<path d="M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3"/>',
upload:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M5 16v3a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3"/>',check:'<path d="M5 12l5 5L20 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',home:'<path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-5h4v5"/>',grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
brush:'<path d="M18 3l3 3-9 9-3-3z"/><path d="M9 12c-3 0-5 2-5 5 0 1.5-1 3-1 3s4 0 6-1.5 2-3.5 2-4.5"/>',pen:'<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',layers:'<path d="M12 3 3 8l9 5 9-5z"/><path d="m3 13 9 5 9-5"/>',
cube:'<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/>',vase:'<path d="M9 3h6M10 3v3c-3 2-5 5-5 9a5 5 0 0 0 5 5h4a5 5 0 0 0 5-5c0-4-2-7-5-9V3"/>',
sofa:'<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z"/><path d="M5 17v2M19 17v2"/>',desk:'<path d="M3 8h18M5 8v11M19 8v11M5 13h6"/><rect x="8" y="3" width="8" height="5" rx="1"/>',
cup:'<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3v3M12 3v3"/>',building:'<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/>',
chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',truck:'<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',shield:'<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
box:'<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',ruler:'<rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 8v3M11 8v4M15 8v3M19 8v2"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
zoom:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>',frame:'<rect x="3" y="3" width="18" height="18" rx="1"/><rect x="7" y="7" width="10" height="10"/>',image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5L5 20"/>',
room:'<path d="M3 20h18M5 20V6h14v14"/><rect x="9" y="8" width="6" height="5"/><path d="M7 20v-3h10v3"/>',phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
calendar:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
pin:'<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',sparkle:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',logout:'<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
hand:'<path d="m3 11 4-4 5 3 5-3 4 4-9 8z"/><path d="m9 13 2 2M12 12l2 2"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16v.01"/>',tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>',telegram:'<path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/>',linkedin:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
whatsapp:'<path d="M4 20l1.3-4A8 8 0 1 1 8 19z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'
};
const FLIP={arrow:'arrowR',arrowR:'arrow',chevL:'chevR',chevR:'chevL'};
const icon=(n,cls='')=>{if(IS_EN&&FLIP[n])n=FLIP[n];return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true">${ICONS[n]||''}</svg>`};
const AR=icon('arrow','ar');

/* ---------- toasts ---------- */
function toast(msg,o={}){
  const el=document.createElement('div');el.className='toast'+(o.type==='err'?' err':'');el.setAttribute('role','status');
  el.innerHTML=`<div class="ti">${icon(o.type==='err'?'alert':'check')}</div><span>${msg}</span>${o.link?`<a href="${o.link.href}">${o.link.t}</a>`:''}`;
  $('#toasts').appendChild(el);setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),320)},o.ms||3200);
}

/* ---------- shell ---------- */
function shell(){
  const catLinks=Object.entries(CATS).map(([k,c])=>{const p=PRODUCTS.filter(x=>x.cat===k).sort((a,b)=>b.pop-a.pop)[0];return `<a class="mega-cat" href="#/c/${k}"><div class="art-frame">${ART.svg(p)}</div><b>${c.t}</b><span>${c.sub}</span></a>`}).join('');
  return `
<a class="skip" href="#app">پرش به محتوا</a>
<div class="ld" id="intro" aria-hidden="true"><div class="ld-in">${ART.lockup()}<div class="ld-bar"><i></i><i></i><i></i></div></div></div>
<div class="curtain" id="curtain" aria-hidden="true">${ART.logo()}</div>
<div class="sprog" id="sprog" aria-hidden="true"></div>
<a class="tg-fab" href="${TG.url}" target="_blank" rel="noopener" aria-label="پیام به سومر در تلگرام">${icon('telegram')}<span>پیام در تلگرام</span></a>
${ART.DEFS}
<header class="hdr" id="hdr"><div class="wrap hdr-in">
  <button class="icon-btn menu-btn" data-act="menu" aria-label="منو">${icon('menu')}</button>
  <a class="brand" href="#/" aria-label="استودیو هنر سومر - خانه">${ART.logo()}${ART.wordmark()}</a>
  <nav class="nav" aria-label="منوی اصلی">
    <div class="has-mega"><button aria-expanded="false" data-act="mega" data-nav="shop">فروشگاه ${icon('chev')}</button>
      <div class="mega"><div class="wrap mega-in">${catLinks}
        <div class="mega-side"><h4>انتخاب براساس فضا</h4>${Object.entries(SPACES).map(([k,s])=>`<a href="#/space/${k}">${s.t}${icon('arrow')}</a>`).join('')}<a href="#/shop" style="margin-top:6px;background:var(--ink);color:#fff">همه‌ی آثار${icon('arrow')}</a></div>
      </div></div></div>
    <a href="#/custom" data-nav="custom">سفارش اختصاصی</a>
    <a href="#/consult" data-nav="consult">مشاوره</a>
    <a href="#/projects" data-nav="projects">پروژه‌ها</a>
    <a href="#/about" data-nav="about">درباره</a>
  </nav>
  <div class="hdr-tools">
    <button class="icon-btn" data-act="search" aria-label="جست‌وجو">${icon('search')}</button>
    <button class="icon-btn theme-btn" data-act="theme" aria-label="تغییر حالت روشن و تیره">${icon('moon','i-moon')}${icon('sun','i-sun')}</button>
    <button class="lang" data-act="lang" aria-label="${IS_EN?'فارسی':'English'}" data-keep><span class="${IS_EN?'':'on'}">فا</span><span class="${IS_EN?'on':''}">EN</span><i aria-hidden="true"></i></button>
    <a class="icon-btn hide-m" href="#/wishlist" aria-label="علاقه‌مندی‌ها">${icon('heart')}<span class="count" data-count="wish"></span></a>
    <button class="icon-btn" data-act="cart" aria-label="سبد خرید">${icon('bag')}<span class="count" data-count="cart"></span></button>
  </div>
</div></header>

<main id="app" tabindex="-1"></main>

<footer class="ftr ftr2"><div class="wrap">
  <div class="ftr-head">
    <div class="ftr-id"><a class="brand ftr-brand" href="#/" aria-label="استودیو هنر سومر">${ART.lockup()}</a><p class="ftr-about">جایی که هنر به فضا جان می‌دهد.</p></div>
    <a class="tg-pill" href="${TG.url}" target="_blank" rel="noopener">${icon('telegram')}<span><b>پیام در تلگرام</b><small dir="ltr">@${TG.id}</small></span></a>
  </div>
  <div class="ftr-cols">
    <div class="fcol"><button type="button" class="fcol-h" data-act="fcol" aria-expanded="false">فروشگاه<i aria-hidden="true"></i></button><ul>${Object.entries(CATS).map(([k,c])=>`<li><a href="#/c/${k}">${c.t}</a></li>`).join('')}</ul></div>
    <div class="fcol"><button type="button" class="fcol-h" data-act="fcol" aria-expanded="false">خدمات<i aria-hidden="true"></i></button><ul><li><a href="#/custom">سفارش اختصاصی</a></li><li><a href="#/consult">مشاوره‌ی انتخاب اثر</a></li><li><a href="#/space/home">انتخاب براساس فضا</a></li><li><a href="#/projects">پروژه‌های تجاری</a></li></ul></div>
    <div class="fcol"><button type="button" class="fcol-h" data-act="fcol" aria-expanded="false">سومر<i aria-hidden="true"></i></button><ul><li><a href="#/about">درباره ما</a></li><li><a href="#/collab">همکاری با ما</a></li><li><a href="#/faq">پرسش‌های متداول</a></li><li><a href="#/wishlist">علاقه‌مندی‌ها</a></li></ul></div>
  </div>
  <div class="ftr-bot"><span>© ${YR()} استودیو هنر سومر</span><nav><a href="#/faq">قوانین و مقررات</a><a href="#/faq">حریم خصوصی</a></nav></div>
  <div class="ftr-mark" aria-hidden="true">${ART.logo()}</div>
</div></footer>

<nav class="bbar" aria-label="ناوبری موبایل"><i class="bb-ind" aria-hidden="true"></i>
  <a href="#/" data-bnav="home"><span class="bi">${icon('home')}</span><span class="bl">خانه</span></a>
  <a href="#/shop" data-bnav="shop"><span class="bi">${icon('grid')}</span><span class="bl">فروشگاه</span></a>
  <a href="#/custom" data-bnav="custom"><span class="bi">${icon('brush')}</span><span class="bl">سفارش</span></a>
  <a href="#/cart" data-bnav="cart"><span class="bi">${icon('bag')}<span class="count" data-count="cart"></span></span><span class="bl">سبد</span></a>
  <a href="#/wishlist" data-bnav="wishlist"><span class="bi">${icon('heart')}<span class="count" data-count="wish"></span></span><span class="bl">علاقه‌مندی</span></a>
</nav>

<div class="drawer" id="menuDrawer" aria-hidden="true"><div class="scrim" data-act="close-drawers"></div><aside class="panel" role="dialog" aria-label="منو">
  <div class="panel-hd"><a class="brand" href="#/" aria-label="استودیو هنر سومر">${ART.logo()}${ART.wordmark()}</a><button class="icon-btn" data-act="close-drawers" aria-label="بستن">${icon('close')}</button></div>
  <div class="panel-bd mnav"><div class="mlang"><span>${icon('moon')}حالت تیره</span><button class="tswitch" data-act="theme" role="switch" aria-label="حالت تیره"><i></i></button></div><div class="mlang"><span>${icon('globe')}زبان</span><button class="lang" data-act="lang" aria-label="${IS_EN?'فارسی':'English'}" data-keep><span class="${IS_EN?'':'on'}">فا</span><span class="${IS_EN?'on':''}">EN</span><i aria-hidden="true"></i></button></div><div class="sub">${Object.entries(CATS).map(([k,c])=>`<a href="#/c/${k}">${c.t}</a>`).join('')}</div>
    <a href="#/shop">همه‌ی آثار${icon('arrow')}</a><a href="#/space/home">انتخاب براساس فضا${icon('arrow')}</a><a href="#/custom">سفارش اختصاصی${icon('arrow')}</a><a href="#/consult">مشاوره‌ی رایگان${icon('arrow')}</a><a href="#/projects">پروژه‌های تجاری${icon('arrow')}</a><a href="#/wishlist">علاقه‌مندی‌ها${icon('arrow')}</a><a href="#/collab">همکاری با ما${icon('arrow')}</a><a href="#/about">درباره سومر${icon('arrow')}</a><a href="#/faq">پرسش‌های متداول${icon('arrow')}</a></div>
  <div class="panel-ft"><a class="btn btn-consult btn-block" href="#/consult">${icon('chat')}مشاوره‌ی رایگان انتخاب اثر</a></div>
</aside></div>

<div class="drawer left" id="cartDrawer" aria-hidden="true"><div class="scrim" data-act="close-drawers"></div><aside class="panel" role="dialog" aria-label="سبد خرید"><div class="panel-hd"><h3>سبد خرید</h3><button class="icon-btn" data-act="close-drawers" aria-label="بستن">${icon('close')}</button></div><div class="panel-bd mini-cart" id="miniCart"></div><div class="panel-ft" id="miniCartFt"></div></aside></div>

<div class="search" id="search" aria-hidden="true"><div class="scrim" data-act="close-search"></div><div class="box" role="dialog" aria-label="جست‌وجو"><div class="wrap">
  <div class="bar">${icon('search')}<input id="q" type="search" placeholder="جست‌وجو در آثار، سبک‌ها و فضاها…" autocomplete="off" aria-label="جست‌وجو"><button class="icon-btn" data-act="close-search" aria-label="بستن">${icon('close')}</button></div>
  <div class="res" id="qres"></div></div></div></div>

<div class="modal" id="modal" aria-hidden="true"><div class="scrim" data-act="close-modal"></div><div class="box" role="dialog" aria-modal="true"><button class="icon-btn x" data-act="close-modal" aria-label="بستن">${icon('close')}</button><div id="modalBody"></div></div></div>
<div class="toasts" id="toasts" aria-live="polite"></div>`;
}

/* ---------- counters ---------- */
function updateCounts(bump){
  const c=S.cart.reduce((a,i)=>a+i.qty,0),w=S.wish.length;
  $$('[data-count=cart]').forEach(el=>{el.textContent=fa(c);el.classList.toggle('on',c>0);if(bump==='cart'){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}});
  $$('[data-count=wish]').forEach(el=>{el.textContent=fa(w);el.classList.toggle('on',w>0);if(bump==='wish'){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}});
}

/* ---------- overlays ---------- */
let lastFocus=null;
function openLayer(el){lastFocus=document.activeElement;el.classList.add('open');el.setAttribute('aria-hidden','false');document.body.classList.add('lock');setTimeout(()=>{const f=el.querySelector('input,button:not(.scrim),a');f&&f.focus()},60)}
function closeLayers(){$$('.drawer.open,.search.open,.modal.open').forEach(el=>{el.classList.remove('open');el.setAttribute('aria-hidden','true')});closeSheet();document.body.classList.remove('lock');lastFocus&&lastFocus.focus&&lastFocus.focus({preventScroll:true})}
function modal(html){$('#modalBody').innerHTML=html;openLayer($('#modal'))}
function closeSheet(){const f=$('.filters.open');if(f){f.classList.remove('open');$('.sheet-scrim')?.classList.remove('on');document.body.classList.remove('lock')}}

/* ---------- cart ---------- */
function cartLines(){return S.cart.map(i=>{const p=byId(i.id);return p?{...i,p,unit:priceWithFrame(p,i.frame)}:null}).filter(Boolean)}
function cartTotals(){const lines=cartLines();const sub=lines.reduce((a,l)=>a+l.unit*l.qty,0);const c=S.coupon&&COUPONS[S.coupon];const disc=c?Math.round(sub*c.pct/100):0;return {lines,sub,disc,total:sub-disc}}
function addToCart(id,frame='none',o={}){
  const p=byId(id);if(!p)return false;
  if(p.stock<=0){toast('این اثر فعلاً ناموجود است.',{type:'err'});return false}
  const key=id+'|'+frame;const ex=S.cart.find(i=>i.key===key);
  const inCart=S.cart.filter(i=>i.id===id).reduce((a,i)=>a+i.qty,0);
  if(inCart>=p.stock){toast(p.kind==='original'?'این اثر تک‌نسخه است و در سبد شما قرار دارد.':'به سقف موجودی این اثر رسیده‌اید.',{type:'err',link:{href:'#/cart',t:'سبد'}});return false}
  if(ex)ex.qty++;else S.cart.push({key,id,frame,qty:1});
  save('cart');updateCounts('cart');
  if(o.drawer){renderMiniCart();openLayer($('#cartDrawer'))}else toast(`«${p.t}» به سبد اضافه شد.`,{link:{href:'#/cart',t:'مشاهده‌ی سبد'}});
  return true;
}
function setQty(key,d){const i=S.cart.find(x=>x.key===key);if(!i)return;const p=byId(i.id);const total=S.cart.filter(x=>x.id===i.id).reduce((a,x)=>a+x.qty,0);if(d>0&&total>=p.stock){toast('به سقف موجودی این اثر رسیده‌اید.',{type:'err'});return}i.qty+=d;if(i.qty<=0)S.cart=S.cart.filter(x=>x.key!==key);save('cart');updateCounts()}
function removeLine(key){S.cart=S.cart.filter(x=>x.key!==key);save('cart');updateCounts()}
function renderMiniCart(){
  const {lines,sub}=cartTotals();
  $('#miniCart').innerHTML=lines.length?lines.map(l=>`<div class="citem"><a class="art-frame" href="#/p/${l.p.id}">${ART.matted(l.p,l.frame)}</a><div><b>${l.p.t}</b><small>${dimsText(l.p)} · ${FRAMES.find(f=>f.id===l.frame).t}${l.qty>1?` · ${fa(l.qty)} عدد`:''}</small><div class="pr">${money(l.unit*l.qty)}</div><button class="rm" data-act="rm-mini" data-key="${l.key}" style="margin-top:6px">${icon('trash')}حذف</button></div></div>`).join('')
   :`<div class="empty" style="margin-top:20px">${icon('bag','ill')}<h3>سبد شما خالی است</h3><p>هنوز اثری انتخاب نکرده‌اید.</p><div class="btns"><a class="btn btn-buy" href="#/shop">دیدن آثار</a></div></div>`;
  $('#miniCartFt').innerHTML=lines.length?`<div class="sumrow tot" style="border:0;margin:0;padding-top:0"><span>جمع</span><span>${money(sub)}</span></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><a class="btn btn-soft" href="#/cart">مشاهده‌ی سبد</a><a class="btn btn-buy" href="#/checkout">تکمیل خرید</a></div>`:'';
}
function toggleWish(id,btn){
  const i=S.wish.indexOf(id);if(i>-1)S.wish.splice(i,1);else S.wish.push(id);save('wish');updateCounts('wish');
  const on=S.wish.includes(id);$$(`[data-act=wish][data-id="${id}"]`).forEach(b=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  toast(on?'به علاقه‌مندی‌ها اضافه شد.':'از علاقه‌مندی‌ها حذف شد.',on?{link:{href:'#/wishlist',t:'مشاهده'}}:{});
}

/* ---------- search ---------- */
function runSearch(q){
  const el=$('#qres');const n=norm(q);
  if(!n){el.innerHTML=`<h4>جست‌وجوهای پرطرفدار</h4><div class="chips">${['کالیگرافی','آبستره','میکس مدیا','مجسمه','مینیمال','هتل','طلایی'].map(t=>`<button class="chip" data-act="qset" data-q="${t}">${t}</button>`).join('')}</div>
    <h4 style="margin-top:26px">دسته‌بندی‌ها</h4><div class="chips">${Object.entries(CATS).map(([k,c])=>`<a class="chip" href="#/c/${k}">${c.t}</a>`).join('')}${Object.entries(SPACES).map(([k,s])=>`<a class="chip" href="#/space/${k}">${icon('room').replace('<svg','<svg style="width:16px;height:16px"')}${s.t}</a>`).join('')}</div>`;return}
  const hit=p=>{const h=[p.t,p.style,CATS[p.cat].t,p.tech,p.mat,p.colors.map(c=>COLORS[c].t).join(' '),p.spaces.map(s=>SPACES[s].t).join(' '),p.desc].join(' ');return norm(h).includes(n)||(IS_EN&&norm(T(h)).includes(n))};
  const res=PRODUCTS.filter(hit).slice(0,8);
  const cats=Object.entries(CATS).filter(([k,c])=>norm(c.t).includes(n)||(IS_EN&&norm(T(c.t)).includes(n))),sps=Object.entries(SPACES).filter(([k,s])=>norm(s.t).includes(n)||(IS_EN&&norm(T(s.t)).includes(n)));
  el.innerHTML=(cats.length||sps.length?`<h4>دسته‌ها و فضاها</h4><div class="chips" style="margin-bottom:22px">${cats.map(([k,c])=>`<a class="chip" href="#/c/${k}">${c.t}</a>`).join('')}${sps.map(([k,s])=>`<a class="chip" href="#/space/${k}">${s.t}</a>`).join('')}</div>`:'')+
   (res.length?`<h4>${fa(res.length)} اثر پیدا شد</h4><div class="sres">${res.map(p=>`<a class="mini" href="#/p/${p.id}"><div class="art-frame">${ART.svg(p)}</div><div><b>${p.t}</b><span>${CATS[p.cat].t} · ${p.style}</span><div class="price" style="font-size:14px;margin-top:4px">${money(p.price)}</div></div></a>`).join('')}</div>`
   :`<div class="empty" style="padding:30px">${icon('search','ill')}<h3>نتیجه‌ای برای «${esc(q)}» پیدا نشد</h3><p>اثر مورد نظرتان را پیدا نکردید؟ آن را برایتان می‌سازیم.</p><div class="btns"><a class="btn btn-custom" href="#/custom">سفارش اختصاصی</a><a class="btn btn-consult" href="#/consult">مشاوره</a></div></div>`);
}

/* ---------- reveal on scroll ---------- */
let io;
function observe(root=document){
  if(!('IntersectionObserver' in window)||REDUCED){$$('.reveal,.reveal-img,[data-split]',root).forEach(e=>e.classList.add('in'));return}
  io=io||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const el=e.target;el.classList.add('in');io.unobserve(el);setTimeout(()=>el.style.setProperty('--d','0ms'),1500)}}),{rootMargin:'0px 0px -6% 0px',threshold:0});
  $$('.reveal:not(.in),.reveal-img:not(.in),[data-split]:not(.in)',root).forEach(e=>io.observe(e));
}

/* ---------- router ---------- */
const ROUTES=[];
const route=(re,fn)=>ROUTES.push([re,fn]);
let current='',booted=false;
/* Navigation works even where the host blocks hash changes (sandboxed previews):
   if setting location.hash has no effect, the route is kept in memory and rendered directly. */
let vHash=null;
/* Real URLs (/shop, /p/mx1) on the web; #/ routes only where the page is opened from disk or history is unavailable. */
const PATH_MODE=(()=>{try{return location.protocol!=='file:'&&!!history.pushState&&document.querySelector('base[href="/"]')!==null}catch(e){return false}})();
const toPath=h=>{h=String(h||'');if(h.startsWith('#'))h=h.slice(1);return h.startsWith('/')?h:'/'+h};
function nav(h,replace){
  if(PATH_MODE){const u=toPath(h);try{history[replace?'replaceState':'pushState']({},'',u)}catch(e){location.href=u;return}vHash=null;render();return}
  if(!h.startsWith('#'))h='#'+h;const prev=location.hash;try{location.hash=h}catch(e){}
  if(location.hash!==h){vHash=h;render()}else if(prev===h){vHash=null;render()}}
/* in path mode, every #/ link in templates becomes a crawlable /path link */
function fixLinks(root){if(!PATH_MODE||!root)return;(root.matches&&root.matches('a[href^="#/"]')?[root]:[]).concat([...(root.querySelectorAll?root.querySelectorAll('a[href^="#/"]'):[])]).forEach(a=>a.setAttribute('href',toPath(a.getAttribute('href'))))}
if(PATH_MODE)new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>n.nodeType===1&&fixLinks(n)))).observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener('click',e=>{if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button>0)return;
  const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_blank'||a.hasAttribute('download'))return;const h=a.getAttribute('href');
  if(h==='#app'){e.preventDefault();const m=$('#app');m&&(m.setAttribute('tabindex','-1'),m.focus());return}
  if(h==='#')return;
  if(h.startsWith('#')){e.preventDefault();nav(h);return}
  if(PATH_MODE&&h.startsWith('/')&&!h.startsWith('//')&&!/^\/(admin|data|img|uploads)(\/|$)/.test(h)&&!/\.[a-z0-9]{2,5}(\?|$)/i.test(h.split('#')[0])){e.preventDefault();nav(h)}});
function parseHash(){
  if(PATH_MODE&&!vHash){let path=decodeURI(location.pathname).replace(/\/+$/,'')||'/';return {path,q:new URLSearchParams(location.search)}}
  const h=(vHash||location.hash).slice(1)||'/';const [path,qs]=h.split('?');return {path:path||'/',q:new URLSearchParams(qs||'')}}
async function render(){
  const {path,q}=parseHash();const app=$('#app');
  let page=null;for(const [re,fn] of ROUTES){const m=path.match(re);if(m){page=fn(m,q);break}}
  if(!page)page=pageNotFound();
  const samePath=current===path;current=path;
  closeLayers();$$('.has-mega.open').forEach(x=>x.classList.remove('open'));
  const animate=!samePath&&booted&&!REDUCED;booted=true;
  const swap=()=>{app.innerHTML=page.html;TR.node(app);document.title=(page.title?T(page.title)+' | ':'')+T('استودیو هنر سومر');
    if(!samePath)window.scrollTo({top:0,behavior:'instant'});
    page.mount&&page.mount(app,q);MOTION.mount(app);observe(app);updateCounts();markImgs(app)};
  if(animate&&document.startViewTransition){try{document.startViewTransition(swap)}catch(e){swap()}}
  else{swap();if(animate){app.classList.remove('page-in');void app.offsetWidth;app.classList.add('page-in')}}
  const navKey=path==='/'?'home':(path.startsWith('/space')||path.startsWith('/c/')||path==='/shop'||path.startsWith('/p/'))?'shop':path.slice(1).split('/')[0];
  $$('[data-nav]').forEach(a=>a.classList.toggle('active',a.dataset.nav===navKey));
  const b=path==='/'?'home':(path.startsWith('/c/')||path==='/shop'||path.startsWith('/p/')||path.startsWith('/space'))?'shop':path==='/custom'?'custom':(path==='/cart'||path==='/checkout')?'cart':path==='/wishlist'?'wishlist':'';
  $$('[data-bnav]').forEach(a=>a.classList.toggle('on',a.dataset.bnav===b));
  moveInd();document.dispatchEvent(new Event('soomer:render'));
}

/* ---------- images: fade in once decoded (shimmer until then) ---------- */
document.addEventListener('load',e=>{const t=e.target;if(t&&t.tagName==='IMG')t.classList.add('ld-ok')},true);
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG')t.classList.add('ld-ok','ld-err')},true);
function markImgs(root=document){$$('img',root).forEach(i=>{if(i.complete&&i.naturalWidth)i.classList.add('ld-ok')})}
setInterval(()=>markImgs(),2500);

/* ---------- global events ---------- */
/* Forms never rely on native submission: it is blocked in sandboxed previews/embeds.
   Submit buttons and Enter fire a synthetic 'submit' that every form handler listens to. */
function fireSubmit(f){f.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!b.form||(b.getAttribute('type')||'submit')!=='submit')return;e.preventDefault();fireSubmit(b.form)},true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;const el=e.target;if(el.tagName!=='INPUT'||!el.form||['checkbox','radio','range','file','button'].includes(el.type))return;e.preventDefault();fireSubmit(el.form)},true);
function bindGlobal(){
  document.addEventListener('click',e=>{
    const t=e.target.closest('[data-act]');
    if(!t){if(!e.target.closest('.has-mega'))$$('.has-mega.open').forEach(x=>{x.classList.remove('open');x.querySelector('button').setAttribute('aria-expanded','false')});return}
    const a=t.dataset.act;
    if(a==='mega'){const m=t.parentElement;const o=!m.classList.contains('open');m.classList.toggle('open',o);t.setAttribute('aria-expanded',o)}
    else if(a==='menu'){openLayer($('#menuDrawer'))}
    else if(a==='theme'){const n=document.documentElement.dataset.theme==='dark'?'light':'dark';const h=document.documentElement;h.classList.add('theme-anim');applyTheme(n);try{localStorage.setItem(THEME_KEY,n)}catch(_){}setTimeout(()=>h.classList.remove('theme-anim'),500)}
    else if(a==='cart'){renderMiniCart();openLayer($('#cartDrawer'))}
    else if(a==='close-drawers'||a==='close-modal'){closeLayers()}
    else if(a==='search'){runSearch('');$('#q').value='';openLayer($('#search'))}
    else if(a==='close-search'){closeLayers()}
    else if(a==='qset'){$('#q').value=t.dataset.q;runSearch(t.dataset.q)}
    else if(a==='wish'){e.preventDefault();toggleWish(t.dataset.id,t)}
    else if(a==='add'){e.preventDefault();if(addToCart(t.dataset.id,t.dataset.frame||'none',{drawer:t.dataset.drawer==='1'})&&t.classList.contains('qa')){t.classList.add('added');t.innerHTML=icon('check')+'<span>اضافه شد</span>';setTimeout(()=>{t.classList.remove('added');t.innerHTML=icon('bag')+'<span>افزودن</span>'},1800)}}
    else if(a==='rm-mini'){removeLine(t.dataset.key);renderMiniCart();if(current==='/cart')render()}
    else if(a==='acc'){const acc=t.parentElement;const o=!acc.classList.contains('open');acc.classList.toggle('open',o);t.setAttribute('aria-expanded',o)}
    else if(a==='lang'){switchLang()}
    else if(a==='tg'){e.preventDefault();tgSend(t.dataset.msg||'');toast('متن پیام کپی شد؛ در تلگرام ارسال کنید.')}
    else if(a==='copy'){navigator.clipboard?.writeText(t.dataset.v).then(()=>toast('کد کپی شد.')).catch(()=>toast('کد: '+t.dataset.v))}
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeLayers();$$('.has-mega.open').forEach(x=>x.classList.remove('open'))}
    if((e.key==='/'||(e.key==='k'&&(e.metaKey||e.ctrlKey)))&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();runSearch('');openLayer($('#search'))}});
  $('#q').addEventListener('input',e=>runSearch(e.target.value));
  $('#q').addEventListener('keydown',e=>{if(e.key==='Enter'){const f=$('#qres a.mini');f&&nav(f.getAttribute('href'))}});
  document.addEventListener('submit',async e=>{const f=e.target;if(f.dataset.form!=='news')return;e.preventDefault();const v=f.email.value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){toast('لطفاً یک ایمیل معتبر وارد کنید.',{type:'err'});f.email.focus();return}await API.subscribe(v);f.reset();toast('عضویت شما ثبت شد؛ از آثار تازه باخبر می‌شوید.')});
  const hdr=$('#hdr');let ly=scrollY;addEventListener('scroll',()=>{const y=scrollY;hdr.classList.toggle('scrolled',y>8);
    const mob=innerWidth<=980&&!document.body.classList.contains('lock');if(Math.abs(y-ly)<6)return;if(mob&&y>ly&&y>140)hdr.classList.add('hide');else hdr.classList.remove('hide');ly=y},{passive:true});
  // hover mega on desktop
  const hm=$('.has-mega');let ht;hm.addEventListener('mouseenter',()=>{clearTimeout(ht);if(matchMedia('(hover:hover)').matches)hm.classList.add('open')});hm.addEventListener('mouseleave',()=>{ht=setTimeout(()=>hm.classList.remove('open'),180)});
  // lazy room previews on product cards
  document.addEventListener('pointerover',e=>{const c=e.target.closest('.pcard');c&&fillRoom(c)});
  addEventListener('hashchange',()=>{if(PATH_MODE&&location.hash.startsWith('#/')){nav(location.hash,true);return}vHash=null;render()});
  addEventListener('popstate',()=>{if(PATH_MODE){vHash=null;render()}});
}
function fillRoom(card){const v=card.querySelector('.v-room');if(v&&!v.dataset.done){const p=byId(card.dataset.id);v.innerHTML=ART.room(p,card.dataset.space||p.spaces[0]);v.dataset.done=1}}

function boot(){
  if(PATH_MODE&&location.hash.startsWith('#/'))try{history.replaceState({},'',toPath(location.hash))}catch(e){}
  document.getElementById('ssr')?.remove();
  document.body.classList.add('grain');
  document.body.insertAdjacentHTML('afterbegin',shell());TR.start();
  let sw=null;try{sw=sessionStorage.getItem('soomer.langswitch');sessionStorage.removeItem('soomer.langswitch')}catch(e){}
  if(sw){const c=$('#curtain');c.style.transition='none';c.classList.add('in');void c.offsetWidth;c.style.transition='';$('#intro')?.remove();setTimeout(()=>MOTION.uncover(),450)}
  bindGlobal();updateCounts();MOTION.boot();render();
  // the floating Telegram button steps aside over the gallery and the footer, which have their own contact links
  if('IntersectionObserver' in window){const seen=new Set();const fio=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));document.body.classList.toggle('fab-off',seen.size>0)},{rootMargin:'0px 0px -12% 0px'});
    const watch=()=>{seen.clear();fio.disconnect();$$('.ftr,footer,.expo').forEach(el=>fio.observe(el));document.body.classList.remove('fab-off')};watch();addEventListener('popstate',()=>setTimeout(watch,60));document.addEventListener('soomer:render',watch)}
}

/* horizontal rail with edge fades + arrow buttons that only show when there is more to scroll */
function railX(wrap){
  if(!wrap)return;const sc=wrap.querySelector('.cat-tabs,.rx-track')||wrap.lastElementChild;
  const upd=()=>{const max=sc.scrollWidth-sc.clientWidth;const pos=Math.abs(sc.scrollLeft);
    wrap.classList.toggle('can-s',max>2&&pos>2);wrap.classList.toggle('can-e',max>2&&pos<max-2)};
  sc.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);
  wrap.querySelectorAll('[data-rx]').forEach(b=>b.addEventListener('click',()=>{const dir=document.documentElement.dir==='rtl'?-1:1;sc.scrollBy({left:dir*(+b.dataset.rx)*sc.clientWidth*.7,behavior:'smooth'})}));
  const on=sc.querySelector('.on');if(on){const r=on.getBoundingClientRect(),s=sc.getBoundingClientRect();if(r.left<s.left||r.right>s.right)sc.scrollLeft+= (r.left+r.width/2)-(s.left+s.width/2)}
  upd();setTimeout(upd,400);
}

/* bottom bar: a pill that glides to the active tab */
function moveInd(){const bar=document.querySelector('.bbar');if(!bar)return;const ind=bar.querySelector('.bb-ind'),on=bar.querySelector('a.on');
  if(!on){bar.classList.remove('has-on');return}
  const br=bar.getBoundingClientRect(),r=on.getBoundingClientRect();if(!br.width)return;
  ind.style.width=r.width+'px';ind.style.transform=`translateX(${r.left-br.left}px)`;
  if(!bar.classList.contains('has-on'))requestAnimationFrame(()=>bar.classList.add('has-on'))}
addEventListener('resize',()=>moveInd());
document.addEventListener('click',e=>{const h=e.target.closest('[data-act=fcol]');if(!h)return;const c=h.parentElement;const o=!c.classList.contains('open');c.classList.toggle('open',o);h.setAttribute('aria-expanded',o)});
