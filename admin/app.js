/* SOOMER admin — single-page dashboard (vanilla JS) */
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fa=n=>String(n??'').replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const money=n=>fa((+n||0).toLocaleString('en-US').replace(/,/g,'٬'));
const toEn=s=>String(s??'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const ago=t=>{if(!t)return 'هرگز';const d=Math.floor(Date.now()/1000-t);if(d<60)return 'همین حالا';if(d<3600)return fa(Math.floor(d/60))+' دقیقه پیش';if(d<86400)return fa(Math.floor(d/3600))+' ساعت پیش';if(d<86400*30)return fa(Math.floor(d/86400))+' روز پیش';return new Intl.DateTimeFormat('fa-IR-u-ca-persian',{dateStyle:'medium'}).format(t*1000)};
const dateFa=t=>new Intl.DateTimeFormat('fa-IR-u-ca-persian',{dateStyle:'medium',timeStyle:'short'}).format(t*1000);
const SITE='../';

const I={
  dash:'<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 8h6V4h-6z"/>',
  art:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m4 16 5-5 4 4 2-2 5 5"/><circle cx="15" cy="8" r="1.6"/>',
  tag:'<path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
  text:'<path d="M5 6h14M5 12h14M5 18h9"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  history:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  up:'<path d="m18 15-6-6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',eyeoff:'<path d="M17.9 17.9A10 10 0 0 1 12 19c-6.4 0-10-7-10-7a18 18 0 0 1 5.1-5.9M9.9 4.2A9 9 0 0 1 12 4c6.4 0 10 7 10 7a18 18 0 0 1-2.2 3.2M1 1l22 22"/>',
  upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',check:'<path d="M20 6 9 17l-5-5"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',ext:'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',alert:'<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  arrow:'<path d="M19 12H5M12 19l-7-7 7-7"/>'
};
const ic=(n,attr='')=>`<svg viewBox="0 0 24 24" aria-hidden="true" ${attr}>${I[n]||''}</svg>`;
const SITE_ICONS=['brush','grid','pen','layers','cube','vase','sparkle','frame','sunrise','image','hand','eye','sofa'];

const S={csrf:'',user:null,roles:{},content:null,strings:null,dirty:false,media:null};
const can=p=>!!S.user&&S.user.perms.includes(p);

/* ---------------- api ---------------- */
async function api(a,{method='GET',body,form}={}){
  const opt={method,credentials:'same-origin',headers:{'X-CSRF':S.csrf}};
  if(form){opt.body=form;opt.method='POST'}
  else if(body!==undefined){opt.method='POST';opt.headers['Content-Type']='application/json';opt.body=JSON.stringify(body)}
  let r,d;
  try{r=await fetch('api.php?a='+a,opt);d=await r.json()}catch(e){throw new Error('ارتباط با سرور برقرار نشد؛ اتصال اینترنت را بررسی کنید.')}
  if(d&&d.csrf)S.csrf=d.csrf;
  if(r.status===401&&a!=='login'){S.user=null;renderAuth('login');throw new Error(d.error||'ابتدا وارد شوید.')}
  if(r.status===419){await refreshMe();throw new Error('نشست تازه شد؛ دوباره امتحان کنید.')}
  if(!r.ok||d.ok===false)throw new Error(d.error||'خطایی رخ داد.');
  return d;
}
async function refreshMe(){const d=await fetch('api.php?a=me',{credentials:'same-origin'}).then(r=>r.json());S.csrf=d.csrf;S.user=d.user;S.roles=d.roles||{};return d}

/* ---------------- ui helpers ---------------- */
function toast(msg,err){const t=document.createElement('div');t.className='toast'+(err?' err':'');t.innerHTML=ic(err?'alert':'check')+'<span></span>';t.lastChild.textContent=msg;$('#toasts').append(t);setTimeout(()=>{t.style.transition='opacity .3s';t.style.opacity=0;setTimeout(()=>t.remove(),300)},err?4200:2400)}
function modal(html,{onOpen}={}){
  return new Promise(res=>{
    const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="box" role="dialog" aria-modal="true">${html}</div>`;document.body.append(m);
    const close=v=>{m.remove();document.removeEventListener('keydown',key);res(v)};
    const key=e=>{if(e.key==='Escape')close(null)};document.addEventListener('keydown',key);
    m.addEventListener('click',e=>{if(e.target===m)close(null);const b=e.target.closest('[data-close]');if(b)close(b.dataset.close==='ok'?true:null)});
    onOpen&&onOpen(m.firstChild,close);
    setTimeout(()=>{const f=m.querySelector('input,select,textarea,.btn:not(.ghost)');f&&f.focus()},30);
  });
}
const confirmBox=(title,text,ok='تأیید',danger)=>modal(`<h3>${esc(title)}</h3><p>${esc(text)}</p><div class="foot"><button class="btn ghost" data-close>انصراف</button><button class="btn ${danger?'danger':''}" data-close="ok">${esc(ok)}</button></div>`);
function busy(btn,on){if(!btn)return;btn.classList.toggle('loading',on);btn.disabled=on}
function pwField(id,label,auto='current-password',hint=''){return `<div class="f"><label for="${id}">${label}</label><div class="pw"><input class="in" id="${id}" type="password" autocomplete="${auto}" dir="ltr"><button type="button" data-pw="${id}" aria-label="نمایش رمز">${ic('eye')}</button></div>${hint?`<small>${hint}</small>`:''}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pw]');if(!b)return;const i=document.getElementById(b.dataset.pw);const show=i.type==='password';i.type=show?'text':'password';b.innerHTML=ic(show?'eyeoff':'eye')});
function setDirty(v,label){S.dirty=v;const bar=$('#savebar');if(bar){bar.classList.toggle('on',!!v);if(label)$('span',bar).textContent=label}}
addEventListener('beforeunload',e=>{if(S.dirty){e.preventDefault();e.returnValue=''}});

/* ---------------- auth screens ---------------- */
function authShell(inner){return `<div class="auth"><div class="auth-card"><div class="auth-brand"><img src="${SITE}img/favicon.svg" alt=""><div><b>استودیو هنر سومر</b><small>پنل مدیریت محتوا</small></div></div>${inner}</div></div>`}
function renderAuth(mode,msg){
  const root=$('#root');const token=new URLSearchParams(location.search).get('reset');
  if(token&&mode!=='login-done')mode='reset';
  if(mode==='login'||mode==='login-done'){
    root.innerHTML=authShell(`<h1>ورود به پنل</h1><p class="lead">با نام کاربری یا ایمیل خود وارد شوید.</p>
      ${msg?`<div class="note">${esc(msg)}</div>`:''}<div class="err-msg" id="err" hidden></div>
      <form id="f" novalidate><div class="f"><label for="u">نام کاربری یا ایمیل</label><input class="in" id="u" autocomplete="username" dir="ltr" required></div>
      ${pwField('p','رمز عبور')}
      <button class="btn block" id="go">ورود</button>
      <div class="row-link"><button type="button" class="linkbtn" id="fg">رمز را فراموش کرده‌اید؟</button><a class="linkbtn" href="${SITE}">بازگشت به سایت</a></div></form>`);
    $('#fg').onclick=()=>renderAuth('forgot');
    $('#f').onsubmit=async e=>{e.preventDefault();const btn=$('#go'),err=$('#err');err.hidden=true;busy(btn,true);
      try{const d=await api('login',{body:{username:$('#u').value,password:$('#p').value}});S.user=d.user;history.replaceState(null,'',location.pathname+(location.hash||'#/'));await startApp()}
      catch(x){err.textContent=x.message;err.hidden=false;busy(btn,false)}};
  }else if(mode==='forgot'){
    root.innerHTML=authShell(`<h1>بازیابی رمز</h1><p class="lead">نام کاربری یا ایمیل حساب را بنویسید تا لینک انتخاب رمز تازه به ایمیل (Gmail) ثبت‌شده‌ی آن فرستاده شود.</p>
      <div class="err-msg" id="err" hidden></div><div class="note" id="ok" hidden></div>
      <form id="f" novalidate><div class="f"><label for="u">نام کاربری یا ایمیل</label><input class="in" id="u" dir="ltr" autocomplete="username email" required></div>
      <button class="btn block" id="go">ارسال لینک بازیابی</button>
      <div class="row-link"><button type="button" class="linkbtn" id="bk">بازگشت به ورود</button></div></form>`);
    $('#bk').onclick=()=>renderAuth('login');
    $('#f').onsubmit=async e=>{e.preventDefault();const btn=$('#go');$('#err').hidden=true;busy(btn,true);
      try{const d=await api('forgot',{body:{login:$('#u').value}});$('#ok').textContent=d.msg;$('#ok').hidden=false;btn.hidden=true}
      catch(x){$('#err').textContent=x.message;$('#err').hidden=false}busy(btn,false)};
  }else if(mode==='reset'){
    root.innerHTML=authShell(`<h1>انتخاب رمز تازه</h1><p class="lead">رمزی دست‌کم ۸ کاراکتری انتخاب کنید.</p><div class="err-msg" id="err" hidden></div>
      <form id="f" novalidate>${pwField('p1','رمز تازه','new-password')}${pwField('p2','تکرار رمز تازه','new-password')}
      <button class="btn block" id="go">ذخیره‌ی رمز</button></form>`);
    $('#f').onsubmit=async e=>{e.preventDefault();const btn=$('#go'),err=$('#err');err.hidden=true;
      if($('#p1').value!==$('#p2').value){err.textContent='دو رمز با هم یکی نیستند.';err.hidden=false;return}
      busy(btn,true);try{const d=await api('reset',{body:{token,password:$('#p1').value}});history.replaceState(null,'',location.pathname);renderAuth('login-done',d.msg)}
      catch(x){err.textContent=x.message;err.hidden=false;busy(btn,false)}};
  }
  setTimeout(()=>{const f=$('#root input');f&&f.focus()},30);
}

/* ---------------- shell ---------------- */
const NAV=[
  ['#/','dash','داشبورد',null],['#/products','art','آثار فروشگاه','products'],['#/cats','tag','دسته‌بندی‌ها','cats'],['#/texts','text','متن‌های سایت','texts'],
  ['#/media','image','کتابخانه‌ی تصاویر','media'],['sep'],['#/settings','gear','تنظیمات تماس','settings'],['#/users','users','کاربران و دسترسی','users'],['#/backups','history','نسخه‌های قبلی','backups']
];
function shell(){
  const u=S.user;
  $('#root').innerHTML=`<div class="shell"><aside class="side" id="side">
      <div class="side-brand"><img src="${SITE}img/favicon.svg" alt=""><div><b>استودیو هنر سومر</b><small>پنل مدیریت</small></div></div>
      <nav class="nav" id="nav">${NAV.map(n=>n[0]==='sep'?'<div class="sep"></div>':(!n[3]||can(n[3]))?`<a href="${n[0]}" data-nav="${n[0]}">${ic(n[1])}${n[2]}</a>`:'').join('')}
        <div class="sep"></div><a href="${SITE}" target="_blank" rel="noopener">${ic('ext')}مشاهده‌ی سایت</a></nav>
      <div class="side-foot"><a href="#/profile" class="avatar" title="حساب من">${esc((u.name||u.username).trim().charAt(0).toUpperCase())}</a>
        <div class="who"><b>${esc(u.name||u.username)}</b><small>${esc(u.roleT)}</small></div>
        <button class="btn icon soft" id="logout" title="خروج" aria-label="خروج">${ic('out')}</button></div></aside>
    <div class="scrim" id="scrim"></div>
    <main class="main"><div id="view"></div></main></div>
    <div class="savebar" id="savebar"><span>تغییرات ذخیره نشده</span><button class="btn ghost" id="sb-cancel">انصراف</button><button class="btn" id="sb-save">ذخیره و انتشار</button></div>`;
  $('#logout').onclick=async()=>{if(S.dirty&&!await confirmBox('خروج بدون ذخیره؟','تغییرات ذخیره‌نشده از بین می‌روند.','خروج'))return;setDirty(false);try{await api('logout',{body:{}})}catch(e){}S.user=null;renderAuth('login')};
  $('#scrim').onclick=()=>toggleSide(false);
}
function toggleSide(v){$('#side').classList.toggle('open',v);$('#scrim').classList.toggle('on',v)}
function topbar(title,{crumb,actions=''}={}){return `<div class="top"><button class="btn icon soft menu-btn" data-menu aria-label="منو">${ic('menu')}</button><div style="flex:1;min-width:0">${crumb?`<div class="crumb">${crumb}</div>`:''}<h1>${title}</h1></div>${actions}</div>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-menu]'))toggleSide(true)});

/* ---------------- router ---------------- */
let lastHash=location.hash;
const ROUTES=[
  [/^#?\/?$/,viewDash],[/^#\/products$/,viewProducts,'products'],[/^#\/products\/(.+)$/,viewProduct,'products'],[/^#\/cats$/,viewCats,'cats'],[/^#\/texts$/,viewTexts,'texts'],
  [/^#\/media$/,viewMedia,'media'],[/^#\/settings$/,viewSettings,'settings'],[/^#\/users$/,viewUsers,'users'],[/^#\/backups$/,viewBackups,'backups'],[/^#\/profile$/,viewProfile]
];
async function route(){
  if(!S.user)return;
  const h=location.hash||'#/';
  if(S.dirty&&h!==lastHash){if(!await confirmBox('ترک صفحه بدون ذخیره؟','تغییراتی که ذخیره نکرده‌اید از بین می‌روند.','ترک صفحه')){history.replaceState(null,'',lastHash);return}setDirty(false)}
  lastHash=h;toggleSide(false);
  $$('#nav a[data-nav]').forEach(a=>{const n=a.dataset.nav;a.classList.toggle('on',n==='#/'?h==='#/'||h==='':h.startsWith(n))});
  const sb=$('#savebar');sb.classList.remove('on');$('#sb-save').onclick=null;$('#sb-cancel').onclick=null;
  for(const [re,fn,perm] of ROUTES){const m=h.match(re);if(m){if(perm&&!can(perm)){$('#view').innerHTML=topbar('دسترسی ندارید')+`<div class="card empty">${ic('alert')}<p>سطح دسترسی شما برای این بخش کافی نیست.</p></div>`;return}
    try{await fn($('#view'),...m.slice(1))}catch(e){toast(e.message,true)}window.scrollTo(0,0);return}}
  location.hash='#/';
}
addEventListener('hashchange',route);

async function loadContent(force){if(!S.content||force){const d=await api('content');S.content=d.content}return S.content}
const meta=()=>S.content.meta||{colors:{},spaces:{}};
const imgUrl=u=>u?(/^https?:/.test(u)?u:SITE+u):'';

/* ---------------- dashboard ---------------- */
async function viewDash(v){
  v.innerHTML=topbar('داشبورد')+'<div class="card empty"><div class="boot" style="position:static"><span></span></div></div>';
  const c=await loadContent();let act={items:[]};try{act=await api('activity')}catch(e){}
  const ps=c.products||[],live=ps.filter(p=>!p.hidden),inStock=live.filter(p=>+p.stock>0);
  const u=S.user;
  v.innerHTML=topbar('داشبورد')+`
    ${!u.email?`<div class="notice">${ic('mail')}<div>برای این‌که در صورت فراموشی رمز بتوانید آن را بازیابی کنید، ایمیل (Gmail) خود را ثبت کنید.</div><a class="btn sm" href="#/profile">ثبت ایمیل</a></div>`:''}
    <div class="hello"><div><h2>سلام ${esc(u.name||u.username)}</h2><p>${c.updated?'آخرین به‌روزرسانی سایت: '+ago(c.updated)+(c.updatedBy?' توسط '+esc(c.updatedBy):''):'هنوز تغییری منتشر نشده؛ سایت با محتوای پیش‌فرض اجرا می‌شود.'}</p></div>
      <a class="btn" href="${SITE}" target="_blank" rel="noopener">${ic('ext')}مشاهده‌ی سایت</a></div>
    <div class="stats"><div class="stat"><small>آثار در سایت</small><b>${fa(live.length)}</b></div><div class="stat"><small>موجود برای فروش</small><b>${fa(inStock.length)}</b></div>
      <div class="stat"><small>ناموجود یا پنهان</small><b>${fa(ps.length-inStock.length)}</b></div><div class="stat"><small>دسته‌بندی‌ها</small><b>${fa(Object.keys(c.cats||{}).length)}</b></div></div>
    <div class="card"><h2>کارهای پرتکرار</h2><p class="sub">از اینجا مستقیم سراغ کارتان بروید.</p><div class="quick">
      ${can('products')?`<a href="#/products/new"><i>${ic('plus')}</i>افزودن اثر تازه</a><a href="#/products"><i>${ic('art')}</i>ویرایش قیمت و موجودی</a>`:''}
      ${can('texts')?`<a href="#/texts"><i>${ic('text')}</i>ویرایش متن‌های سایت</a>`:''}${can('media')?`<a href="#/media"><i>${ic('image')}</i>بارگذاری تصویر</a>`:''}
      ${can('users')?`<a href="#/users"><i>${ic('users')}</i>افزودن کاربر</a>`:''}</div></div>
    <div class="card"><h2>آخرین فعالیت‌ها</h2>${act.items.length?`<ul class="feed">${act.items.slice(0,10).map(i=>`<li><b>${esc(i.user)}</b><span>${esc(i.what)}</span><time>${ago(i.t)}</time></li>`).join('')}</ul>`:'<p class="sub" style="margin:0">هنوز فعالیتی ثبت نشده است.</p>'}</div>`;
}

/* ---------------- products ---------------- */
let PF={q:'',cat:'all'};
async function viewProducts(v){
  let c=await loadContent();
  const draw=()=>{
    c=S.content;const q=PF.q.trim().toLowerCase();
    const list=(c.products||[]).map((p,i)=>({p,i})).filter(({p})=>(PF.cat==='all'||p.cat===PF.cat)&&(!q||(p.t+' '+(p.style||'')+' '+(p.tech||'')).toLowerCase().includes(q)));
    $('#plist').innerHTML=list.length?list.map(({p,i})=>`<div class="prow" data-i="${i}">
      <div class="th">${p.img?`<img src="${esc(imgUrl(p.imgS||p.img))}" alt="" loading="lazy">`:''}</div>
      <div class="ti"><b>${esc(p.t)}</b><small>${esc(c.cats[p.cat]?.t||'بدون دسته')} · ${fa(p.w)}×${fa(p.h)} سانتی‌متر</small></div>
      <div class="pr">${money(p.price)} <small style="color:var(--muted);font-weight:500">تومان</small></div>
      <div class="st">${p.hidden?'<span class="badge mute">پنهان</span>':+p.stock>0?`<span class="badge ok">موجود · ${fa(p.stock)}</span>`:'<span class="badge no">ناموجود</span>'}</div>
      <div class="acts"><button class="btn icon" data-up title="بالاتر" aria-label="جابه‌جایی به بالا" ${i===0?'disabled':''}>${ic('up')}</button><button class="btn icon" data-down title="پایین‌تر" aria-label="جابه‌جایی به پایین" ${i===c.products.length-1?'disabled':''}>${ic('down')}</button>
        <a class="btn icon" href="#/products/${encodeURIComponent(p.id)}" title="ویرایش" aria-label="ویرایش">${ic('edit')}</a><button class="btn icon" data-dup title="کپی" aria-label="ساخت نسخه‌ی کپی">${ic('copy')}</button><button class="btn icon del" data-del title="حذف" aria-label="حذف">${ic('trash')}</button></div></div>`).join('')
      :`<div class="card empty">${ic('art')}<p>اثری با این مشخصات پیدا نشد.</p></div>`;
  };
  v.innerHTML=topbar('آثار فروشگاه',{actions:`<a class="btn" href="#/products/new">${ic('plus')}افزودن اثر</a>`})+`
    <div class="toolbar"><div class="search">${ic('search')}<input class="in" id="pq" placeholder="جست‌وجوی نام، سبک یا تکنیک" value="${esc(PF.q)}"></div>
      <select class="in" id="pc"><option value="all">همه‌ی دسته‌ها</option>${Object.entries(c.cats).map(([k,x])=>`<option value="${k}" ${PF.cat===k?'selected':''}>${esc(x.t)}</option>`).join('')}</select></div>
    <p class="hint" style="margin:-6px 0 13px">ترتیب این فهرست، ترتیب نمایش آثار در سایت است.</p><div class="plist" id="plist"></div>`;
  $('#pq').oninput=e=>{PF.q=e.target.value;draw()};$('#pc').onchange=e=>{PF.cat=e.target.value;draw()};
  $('#plist').onclick=async e=>{
    const row=e.target.closest('.prow');if(!row)return;const i=+row.dataset.i;c=S.content;const ps=c.products.slice();
    if(e.target.closest('[data-up]')&&i>0){[ps[i-1],ps[i]]=[ps[i],ps[i-1]];await saveProducts(ps,'ترتیب به‌روز شد');draw()}
    else if(e.target.closest('[data-down]')&&i<ps.length-1){[ps[i+1],ps[i]]=[ps[i],ps[i+1]];await saveProducts(ps,'ترتیب به‌روز شد');draw()}
    else if(e.target.closest('[data-dup]')){const cp=JSON.parse(JSON.stringify(ps[i]));cp.id=newId();cp.t=ps[i].t+' (کپی)';cp.hidden=1;ps.splice(i+1,0,cp);await saveProducts(ps,'نسخه‌ی کپی ساخته شد؛ پنهان است تا ویرایشش کنید');draw()}
    else if(e.target.closest('[data-del]')){if(!await confirmBox('حذف اثر','«'+ps[i].t+'» از سایت حذف می‌شود. از «نسخه‌های قبلی» می‌توانید برش گردانید.','حذف',true))return;ps.splice(i,1);await saveProducts(ps,'اثر حذف شد');draw()}
  };
  draw();
}
const newId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
async function saveProducts(list,msg){
  const d=await api('save',{body:{section:'products',data:list}});S.content=d.content;toast(msg||'ذخیره و منتشر شد');return d;
}
function dropZone(id,url,label,{small}={}){return `<div class="drop ${url?'has':''}" data-drop="${id}">${url?`<img src="${esc(imgUrl(url))}" alt=""><button type="button" class="btn icon soft x" data-clear="${id}" aria-label="حذف تصویر">${ic('x')}</button>`:`<div class="ph">${ic('upload')}<b>${label}</b><span>${small||'کشیدن و رها کردن یا انتخاب فایل'}</span></div>`}<input type="file" accept="image/jpeg,image/png,image/webp" aria-label="${esc(label)}"></div>`}
async function uploadFile(file,zone){
  if(!file)return null;if(file.size>12*1024*1024){toast('حجم تصویر باید کمتر از ۱۲ مگابایت باشد.',true);return null}
  const sp=document.createElement('div');sp.className='spin';sp.innerHTML='<span></span>';zone&&zone.append(sp);
  try{const fd=new FormData();fd.append('file',file);return await api('upload',{form:fd})}catch(e){toast(e.message,true);return null}finally{sp.remove()}
}
async function viewProduct(v,id){
  const c=await loadContent();const isNew=id==='new';
  const src=isNew?null:c.products.find(p=>p.id===decodeURIComponent(id));
  if(!isNew&&!src){v.innerHTML=topbar('اثر پیدا نشد')+`<div class="card empty">${ic('alert')}<p>این اثر وجود ندارد یا حذف شده است.</p><a class="btn" href="#/products">بازگشت به فهرست</a></div>`;return}
  const firstCat=Object.keys(c.cats)[0];
  const P=src?JSON.parse(JSON.stringify(src)):{id:newId(),t:'',cat:PF.cat!=='all'?PF.cat:firstCat,style:'',colors:[],spaces:[],w:100,h:100,price:0,kind:'original',stock:1,tech:'',mat:'',year:'۱۴۰۵',pop:70,desc:''};
  P.mocks=P.mocks||{};
  const styles=[...new Set(c.products.map(p=>p.style).filter(Boolean))];
  const M=meta();
  const chipsHTML=(key,obj)=>Object.entries(obj).map(([k,x])=>`<button type="button" class="chip" data-chip="${key}" data-v="${k}" aria-pressed="${P[key].includes(k)}">${x.c?`<span class="dot" style="background:${x.c}"></span>`:''}${esc(x.t)}</button>`).join('');
  const mocksHTML=()=>P.obj?`<p class="hint" style="margin:13px 0 0">برای اثر حجمیِ ایستاده، یک عکس از اثر در فضا کافی است.</p><div class="mocks" style="grid-template-columns:1fr 1fr"><div><span class="lb">عکس اثر در فضا</span>${dropZone('room',P.room,'افزودن عکس')}</div></div>`
    :P.spaces.length?`<div class="mocks">${P.spaces.map(s=>`<div><span class="lb">${esc(M.spaces[s]?.t||s)}</span>${dropZone('mock:'+s,P.mocks[s],'افزودن موکاپ','اختیاری')}</div>`).join('')}</div><p class="hint" style="margin:10px 0 0">موکاپ = عکس اثر روی دیوار همان فضا. اولین موکاپ، تصویر «اثر در فضا» در فروشگاه می‌شود.</p>`:'<p class="hint" style="margin:13px 0 0">فضاهای مناسب را انتخاب کنید تا جای موکاپ هر کدام باز شود.</p>';
  v.innerHTML=topbar(isNew?'افزودن اثر':esc(P.t),{crumb:'<a href="#/products">آثار فروشگاه</a>'})+`
  <form class="edit" id="pf" novalidate><div>
    <div class="card"><h2>مشخصات اثر</h2><p class="sub">همان چیزی که مشتری در صفحه‌ی اثر می‌بیند.</p>
      <div class="f"><label for="t">نام اثر</label><input class="in" id="t" data-k="t" value="${esc(P.t)}" placeholder="مثلاً: تابلوی «افق طلایی»" required></div>
      <div class="grid2"><div class="f"><label for="cat">دسته</label><select class="in" id="cat" data-k="cat">${Object.entries(c.cats).map(([k,x])=>`<option value="${k}" ${P.cat===k?'selected':''}>${esc(x.t)}</option>`).join('')}</select></div>
        <div class="f"><label for="style">سبک</label><input class="in" id="style" data-k="style" list="styles" value="${esc(P.style||'')}" placeholder="مینیمال، هندسی، …"><datalist id="styles">${styles.map(s=>`<option value="${esc(s)}">`).join('')}</datalist></div></div>
      <div class="f"><label for="desc">توضیح کوتاه</label><textarea class="in" id="desc" data-k="desc" rows="3" placeholder="دو سه جمله درباره‌ی حس و حال اثر">${esc(P.desc||'')}</textarea></div>
      <div class="grid2"><div class="f"><label for="tech">تکنیک</label><input class="in" id="tech" data-k="tech" value="${esc(P.tech||'')}" placeholder="اکریلیک روی بوم"></div>
        <div class="f"><label for="mat">متریال و قاب</label><input class="in" id="mat" data-k="mat" value="${esc(P.mat||'')}" placeholder="بوم کتان، قاب مشکی"></div></div>
      <div class="grid2"><div class="f"><span class="lbl">نوع اثر</span><div class="seg" data-seg="kind"><button type="button" data-v="original">اورجینال، تک‌نسخه</button><button type="button" data-v="edition">نسخه‌ی محدود</button></div></div>
        <div class="f"><span class="lbl">برچسب روی کارت</span><div class="seg" data-seg="badge"><button type="button" data-v="">بدون برچسب</button><button type="button" data-v="new">جدید</button><button type="button" data-v="hot">محبوب</button></div></div></div>
    </div>
    <div class="card"><h2>ابعاد، قیمت و موجودی</h2><p class="sub">ابعاد به سانتی‌متر و قیمت به تومان.</p>
      <div class="grid3"><div class="f"><label for="w">عرض</label><input class="in" id="w" data-k="w" inputmode="numeric" value="${fa(P.w)}"></div><div class="f"><label for="h">ارتفاع</label><input class="in" id="h" data-k="h" inputmode="numeric" value="${fa(P.h)}"></div>
        <div class="f"><label for="d">عمق (اختیاری)</label><input class="in" id="d" data-k="d" inputmode="numeric" value="${P.d?fa(P.d):''}"></div></div>
      <div class="grid3"><div class="f"><label for="price">قیمت (تومان)</label><input class="in" id="price" data-k="price" inputmode="numeric" value="${money(P.price)}"></div>
        <div class="f"><label for="stock">موجودی</label><input class="in" id="stock" data-k="stock" inputmode="numeric" value="${fa(P.stock)}"><small>صفر یعنی ناموجود.</small></div>
        <div class="f"><label for="year">سال ساخت</label><input class="in" id="year" data-k="year" value="${esc(P.year||'')}"></div></div>
      <div class="f"><label for="pop">اولویت نمایش <b id="popv" style="color:var(--ink)">${fa(P.pop)}</b></label><input type="range" id="pop" data-k="pop" min="0" max="100" value="${+P.pop||0}"><small>آثار با عدد بالاتر در «محبوب‌ترین» و صفحه‌ی اصلی جلوتر می‌آیند.</small></div>
    </div>
    <div class="card"><h2>رنگ‌ها</h2><p class="sub">برای فیلتر رنگ در فروشگاه.</p><div class="chips">${chipsHTML('colors',M.colors)}</div></div>
    <div class="card"><h2>فضاها و موکاپ‌ها</h2><p class="sub">اثر برای کدام فضاها مناسب است؟</p><div class="chips">${chipsHTML('spaces',M.spaces)}</div>
      <label class="chk" style="margin-top:13px"><input type="checkbox" id="obj" ${P.obj?'checked':''}>اثر حجمیِ ایستاده است (مجسمه یا شیء)</label><div id="mocks">${mocksHTML()}</div></div>
  </div>
  <aside><div class="card"><h2>تصویر اصلی</h2><p class="sub">عکس روبه‌روی اثر، بدون قاب اضافه. حداکثر ۱۲ مگابایت.</p>
      <div id="mainImg">${dropZone('img',P.img,'افزودن تصویر اثر')}</div>
      <div style="margin-top:16px;display:flex;flex-direction:column;gap:13px"><label class="switch"><input type="checkbox" id="vis" ${P.hidden?'':'checked'}><i></i>نمایش در سایت</label></div></div>
    ${!isNew?`<div class="card"><h2>پیش‌نمایش</h2><p class="sub">صفحه‌ی همین اثر در سایت.</p><a class="btn ghost block" href="${SITE}#/p/${encodeURIComponent(P.id)}" target="_blank" rel="noopener">${ic('ext')}باز کردن صفحه‌ی اثر</a></div>`:''}
  </aside></form>`;
  const pf=$('#pf');
  const segSet=(k,val)=>$$(`[data-seg="${k}"] button`,pf).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===(val||'')));
  segSet('kind',P.kind);segSet('badge',P.badge);
  const dirty=()=>setDirty(true,isNew?'اثر تازه هنوز منتشر نشده':'تغییرات ذخیره نشده');
  pf.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;
    if(k==='price'){const n=toEn(e.target.value).replace(/[^\d]/g,'');P.price=+n||0;const pos=e.target.value.length;e.target.value=n?money(n):''}
    else if(['w','h','d','stock'].includes(k)){P[k]=+toEn(e.target.value).replace(/[^\d.]/g,'')||0}
    else if(k==='pop'){P.pop=+e.target.value;$('#popv').textContent=fa(P.pop)}
    else P[k]=e.target.value;dirty()});
  pf.addEventListener('click',async e=>{
    const sb=e.target.closest('[data-seg] button');if(sb){const k=sb.parentElement.dataset.seg;P[k]=sb.dataset.v;if(!P[k])delete P[k];segSet(k,sb.dataset.v);dirty();return}
    const ch=e.target.closest('[data-chip]');if(ch){const k=ch.dataset.chip,val=ch.dataset.v;P[k]=P[k].includes(val)?P[k].filter(x=>x!==val):[...P[k],val];ch.setAttribute('aria-pressed',P[k].includes(val));if(k==='spaces')$('#mocks').innerHTML=mocksHTML();dirty();return}
    const cl=e.target.closest('[data-clear]');if(cl){e.preventDefault();setImg(cl.dataset.clear,null);dirty()}
  });
  $('#obj').onchange=e=>{P.obj=e.target.checked?1:0;if(!P.obj)delete P.obj;$('#mocks').innerHTML=mocksHTML();dirty()};
  $('#vis').onchange=e=>{if(e.target.checked)delete P.hidden;else P.hidden=1;dirty()};
  function setImg(key,r){
    if(key==='img'){if(r){P.img=r.url;P.imgS=r.small;if(r.ar&&!P.obj)P.ar=r.ar}else{delete P.img;delete P.imgS}$('#mainImg').innerHTML=dropZone('img',P.img,'افزودن تصویر اثر')}
    else if(key==='room'){if(r){P.room=r.url;P.roomS=r.small}else{delete P.room;delete P.roomS}$('#mocks').innerHTML=mocksHTML()}
    else{const s=key.slice(5);if(r){P.mocks[s]=r.url;if(!P.roomS||P.spaces[0]===s)P.roomS=r.small}else{delete P.mocks[s];if(!Object.keys(P.mocks).length)delete P.roomS}$('#mocks').innerHTML=mocksHTML()}
  }
  pf.addEventListener('change',async e=>{const inp=e.target;if(inp.type!=='file')return;const z=inp.closest('[data-drop]');const r=await uploadFile(inp.files[0],z);if(r){setImg(z.dataset.drop,r);dirty()}});
  pf.addEventListener('dragover',e=>{const z=e.target.closest('.drop');if(z){e.preventDefault();z.classList.add('over')}});
  pf.addEventListener('dragleave',e=>{const z=e.target.closest('.drop');z&&z.classList.remove('over')});
  pf.addEventListener('drop',async e=>{const z=e.target.closest('.drop');if(!z)return;e.preventDefault();z.classList.remove('over');const r=await uploadFile(e.dataTransfer.files[0],z);if(r){setImg(z.dataset.drop,r);dirty()}});
  const save=async()=>{
    const err=[];if(!P.t.trim())err.push('نام اثر');if(!P.img)err.push('تصویر اصلی');if(!P.w||!P.h)err.push('ابعاد');if(!P.spaces.length)err.push('دست‌کم یک فضا');
    if(err.length){toast('این موارد را کامل کنید: '+err.join('، '),true);return}
    P.t=P.t.trim();if(!P.ar&&P.w&&P.h)P.ar=+(P.w/P.h).toFixed(3);if(!P.d)delete P.d;
    const mocks={};Object.entries(P.mocks||{}).forEach(([s,u])=>{if(P.spaces.includes(s)&&u)mocks[s]=u});P.mocks=mocks;if(!Object.keys(mocks).length)delete P.mocks;
    const list=S.content.products.slice();const i=list.findIndex(p=>p.id===P.id);if(i>-1)list[i]=P;else list.unshift(P);
    const btn=$('#sb-save');busy(btn,true);
    try{await saveProducts(list,isNew?'اثر تازه منتشر شد':'تغییرات منتشر شد');setDirty(false);if(isNew){lastHash='#/products/'+P.id;location.hash=lastHash}}catch(x){toast(x.message,true)}finally{busy(btn,false)}
  };
  $('#sb-save').onclick=save;$('#sb-cancel').onclick=()=>{setDirty(false);route()};
  if(isNew)setDirty(true,'اثر تازه هنوز منتشر نشده');
}

/* ---------------- categories ---------------- */
async function viewCats(v){
  const c=await loadContent();const cats=JSON.parse(JSON.stringify(c.cats));
  const cnt=k=>c.products.filter(p=>p.cat===k).length;
  const draw=()=>{$('#cl').innerHTML=Object.entries(cats).map(([k,x])=>`<div class="card" data-k="${k}"><div class="card-h"><div><h2>${esc(x.t||'دسته‌ی تازه')}</h2><p class="sub" style="margin:0">${fa(cnt(k))} اثر · نشانی: <span dir="ltr">#/c/${k}</span></p></div>
      <button type="button" class="btn icon soft" data-del aria-label="حذف دسته" ${cnt(k)?'disabled title="دسته‌ای که اثر دارد حذف نمی‌شود"':''}>${ic('trash')}</button></div>
      <div class="grid2"><div class="f"><label>نام دسته</label><input class="in" data-f="t" value="${esc(x.t)}"></div><div class="f"><label>زیرعنوان کوتاه</label><input class="in" data-f="sub" value="${esc(x.sub||'')}" placeholder="مثلاً: رنگ، بافت و احساس"></div></div>
      <div class="f" style="margin:0"><span class="lbl">نماد</span><div class="seg">${SITE_ICONS.map(n=>`<button type="button" data-icon="${n}" aria-pressed="${(x.icon||'grid')===n}">${n}</button>`).join('')}</div></div></div>`).join('')};
  v.innerHTML=topbar('دسته‌بندی‌ها',{actions:`<button class="btn" id="addc">${ic('plus')}دسته‌ی تازه</button>`})+'<p class="hint" style="margin:-8px 0 16px">نام و زیرعنوان هر دسته در منو، فیلترها و صفحه‌ی اصلی نمایش داده می‌شود.</p><div id="cl"></div>';
  draw();
  const dirty=()=>setDirty(true,'تغییرات دسته‌بندی‌ها ذخیره نشده');
  $('#cl').addEventListener('input',e=>{const card=e.target.closest('[data-k]');const f=e.target.dataset.f;if(card&&f){cats[card.dataset.k][f]=e.target.value;if(f==='t'){cats[card.dataset.k].ez=e.target.value;$('h2',card).textContent=e.target.value||'دسته‌ی تازه'}dirty()}});
  $('#cl').addEventListener('click',async e=>{const card=e.target.closest('[data-k]');if(!card)return;const k=card.dataset.k;
    const b=e.target.closest('[data-icon]');if(b){cats[k].icon=b.dataset.icon;$$('[data-icon]',card).forEach(x=>x.setAttribute('aria-pressed',x===b));dirty()}
    if(e.target.closest('[data-del]')){if(!await confirmBox('حذف دسته','دسته‌ی «'+cats[k].t+'» حذف می‌شود.','حذف',true))return;delete cats[k];draw();dirty()}});
  $('#addc').onclick=async()=>{
    const ok=await modal(`<h3>دسته‌ی تازه</h3><p>نشانی دسته فقط حروف کوچک انگلیسی است و بعداً تغییر نمی‌کند.</p><div class="f"><label for="nk">نشانی (انگلیسی)</label><input class="in" id="nk" dir="ltr" placeholder="painting"></div><div class="f"><label for="nt">نام دسته</label><input class="in" id="nt" placeholder="نقاشی"></div><div class="foot"><button class="btn ghost" data-close>انصراف</button><button class="btn" id="mk">افزودن</button></div>`,{onOpen:(box,close)=>{
      $('#mk',box).onclick=()=>{const k=$('#nk',box).value.trim().toLowerCase(),t=$('#nt',box).value.trim();
        if(!/^[a-z][a-z0-9]{1,20}$/.test(k)){toast('نشانی فقط حروف کوچک انگلیسی و عدد، دست‌کم ۲ حرف.',true);return}
        if(cats[k]){toast('این نشانی قبلاً استفاده شده.',true);return}if(!t){toast('نام دسته را بنویسید.',true);return}
        cats[k]={t,ez:t,sub:'',icon:'grid'};close(true)}}});
    if(ok){draw();dirty()}
  };
  $('#sb-save').onclick=async()=>{const btn=$('#sb-save');if(Object.values(cats).some(x=>!x.t.trim())){toast('نام همه‌ی دسته‌ها را بنویسید.',true);return}
    busy(btn,true);try{const d=await api('save',{body:{section:'cats',data:cats}});S.content=d.content;setDirty(false);toast('دسته‌بندی‌ها منتشر شد')}catch(x){toast(x.message,true)}busy(btn,false)};
  $('#sb-cancel').onclick=()=>{setDirty(false);route()};
}

/* ---------------- texts ---------------- */
let TF={q:'',only:false,page:0};
async function viewTexts(v){
  const c=await loadContent();
  v.innerHTML=topbar('متن‌های سایت')+'<div class="card empty"><div class="boot" style="position:static"><span></span></div></div>';
  if(!S.strings){try{S.strings=await fetch(SITE+'data/strings.json?v='+Date.now(),{cache:'no-store'}).then(r=>r.json())}catch(e){S.strings=[]}}
  const draft={fa:Object.assign({},c.text?.fa||{}),en:Object.assign({},c.text?.en||{})};
  const changedCount=()=>new Set([...Object.keys(draft.fa),...Object.keys(draft.en)]).size;
  const PER=25;
  const draw=()=>{
    const q=TF.q.trim().toLowerCase();
    const list=S.strings.filter(s=>(!TF.only||draft.fa[s.fa]!==undefined||draft.en[s.fa]!==undefined)&&(!q||s.fa.toLowerCase().includes(q)||(s.en||'').toLowerCase().includes(q)||(draft.fa[s.fa]||'').toLowerCase().includes(q)));
    const pages=Math.max(1,Math.ceil(list.length/PER));TF.page=Math.min(TF.page,pages-1);
    const slice=list.slice(TF.page*PER,TF.page*PER+PER);
    $('#tl').innerHTML=slice.length?slice.map(s=>{const ch=draft.fa[s.fa]!==undefined||draft.en[s.fa]!==undefined;return `<div class="trow ${ch?'changed':''}" data-key="${esc(s.fa)}">
      <div class="orig">متن فعلی: <span>${esc(s.fa)}</span></div>
      <div class="f" style="margin:0"><label>فارسی</label><textarea class="in" data-l="fa" rows="1" placeholder="${esc(s.fa)}">${esc(draft.fa[s.fa]??'')}</textarea></div>
      <div class="f" style="margin:0"><label>English</label><textarea class="in" data-l="en" rows="1" dir="ltr" placeholder="${esc(s.en||'')}">${esc(draft.en[s.fa]??'')}</textarea></div></div>`}).join('')
      :`<div class="empty">${ic('search')}<p>${TF.only?'هنوز متنی ویرایش نشده است.':'متنی با این عبارت پیدا نشد.'}</p></div>`;
    $('#pg').innerHTML=pages>1?`<button class="btn sm soft" data-p="-1" ${TF.page===0?'disabled':''}>قبلی</button><span>صفحه‌ی ${fa(TF.page+1)} از ${fa(pages)} · ${fa(list.length)} متن</span><button class="btn sm soft" data-p="1" ${TF.page>=pages-1?'disabled':''}>بعدی</button>`:`<span>${fa(list.length)} متن</span>`;
    $$('#tl textarea').forEach(fit);
  };
  const fit=t=>{t.style.height='auto';t.style.height=Math.max(44,t.scrollHeight+2)+'px'};
  v.innerHTML=topbar('متن‌های سایت')+`<div class="card" style="padding:16px 21px"><p class="sub" style="margin:0">متن فعلی هر بخش را پیدا کنید و نسخه‌ی تازه را بنویسید. خالی گذاشتن یعنی همان متن فعلی بماند. تغییر یک متن، همه‌ی جاهایی را که همان جمله آمده عوض می‌کند. نام و توضیح آثار را از بخش «آثار فروشگاه» ویرایش کنید.</p></div>
    <div class="toolbar"><div class="search">${ic('search')}<input class="in" id="tq" placeholder="بخشی از متن را بنویسید؛ مثلاً «از روح هنر»" value="${esc(TF.q)}"></div>
      <div class="seg"><button type="button" data-only="0" aria-pressed="${!TF.only}">همه</button><button type="button" data-only="1" aria-pressed="${TF.only}">ویرایش‌شده‌ها <span id="cc">${fa(changedCount())}</span></button></div></div>
    <div class="card" style="padding:4px 21px"><div id="tl"></div></div><div class="pager" id="pg"></div>`;
  $('#tq').oninput=e=>{TF.q=e.target.value;TF.page=0;draw()};
  $$('[data-only]').forEach(b=>b.onclick=()=>{TF.only=b.dataset.only==='1';TF.page=0;$$('[data-only]').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});
  $('#pg').onclick=e=>{const b=e.target.closest('[data-p]');if(b){TF.page+=+b.dataset.p;draw();window.scrollTo({top:0,behavior:'smooth'})}};
  $('#tl').addEventListener('input',e=>{const t=e.target;if(!t.dataset.l)return;fit(t);const key=t.closest('[data-key]').dataset.key;const val=t.value;
    if(val.trim()===''||val.trim()===(t.dataset.l==='fa'?key:'')) delete draft[t.dataset.l][key];else draft[t.dataset.l][key]=val;
    t.closest('.trow').classList.toggle('changed',draft.fa[key]!==undefined||draft.en[key]!==undefined);$('#cc').textContent=fa(changedCount());setDirty(true,'متن‌های ویرایش‌شده هنوز منتشر نشده')});
  $('#sb-save').onclick=async()=>{const btn=$('#sb-save');busy(btn,true);try{const d=await api('save',{body:{section:'text',data:draft}});S.content=d.content;setDirty(false);toast('متن‌ها منتشر شد')}catch(x){toast(x.message,true)}busy(btn,false)};
  $('#sb-cancel').onclick=()=>{setDirty(false);route()};
  draw();
}

/* ---------------- media ---------------- */
async function viewMedia(v){
  v.innerHTML=topbar('کتابخانه‌ی تصاویر',{actions:`<label class="btn" style="position:relative">${ic('upload')}بارگذاری تصویر<input type="file" id="up" accept="image/jpeg,image/png,image/webp" multiple style="position:absolute;inset:0;opacity:0;cursor:pointer"></label>`})+'<div class="card empty"><div class="boot" style="position:static"><span></span></div></div>';
  const load=async()=>{const d=await api('media');S.media=d.media;draw()};
  const draw=()=>{const m=S.media;$('#view').querySelector('.card,.mgrid,.empty')?.remove();
    const wrap=document.createElement('div');
    wrap.innerHTML=m.length?`<p class="hint" style="margin:-8px 0 13px">تصاویر «استودیو» عکس‌های اصلی سایت‌اند و از اینجا حذف نمی‌شوند. تصویری که در یک اثر استفاده شده هم حذف نمی‌شود.</p><div class="mgrid">${m.map(x=>`<div class="mitem"><div class="im"><img src="${esc(imgUrl(x.small))}" alt="" loading="lazy"></div><div class="mf"><span title="${esc(x.url)}">${esc(x.url.split('/').pop())}</span>
      <button class="btn icon sm" data-copy="${esc(x.url)}" aria-label="کپی نشانی">${ic('copy')}</button>${x.studio?'<span class="badge mute" style="flex:none">استودیو</span>':`<button class="btn icon sm del" data-rm="${esc(x.url)}" aria-label="حذف">${ic('trash')}</button>`}</div></div>`).join('')}</div>`:`<div class="card empty">${ic('image')}<p>هنوز تصویری بارگذاری نشده است.</p></div>`;
    $('#view').append(...wrap.childNodes)};
  $('#view').onclick=async e=>{const cp=e.target.closest('[data-copy]');if(cp){try{await navigator.clipboard.writeText(cp.dataset.copy);toast('نشانی تصویر کپی شد')}catch(_){toast(cp.dataset.copy)}}
    const rm=e.target.closest('[data-rm]');if(rm){if(!await confirmBox('حذف تصویر','این تصویر برای همیشه حذف می‌شود.','حذف',true))return;try{await api('media_delete',{body:{url:rm.dataset.rm}});toast('تصویر حذف شد');await load()}catch(x){toast(x.message,true)}}};
  $('#up').onchange=async e=>{const files=[...e.target.files];if(!files.length)return;toast('در حال بارگذاری '+fa(files.length)+' تصویر…');let n=0;for(const f of files){if(await uploadFile(f))n++}if(n)toast(fa(n)+' تصویر بارگذاری شد');e.target.value='';await load()};
  await load();
}

/* ---------------- settings ---------------- */
async function viewSettings(v){
  const c=await loadContent();const s=Object.assign({telegram:'',phone:'',formKey:''},c.settings||{});
  v.innerHTML=topbar('تنظیمات تماس')+`<form class="card" id="sf" style="max-width:640px" novalidate><h2>راه‌های تماس سایت</h2><p class="sub">همه‌ی دکمه‌های «پیام در تلگرام»، سفارش‌ها و مشاوره‌ها به همین‌ها وصل می‌شوند.</p>
    <div class="f"><label for="tg">آیدی تلگرام</label><input class="in" id="tg" dir="ltr" value="${esc(s.telegram)}" placeholder="m_banihosseini"><small>بدون @ و بدون لینک.</small></div>
    <div class="f"><label for="ph">شماره‌ی تماس استودیو (اختیاری)</label><input class="in" id="ph" dir="ltr" inputmode="tel" value="${esc(s.phone)}" placeholder="0912…"><small>اگر وارد شود، دکمه‌ی «تماس تلفنی» هم در صفحه‌های تأیید سفارش نمایش داده می‌شود.</small></div>
    <div class="f"><label for="fk">کلید Web3Forms (اختیاری)</label><input class="in" id="fk" dir="ltr" value="${esc(s.formKey)}" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"><small>با این کلید، هر سفارش و درخواست مشاوره به ایمیل استودیو هم فرستاده می‌شود. کلید رایگان را از web3forms.com بگیرید.</small></div>
    <button class="btn" id="go">ذخیره و انتشار</button></form>`;
  $('#sf').onsubmit=async e=>{e.preventDefault();const btn=$('#go');busy(btn,true);
    try{const d=await api('save',{body:{section:'settings',data:{telegram:$('#tg').value,phone:toEn($('#ph').value),formKey:$('#fk').value}}});S.content=d.content;toast('تنظیمات منتشر شد')}catch(x){toast(x.message,true)}busy(btn,false)};
}

/* ---------------- users ---------------- */
async function viewUsers(v){
  const d=await api('users');let users=d.users;
  const roleOpts=sel=>Object.entries(S.roles).map(([k,t])=>`<option value="${k}" ${sel===k?'selected':''}>${esc(t)}</option>`).join('');
  const draw=()=>{$('#ul').innerHTML=`<table class="table"><thead><tr><th>کاربر</th><th>سطح دسترسی</th><th class="hide-m">آخرین ورود</th><th>وضعیت</th><th></th></tr></thead><tbody>${users.map(u=>`<tr data-id="${u.id}">
    <td><div class="user"><span class="avatar">${esc((u.name||u.username).charAt(0).toUpperCase())}</span><div><b>${esc(u.name||u.username)}${u.id===S.user.id?' <span class="badge vi">شما</span>':''}</b><small>${esc(u.username)}${u.email?' · '+esc(u.email):''}</small></div></div></td>
    <td>${esc(u.roleT)}</td><td class="hide-m">${ago(u.last)}</td><td>${u.active?'<span class="badge ok">فعال</span>':'<span class="badge mute">غیرفعال</span>'}</td>
    <td><div class="acts"><button class="btn icon" data-edit aria-label="ویرایش">${ic('edit')}</button>${u.id!==S.user.id?`<button class="btn icon del" data-del aria-label="حذف">${ic('trash')}</button>`:''}</div></td></tr>`).join('')}</tbody></table>`};
  v.innerHTML=topbar('کاربران و دسترسی',{actions:`<button class="btn" id="addu">${ic('plus')}کاربر تازه</button>`})+`
    <div class="card"><div id="ul"></div></div>
    <div class="card"><h2>سطح‌های دسترسی</h2><ul class="feed"><li><b>مدیر کل</b><span>همه‌ی بخش‌ها، کاربران، تنظیمات و بازگردانی نسخه‌ها</span></li><li><b>ویرایشگر محتوا</b><span>آثار، دسته‌ها، متن‌ها و تصاویر</span></li><li><b>مدیر فروشگاه</b><span>فقط آثار، قیمت، موجودی و تصاویر</span></li></ul></div>`;
  draw();
  const form=u=>modal(`<h3>${u?'ویرایش کاربر':'کاربر تازه'}</h3><p>${u?'برای تغییر رمز این کاربر، رمز تازه بنویسید؛ خالی یعنی بدون تغییر.':'کاربر با این نام کاربری و رمز وارد پنل می‌شود. ایمیل برای بازیابی رمز لازم است.'}</p>
    <div class="err-msg" id="ue" hidden></div>
    <div class="grid2"><div class="f"><label for="un">نام کاربری</label><input class="in" id="un" dir="ltr" value="${esc(u?.username||'')}" autocomplete="off"></div><div class="f"><label for="nm">نام نمایشی</label><input class="in" id="nm" value="${esc(u?.name||'')}"></div></div>
    <div class="f"><label for="em">ایمیل (Gmail)</label><input class="in" id="em" dir="ltr" type="email" value="${esc(u?.email||'')}" placeholder="name@gmail.com"></div>
    <div class="f"><label for="rl">سطح دسترسی</label><select class="in" id="rl">${roleOpts(u?.role||'editor')}</select></div>
    ${pwField('pw',u?'رمز تازه (اختیاری)':'رمز عبور','new-password','دست‌کم ۸ کاراکتر')}
    <label class="switch" style="margin-bottom:16px"><input type="checkbox" id="ac" ${!u||u.active?'checked':''}><i></i>حساب فعال است</label>
    <div class="foot"><button class="btn ghost" data-close>انصراف</button><button class="btn" id="us">${u?'ذخیره':'افزودن کاربر'}</button></div>`,{onOpen:(box,close)=>{
      $('#us',box).onclick=async()=>{const b=$('#us',box);busy(b,true);
        try{const r=await api('user_save',{body:{id:u?.id||'',username:$('#un',box).value,name:$('#nm',box).value,email:$('#em',box).value,role:$('#rl',box).value,password:$('#pw',box).value,active:$('#ac',box).checked}});users=r.users;draw();toast(u?'کاربر به‌روز شد':'کاربر اضافه شد');close(true)}
        catch(x){const er=$('#ue',box);er.textContent=x.message;er.hidden=false;busy(b,false)}}}});
  $('#addu').onclick=()=>form(null);
  $('#ul').onclick=async e=>{const tr=e.target.closest('tr[data-id]');if(!tr)return;const u=users.find(x=>x.id===tr.dataset.id);
    if(e.target.closest('[data-edit]'))form(u);
    if(e.target.closest('[data-del]')){if(!await confirmBox('حذف کاربر','حساب «'+(u.name||u.username)+'» حذف می‌شود و دیگر نمی‌تواند وارد شود.','حذف',true))return;try{const r=await api('user_delete',{body:{id:u.id}});users=r.users;draw();toast('کاربر حذف شد')}catch(x){toast(x.message,true)}}};
}

/* ---------------- backups ---------------- */
async function viewBackups(v){
  const d=await api('backups');
  v.innerHTML=topbar('نسخه‌های قبلی')+`<div class="card"><h2>بازگشت به نسخه‌ی قبلی</h2><p class="sub">پیش از هر انتشار، نسخه‌ی قبلی سایت نگه داشته می‌شود (۴۰ نسخه‌ی آخر). با بازگرداندن، همان نسخه دوباره منتشر می‌شود.</p>
    ${d.items.length?`<ul class="feed">${d.items.map(b=>`<li><div><b>${dateFa(b.t)}</b><br><small style="color:var(--muted)">${b.by?'منتشرشده توسط '+esc(b.by)+' · ':''}${fa(b.products)} اثر</small></div><button class="btn sm ghost" data-r="${esc(b.file)}" style="margin-inline-start:auto">بازگرداندن</button></li>`).join('')}</ul>`:'<p class="sub" style="margin:0">هنوز نسخه‌ای ذخیره نشده؛ بعد از اولین انتشار، نسخه‌ها اینجا می‌آیند.</p>'}</div>`;
  v.onclick=async e=>{const b=e.target.closest('[data-r]');if(!b)return;if(!await confirmBox('بازگرداندن نسخه','محتوای فعلی سایت با این نسخه جایگزین می‌شود. نسخه‌ی فعلی هم نگه داشته می‌شود.','بازگرداندن'))return;
    busy(b,true);try{const r=await api('restore',{body:{file:b.dataset.r}});S.content=r.content;toast('نسخه بازگردانده و منتشر شد');viewBackups(v)}catch(x){toast(x.message,true);busy(b,false)}};
}

/* ---------------- profile ---------------- */
async function viewProfile(v){
  const u=S.user;
  v.innerHTML=topbar('حساب من')+`<form class="card" id="mf" style="max-width:560px" novalidate><h2>${esc(u.name||u.username)}</h2><p class="sub">نام کاربری: <span dir="ltr">${esc(u.username)}</span> · ${esc(u.roleT)}</p>
    <div class="f"><label for="nm">نام نمایشی</label><input class="in" id="nm" value="${esc(u.name)}"></div>
    <div class="f"><label for="em">ایمیل (Gmail)</label><input class="in" id="em" dir="ltr" type="email" value="${esc(u.email)}" placeholder="name@gmail.com"><small>لینک بازیابی رمز به این ایمیل فرستاده می‌شود.</small></div>
    <h2 style="margin-top:21px">تغییر رمز</h2><p class="sub">اگر نمی‌خواهید رمز را عوض کنید، خالی بگذارید.</p>
    ${pwField('cur','رمز فعلی')}${pwField('np','رمز تازه','new-password','دست‌کم ۸ کاراکتر')}
    <button class="btn" id="go">ذخیره</button></form>`;
  $('#mf').onsubmit=async e=>{e.preventDefault();const btn=$('#go');busy(btn,true);
    try{const d=await api('profile',{body:{name:$('#nm').value,email:$('#em').value,current:$('#cur').value,password:$('#np').value}});S.user=d.user;toast('ذخیره شد');shell();route()}catch(x){toast(x.message,true);busy(btn,false)}};
}

/* ---------------- start ---------------- */
async function startApp(){shell();lastHash=location.hash||'#/';await route()}
(async()=>{
  try{await refreshMe()}catch(e){$('#root').innerHTML=authShell('<div class="err-msg">ارتباط با سرور برقرار نشد. صفحه را دوباره باز کنید.</div>');return}
  if(S.user&&!new URLSearchParams(location.search).get('reset'))startApp();else renderAuth('login');
})();
