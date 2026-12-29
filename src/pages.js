/* =========================================================
   SOOMER — Pages
   ========================================================= */

/* ---------- shared components ---------- */
function card(p,o={}){
  const on=S.wish.includes(p.id),sp=o.space||p.spaces[0];
  const badges=[p.badge==='new'?'<span class="badge v">جدید</span>':'',p.badge==='hot'?'<span class="badge r">محبوب</span>':'',
    p.stock===0?'<span class="badge d">ناموجود</span>':(p.kind==='edition'&&p.stock<=3?`<span class="badge y">${fa(p.stock)} نسخه باقی‌مانده</span>`:'')].join('');
  return `<article class="pcard reveal${p.stock===0?' sold':''}" data-id="${p.id}" data-space="${sp}">
    <div class="mwrap"><a class="media" href="#/p/${p.id}${o.space?'?sp='+o.space:''}" aria-label="${esc(p.t)}"><div class="v v-art">${ART.matted(p)}</div><div class="v v-room"></div></a>
    <div class="badges">${badges}</div>
    <button class="wish${on?' on':''}" data-act="wish" data-id="${p.id}" aria-pressed="${on}" aria-label="افزودن به علاقه‌مندی‌ها">${icon('heart')}</button>
    ${p.stock>0?`<button class="qa" data-act="add" data-id="${p.id}" aria-label="افزودن ${esc(p.t)} به سبد">${icon('bag')}<span>افزودن</span></button>`:''}</div>
    <div class="info"><a class="t" href="#/p/${p.id}${o.space?'?sp='+o.space:''}">${p.t}</a><span class="m">${CATS[p.cat].t} · ${p.style} · ${dimsText(p)}</span>
    <div class="p"><span class="price">${p.stock>0?money(p.price):'<span class="muted">ناموجود</span>'}</span><small>${p.kind==='original'?'تک‌نسخه':'نسخه‌ی محدود'}</small></div></div></article>`;
}
const head=(eb,title,desc='',link='',cls='')=>`<div class="sec-head reveal"><div><span class="eyebrow ${cls}"><i></i>${eb}</span><h2 class="h2">${title}</h2>${desc?`<p class="lead" style="margin-top:8px">${desc}</p>`:''}</div>${link}</div>`;
const crumbs=items=>`<nav class="crumbs" aria-label="مسیر">${items.map((it,i)=>i<items.length-1?`<a href="${it[1]}">${it[0]}</a>${icon('chevL')}`:`<span aria-current="page">${it[0]}</span>`).join('')}</nav>`;
const acc=(items,first=false)=>items.map((it,i)=>`<div class="acc${first&&i===0?' open':''}"><button data-act="acc" aria-expanded="${first&&i===0}">${it.q}${icon('plus')}</button><div class="acc-bd"><div>${it.a.startsWith('<')?it.a:`<p>${it.a}</p>`}</div></div></div>`).join('');
const railNav=id=>`<div class="rail-nav"><button data-rail="${id}" data-dir="1" aria-label="قبلی">${icon('arrowR')}</button><button data-rail="${id}" data-dir="-1" aria-label="بعدی">${icon('arrow')}</button></div>`;
function bindRails(root){$$('[data-rail]',root).forEach(b=>b.addEventListener('click',()=>{const r=$('#'+b.dataset.rail);r.scrollBy({left:+b.dataset.dir*(IS_EN?-1:1)*r.clientWidth*.8,behavior:'smooth'})}))}
function field(name,label,o={}){
  const id='f-'+name;const req=o.req?'':' <span class="opt-t">(اختیاری)</span>';
  let input;if(o.type==='textarea')input=`<textarea class="textarea" id="${id}" name="${name}" placeholder="${o.ph||''}" ${o.req?'required':''}>${esc(o.v||'')}</textarea>`;
  else if(o.type==='select')input=`<select id="${id}" name="${name}">${o.options.map(x=>`<option value="${x}" ${x===o.v?'selected':''}>${x}</option>`).join('')}</select>`;
  else input=`<input class="input${o.ltr?' ltr':''}" id="${id}" name="${name}" type="${o.type||'text'}" inputmode="${o.im||'text'}" placeholder="${o.ph||''}" value="${esc(o.v||'')}" autocomplete="${o.ac||'off'}" ${o.req?'required':''}>`;
  return `<div class="field" data-f="${name}"><label for="${id}">${label}${req}</label>${input}${o.hint?`<span class="hint">${o.hint}</span>`:''}<span class="msg">${icon('alert').replace('<svg','<svg style="width:16px;height:16px"')}<span></span></span></div>`;
}
function setErr(root,name,msg){const f=$(`[data-f="${name}"]`,root);if(!f)return;f.classList.toggle('err',!!msg);$('.msg span',f).textContent=msg||''}
const isPhone=v=>{const s=toEn(v).replace(/[\s\-()]/g,'');return /^09\d{9}$/.test(s)||/^\+?\d{8,15}$/.test(s)};
const isEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
function dropzone(el,list,max,onChange){
  const input=document.createElement('input');input.type='file';input.accept='image/*';input.multiple=true;input.hidden=true;el.appendChild(input);
  const thumbs=el.nextElementSibling;
  const draw=()=>{thumbs.innerHTML=list.map((f,i)=>`<div class="th"><img src="${f.url}" alt="${esc(f.name)}"><button type="button" data-i="${i}" aria-label="حذف تصویر">${icon('close')}</button></div>`).join('');onChange&&onChange()};
  const add=files=>{for(const f of files){if(list.length>=max){toast(`حداکثر ${fa(max)} تصویر`,{type:'err'});break}if(!f.type.startsWith('image/')){toast('فقط فایل تصویری قابل بارگذاری است.',{type:'err'});continue}if(f.size>10*1024*1024){toast('حجم هر تصویر باید کمتر از ۱۰ مگابایت باشد.',{type:'err'});continue}list.push({name:f.name,url:URL.createObjectURL(f),size:f.size,file:f})}draw()};
  el.addEventListener('click',()=>input.click());el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();input.click()}});
  input.addEventListener('change',()=>{add(input.files);input.value=''});
  ['dragenter','dragover'].forEach(ev=>el.addEventListener(ev,e=>{e.preventDefault();el.classList.add('over')}));
  ['dragleave','drop'].forEach(ev=>el.addEventListener(ev,e=>{e.preventDefault();el.classList.remove('over')}));
  el.addEventListener('drop',e=>add(e.dataTransfer.files));
  thumbs.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(b){list.splice(+b.dataset.i,1);draw()}});
  draw();
}
const dropHTML=(t,s)=>`<div class="drop" tabindex="0" role="button">${icon('upload')}<b>${t}</b><small>${s}</small></div><div class="thumbs"></div>`;
const RAW=new Set(['نام','موبایل','ایمیل','توضیحات','نشانی','کد پستی','یادداشت','گیرنده','نمونه‌کار','کد','کد سفارش']);
const msgOf=(title,rows)=>[T(title),...rows.filter(r=>r&&r[1]!==undefined&&r[1]!==''&&r[1]!=='—').map(r=>`${T(r[0])}: ${RAW.has(r[0])?r[1]:T(String(r[1]))}`)].join('\n');
const HANDMADE=`<p class="handmade">${'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>'}<span>هر اثر دست‌ساز و یکتاست؛ نسخه‌ی شما ممکن است در رنگ و جزئیات کمی متفاوت باشد.</span></p>`;
function successBlock({title,name,tg,sent,contact='telegram',phone,photos,next,actions}){
  const who=name?`${esc(name)} عزیز، `:'';
  const how=contact==='call'?`با شماره‌ی <span dir="ltr">${esc(fa(toEn(phone||'')))}</span> با شما تماس می‌گیرد`:'در تلگرام به شما پیام می‌دهد';
  const lead=sent?`${who}درخواست شما به دست ما رسید. کارشناس سومر ظرف ۲۴ ساعت کاری ${how}.`
    :`${who}خلاصه‌ی درخواست آماده است. آن را در تلگرام برای سومر بفرستید؛ پس از دریافت، کارشناس سومر ظرف ۲۴ ساعت کاری ${how}.`;
  const call=CONFIG.phone?`<a class="btn btn-ghost${sent?'':' btn-lg'}" href="tel:${CONFIG.phone}">${icon('phone')}تماس با سومر</a>`:'';
  const msg=`<details class="tg-details"${sent?'':' open'}><summary>${icon('chev')}متن پیام</summary><pre class="tg-msg" data-keep>${esc(tg)}</pre></details>`;
  const box=sent
    ?`<div class="tg-box soft"><div class="tg-hd"><span class="tg-ic">${icon('clock')}</span><div><b>نمی‌خواهید منتظر بمانید؟</b><small>همین حالا در تلگرام پیام بدهید${photos?' و عکس‌هایی را که انتخاب کردید همان‌جا بفرستید':''}.</small></div></div><div class="tg-acts">${tgBtn(tg,'پیام در تلگرام','btn btn-tg')}${call}</div>${msg}</div>`
    :`<div class="tg-box"><div class="tg-hd"><span class="tg-ic">${icon('telegram')}</span><div><b>ارسال درخواست در تلگرام</b><small>هماهنگی‌ها در تلگرام سومر انجام می‌شود: <span dir="ltr">@${TG.id}</span>${photos?'<br>عکس‌ها را هم در همان گفت‌وگو بفرستید.':''}</small></div></div>${tgBtn(tg,'ارسال پیام در تلگرام','btn btn-tg btn-lg btn-block')}${call?`<div class="tg-or"><span>یا</span></div>${call}`:''}${msg}<small class="muted tg-note">متن پیام کپی می‌شود؛ اگر تلگرام خالی باز شد، فقط جای‌گذاری کنید.</small></div>`;
  return `<div class="success"><div class="ok-ico">${icon('check')}</div><h1>${sent?title:'یک قدم تا ثبت درخواست'}</h1><p class="lead">${lead}</p>
    ${next?`<ol class="next-steps">${next.map((n,i)=>`<li><span>${fa(i+1)}</span>${n}</li>`).join('')}</ol>`:''}${box}
    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:22px">${actions}</div></div>`;
}
function timeline(stages,cur){return `<ol class="tl">${stages.map((s,i)=>`<li class="${i<cur?'done':i===cur?'cur':'todo'}"><span class="b">${i<cur?icon('check'):i===cur?icon('clock'):''}</span><b>${s}</b><small>${i<cur?'انجام شد':i===cur?'در حال انجام':'مرحله‌ی بعد'}</small></li>`).join('')}</ol>`}

function expoHTML(ids){
  const ps=ids.map(byId).filter(Boolean);
  const item=(p,i)=>{const is3=ART.is3D(p),f=.8,ar='320/380';
    const lab=`<figcaption class="label"><span class="no">${fa(String(i+1).padStart(2,'0'))}</span><b>${p.t}</b><span>${p.tech}</span><span>${dimsText(p)}</span><span class="pl"><span class="price">${money(p.price)}</span>${p.stock>0?`<button data-act="add" data-id="${p.id}" aria-label="افزودن ${esc(p.t)} به سبد">${icon('bag')}</button>`:''}</span></figcaption>`;
    return is3?`<figure class="exhibit obj" style="--w:${p.w};--h:${r1(p.h/f)}"><div class="spot" aria-hidden="true"></div><a class="ex-art" href="#/p/${p.id}" style="aspect-ratio:${ar}" aria-label="${esc(p.t)}">${ART.object(p)}</a><div class="plinth">${lab}</div></figure>`
      :`<figure class="exhibit" style="--w:${p.w};--h:${p.h}"><div class="spot" aria-hidden="true"></div><a class="ex-art" href="#/p/${p.id}" aria-label="${esc(p.t)}">${p.img?`<img class="art" src="${p.img}" alt="" loading="lazy" decoding="async">`:ART.svg(p)}</a>${lab}</figure>`};
  return `<section class="expo" id="expo" aria-label="نمایشگاه آثار منتخب"><div class="expo-pin">
    <div class="expo-head"><div class="wrap"><div><span class="eyebrow light"><i></i>نمایشگاه سومر</span><h2>آثار منتخب این فصل</h2></div><p>آثار با ابعاد واقعی، کنار هم؛ اسکرول کنید و در گالری قدم بزنید.</p></div></div>
    <div class="expo-wall"><div class="expo-track" id="expoTrack">${ps.map(item).join('')}<a class="exhibit end" href="#/shop"><span>همه‌ی آثار</span><b>${fa(PRODUCTS.length)} اثر در فروشگاه</b>${icon('arrow')}</a></div></div>
    <div class="expo-foot"><div class="wrap"><span id="expoCount" class="expo-count">${fa('01')} / ${fa(String(ps.length).padStart(2,'0'))}</span><div class="expo-progress"><i id="expoBar"></i></div><a class="link" href="#/shop">ورود به فروشگاه ${icon('arrow')}</a></div></div>
  </div></section>`;
}
const r1=n=>Math.round(n*10)/10;

/* =========================================================
   HOME
   ========================================================= */
route(/^\/$/,()=>{
  const slides=[{p:byId('ab1')},{p:byId('ca2')},{p:byId('mx1')}];
  const cnt=k=>PRODUCTS.filter(p=>p.cat===k).length;
  const catOrder=Object.keys(CATS);
  // a cover that reads well in a portrait card: the most popular work of the category with a near-portrait shape
  const catCover=k=>{const l=PRODUCTS.filter(x=>x.cat===k).sort((a,b)=>b.pop-a.pop);return l.find(p=>!p.cut&&p.ar>=.62&&p.ar<=1.05)||l[0]};
  return {title:'از روح هنر تا جان فضا',html:`
  <section class="hero"><div class="wrap hero-grid">
    <div class="hero-copy">
      <span class="eyebrow"><i></i>استودیو هنر سومر</span>
      <h1 class="display"><span>از روح هنر</span><span>تا <em>جان فضا</em></span></h1>
      <p class="lead">هنر دست‌ساز برای خانه و فضای کار؛ آماده یا سفارشی، برای دیوار شما.</p>
      <div class="hero-alt"><a class="link link-violet" href="#/custom">سفارش اثر اختصاصی ${icon('arrow')}</a><a class="link link-yellow" href="#/consult">مشاوره‌ی رایگان انتخاب ${icon('arrow')}</a></div>
    </div>
    <div class="hero-stage gold" aria-roledescription="carousel" aria-label="آثار منتخب">
      <div class="g-a">${slides.map((s,i)=>`<div class="hero-slide${i===0?' on':''}">${i?ART.room(s.p,s.p.spaces[0],{big:1}):ART.room(s.p,s.p.spaces[0],{big:1}).replace('loading="lazy"','loading="eager" fetchpriority="high"')}</div>`).join('')}</div>
      <div class="g-b">${slides.map((s,i)=>`<div class="hero-slide${i===0?' on':''}">${i?ART.matted(s.p,null,true):ART.matted(s.p,null,true).replace('loading="lazy"','loading="eager"')}</div>`).join('')}</div>
      <svg class="spiral" viewBox="0 0 1618 1000" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 1000A1000 1000 0 0 1 1000 0A618 618 0 0 1 1618 618A382 382 0 0 1 1236 1000A236 236 0 0 1 1000 764A146 146 0 0 1 1146 618A90 90 0 0 1 1236 708A56 56 0 0 1 1180 764A34 34 0 0 1 1146 730"/></svg>
      <div class="g-c">
        <div class="g-top"><span class="g-count"><b id="hIdx">${fa('01')}</b><span>/ ${fa('0'+slides.length)}</span></span>
          <span class="g-nav"><button type="button" data-h="-1" aria-label="اثر قبلی">${icon('chevR')}</button><button type="button" data-h="1" aria-label="اثر بعدی">${icon('chevL')}</button></span></div>
        <a class="g-info" id="heroTag" href="#/p/${slides[0].p.id}"></a>
        <i class="g-prog"><i></i></i>
      </div>
    </div>
  </div></section>

  <section class="sec-sm paths-sec"><div class="wrap"><div class="paths">${[
      ['p-buy','#/shop','ab1','فروشگاه','خرید آثار آماده','آثار موجود با قیمت شفاف، آماده‌ی ارسال.','ورود به فروشگاه'],
      ['p-custom','#/custom','mx1','ساخت اختصاصی','سفارش اثر اختصاصی','اثری با ابعاد و رنگ فضای شما.','شروع سفارش'],
      ['p-consult','#/consult','ab3','رایگان','مشاوره‌ی انتخاب اثر','عکس فضا را بفرستید، ما پیشنهاد می‌دهیم.','رزرو مشاوره']
    ].map(([c,h,id,k,t,d,go])=>`<a class="path ${c} reveal" href="${h}"><span class="pt-txt"><span class="pt-k">${k}</span><b class="pt-t">${t}</b><span class="pt-d">${d}</span><span class="pt-go">${go}${icon('chevL')}</span></span><span class="pt-art" aria-hidden="true"><img src="${byId(id).imgS}" alt="" loading="lazy" decoding="async"></span></a>`).join('')}</div></div></section>

  <section class="sec-sm cats-sec"><div class="wrap">
    ${head('دسته‌بندی آثار','هر هنر، یک زبان برای فضا','',`<div class="cs-head-acts"><a class="link" href="#/shop">همه‌ی آثار ${icon('arrow')}</a><div class="rail-nav"><button type="button" data-cs="-1" aria-label="قبلی">${icon('arrowR')}</button><button type="button" data-cs="1" aria-label="بعدی">${icon('arrow')}</button></div></div>`)}
    <div class="cslider reveal" id="catSlider" aria-roledescription="carousel" aria-label="دسته‌بندی آثار"><div class="cs-track">${[0,1].map(r=>catOrder.map(k=>{const p=catCover(k);return `<a class="cs-card" href="#/c/${k}"${r?' aria-hidden="true" tabindex="-1"':''}><span class="cs-img">${ART.svg(p)}</span><span class="cs-n">${fa(cnt(k))} اثر</span><span class="cs-cap"><b>${CATS[k].t}</b><small>${CATS[k].sub}</small></span></a>`}).join('')).join('')}</div></div>
  </div></section>

  <section class="sec space-sec" style="background:var(--paper-2)"><div class="wrap">
    <div class="sec-head center reveal"><div><span class="eyebrow v"><i></i>انتخاب براساس فضا</span><h2 class="h2">برای هر فضا، انتخابی الهام‌بخش</h2><p class="lead" style="margin-top:8px">ببینید هر اثر در کدام فضا بهتر می‌نشیند.</p></div></div>
    <div class="space-tabs" role="tablist" aria-label="فضاها">${Object.entries(SPACES).map(([k,s],i)=>`<button role="tab" aria-selected="${i===0}" data-space="${k}"><span class="si">${icon(s.icon)}</span><span><b>${s.t}</b><small>${s.sub}</small></span></button>`).join('')}</div>
    <div class="space-wrap"><div class="space-scene reveal-img" id="spaceScene"></div><div class="space-list" id="spaceList"></div></div>
  </div></section>

  <section class="sec-sm"><div class="wrap"><div class="cx4 reveal">
    <div class="cx4-body">
      <span class="eyebrow"><i></i>سفارش اختصاصی</span>
      <h2 class="cx4-h">اثری که فقط برای دیوار شما ساخته می‌شود</h2>
      <p class="cx4-lead">ابعاد، رنگ و حال‌وهوای اثر را شما تعیین می‌کنید؛ ما طرح اولیه را می‌فرستیم و بعد از تأیید شما، اثر با دست ساخته می‌شود.</p>
      <ul class="cx4-facts">${[['ruler','ابعاد و رنگ دلخواه'],['eye','طرح اولیه پیش از ساخت'],['shield','پرداخت بعد از تأیید طرح']].map(([ic,t])=>`<li>${icon(ic)}<span>${t}</span></li>`).join('')}</ul>
      <div class="cx4-acts"><a class="btn btn-lg cx4-btn" href="#/custom">${icon('brush')}شروع سفارش اختصاصی</a><a class="cx4-link" href="#/consult">مشاوره‌ی رایگان ${icon('chevL')}</a></div>
    </div>
    <figure class="cx4-art" aria-hidden="true">
      <span class="cx4-room">${ART.room(byId('an3'),'cafe',{big:1})}</span>
      <span class="cx4-sketch"><img src="img/works/an3-sketch.webp" alt="" loading="lazy" decoding="async"><small>طرح اولیه</small></span>
      <span class="cx4-final">${icon('check')}<span><b>${byId('an3').t}</b><small>اثر نهایی روی دیوار</small></span></span>
    </figure>
    <ol class="cx4-steps">${[['درخواست','ابعاد، رنگ و عکس فضا را بفرستید'],['طرح اولیه','طرح و قیمت را برای تأیید می‌فرستیم'],['ساخت','اثر با دست در استودیو ساخته می‌شود'],['ارسال و نصب','بسته‌بندی هنری و ارسال بیمه‌شده']].map(([t,d],i)=>`<li><span class="no">${fa(i+1)}</span><b>${t}</b><small>${d}</small></li>`).join('')}</ol>
  </div></div></section>

  ${expoHTML(['an2','ca3','ab1','mx2','an3','ca2','sc2','ab3','mx3','ca1','an1','mx1'])}`,
  mount(root){
    // hero: golden-rectangle slider
    const st=$('.hero-stage',root),A=$$('.g-a .hero-slide',root),B=$$('.g-b .hero-slide',root),tag=$('#heroTag',root),idx=$('#hIdx',root);let i=0,tm;
    const setTag=(p=slides[i].p)=>{tag.href='#/p/'+p.id;idx.textContent=fa(String(i+1).padStart(2,'0'));
      tag.innerHTML=`<small>${CATS[p.cat].t} · ${dimsText(p)}</small><b>${p.t}</b><span class="pr">${money(p.price)}</span>`;
      st.style.setProperty('--run','none');void st.offsetWidth;st.style.removeProperty('--run')};
    const go=n=>{A[i].classList.remove('on');B[i].classList.remove('on');i=(n+A.length)%A.length;A[i].classList.add('on');B[i].classList.add('on');setTag()};
    const play=()=>{clearInterval(tm);if(REDUCED)return;st.classList.add('playing');tm=setInterval(()=>{if(!document.body.contains(st))return clearInterval(tm);go(i+1)},6500)};
    const pause=()=>{clearInterval(tm);st.classList.remove('playing')};
    $$('[data-h]',root).forEach(b=>b.addEventListener('click',()=>{go(i+ +b.dataset.h);play()}));
    st.addEventListener('mouseenter',pause);st.addEventListener('mouseleave',play);st.addEventListener('focusin',pause);
    setTag();play();
    // spaces: the real artwork previewed in each space, to scale
    const scene=$('#spaceScene',root),list=$('#spaceList',root);
    // categories: auto slider, one card per step, loops seamlessly over a doubled track
    const sl=$('#catSlider',root);if(sl){const tr=$('.cs-track',sl),n=catOrder.length,dir=IS_EN?-1:1;let ci=0,ct,busy=false;
      const step=()=>{const c=tr.children[0];return c.getBoundingClientRect().width+parseFloat(getComputedStyle(tr).columnGap||0)};
      const put=(k,anim)=>{tr.style.transition=anim?'':'none';ci=k;tr.style.transform=`translate3d(${dir*k*step()}px,0,0)`;if(!anim)void tr.offsetWidth};
      const go=d=>{if(busy)return;if(d>0&&ci>=n)put(ci-n,false);if(d<0&&ci<=0)put(ci+n,false);busy=true;put(ci+d,true);setTimeout(()=>busy=false,650)};
      tr.addEventListener('transitionend',()=>{if(ci>=n)put(ci-n,false)});
      const play=()=>{clearInterval(ct);if(REDUCED)return;ct=setInterval(()=>{if(!document.body.contains(sl))return clearInterval(ct);if(!document.hidden)go(1)},3200)};
      const stop=()=>clearInterval(ct);
      $$('[data-cs]',root).forEach(b=>b.addEventListener('click',()=>{go(+b.dataset.cs);play()}));
      sl.addEventListener('mouseenter',stop);sl.addEventListener('mouseleave',play);sl.addEventListener('focusin',stop);sl.addEventListener('focusout',play);
      let x0=null,moved=false;sl.addEventListener('pointerdown',e=>{x0=e.clientX;moved=false});
      sl.addEventListener('pointerup',e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40){moved=true;go(dx*dir>0?1:-1);play()}});
      sl.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false}},true);
      addEventListener('resize',()=>{if(document.body.contains(sl))put(ci,false)});
      play()}
    const SPACE_LEAD={home:'mx1',office:'an2',cafe:'an3',hotel:'ca1'};
    const showSpace=k=>{const items=PRODUCTS.filter(p=>p.spaces.includes(k)&&p.stock>0).sort((a,b)=>b.pop-a.pop);const hero=SPACE_LEAD[k]&&byId(SPACE_LEAD[k])||items.find(p=>p.mocks)||items[0];const pl=ART.placement(hero,k);const spot=hero.spots?.[k]||[(pl.x-120)/5.6,pl.y/5.6];
      const draw=()=>{scene.innerHTML=`<a class="scene-link" href="#/p/${hero.id}?sp=${k}" aria-label="${esc(hero.t)}">${ART.room(hero,k,{gen:1,big:1})}</a><a class="scene-cap" href="#/p/${hero.id}?sp=${k}"><b>${hero.t}</b><span>${dimsText(hero)}</span></a>`;scene.style.setProperty('--fy',Math.max(20,Math.min(60,spot[1]))+'%');scene.classList.remove('swap')};
      if(scene.innerHTML){scene.classList.add('swap');setTimeout(draw,260)}else draw();
      list.innerHTML=[hero,...items.filter(p=>p!==hero)].slice(0,4).map(p=>`<a class="mini" href="#/p/${p.id}?sp=${k}"><div class="art-frame">${ART.svg(p)}</div><div><b>${p.t}</b><span>${CATS[p.cat].t} · ${dimsText(p)}</span></div><span class="pr">${money(p.price)}</span></a>`).join('')+`<a class="btn btn-ghost" href="#/space/${k}" style="margin-top:4px">همه‌ی آثار مناسب ${SPACES[k].t} ${AR}</a>`};
    $$('.space-tabs button',root).forEach(b=>b.addEventListener('click',()=>{$$('.space-tabs button',root).forEach(x=>x.setAttribute('aria-selected',x===b));showSpace(b.dataset.space)}));
    showSpace('home');bindRails(root);
  }};
});

/* =========================================================
   CATALOG (shop / category hub / space hub)
   ========================================================= */
route(/^\/shop$/,(m,q)=>catalog({cat:'all',q}));
route(/^\/c\/(\w+)$/,(m,q)=>CATS[m[1]]?catalog({cat:m[1],q}):pageNotFound());
route(/^\/space\/(\w+)$/,(m,q)=>SPACES[m[1]]?catalog({cat:'all',space:m[1],q}):pageNotFound());

function catalog({cat,space,q}){
  const isCat=cat!=='all';const base=PRODUCTS.filter(p=>(!isCat||p.cat===cat)&&(!space||p.spaces.includes(space)));
  const hasWall=base.some(p=>!ART.is3D(p));
  const prices=base.map(p=>p.price);const PMIN=Math.floor(Math.min(...prices)/1e6)*1e6,PMAX=Math.ceil(Math.max(...prices)/1e6)*1e6;
  const F={cat:new Set(),style:new Set(q.get('style')?[q.get('style')]:[]),space:new Set(),color:new Set(),size:new Set(),orient:new Set(),min:PMIN,max:PMAX,avail:false,sort:'pop'};
  const count=(k,v)=>base.filter(p=>k==='style'?p.style===v:k==='space'?p.spaces.includes(v):k==='color'?p.colors.includes(v):k==='size'?p.size===v:k==='orient'?p.orient===v:p.cat===v).length;
  const styles=[...new Set(base.map(p=>p.style))];
  const title=space?`آثار مناسب ${SPACES[space].t}`:isCat?CATS[cat].t:'فروشگاه آثار';
  const intro=space?SPACES[space].intro:isCat?CATS[cat].intro:'همه‌ی آثار آماده‌ی سومر در یک‌جا؛ با فیلتر سبک، فضا، رنگ، ابعاد و قیمت، اثر مناسب خود را پیدا کنید.';
  const heroP=space?base.filter(p=>!ART.is3D(p)).sort((a,b)=>b.pop-a.pop)[0]:isCat?base.slice().sort((a,b)=>b.pop-a.pop)[0]:byId('an2');
  const heroSpace=space||(heroP.spaces[0]);
  const grp=(key,label,body,closed=false)=>`<div class="fgroup${closed?' closed':''}"><button type="button" data-fg aria-expanded="${!closed}">${label}${icon('chev')}</button><div class="fbody${key==='color'||key==='size'?' wrap-chips':''}">${body}</div></div>`;
  const checks=(key,items)=>items.map(([v,t])=>{const c=count(key,v);return c?`<label class="check"><input type="checkbox" data-fk="${key}" value="${v}" ${F[key].has(v)?'checked':''}>${t}<span class="c">${fa(c)}</span></label>`:''}).join('');
  const filtersHTML=`
    <div class="sheet-hd"><h3>فیلترها</h3><button class="icon-btn" data-close-sheet aria-label="بستن">${icon('close')}</button></div>

    ${grp('style','سبک',checks('style',styles.map(s=>[s,s])))}
    ${!space?grp('space','فضا',checks('space',Object.entries(SPACES).map(([k,s])=>[k,s.t]))):''}
    ${grp('color','رنگ غالب',Object.entries(COLORS).filter(([k])=>count('color',k)).map(([k,c])=>`<button type="button" class="swatch-btn" data-fk="color" data-v="${k}" aria-pressed="false" title="${c.t}" aria-label="${c.t}" style="background:${c.c}"></button>`).join(''))}
    ${grp('size','ابعاد',Object.entries(SIZES).filter(([k])=>count('size',k)).map(([k,s])=>`<button type="button" class="chip" data-fk="size" data-v="${k}" aria-pressed="false">${s.t}</button>`).join(''))}
    ${hasWall?grp('orient','جهت اثر',checks('orient',Object.entries(ORIENTS).map(([k,t])=>[k,t])),true):''}
    ${grp('price','بازه‌ی قیمت',`<div class="range"><div class="track"></div><div class="fill" id="pfill"></div><input type="range" id="pmin" min="${PMIN}" max="${PMAX}" step="500000" value="${PMIN}" aria-label="حداقل قیمت"><input type="range" id="pmax" min="${PMIN}" max="${PMAX}" step="500000" value="${PMAX}" aria-label="حداکثر قیمت"></div><div class="range-vals"><span id="pminv"></span><span id="pmaxv"></span></div>`)}
    <div class="fgroup"><label class="switch"><input type="checkbox" id="avail">فقط آثار موجود</label></div>
    <div class="sheet-ft"><button class="btn btn-soft" data-clear-all style="flex:1">پاک کردن</button><button class="btn btn-buy" data-close-sheet style="flex:2" id="sheetApply">نمایش آثار</button></div>`;
  const tabs=`<div class="rail-x" id="catRail"><button type="button" class="rx-btn rx-s" data-rx="-1" aria-label="قبلی" tabindex="-1">${icon('chevR')}</button><button type="button" class="rx-btn rx-e" data-rx="1" aria-label="بعدی" tabindex="-1">${icon('chevL')}</button><div class="cat-tabs">${[['all','همه']].concat(Object.entries(CATS).map(([k,c])=>[k,c.t])).map(([k,t])=>{const n=PRODUCTS.filter(p=>(k==='all'||p.cat===k)&&(!space||p.spaces.includes(space))).length;const href=space?(k==='all'?`#/space/${space}`:`#/c/${k}`):(k==='all'?'#/shop':`#/c/${k}`);const rp=k==='all'?null:PRODUCTS.filter(p=>p.cat===k).sort((a,b)=>b.pop-a.pop)[0];return n?`<a href="${href}" class="${(k===cat&&!space)||(space&&k==='all')?'on':''}"${(k===cat&&!space)||(space&&k==='all')?' aria-current="page"':''}><i class="th">${rp?ART.svg(rp):icon('grid')}</i>${t}<span>${fa(n)}</span></a>`:''}).join('')}</div></div>`;
  const sp=k=>icon(SPACES[k].icon).replace('<svg','<svg style="width:18px;height:18px"');
  const quick=`<div class="qrow" aria-label="فیلترهای سریع"><div class="chips scroll">
    ${!space?Object.entries(SPACES).filter(([k])=>count('space',k)).map(([k,s])=>`<button class="chip" data-quick="space" data-v="${k}" aria-pressed="false">${sp(k)}${s.t}</button>`).join(''):Object.entries(SPACES).filter(([k])=>k!==space).map(([k,s])=>`<a class="chip" href="#/space/${k}">${sp(k)}${s.t}</a>`).join('')}
    ${styles.length>1?`<span class="qdiv" aria-hidden="true"></span>${styles.map(s=>`<button class="chip" data-quick="style" data-v="${s}" aria-pressed="${F.style.has(s)}">${s}</button>`).join('')}`:''}</div></div>`;
  const others=Object.keys(CATS).filter(k=>k!==cat);
  return {title,html:`<div class="wrap">
    ${crumbs([['خانه','#/'],space?['انتخاب براساس فضا','#/space/home']:['فروشگاه','#/shop'],...(isCat||space?[[title]]:[])].filter(Boolean).map(x=>x.length===1?[x[0]]:x))}
    <section class="cat-hero">
      <div><span class="eyebrow ${space?'v':''}"><i></i>${space?SPACES[space].sub:isCat?CATS[cat].sub:'استودیو هنر سومر'}</span><h1>${title}</h1>
        <div class="cat-links"><a class="link link-violet" href="#/custom${isCat?`?cat=${cat}`:''}">${isCat?`${CATS[cat].ez} اختصاصی سفارش دهید`:'سفارش اثر اختصاصی'} ${icon('arrow')}</a><a class="link link-yellow" href="#/consult${space?`?space=${space}`:''}">کمک برای انتخاب ${icon('arrow')}</a></div></div>
    </section>
    ${tabs}
    <div class="shop">
      <aside class="filters" id="filters" aria-label="فیلترها">${filtersHTML}</aside>
      <section aria-label="آثار">
        <div class="toolbar"><span class="cnt" id="cnt"></span><span class="sp"></span>
          <label class="switch" title="نمایش آثار در فضای واقعی"><input type="checkbox" id="roomSw" ${S.roomView?'checked':''}><span class="sw-label">نمایش در فضا</span>${icon('room').replace('<svg','<svg style="width:20px;height:20px"')}</label>
          <div class="select">${icon('sort')}<select id="sort" aria-label="مرتب‌سازی"><option value="pop">محبوب‌ترین</option><option value="new">جدیدترین</option><option value="pa">ارزان‌ترین</option><option value="pd">گران‌ترین</option><option value="big">بزرگ‌ترین</option></select></div>
          <button class="btn btn-soft btn-sm fbtn" id="openF">${icon('filter')}فیلترها <span id="fcount"></span></button>
        </div>
        <div class="active-f" id="activeF"></div>
        ${HANDMADE.replace('class="handmade"','class="handmade shop-note"')}
        <div class="grid${S.roomView?' show-room':''}" id="grid"></div>
      </section>
    </div>
    ${isCat&&CAT_FAQ[cat]?`<section class="cat-faq"><div class="row2" style="align-items:start;gap:40px"><div>${head('پرسش‌ها',`درباره‌ی ${CATS[cat].t}`,'پاسخ سؤال‌های رایج خریداران این دسته.')}</div><div>${acc(CAT_FAQ[cat],true)}</div></div></section>`:''}
    <section class="sec-sm">${head('بیشتر ببینید',isCat?'دسته‌های دیگر':'براساس نوع اثر','')}
      <div class="more-cats">${(isCat?others:Object.keys(CATS)).slice(0,4).map(k=>{const p=PRODUCTS.filter(x=>x.cat===k).sort((a,b)=>b.pop-a.pop)[0];return `<a class="cat-card reveal" href="#/c/${k}"><div class="art-frame">${ART.svg(p)}</div><span class="n">${fa(PRODUCTS.filter(x=>x.cat===k).length)} اثر</span><div class="cap"><div><b>${CATS[k].t}</b><span>${CATS[k].sub}</span></div><span class="go">${icon('arrow')}</span></div></a>`}).join('')}</div></section>
    </div><div class="sheet-scrim" id="sheetScrim"></div>`,
  mount(root){
    railX($('#catRail',root));
    const grid=$('#grid',root);let first=true;
    const labelOf=(k,v)=>k==='cat'?CATS[v].t:k==='space'?SPACES[v].t:k==='color'?COLORS[v].t:k==='size'?SIZES[v].t:k==='orient'?ORIENTS[v]:v;
    const syncUI=()=>{
      $$('input[data-fk]',root).forEach(i=>i.checked=F[i.dataset.fk].has(i.value));
      $$('button[data-fk]',root).forEach(b=>b.setAttribute('aria-pressed',F[b.dataset.fk].has(b.dataset.v)));
      $$('[data-quick]',root).forEach(b=>b.setAttribute('aria-pressed',F[b.dataset.quick].has(b.dataset.v)));
      const chips=[];['cat','style','space','color','size','orient'].forEach(k=>F[k].forEach(v=>chips.push(`<button class="chip" data-rm="${k}" data-v="${v}">${labelOf(k,v)}${icon('close','x')}</button>`)));
      if(F.min>PMIN||F.max<PMAX)chips.push(`<button class="chip" data-rm="price">${nf.format(F.min/1e6)} تا ${nf.format(F.max/1e6)} میلیون${icon('close','x')}</button>`);
      if(F.avail)chips.push(`<button class="chip" data-rm="avail">فقط موجود${icon('close','x')}</button>`);
      $('#activeF',root).innerHTML=chips.length?chips.join('')+`<button class="clear" data-clear-all>پاک کردن همه</button>`:'';
      $('#fcount',root).textContent=chips.length?`(${fa(chips.length)})`:'';
    };
    const apply=async()=>{
      let list=base.filter(p=>(!F.cat.size||F.cat.has(p.cat))&&(!F.style.size||F.style.has(p.style))&&(!F.space.size||p.spaces.some(s=>F.space.has(s)))&&(!F.color.size||p.colors.some(c=>F.color.has(c)))&&(!F.size.size||F.size.has(p.size))&&(!F.orient.size||F.orient.has(p.orient))&&p.price>=F.min&&p.price<=F.max&&(!F.avail||p.stock>0));
      const so={pop:(a,b)=>b.pop-a.pop,new:(a,b)=>(b.badge==='new')-(a.badge==='new')||a.order-b.order,pa:(a,b)=>a.price-b.price,pd:(a,b)=>b.price-a.price,big:(a,b)=>b.w*b.h-a.w*a.h}[F.sort];
      list.sort((a,b)=>(b.stock>0)-(a.stock>0)||so(a,b));
      syncUI();$('#cnt',root).textContent=`${fa(list.length)} اثر`;$('#sheetApply',root).textContent=`نمایش ${fa(list.length)} اثر`;
      if(!first&&!REDUCED){grid.innerHTML=Array.from({length:Math.min(6,Math.max(3,list.length))},()=>'<div class="skel-card"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>').join('');await wait(260)}
      first=false;
      if(!list.length){grid.innerHTML=`<div class="empty"><svg class="ill" viewBox="0 0 120 120">${''}<path d="M20 100V50a40 40 0 0 1 80 0v50z" fill="#EDE3D6"/><circle cx="60" cy="55" r="16" fill="#FCCB76"/><path d="M38 100l14-22 10 12 8-8 14 18z" fill="#7068DD" opacity=".8"/></svg><h3>اثری با این ترکیب پیدا نشد</h3><p>فیلترها را کمی بازتر کنید، یا همین ترکیب را به‌صورت اختصاصی برایتان بسازیم.</p><div class="btns"><button class="btn btn-soft" data-clear-all>پاک کردن فیلترها</button><a class="btn btn-custom" href="#/custom${isCat?`?cat=${cat}`:''}">${icon('brush')}سفارش همین ترکیب</a></div></div>`;return}
      const ins=`<div class="insert reveal"><div><h3>${isCat?`${CATS[cat].ez} دلخواهتان را پیدا نکردید؟`:'اثر دلخواهتان را پیدا نکردید؟'}</h3><p>بگویید چه می‌خواهید؛ مخصوص دیوار شما می‌سازیمش.</p></div><a class="btn btn-white" href="#/custom${isCat?`?cat=${cat}`:''}">${icon('brush')}سفارش اختصاصی</a><div class="shape">${ART.decoBlob(21,'#fff')}</div></div>`;
      const ins2=`<div class="insert y reveal"><div><h3>بین چند اثر مردد هستید؟</h3><p>عکس فضایتان را بفرستید؛ آثار را روی دیوار خودتان نشانتان می‌دهیم.</p></div><a class="btn" href="#/consult${space?`?space=${space}`:''}">${icon('chat')}مشاوره‌ی رایگان</a><div class="shape">${ART.decoBlob(25,'#fff')}</div></div>`;
      grid.innerHTML=list.map((p,i)=>card(p,{space})+(i===5&&list.length>8?ins:'')).join('')+(list.length<=8?ins:'');
      if($('#roomSw',root).checked)$$('.pcard',grid).forEach(fillRoom);
      observe(grid);
    };
    root.addEventListener('change',e=>{const t=e.target;
      if(t.dataset.fk){F[t.dataset.fk][t.checked?'add':'delete'](t.value);apply()}
      else if(t.id==='avail'){F.avail=t.checked;apply()}
      else if(t.id==='sort'){F.sort=t.value;apply()}
      else if(t.id==='roomSw'){S.roomView=t.checked;save('roomView');grid.classList.toggle('show-room',t.checked);if(t.checked)$$('.pcard',grid).forEach(fillRoom)}});
    root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.fk){const s=F[b.dataset.fk];s.has(b.dataset.v)?s.delete(b.dataset.v):s.add(b.dataset.v);apply()}
      else if(b.dataset.quick){const s=F[b.dataset.quick];s.has(b.dataset.v)?s.delete(b.dataset.v):s.add(b.dataset.v);apply()}
      else if(b.dataset.rm){const k=b.dataset.rm;if(k==='price'){F.min=PMIN;F.max=PMAX;$('#pmin',root).value=PMIN;$('#pmax',root).value=PMAX;drawRange()}else if(k==='avail'){F.avail=false;$('#avail',root).checked=false}else F[k].delete(b.dataset.v);apply()}
      else if(b.hasAttribute('data-clear-all')){['cat','style','space','color','size','orient'].forEach(k=>F[k].clear());F.min=PMIN;F.max=PMAX;F.avail=false;$('#pmin',root).value=PMIN;$('#pmax',root).value=PMAX;$('#avail',root).checked=false;drawRange();apply()}
      else if(b.hasAttribute('data-fg')){const g=b.parentElement;g.classList.toggle('closed');b.setAttribute('aria-expanded',!g.classList.contains('closed'))}
      else if(b.id==='openF'){$('#filters',root).classList.add('open');$('#sheetScrim',root).classList.add('on');document.body.classList.add('lock')}
      else if(b.hasAttribute('data-close-sheet'))closeSheet();
    });
    $('#sheetScrim',root).addEventListener('click',closeSheet);
    const pmin=$('#pmin',root),pmax=$('#pmax',root);
    const drawRange=()=>{let a=+pmin.value,b=+pmax.value;if(a>b-500000){if(document.activeElement===pmin)pmin.value=a=b-500000;else pmax.value=b=a+500000}F.min=a;F.max=b;const pc=v=>(v-PMIN)/(PMAX-PMIN)*100;const fl=$('#pfill',root);fl.style.left=pc(a)+'%';fl.style.right=(100-pc(b))+'%';$('#pminv',root).textContent=`از ${nf.format(a/1e6)} میلیون`;$('#pmaxv',root).textContent=`تا ${nf.format(b/1e6)} میلیون`};
    let rt;[pmin,pmax].forEach(r=>r.addEventListener('input',()=>{drawRange();clearTimeout(rt);rt=setTimeout(apply,300)}));
    drawRange();apply();
  }};
}

/* =========================================================
   PRODUCT
   ========================================================= */
route(/^\/p\/(\w+)$/,(m,q)=>{
  const p=byId(m[1]);if(!p)return pageNotFound();
  const is3=ART.is3D(p),canFrame=false;
  const spq=q&&q.get('sp'),fromSpace=!!(spq&&p.room&&p.spaces.includes(spq)&&(!p.mocks||p.mocks[spq]));
  let frame='none',space=fromSpace?spq:p.spaces[0];
  const related=PRODUCTS.filter(x=>x.id!==p.id&&(x.cat===p.cat||x.spaces.some(s=>p.spaces.includes(s)))).sort((a,b)=>(b.cat===p.cat)-(a.cat===p.cat)||b.pop-a.pop).slice(0,8);
  const stock=p.stock===0?'<span class="stock out"><span class="dot"></span>ناموجود</span>':p.kind==='original'?'<span class="stock"><span class="dot"></span>تک‌نسخه · آماده‌ی ارسال</span>':p.stock<=3?`<span class="stock low"><span class="dot"></span>فقط ${fa(p.stock)} نسخه باقی‌مانده</span>`:`<span class="stock"><span class="dot"></span>نسخه‌ی محدود · موجود</span>`;
  const on=S.wish.includes(p.id);
  return {title:p.t,html:`<div class="wrap">
    ${crumbs([['خانه','#/'],['فروشگاه','#/shop'],[CATS[p.cat].t,'#/c/'+p.cat],[p.t]])}
    <div class="pdp">
      <div class="gallery">
        <div class="g-main" id="gmain">
          <div class="view on" data-v="art"><div class="zoomable" style="width:100%;height:100%">${ART.matted(p,null,true)}</div></div>
          <div class="view" data-v="detail">${ART.detail(p)}</div>
          <div class="view" data-v="photo">${p.room?ART.room(p,space,{big:1}):''}</div>
          <div class="view" data-v="room"></div>
          <div class="view" data-v="gallery"></div>
          <div class="g-tools"><div class="seg" id="spaceSeg" hidden>${p.mocks&&p.spaces.length>1?p.spaces.map(k=>`<button type="button" data-sp="${k}" aria-pressed="${k===space}">${icon(SPACES[k].icon)}${SPACES[k].t}</button>`).join(''):''}</div><span></span></div>
        </div>
        <div class="g-thumbs">
          <button data-view="art" aria-pressed="true" aria-label="نمای اثر">${ART.matted(p)}</button>
          ${p.room?`<button data-view="photo" aria-pressed="false" aria-label="اثر در فضا">${ART.room(p,space)}</button>`:''}
          <button data-view="detail" aria-pressed="false" aria-label="جزئیات بافت">${ART.detail(p)}</button>
        </div>
        ${HANDMADE}
      </div>
      <div class="pinfo">
        <a class="cat-l" href="#/c/${p.cat}">${CATS[p.cat].t} · ${p.style}</a>
        <h1>${p.t}</h1>${stock}
        <div class="pprice"><span class="price" id="pprice">${money(p.price)}</span></div>
        <p class="lead" style="font-size:16.5px">${p.desc}</p>
        <dl class="specs"><div><dt>ابعاد</dt><dd>${dimsText(p)}${p.d?` · عمق ${fa(p.d)}`:''}</dd></div><div><dt>تکنیک</dt><dd>${p.tech}</dd></div><div><dt>متریال</dt><dd>${p.mat}</dd></div><div><dt>نوع اثر</dt><dd>${p.kind==='original'?'اورجینال، تک‌نسخه':'نسخه‌ی محدود با امضا'}</dd></div></dl>
        ${canFrame?`<div class="opt"><div class="lbl">قاب<span id="frameName">بدون قاب</span></div><div class="opts">${FRAMES.map(f=>`<button class="optc" data-frame="${f.id}" aria-pressed="${f.id==='none'}" style="--c:${f.c==='transparent'?'#E2D6C6':f.c}"><span class="fr"></span><span><b>${f.t}</b><small>${f.add?'+ '+moneyT(Math.round(p.price*f.add/10000)*10000):f.sub}</small></span></button>`).join('')}</div></div>`:''}
        <div class="buy-row">${p.stock>0?`<button class="btn btn-buy btn-lg" id="addBtn" data-act="add" data-id="${p.id}" data-frame="none" data-drawer="1">${icon('bag')}افزودن به سبد خرید</button>`:`<a class="btn btn-custom btn-lg" style="flex:1" href="#/custom?ref=${p.id}">${icon('brush')}سفارش اثر مشابه</a>`}<button class="icon-btn${on?' on':''}" data-act="wish" data-id="${p.id}" aria-pressed="${on}" aria-label="علاقه‌مندی">${icon('heart')}</button></div>
        <div class="alt-row"><a class="alt v" href="#/custom?ref=${p.id}"><span class="ic">${icon('brush')}</span><span><b>همین اثر با ابعاد دلخواه</b><small>سفارش اختصاصی براساس این اثر</small></span></a><a class="alt y" href="#/consult?ref=${p.id}"><span class="ic">${icon('chat')}</span><span><b>به فضای من می‌آید؟</b><small>مشاوره‌ی رایگان با عکس فضا</small></span></a></div>
        <ul class="trust-l"><li>${icon('truck')}ارسال بیمه‌شده و نصب</li><li>${icon('shield')}گواهی اصالت</li><li>${icon('box')}بسته‌بندی هنری</li></ul>
        <div class="scale-box"><div class="hd">ابعاد در مقایسه با فضا<span>${dimsText(p)}</span></div>${ART.scale(p)}</div>
        <div style="margin-top:14px">${acc([{q:'ارسال و نصب',a:'<ul><li>تهران: پیک ویژه‌ی آثار هنری، ۱ تا ۲ روز کاری</li><li>سایر شهرها: باربری مطمئن با بسته‌بندی چندلایه، ۳ تا ۵ روز کاری</li><li>امکان نصب در محل برای تهران و کرج</li></ul>'},{q:'نگهداری',a:'اثر را دور از تابش مستقیم و طولانی آفتاب و رطوبت نگه دارید. برای تمیز کردن، از دستمال خشک و نرم استفاده کنید.'}])}</div>
      </div>
    </div>
    <section class="sec-sm">${head('آثار مرتبط','شاید این‌ها را هم بپسندید','',railNav('relRail'))}<div class="rail" id="relRail">${related.map(x=>card(x)).join('')}</div></section>
  </div>
  ${p.stock>0?`<div class="sticky-buy" id="stickyBuy"><div style="flex:1;min-width:0"><b style="display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.t}</b><span class="price" style="font-size:14px" id="spPrice">${money(p.price)}</span></div><button class="btn btn-buy" data-act="add" data-id="${p.id}" data-frame="none" data-drawer="1" id="addBtn2">${icon('bag')}افزودن</button></div>`:''}`,
  mount(root){
    const gm=$('#gmain',root),seg=$('#spaceSeg',root);let view='art';
    const startPhoto=fromSpace;
    const setView=(v,sp)=>{view=v;if(sp)space=sp;$$('.view',gm).forEach(x=>x.classList.toggle('on',x.dataset.v===v));
      if(v==='gallery')$('[data-v=gallery]',gm).innerHTML=ART.gallery(p,frame);
      if(v==='photo'&&p.mocks&&p.spaces.length>1){if(sp)$('[data-v=photo]',gm).innerHTML=ART.room(p,space,{big:1});seg.hidden=false;$$('button',seg).forEach(b=>b.setAttribute('aria-pressed',b.dataset.sp===space))}else seg.hidden=true;
      $$('.g-thumbs button',root).forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===v&&(v!=='room'||b.dataset.sp===space)));gm.style.cursor=v==='art'?'zoom-in':'default';gm.classList.remove('zooming')};
    $$('.g-thumbs button',root).forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view,b.dataset.sp)));
    $$('button',seg).forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();setView('photo',b.dataset.sp)}));
    const z=$('.zoomable',gm);
    gm.addEventListener('pointermove',e=>{if(view!=='art'||e.pointerType!=='mouse')return;const r=gm.getBoundingClientRect();z.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`;gm.classList.add('zooming')});
    gm.addEventListener('pointerleave',()=>gm.classList.remove('zooming'));
    gm.addEventListener('click',e=>{if(view==='art'&&!e.target.closest('.g-tools'))gm.classList.toggle('zooming')});
    $$('.optc',root).forEach(b=>b.addEventListener('click',()=>{frame=b.dataset.frame;$$('.optc',root).forEach(x=>x.setAttribute('aria-pressed',x===b));const f=FRAMES.find(x=>x.id===frame);$('#frameName',root).textContent=f.t;
      const pr=money(priceWithFrame(p,frame));$('#pprice',root).innerHTML=pr;$('#spPrice',root)&&($('#spPrice',root).innerHTML=pr);
      $$('#addBtn,#addBtn2',root).forEach(x=>x.dataset.frame=frame);z.innerHTML=ART.matted(p,frame,true);if(view==='room'||view==='gallery')setView(view)}));
    if(startPhoto)setView('photo',space);
    const sb=$('#stickyBuy',root),ab=$('#addBtn',root);
    if(sb&&ab&&'IntersectionObserver' in window){const o=new IntersectionObserver(([en])=>sb.classList.toggle('on',!en.isIntersecting&&en.boundingClientRect.top<0));o.observe(ab)}
    bindRails(root);
  }};
});

/* =========================================================
   CUSTOM ORDER WIZARD
   ========================================================= */
route(/^\/custom$/,(m,q)=>{
  const ref=q.get('ref')?byId(q.get('ref')):null;
  const draft=store.get('draftCustom',null);
  const C=Object.assign({type:'',space:'',photos:[],wallW:'',wallH:'',size:'',w:'',h:'',style:[],colors:[],budget:15,deadline:'flex',text:'',refs:[],name:S.user?.name||'',phone:S.user?.phone||'',email:'',city:'تهران',contact:'telegram'},!ref&&!q.get('cat')&&!q.get('colors')&&draft?draft:{});
  C.photos=[];C.refs=[];
  if(q.get('cat'))C.type=q.get('cat');
  if(q.get('colors'))C.colors=q.get('colors').split(',').filter(c=>COLORS[c]);
  if(ref){C.type=ref.cat;C.style=[ref.style];C.colors=[...ref.colors];C.space=ref.spaces[0];C.text=IS_EN?`Similar to ${T(ref.t)}, sized and coloured for my space.`:`مشابه اثر «${ref.t}» با ابعاد و رنگ متناسب با فضای من.`;C.budget=Math.max(3,Math.round(ref.price/1e6))}
  const restored=!!(draft&&!ref&&!q.get('cat')&&draft.type);
  const STEPS=['نوع اثر','فضا','ابعاد و سبک','بودجه و توضیحات','اطلاعات تماس'];
  const presets=t=>t==='sculpture'?[['s','کوچک','تا ۳۰ سانتی‌متر',25,30],['m','متوسط','۳۰ تا ۶۰ سانتی‌متر',40,50],['l','بزرگ','بیش از ۶۰ سانتی‌متر',60,90]]:[['s','کوچک','۵۰ × ۷۰',50,70],['m','متوسط','۸۰ × ۱۰۰',80,100],['l','بزرگ','۱۲۰ × ۱۵۰',120,150]];
  let step=0;
  const estimate=()=>{if(!C.type)return null;let w=+toEn(C.w)||0,h=+toEn(C.h)||0;if(C.size&&C.size!=='c'){const pr=presets(C.type).find(x=>x[0]===C.size);if(pr){w=pr[3];h=pr[4]}}if(!w||!h)return null;
    const rate={abstract:9e6,geometric:9e6,calligraphy:11e6,mixed:12e6}[C.type];let base=rate?(w*h/1e4)*rate+1.5e6:h*220000;return [Math.round(base*.8/5e5)*5e5,Math.round(base*1.25/5e5)*5e5]};
  return {title:'سفارش اثر اختصاصی',html:`<div class="wrap">
    ${crumbs([['خانه','#/'],['سفارش اختصاصی']])}
    <div class="phead"><span class="eyebrow v"><i></i>سفارش اختصاصی</span><h1 class="h2" style="margin-top:8px">اثری که فقط برای دیوار شما ساخته می‌شود</h1><p class="lead" style="max-width:640px">در پنج قدم کوتاه بگویید چه می‌خواهید؛ طرح اولیه را رایگان برایتان می‌فرستیم.</p></div>
    <div class="wiz" id="wiz">
      <form class="wiz-card" id="wform" novalidate>
        <div class="progress pg2" id="prog"><div class="pg-m"><span class="pg-n"></span><b class="pg-t"></b></div><ol>${STEPS.map((s,i)=>`<li><span class="dot"><b>${fa(i+1)}</b>${icon('check')}</span><span class="lb">${s}</span></li>`).join('')}</ol></div>
        <div class="wiz-step" data-step="0"><h2>چه اثری در ذهن دارید؟</h2><p class="sub">هر وقت خواستید، قابل تغییر است.</p>
          <div class="choice-grid c5" data-group="type">${Object.entries(CATS).map(([k,c])=>`<button type="button" class="choice" data-v="${k}" aria-pressed="${C.type===k}"><div class="art-frame">${ART.svg(PRODUCTS.filter(p=>p.cat===k).sort((a,b)=>b.pop-a.pop)[0])}</div><b>${c.t}</b><small>${c.sub}</small></button>`).join('')}</div>
          <div class="field" data-f="type" style="margin-top:10px"><span class="msg">${icon('alert').replace('<svg','<svg style="width:16px;height:16px"')}<span></span></span></div></div>
        <div class="wiz-step" data-step="1"><h2>اثر برای کجاست؟</h2><p class="sub">تا رنگ و اندازه را دقیق‌تر پیشنهاد دهیم.</p>
          <div class="choice-grid c5" data-group="space">${Object.entries(SPACES).map(([k,s])=>`<button type="button" class="choice" data-v="${k}" aria-pressed="${C.space===k}"><span class="ci">${icon(s.icon)}</span><b>${s.t}</b></button>`).join('')}<button type="button" class="choice" data-v="other" aria-pressed="${C.space==='other'}"><span class="ci">${icon('sparkle')}</span><b>سایر فضاها</b></button></div>
          <div class="field" data-f="space"><span class="msg">${icon('alert').replace('<svg','<svg style="width:16px;height:16px"')}<span></span></span></div>
          <div class="fstack" style="margin-top:24px"><div class="field"><span class="lbl">عکس فضا یا دیوار <span class="opt-t muted" style="font-weight:500;font-size:13px">(اختیاری، اما بسیار کمک می‌کند)</span></span>${dropHTML('عکس دیوار را اینجا رها کنید یا کلیک کنید','تا ۵ تصویر · هر تصویر حداکثر ۱۰ مگابایت')}</div>
          <div class="row2">${field('wallW','عرض دیوار (سانتی‌متر)',{im:'numeric',ph:'مثلاً ۳۲۰',v:C.wallW})}${field('wallH','ارتفاع دیوار (سانتی‌متر)',{im:'numeric',ph:'مثلاً ۲۸۰',v:C.wallH})}</div></div></div>
        <div class="wiz-step" data-step="2"><h2>ابعاد و حال‌وهوا</h2><p class="sub">یک اندازه انتخاب کنید یا ابعاد دقیق را بنویسید.</p>
          <div class="choice-grid c4" data-group="size" id="sizeGrid"></div>
          <div class="row2" id="customDims" style="margin-top:14px" hidden>${field('w','عرض (سانتی‌متر)',{im:'numeric',ph:'۲۰ تا ۴۰۰',req:1,v:C.w})}${field('h','ارتفاع (سانتی‌متر)',{im:'numeric',ph:'۲۰ تا ۴۰۰',req:1,v:C.h})}</div>
          <div class="field" data-f="size"><span class="msg">${icon('alert').replace('<svg','<svg style="width:16px;height:16px"')}<span></span></span></div>
          <div class="field" style="margin-top:22px"><span class="lbl">سبک <span class="muted" style="font-weight:500;font-size:13px">(چند انتخاب)</span></span><div class="chips" data-multi="style">${STYLES.map(s=>`<button type="button" class="chip" data-v="${s}" aria-pressed="${C.style.includes(s)}">${s}</button>`).join('')}</div></div>
          <div class="field" style="margin-top:18px"><span class="lbl">رنگ‌های غالب</span><div class="pal" data-multi="colors">${Object.entries(COLORS).map(([k,c])=>`<button type="button" data-v="${k}" aria-pressed="${C.colors.includes(k)}"><i style="background:${c.c}"></i>${c.t}</button>`).join('')}</div></div></div>
        <div class="wiz-step" data-step="3"><h2>بودجه و توضیحات</h2><p class="sub">تا تکنیک و متریال مناسب را پیشنهاد دهیم.</p>
          <div class="field"><span class="lbl" style="display:flex;justify-content:space-between">بودجه‌ی تقریبی<b id="budV"></b></span><input type="range" id="budget" min="3" max="80" step="1" value="${C.budget}" style="width:100%;accent-color:var(--violet-ink);direction:ltr" aria-label="بودجه"><div class="range-vals"><span>۳ میلیون</span><span>۸۰ میلیون+</span></div><span class="hint" id="budHint"></span></div>
          <div class="field" style="margin-top:18px"><span class="lbl">زمان مورد نیاز</span><div class="choice-grid" data-group="deadline">${[['fast','فوری','حدود ۲ هفته'],['month','یک ماه','زمان استاندارد'],['flex','انعطاف‌پذیر','بدون عجله']].map(([k,t,s])=>`<button type="button" class="choice row" data-v="${k}" aria-pressed="${C.deadline===k}"><span><b>${t}</b><br><small>${s}</small></span></button>`).join('')}</div></div>
          <div style="margin-top:18px">${field('text','ایده‌ی خود را توضیح دهید',{type:'textarea',req:1,ph:'حس‌وحال، رنگ مبلمان، نور فضا یا کلمه‌ای برای کالیگرافی…',v:C.text})}</div>
          <div class="field" style="margin-top:18px"><span class="lbl">تصاویر مرجع <span class="muted" style="font-weight:500;font-size:13px">(اختیاری)</span></span>${dropHTML('آثار یا تصاویری که دوست دارید','تا ۵ تصویر')}</div></div>
        <div class="wiz-step" data-step="4"><h2>چطور با شما در تماس باشیم؟</h2><p class="sub">برای هماهنگی طرح اولیه با شما در تماسیم.</p>
          <div class="fstack"><div class="row2">${field('name','نام و نام خانوادگی',{req:1,ac:'name',v:C.name})}${field('phone','شماره‌ی موبایل',{req:1,im:'tel',ltr:1,ph:'09xxxxxxxxx',ac:'tel',v:C.phone})}</div>
          <div class="row2">${field('email','ایمیل',{type:'email',ltr:1,ac:'email',v:C.email})}${field('city','شهر',{type:'select',options:CITIES,v:C.city})}</div>
          <div class="field"><span class="lbl">چطور با شما در ارتباط باشیم؟</span><div class="choice-grid c2" data-group="contact">${[['telegram','telegram','پیام در تلگرام','کارشناس در تلگرام پیام می‌دهد'],['call','phone','تماس تلفنی','کارشناس با شماره‌ی شما تماس می‌گیرد']].map(([k,ic,t,sub])=>`<button type="button" class="choice row" data-v="${k}" aria-pressed="${C.contact===k}"><span class="ci">${icon(ic)}</span><span><b>${t}</b><br><small>${sub}</small></span></button>`).join('')}</div></div>
          <h3 class="h3" style="margin-top:10px">بازبینی درخواست</h3><dl class="review" id="review"></dl></div></div>
        <div class="wiz-nav"><button type="button" class="btn btn-soft" id="prev">${icon('arrowR')}قبلی</button><button type="submit" class="btn btn-custom" id="next">بعدی ${AR}</button></div>
      </form>
      <aside class="summary" aria-live="polite"><h3>خلاصه‌ی سفارش شما</h3><div class="preview" id="sPrev"></div><dl id="sList"></dl><div class="est"><small>برآورد اولیه‌ی قیمت</small><b id="est">—</b><small style="margin-top:4px">قیمت نهایی پس از طرح اولیه اعلام می‌شود.</small></div></aside>
    </div></div>`,
  mount(root){
    if(restored)toast('پیش‌نویس قبلی شما بازیابی شد.');
    const form=$('#wform',root);
    const saveDraft=()=>{const {photos,refs,...rest}=C;store.set('draftCustom',rest)};
    const lbl={type:v=>CATS[v]?.t,space:v=>v==='other'?'سایر فضاها':SPACES[v]?.t};
    const sizeText=()=>{if(C.size==='c'){return C.w&&C.h?`${fa(toEn(C.w))} × ${fa(toEn(C.h))} سانتی‌متر`:'—'}const pr=C.type&&presets(C.type).find(x=>x[0]===C.size);return pr?`${pr[1]} (${pr[2]})`:'—'};
    const drawSizes=()=>{const ps=C.type?presets(C.type):presets('abstract');$('#sizeGrid',root).innerHTML=ps.map(([k,t,s])=>`<button type="button" class="choice" data-v="${k}" aria-pressed="${C.size===k}"><span class="ci">${icon('ruler')}</span><b>${t}</b><small>${s}</small></button>`).join('')+`<button type="button" class="choice" data-v="c" aria-pressed="${C.size==='c'}"><span class="ci">${icon('pen')}</span><b>ابعاد دلخواه</b><small>وارد کردن دقیق</small></button>`;$('#customDims',root).hidden=C.size!=='c'};
    const summary=()=>{
      const rep=PRODUCTS.find(p=>p.cat===C.type&&(!C.colors.length||p.colors.some(c=>C.colors.includes(c))))||PRODUCTS.find(p=>p.cat===C.type);
      $('#sPrev',root).innerHTML=rep?ART.room(rep,SPACES[C.space]?C.space:'home'):`<div style="display:grid;place-items:center;height:100%;opacity:.85;font-size:14px">پیش‌نمایش پس از انتخاب نوع اثر</div>`;
      const rows=[['نوع اثر',lbl.type(C.type)||'—'],['فضا',lbl.space(C.space)||'—'],['ابعاد',sizeText()],['سبک',C.style.join('، ')||'—'],['رنگ‌ها',C.colors.map(c=>COLORS[c].t).join('، ')||'—'],['بودجه',`حدود ${fa(C.budget)} میلیون تومان`]];
      $('#sList',root).innerHTML=rows.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
      const e=estimate();$('#est',root).textContent=e?`${nf.format(e[0]/1e6)} تا ${nf.format(e[1]/1e6)} میلیون تومان`:'—';
      $('#budV',root).textContent=`${fa(C.budget)}${C.budget>=80?'+':''} میلیون تومان`;
      $('#budHint',root).textContent=e&&C.budget*1e6<e[0]?'بودجه‌ی شما کمتر از برآورد این ابعاد است؛ می‌توانید ابعاد کوچک‌تر یا نسخه‌ی محدود را در نظر بگیرید.':'';
      $('#review',root).innerHTML=[...rows,['توضیحات',esc(C.text)||'—'],['عکس‌ها',`${fa(C.photos.length)} عکس فضا · ${fa(C.refs.length)} تصویر مرجع`]].map((r,i)=>`<div><button type="button" data-goto="${[0,1,2,2,2,3,3,1][i]}">ویرایش</button><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
      saveDraft();
    };
    const show=n=>{step=n;$$('.wiz-step',root).forEach(s=>s.classList.toggle('on',+s.dataset.step===n));$$('#prog li',root).forEach((d,i)=>{d.className=i<n?'done':i===n?'cur':''});$('#prog',root).style.setProperty('--p',n/(STEPS.length-1));$('#prog .pg-n',root).textContent=IS_EN?`Step ${n+1} of ${STEPS.length}`:`مرحله ${fa(n+1)} از ${fa(STEPS.length)}`;$('#prog .pg-t',root).textContent=T(STEPS[n]);
      $('#prev',root).style.visibility=n?'visible':'hidden';const nx=$('#next',root);nx.innerHTML=n===STEPS.length-1?`${icon('check')}ثبت درخواست سفارش`:`بعدی ${AR}`;
      if(n===2)drawSizes();summary();const top=$('#wiz',root).getBoundingClientRect().top+scrollY-90;if(scrollY>top)scrollTo({top,behavior:'smooth'})};
    const validate=n=>{let ok=true;const err=(k,m)=>{setErr(root,k,m);if(m)ok=false};
      if(n===0)err('type',C.type?'':'لطفاً نوع اثر را انتخاب کنید.');
      if(n===1)err('space',C.space?'':'لطفاً فضا را انتخاب کنید.');
      if(n===2){if(!C.size)err('size','یک اندازه انتخاب کنید یا ابعاد دلخواه را وارد کنید.');else{err('size','');if(C.size==='c'){const w=+toEn(C.w),h=+toEn(C.h);err('w',w>=20&&w<=400?'':'عرض باید بین ۲۰ تا ۴۰۰ باشد.');err('h',h>=20&&h<=400?'':'ارتفاع باید بین ۲۰ تا ۴۰۰ باشد.')}}}
      if(n===3)err('text',C.text.trim().length>=10?'':'لطفاً کمی بیشتر توضیح دهید (حداقل ۱۰ حرف).');
      if(n===4){err('name',C.name.trim().length>=3?'':'نام خود را وارد کنید.');err('phone',isPhone(C.phone)?'':'شماره‌ی موبایل معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹).');err('email',!C.email||isEmail(C.email)?'':'ایمیل معتبر نیست.')}
      if(!ok){const f=$('.field.err',root);f&&f.scrollIntoView({behavior:'smooth',block:'center'})}return ok};
    root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!root.contains(b))return;
      const g=b.parentElement.dataset.group,mu=b.parentElement.dataset.multi;
      if(g){C[g]=b.dataset.v;$$('button',b.parentElement).forEach(x=>x.setAttribute('aria-pressed',x===b));setErr(root,g,'');if(g==='type'){C.size='';}if(g==='size'){$('#customDims',root).hidden=C.size!=='c';setErr(root,'size','')}summary()}
      else if(mu){const arr=C[mu],v=b.dataset.v,i=arr.indexOf(v);i>-1?arr.splice(i,1):arr.push(v);b.setAttribute('aria-pressed',i===-1);summary()}
      else if(b.id==='prev')show(Math.max(0,step-1));
      else if(b.dataset.goto)show(+b.dataset.goto);
    });
    $$('#sizeGrid',root).forEach(sg=>sg.addEventListener('click',e=>{const b=e.target.closest('.choice');if(!b)return;C.size=b.dataset.v;$$('.choice',sg).forEach(x=>x.setAttribute('aria-pressed',x===b));$('#customDims',root).hidden=C.size!=='c';setErr(root,'size','');summary()}));
    form.addEventListener('input',e=>{const t=e.target;if(t.id==='budget'){C.budget=+t.value}else if(t.name&&t.name in C){C[t.name]=t.value;setErr(root,t.name,'')}summary()});
    form.addEventListener('change',e=>{const t=e.target;if(t.name&&t.name in C){C[t.name]=t.value;summary()}});
    const drops=$$('.drop',root);dropzone(drops[0],C.photos,5,summary);dropzone(drops[1],C.refs,5,summary);
    form.addEventListener('submit',async e=>{e.preventDefault();if(!validate(step))return;if(step<STEPS.length-1){show(step+1);return}
      const btn=$('#next',root);btn.classList.add('loading');const {photos,refs}=C;const code=genCode('CU');
      const tgm=msgOf('سلام، درخواست سفارش اثر اختصاصی دارم.',[['کد',code],['نوع اثر',lbl.type(C.type)],['فضا',lbl.space(C.space)],['ابعاد دیوار',C.wallW&&C.wallH?`${C.wallW} × ${C.wallH} سانتی‌متر`:''],['ابعاد اثر',sizeText()],['سبک',C.style.join('، ')],['رنگ‌ها',C.colors.map(c=>COLORS[c].t).join('، ')],['بودجه',`حدود ${C.budget} میلیون تومان`],['زمان',{fast:'فوری (حدود ۲ هفته)',month:'یک ماه',flex:'انعطاف‌پذیر'}[C.deadline]],['توضیحات',C.text.trim()],['نام',C.name],['موبایل',C.phone],['ایمیل',C.email],['شهر',C.city],['روش ارتباط',C.contact==='call'?'تماس تلفنی':'تلگرام'],['تصاویر',photos.length||refs.length?`${photos.length} عکس فضا و ${refs.length} تصویر مرجع؛ در ادامه همین‌جا می‌فرستم.`:'']]);
      const res=await API.submitRequest('custom',{code,name:C.name,phone:C.phone,message:tgm});btn.classList.remove('loading');
      store.set('draftCustom',null);
      $('#wiz',root).outerHTML=successBlock({title:'درخواست شما ثبت شد',name:C.name,tg:tgm,sent:res.sent,contact:C.contact,phone:C.phone,photos:photos.length+refs.length,next:['بررسی درخواست توسط کارشناس سومر',C.contact==='call'?'تماس تلفنی برای هماهنگی جزئیات':'پیام در تلگرام برای هماهنگی جزئیات','ارسال طرح اولیه برای تأیید شما'],actions:`<a class="btn btn-ghost" href="#/shop">دیدن آثار آماده</a><a class="btn btn-ghost" href="#/">بازگشت به خانه</a>`});
      $('.phead',root).remove();scrollTo({top:0,behavior:'smooth'});
    });
    show(0);if(ref){toast(`سفارش براساس «${ref.t}» آماده شد.`)}
  }};
});

/* =========================================================
   CONSULTATION
   ========================================================= */
route(/^\/consult$/,(m,q)=>{
  const ref=q.get('ref')?byId(q.get('ref')):null;
  const K={mode:'video',who:q.get('type')==='biz'?'biz':'home',space:q.get('space')||ref?.spaces[0]||'',time:'',name:S.user?.name||'',phone:S.user?.phone||'',note:ref?(IS_EN?`About ${T(ref.t)}`:`درباره‌ی اثر «${ref.t}»`):'',photos:[]};
  const TIMES=[['am','sunrise','صبح تا ظهر','ساعت ۹ تا ۱۲'],['noon','sun','ظهر تا عصر','ساعت ۱۲ تا ۱۷'],['eve','sunset','عصر تا شب','ساعت ۱۷ تا ۲۳']];
  const timeT=k=>{const t=TIMES.find(x=>x[0]===k);return t?`${t[2]} · ${t[3]}`:''};
  return {title:'مشاوره‌ی رایگان انتخاب اثر',html:`<div class="wrap">
    ${crumbs([['خانه','#/'],['مشاوره']])}
    <div class="phead"><span class="eyebrow y"><i></i>مشاوره‌ی رایگان</span><h1 class="h2" style="margin-top:8px">کدام اثر به فضای شما جان می‌دهد؟</h1><p class="lead" style="max-width:640px">عکس فضایتان را بفرستید؛ در یک گفت‌وگوی کوتاه، اثر مناسبش را با هم پیدا می‌کنیم.</p></div>
    <div class="wiz" id="cwrap"><form class="wiz-card" id="cform" novalidate><div class="fstack">
      ${ref?`<a class="mini" href="#/p/${ref.id}"><div class="art-frame">${ART.svg(ref)}</div><div><b>${ref.t}</b><span>مشاوره درباره‌ی این اثر</span></div></a>`:''}
      <div class="field"><span class="lbl">نوع جلسه</span><div class="choice-grid time-grid" data-g="mode">${[['video','video','تماس تصویری','در تلگرام، از هر شهر'],['chat','telegram','گفت‌وگوی تلگرامی','ارسال عکس و پیام'],['visit','pin','بازدید حضوری','تهران و کرج']].map(([k,ic,t,s])=>`<button type="button" class="choice" data-v="${k}" aria-pressed="${K.mode===k}"><span class="ci">${icon(ic)}</span><b>${t}</b><small>${s}</small></button>`).join('')}</div></div>
      <div class="field"><span class="lbl">مشاوره برای</span><div class="chips" data-g="who">${[['home','فضای شخصی'],['biz','کسب‌وکار (هتل، کافه، دفتر)'],['arch','پروژه‌ی معماری / طراحی داخلی']].map(([k,t])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${K.who===k}">${t}</button>`).join('')}</div></div>
      <div class="field"><span class="lbl">فضا</span><div class="chips" data-g="space">${Object.entries(SPACES).map(([k,s])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${K.space===k}">${icon(s.icon).replace('<svg','<svg style="width:18px;height:18px"')}${s.t}</button>`).join('')}</div></div>
      <div class="field" data-f="time"><span class="lbl">چه زمانی برای تماس با شما بهتر است؟</span><div class="choice-grid time-grid" data-g="time">${TIMES.map(([k,ic,t,s])=>`<button type="button" class="choice" data-v="${k}" aria-pressed="false"><span class="ci">${icon(ic)}</span><b>${t}</b><small>${s}</small></button>`).join('')}</div><span class="msg">${icon('alert').replace('<svg','<svg style="width:16px;height:16px"')}<span></span></span></div>
      <div class="field"><span class="lbl">عکس فضا <span class="muted" style="font-weight:500;font-size:13px">(اختیاری)</span></span>${dropHTML('عکس دیوار یا فضا را بفرستید','کارشناس پیش از جلسه آن را بررسی می‌کند')}</div>
      <div class="row2">${field('name','نام و نام خانوادگی',{req:1,ac:'name',v:K.name})}${field('phone','شماره‌ی موبایل',{req:1,im:'tel',ltr:1,ph:'09xxxxxxxxx',ac:'tel',v:K.phone})}</div>
      ${field('note','توضیحات',{type:'textarea',ph:'سبک مبلمان، رنگ دیوار، بودجه‌ی تقریبی…',v:K.note})}
      <button type="submit" class="btn btn-consult btn-lg btn-block" id="csub">${icon('calendar')}ثبت درخواست مشاوره‌ی رایگان</button>
    </div></form>
    <aside class="summary y"><h3>جلسه‌ی شما</h3><dl id="cs"></dl><div class="est"><small>هزینه‌ی مشاوره</small><b>رایگان</b><small style="margin-top:4px">در صورت خرید، پیش‌نمایش آثار روی عکس دیوار شما هم رایگان است.</small></div></aside></div></div>`,
  mount(root){
    const form=$('#cform',root);
    const draw=()=>{const modeT={video:'تماس تصویری',chat:'گفت‌وگوی تلگرامی',visit:'بازدید حضوری'}[K.mode],whoT={home:'فضای شخصی',biz:'کسب‌وکار',arch:'پروژه‌ی معماری'}[K.who];
      $('#cs',root).innerHTML=[['نوع جلسه',modeT],['برای',whoT],['فضا',SPACES[K.space]?.t||'—'],['زمان تماس',K.time?timeT(K.time):'—'],['عکس‌ها',fa(K.photos.length)]].map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')};
    root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!form.contains(b))return;const g=b.parentElement.dataset.g;
      if(g){K[g]=b.dataset.v;$$('button',b.parentElement).forEach(x=>x.setAttribute('aria-pressed',x===b));if(g==='time')setErr(root,'time','')}
      draw()});
    form.addEventListener('input',e=>{const t=e.target;if(t.name in K){K[t.name]=t.value;setErr(root,t.name,'')}});
    dropzone($('.drop',root),K.photos,5,draw);
    form.addEventListener('submit',async e=>{e.preventDefault();let ok=true;const err=(k,m)=>{setErr(root,k,m);if(m)ok=false};
      err('time',K.time?'':'زمان مناسب برای تماس را انتخاب کنید.');err('name',K.name.trim().length>=3?'':'نام خود را وارد کنید.');err('phone',isPhone(K.phone)?'':'شماره‌ی موبایل معتبر نیست.');
      if(!ok){$('.field.err',root).scrollIntoView({behavior:'smooth',block:'center'});return}
      const b=$('#csub',root);b.classList.add('loading');const {photos}=K;const code=genCode('MS');
      const when=timeT(K.time);
      const tgm=msgOf('سلام، درخواست جلسه‌ی مشاوره‌ی رایگان دارم.',[['کد',code],['نوع جلسه',{video:'تماس تصویری در تلگرام',chat:'گفت‌وگوی تلگرامی',visit:'بازدید حضوری'}[K.mode]],['برای',{home:'فضای شخصی',biz:'کسب‌وکار',arch:'پروژه‌ی معماری / طراحی داخلی'}[K.who]],['فضا',SPACES[K.space]?.t],['زمان مناسب برای تماس',when],['درباره‌ی اثر',ref?`${ref.t} (کد ${ref.id})`:''],['نام',K.name],['موبایل',K.phone],['توضیحات',K.note.trim()],['عکس فضا',photos.length?`${photos.length} عکس؛ در ادامه می‌فرستم.`:'']]);
      const res=await API.submitRequest('consult',{code,name:K.name,phone:K.phone,message:tgm});b.classList.remove('loading');
      $('#cwrap',root).outerHTML=successBlock({title:'درخواست مشاوره ثبت شد',name:K.name,tg:tgm,sent:res.sent,contact:K.mode==='chat'?'telegram':'call',phone:K.phone,photos:photos.length,next:[`تماس کارشناس سومر: ${when}`,'هماهنگی زمان و جزئیات جلسه',K.mode==='visit'?'بازدید حضوری از فضا':K.mode==='video'?'جلسه‌ی تماس تصویری':'گفت‌وگو و ارسال پیشنهاد آثار'],actions:`<a class="btn btn-consult" href="#/shop">دیدن آثار تا زمان جلسه</a><a class="btn btn-ghost" href="#/">بازگشت به خانه</a>`});
      $('.phead',root).remove();scrollTo({top:0,behavior:'smooth'})});
    draw();
  }};
});

/* =========================================================
   CART / CHECKOUT / DONE
   ========================================================= */
route(/^\/cart$/,()=>({title:'سبد خرید',html:`<div class="wrap">${crumbs([['خانه','#/'],['سبد خرید']])}<div class="phead"><h1 class="h2">سبد خرید</h1></div><div id="cartBody"></div></div>`,
  mount(root){const draw=()=>{const {lines,sub,disc,total}=cartTotals();const body=$('#cartBody',root);
    if(!lines.length){body.innerHTML=`<div class="empty">${icon('bag','ill')}<h3>سبد خرید شما خالی است</h3><p>آثار آماده را ببینید یا اثری مخصوص فضای خود سفارش دهید.</p><div class="btns"><a class="btn btn-buy" href="#/shop">ورود به فروشگاه</a><a class="btn btn-custom" href="#/custom">سفارش اختصاصی</a></div></div>
      <section class="sec-sm">${head('پیشنهاد سومر','آثار محبوب این هفته','',railNav('cr'))}<div class="rail" id="cr">${PRODUCTS.filter(p=>p.stock>0).sort((a,b)=>b.pop-a.pop).slice(0,8).map(p=>card(p)).join('')}</div></section>`;bindRails(body);observe(body);return}
    body.innerHTML=`<div class="cart-grid"><div>${lines.map(l=>`<div class="citem"><a class="art-frame" href="#/p/${l.p.id}">${ART.matted(l.p,l.frame)}</a><div><b><a href="#/p/${l.p.id}">${l.p.t}</a></b><small>${CATS[l.p.cat].t} · ${dimsText(l.p)}</small><small>${FRAMES.find(f=>f.id===l.frame).t} · ${l.p.kind==='original'?'تک‌نسخه':'نسخه‌ی محدود'}</small>
      <div class="act">${l.p.kind==='edition'?`<div class="qty"><button data-q="${l.key}" data-d="1" aria-label="افزایش" ${l.qty>=l.p.stock?'disabled':''}>${icon('plus')}</button><span>${fa(l.qty)}</span><button data-q="${l.key}" data-d="-1" aria-label="کاهش">${icon('minus')}</button></div>`:''}<button class="rm" data-rmk="${l.key}">${icon('trash')}حذف</button><button class="rm" style="color:var(--ink-2)" data-later="${l.key}">${icon('heart')}انتقال به علاقه‌مندی</button></div></div><div class="pr price">${money(l.unit*l.qty)}</div></div>`).join('')}
      <a class="link" href="#/shop" style="margin-top:22px">${icon('arrowR')}ادامه‌ی خرید</a></div>
      <aside class="sumbox"><h3>خلاصه‌ی سفارش</h3><div class="sumrow"><span>جمع آثار (${fa(lines.reduce((a,l)=>a+l.qty,0))})</span><span>${money(sub)}</span></div>
        ${disc?`<div class="sumrow disc"><span>تخفیف (${S.coupon})</span><span>− ${money(disc)}</span></div>`:''}<div class="sumrow"><span>هزینه‌ی ارسال</span><span class="muted">مرحله‌ی بعد</span></div>
        <form class="coupon" id="cpf"><input class="input ltr" name="c" placeholder="کد تخفیف" value="${S.coupon||''}" aria-label="کد تخفیف"><button class="btn btn-soft">${S.coupon?'حذف':'اعمال'}</button></form><div class="cmsg" id="cmsg"></div>
        <div class="sumrow tot"><span>مبلغ قابل پرداخت</span><span>${money(total)}</span></div>
        <a class="btn btn-buy btn-lg btn-block" href="#/checkout" style="margin-top:14px">ادامه و انتخاب روش ارسال ${AR}</a>
        <div class="trust" style="grid-template-columns:1fr 1fr 1fr;margin-top:14px"><div>${icon('shield')}پرداخت امن</div><div>${icon('box')}بسته‌بندی هنری</div><div>${icon('truck')}ارسال بیمه‌شده</div></div></aside></div>`;
    $('#cpf',root).addEventListener('submit',e=>{e.preventDefault();if(S.coupon){S.coupon=null;save('coupon');draw();return}const v=toEn(e.target.c.value).trim().toUpperCase();const m=$('#cmsg',root);
      if(!v){m.className='cmsg err';m.textContent='کد تخفیف را وارد کنید.';return}if(COUPONS[v]){S.coupon=v;save('coupon');draw();const mm=$('#cmsg',root);mm.className='cmsg ok';mm.textContent=COUPONS[v].t+' اعمال شد.'}else{m.className='cmsg err';m.textContent='این کد معتبر نیست یا منقضی شده است.'}})};
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.q){setQty(b.dataset.q,+b.dataset.d);draw()}else if(b.dataset.rmk){removeLine(b.dataset.rmk);draw();toast('اثر از سبد حذف شد.')}else if(b.dataset.later){const id=b.dataset.later.split('|')[0];if(!S.wish.includes(id)){S.wish.push(id);save('wish')}removeLine(b.dataset.later);draw();updateCounts('wish');toast('به علاقه‌مندی‌ها منتقل شد.')}});
  draw()}}));

route(/^\/checkout$/,()=>{
  if(!S.cart.length){setTimeout(()=>nav('#/cart'));return {html:''}}
  const O={name:S.user?.name||'',phone:S.user?.phone||'',city:'تهران',address:'',postal:'',ship:'courier',pay:'tg',note:''};
  return {title:'تکمیل خرید',html:`<div class="wrap">${crumbs([['خانه','#/'],['سبد خرید','#/cart'],['تکمیل خرید']])}<div class="phead"><h1 class="h2">تکمیل خرید</h1></div>
    <div class="cart-grid"><form id="cof" novalidate class="fstack">
      <div class="wiz-card"><h3 class="h3" style="margin-bottom:18px">۱. مشخصات گیرنده</h3><div class="fstack"><div class="row2">${field('name','نام و نام خانوادگی',{req:1,ac:'name',v:O.name})}${field('phone','شماره‌ی موبایل',{req:1,im:'tel',ltr:1,ph:'09xxxxxxxxx',ac:'tel',v:O.phone})}</div>
        <div class="row2">${field('city','شهر',{type:'select',options:CITIES,v:O.city})}${field('postal','کد پستی',{im:'numeric',ltr:1,ph:'۱۰ رقم'})}</div>${field('address','نشانی کامل',{type:'textarea',req:1,ac:'street-address',ph:'خیابان، کوچه، پلاک، واحد'})}</div></div>
      <div class="wiz-card"><h3 class="h3" style="margin-bottom:18px">۲. روش ارسال</h3><div class="ship-opts" id="ships"></div></div>
      <div class="wiz-card"><h3 class="h3" style="margin-bottom:18px">۳. پرداخت</h3><div class="ship-opts"><label class="radio-card"><input type="radio" name="pay" value="tg" checked><span><b>هماهنگی پرداخت در تلگرام</b><small>پس از تأیید موجودی، لینک پرداخت امن را در تلگرام می‌فرستیم</small></span><span class="pr">${icon('telegram').replace('<svg','<svg style="width:22px;height:22px"')}</span></label><label class="radio-card"><input type="radio" name="pay" value="invoice"><span><b>پیش‌فاکتور برای شرکت‌ها</b><small>صدور پیش‌فاکتور رسمی و پرداخت پس از تأیید</small></span></label></div>
        <div style="margin-top:16px">${field('note','یادداشت سفارش',{type:'textarea',ph:'مثلاً زمان مناسب تحویل یا توضیحات نصب'})}</div></div>
    </form><aside class="sumbox" id="cosum"></aside></div></div>`,
  mount(root){
    const form=$('#cof',root);
    const drawShips=()=>{const inst=['تهران','کرج'].includes(O.city);if(!inst&&O.ship!=='freight')O.ship='freight';if(O.city==='تهران'&&O.ship==='freight')O.ship='courier';
      $('#ships',root).innerHTML=SHIPPING.map(s=>{const dis=(s.id==='courier'&&O.city!=='تهران')||(s.id==='install'&&!inst)||(s.id==='freight'&&O.city==='تهران');return `<label class="radio-card" style="${dis?'opacity:.45;pointer-events:none':''}"><input type="radio" name="ship" value="${s.id}" ${O.ship===s.id?'checked':''} ${dis?'disabled':''}><span><b>${s.t}</b><small>${s.sub}</small></span><span class="pr">${moneyT(s.price)}</span></label>`}).join('')};
    $('#cosum',root).innerHTML=`<h3>سفارش شما</h3><div id="sumIn"></div><button class="btn btn-buy btn-lg btn-block" id="payBtn" type="button" style="margin-top:14px"></button><p class="muted" style="font-size:12.5px;margin-top:10px;text-align:center">با ثبت سفارش، <a href="#/faq" style="text-decoration:underline">قوانین و شرایط</a> سومر را می‌پذیرید.</p>`;
    $('#payBtn',root).addEventListener('click',()=>submit());
    const drawSum=()=>{const {lines,sub,disc,total}=cartTotals();const sh=SHIPPING.find(s=>s.id===O.ship).price;
      $('#sumIn',root).innerHTML=`<div class="mini-cart">${lines.map(l=>`<div class="citem" style="padding:10px 0"><div class="art-frame">${ART.matted(l.p,l.frame)}</div><div><b style="font-size:14px">${l.p.t}${l.qty>1?` × ${fa(l.qty)}`:''}</b><div class="pr">${money(l.unit*l.qty)}</div></div></div>`).join('')}</div>
        <div class="sumrow"><span>جمع آثار</span><span>${money(sub)}</span></div>${disc?`<div class="sumrow disc"><span>تخفیف</span><span>− ${money(disc)}</span></div>`:''}<div class="sumrow"><span>ارسال</span><span>${money(sh)}</span></div><div class="sumrow tot"><span>مبلغ نهایی</span><span>${money(total+sh)}</span></div>`;
      $('#payBtn',root).innerHTML=`${icon('shield')}${O.pay==='invoice'?'درخواست پیش‌فاکتور':'ثبت سفارش'}`};
    form.addEventListener('input',e=>{const t=e.target;if(t.name in O){O[t.name]=t.value;setErr(root,t.name,'')}});
    form.addEventListener('change',e=>{const t=e.target;if(t.name in O)O[t.name]=t.value;if(t.name==='city')drawShips();if(['city','ship','pay'].includes(t.name))drawSum()});
    async function submit(){let ok=true;const err=(k,m)=>{setErr(root,k,m);if(m)ok=false};
      err('name',O.name.trim().length>=3?'':'نام گیرنده را وارد کنید.');err('phone',isPhone(O.phone)?'':'شماره‌ی موبایل معتبر نیست.');err('address',O.address.trim().length>=10?'':'نشانی کامل را وارد کنید.');err('postal',!O.postal||/^\d{10}$/.test(toEn(O.postal))?'':'کد پستی باید ۱۰ رقم باشد.');
      if(!ok){$('.field.err',root).scrollIntoView({behavior:'smooth',block:'center'});toast('لطفاً موارد مشخص‌شده را کامل کنید.',{type:'err'});return}
      const b=$('#payBtn',root);b.classList.add('loading');const t=cartTotals();const sh=SHIPPING.find(s=>s.id===O.ship).price;
      const res=await API.placeOrder({items:t.lines.map(l=>({id:l.id,frame:l.frame,qty:l.qty,unit:l.unit})),sub:t.sub,disc:t.disc,ship:sh,total:t.total+sh,customer:{...O},coupon:S.coupon});
      S.cart=[];save('cart');S.coupon=null;save('coupon');if(!S.user){S.user={phone:toEn(O.phone),name:O.name};save('user')}updateCounts();nav('#/done/'+res.code)}
    drawShips();drawSum();
  }};
});
route(/^\/done\/([\w-]+)$/,(m)=>{const o=S.orders.find(x=>x.code===m[1]);if(!o)return pageNotFound();
  const cu=o.customer||{},sh=SHIPPING.find(s=>s.id===cu.ship);
  const tgm=msgOf('سلام، سفارش جدید از سایت سومر:',[['کد سفارش',o.code],...o.items.map((it,i)=>{const p=byId(it.id);return [`${IS_EN?'Item':'اثر'} ${i+1}`,`${p?p.t:it.id} (کد ${it.id})${it.frame&&it.frame!=='none'?' · '+FRAMES.find(f=>f.id===it.frame).t:''}${it.qty>1?' × '+it.qty:''} · ${moneyT(it.unit*it.qty)}`]}),['تخفیف',o.disc?moneyT(o.disc):''],['ارسال',sh?`${sh.t} · ${moneyT(o.ship)}`:''],['مبلغ نهایی',moneyT(o.total)],['پرداخت',cu.pay==='invoice'?'پیش‌فاکتور شرکتی':'هماهنگی در تلگرام'],['گیرنده',cu.name],['موبایل',cu.phone],['شهر',cu.city],['نشانی',cu.address],['کد پستی',cu.postal],['یادداشت',cu.note]]);
  return {title:'سفارش ثبت شد',html:`<div class="wrap">${successBlock({title:'سفارش شما ثبت شد',name:cu.name,tg:tgm,sent:o.sent,contact:'call',phone:cu.phone,next:[`مبلغ سفارش: ${moneyT(o.total)}`,'تماس کارشناس برای تأیید موجودی، پرداخت و زمان ارسال','بسته‌بندی هنری و ارسال'],actions:`<a class="btn btn-ghost" href="#/shop">ادامه‌ی خرید</a><a class="btn btn-ghost" href="#/">بازگشت به خانه</a>`})}</div>`,
    mount(){if(o.sent===undefined){o.sent=false;API.submitRequest('order',{code:o.code,name:cu.name,phone:cu.phone,message:tgm}).then(r=>{o.sent=!!r.sent;save('orders');if(r.sent)render()})}}}});

/* =========================================================
   TRACK / ACCOUNT / WISHLIST
   ========================================================= */
route(/^\/(track|account)$/,()=>{setTimeout(()=>nav('#/'));return {html:''}});

route(/^\/wishlist$/,()=>({title:'علاقه‌مندی‌ها',html:`<div class="wrap">${crumbs([['خانه','#/'],['علاقه‌مندی‌ها']])}<div class="phead"><h1 class="h2">علاقه‌مندی‌ها</h1><p class="muted">آثاری که نشان کرده‌اید؛ این فهرست روی همین دستگاه ذخیره می‌شود.</p></div><div id="wl"></div></div>`,
  mount(root){const draw=()=>{const items=S.wish.map(byId).filter(Boolean);$('#wl',root).innerHTML=items.length?`<div class="grid g4">${items.map(p=>card(p)).join('')}</div>`:`<div class="empty">${icon('heart','ill')}<h3>هنوز اثری نشان نکرده‌اید</h3><p>قلب هر اثر را بزنید تا اینجا بماند.</p><div class="btns"><a class="btn btn-buy" href="#/shop">دیدن آثار</a></div></div>`;observe(root)};
    draw();root.addEventListener('click',e=>{if(e.target.closest('[data-act=wish]'))setTimeout(draw,50)})}}));

/* =========================================================
   PROJECTS / COLLAB / ABOUT / FAQ / 404
   ========================================================= */
route(/^\/projects$/,()=>{
  const PJ=[{t:'لابی هتل',s:'hotel',p:'ca3',d:'یک اثر شاخص و پرنور که مهمان در اولین نگاه به یاد می‌سپارد.'},{t:'کافه و رستوران',s:'cafe',p:'an3',d:'رنگ و ریتم جسور برای فضایی که هویت می‌خواهد.'},{t:'دفتر کار و اتاق جلسه',s:'office',p:'mx3',d:'بافت و فرم دقیق، هماهنگ با هویت برند.'},{t:'لابی ساختمان مسکونی',s:'hotel',p:'mx2',d:'آثار حجیم دیواری که با نور روز زنده می‌شوند.'}];
  const hero=byId('an2');
  return {title:'پروژه‌های تجاری',html:`<div class="wrap">${crumbs([['خانه','#/'],['پروژه‌ها']])}
  <section class="pj-hero">
    <div class="pj-copy"><span class="eyebrow v"><i></i>برای هتل‌ها، کافه‌ها، دفاتر و معماران</span>
      <h1 class="display">هنر در مقیاس پروژه</h1>
      <p class="lead">انتخاب، ساخت اختصاصی و نصب آثار برای هتل، کافه و دفتر کار؛ با یک کارشناس همراه از شروع تا تحویل.</p>
      <div class="pj-acts"><a class="btn" href="#/consult?type=biz">${icon('chat')}درخواست مشاوره‌ی تجاری</a><a class="ax-link" href="#/custom">سفارش اختصاصی ${icon('chevL')}</a></div>
      <ul class="pj-facts"><li><b>${fa(Object.keys(CATS).length)}</b><span>دسته‌ی هنری</span></li><li><b>${fa(24)}<small>ساعت</small></b><span>پاسخ کارشناس</span></li><li><b>${icon('check')}</b><span>نصب در محل</span></li></ul></div>
    <div class="pj-media reveal">${ART.room(hero,'hotel',{big:1}).replace('loading="lazy"','loading="eager"')}<a class="ax-chip" href="#/p/${hero.id}"><b>${hero.t}</b><span>${dimsText(hero)}</span></a></div>
  </section>

  <section class="sec-sm arch-sec"><div class="ax reveal">
    <div class="ax-body">
      <span class="eyebrow v"><i></i>معماری و پروژه‌ها</span>
      <h2 class="ax-h">از کیوریشن تا نصب</h2>
      <p class="ax-lead">از یک اثر شاخص برای لابی تا مجموعه‌ای کامل برای هتل، کافه یا دفتر کار.</p>
      <ul class="ax-feats">${[['sparkle','کیوریشن هنری','متناسب با معماری، نور و هویت برند'],['layers','تولید و سفارش حجمی','کیفیت یکسان در همه‌ی فضاها'],['eye','پیش‌نمایش روی رندر','آثار را روی عکس یا رندر پروژه ببینید'],['truck','نصب در محل','ارسال بیمه‌شده و اجرای تخصصی']].map(([ic,t,d])=>`<li><span class="ic">${icon(ic)}</span><span><b>${t}</b><small>${d}</small></span></li>`).join('')}</ul>
      <div class="ax-cta"><a class="btn" href="#/consult?type=biz">درخواست مشاوره‌ی تجاری</a><a class="ax-link" href="#/custom">سفارش اختصاصی ${icon('chevL')}</a></div>
    </div>
    <div class="ax-media">${ART.room(byId('ca3'),'hotel',{big:1})}<a class="ax-chip" href="#/p/ca3"><b>${byId('ca3').t}</b><span>${dimsText(byId('ca3'))}</span></a></div>
  </div></section>


  <section class="sec-sm">${head('ایده برای فضا','هر فضا، یک اثر شاخص','')}
    <div class="pj-grid">${PJ.map(x=>{const p=byId(x.p);return `<a class="pj-card reveal" href="#/p/${p.id}"><span class="pj-img">${ART.room(p,x.s,{big:1})}</span><span class="pj-cap"><small>${SPACES[x.s].t}</small><b>${x.t}</b><span>${x.d}</span><em>${p.t} ${icon('chevL')}</em></span></a>`}).join('')}</div></section>

  <section class="sec-sm"><div class="pj-cta reveal">
    <div><h2 class="h2">معمار یا طراح داخلی هستید؟</h2><p>برای پروژه‌های مستمر، همکاری ویژه‌ی طراحان با شرایط اختصاصی و پیش‌نمایش آثار روی رندر پروژه.</p></div>
    <div class="pj-cta-acts"><a class="btn btn-lg" href="#/collab?tab=arch">${icon('hand')}درخواست همکاری طراحان</a></div>
  </div></section></div>`}});

route(/^\/collab$/,(m,q)=>{const TABS={artist:{t:'هنرمندان',spec:['نقاشی','کالیگرافی','میکس مدیا','مجسمه‌سازی','نقش‌برجسته','سرامیک','سایر']},shop:{t:'آرت‌شاپ‌ها و استودیوها',spec:['تولید','عرضه و فروش','قاب‌سازی','چاپ هنری']},arch:{t:'معماران و طراحان داخلی',spec:['طراحی داخلی مسکونی','طراحی تجاری و هتل','معماری','دکوراتور']}};let tab=TABS[q.get('tab')]?q.get('tab'):'artist';
  return {title:'همکاری با ما',html:`<div class="wrap">${crumbs([['خانه','#/'],['همکاری با ما']])}
  <div class="phead"><span class="eyebrow"><i></i>همکاری با ما</span><h1 class="h2" style="margin-top:8px">با هم، هنر را به فضاهای بیشتری می‌رسانیم</h1><p class="lead" style="max-width:680px">هنرمند، استودیو یا طراح هستید؟ بیایید آثارتان را به فضاهای بیشتری برسانیم.</p></div>
  <div class="wiz" id="clw"><form class="wiz-card fstack" id="clf" novalidate>
    <div class="tabs-x" role="tablist">${Object.entries(TABS).map(([k,t])=>`<button type="button" role="tab" data-t="${k}" aria-selected="${k===tab}">${t.t}</button>`).join('')}</div>
    <div class="row2">${field('name','نام و نام خانوادگی / نام استودیو',{req:1})}${field('phone','شماره‌ی تماس',{req:1,im:'tel',ltr:1,ph:'09xxxxxxxxx'})}</div>
    <div class="row2">${field('email','ایمیل',{type:'email',ltr:1})}${field('city','شهر',{type:'select',options:CITIES,v:'تهران'})}</div>
    <div class="field"><span class="lbl">حوزه‌ی فعالیت</span><div class="chips" id="spec"></div></div>
    ${field('link','لینک نمونه‌کار (سایت، اینستاگرام، بهانس)',{ltr:1,ph:'https://'})}
    <div class="field"><span class="lbl">نمونه‌ی آثار <span class="muted" style="font-weight:500;font-size:13px">(اختیاری)</span></span>${dropHTML('تصاویر نمونه‌کار','تا ۸ تصویر')}</div>
    ${field('msg','درباره‌ی خودتان و نوع همکاری مورد نظر',{type:'textarea',req:1})}
    <button class="btn btn-buy btn-lg" id="clsub" style="align-self:flex-start">${icon('hand')}ارسال درخواست همکاری</button></form>
    <aside class="summary" style="background:var(--red)"><h3>همکاری چطور پیش می‌رود؟</h3>${timeline(['ارسال درخواست و نمونه‌کار','بررسی توسط تیم هنری سومر','جلسه‌ی آشنایی','شروع همکاری'],0).replace('class="tl"','class="tl" style="--line:rgba(255,255,255,.3)"')}</aside></div></div>`,
  mount(root){const sel=new Set();const photos=[];
    const drawSpec=()=>{$('#spec',root).innerHTML=TABS[tab].spec.map(s=>`<button type="button" class="chip" data-sp="${s}" aria-pressed="${sel.has(s)}">${s}</button>`).join('')};
    root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.t){tab=b.dataset.t;sel.clear();$$('[data-t]',root).forEach(x=>x.setAttribute('aria-selected',x===b));drawSpec()}else if(b.dataset.sp){sel.has(b.dataset.sp)?sel.delete(b.dataset.sp):sel.add(b.dataset.sp);b.setAttribute('aria-pressed',sel.has(b.dataset.sp))}});
    dropzone($('.drop',root),photos,8);drawSpec();
    $('#clf',root).addEventListener('input',e=>e.target.name&&setErr(root,e.target.name,''));
    $('#clf',root).addEventListener('submit',async e=>{e.preventDefault();const f=e.target;let ok=true;const err=(k,m)=>{setErr(root,k,m);if(m)ok=false};
      err('name',f.name.value.trim().length>=3?'':'نام را وارد کنید.');err('phone',isPhone(f.phone.value)?'':'شماره‌ی تماس معتبر نیست.');err('email',!f.email.value||isEmail(f.email.value)?'':'ایمیل معتبر نیست.');err('link',!f.link.value||/^https?:\/\/\S+\.\S+/.test(f.link.value)?'':'لینک باید با https:// شروع شود.');err('msg',f.msg.value.trim().length>=10?'':'کمی درباره‌ی خودتان بنویسید.');
      if(!ok){$('.field.err',root).scrollIntoView({behavior:'smooth',block:'center'});return}
      const b=$('#clsub',root);b.classList.add('loading');const code=genCode('CO');
      const tgm=msgOf('سلام، درخواست همکاری با سومر دارم.',[['کد',code],['نوع همکاری',TABS[tab].t],['حوزه',[...sel].join('، ')],['نام',f.name.value],['موبایل',f.phone.value],['ایمیل',f.email.value],['شهر',f.city.value],['نمونه‌کار',f.link.value],['توضیحات',f.msg.value.trim()],['تصاویر',photos.length?`${photos.length} تصویر؛ در ادامه می‌فرستم.`:'']]);
      const res=await API.submitRequest('collab',{code,name:f.name.value,phone:f.phone.value,message:tgm});b.classList.remove('loading');
      $('#clw',root).outerHTML=successBlock({title:'درخواست همکاری ثبت شد',name:f.name.value,tg:tgm,sent:res.sent,contact:'call',phone:f.phone.value,photos:photos.length,next:['بررسی نمونه‌کارها توسط تیم هنری سومر','تماس برای جلسه‌ی آشنایی','شروع همکاری'],actions:`<a class="btn btn-ghost" href="#/">بازگشت به خانه</a>`});$('.phead',root).remove()})}}});

route(/^\/about$/,()=>{
  const W=[['an2',1],['ca1',0],['mx2',0],['sc1',0],['ab3',0]];
  const tile=([id,room],k)=>{const p=byId(id);return `<a class="fw-${k}" href="#/p/${id}" aria-label="${esc(p.t)}">${room?ART.room(p,'home',{big:1}):ART.svg(p)}</a>`};
  return {title:'درباره سومر',html:`<div class="wrap">${crumbs([['خانه','#/'],['درباره سومر']])}
  <section class="ab-hero">
    <div class="ab-copy"><span class="eyebrow"><i></i>استودیو هنر سومر</span>
      <h1 class="display">جایی که هنر به فضا جان می‌دهد</h1>
      <p class="lead">سومر استودیوی هنر و فضاست؛ آثار دست‌ساز می‌سازیم و برای هر دیوار، اثری مخصوص خودش.</p>
      <div class="ab-acts"><a class="btn btn-buy" href="#/shop">${icon('grid')}دیدن آثار</a><a class="btn btn-ghost" href="#/custom">سفارش اختصاصی</a></div></div>
    <div class="fwall reveal">${W.map((w,k)=>tile(w,k+1)).join('')}
      <svg class="spiral" viewBox="0 0 800 500" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 500A500 500 0 0 1 500 0A300 300 0 0 1 800 300A200 200 0 0 1 600 500A100 100 0 0 1 500 400A100 100 0 0 1 600 300"/></svg></div>
  </section>

  <section class="ab-quote reveal"><span class="cg" aria-hidden="true">هنر</span>
    <blockquote>برای ما انتخاب یک اثر فقط به زیبایی آن محدود نمی‌شود؛ ابعاد، رنگ، بافت، معماری و شخصیت فضا بخشی از این انتخاب‌اند.</blockquote></section>

  <section class="sec-sm">${head('روش کار','از ایده تا دیوار شما','')}
    <ol class="ab-steps">${[['گوش دادن','فضا، نور و سلیقه‌ی شما را می‌شناسیم؛ با عکس، گفت‌وگو یا بازدید.'],['طراحی','طرح و پالت رنگ را روی عکس فضای خودتان پیش‌نمایش می‌کنیم.'],['ساخت با دست','هر اثر لایه‌به‌لایه در استودیو ساخته می‌شود؛ هیچ دو اثری یکسان نیستند.'],['نصب','بسته‌بندی هنری، ارسال بیمه‌شده و نصب در محل.']].map((x,i)=>`<li class="reveal"><span class="n">${fa(String(i+1).padStart(2,'0'))}</span><h3>${x[0]}</h3><p>${x[1]}</p></li>`).join('')}</ol></section>

  <section class="sec-sm"><div class="ab-id reveal">
    <div class="ab-mark">${ART.lockup()}</div>
    <div class="ab-id-txt">${head('هویت سومر','یک قاب، دو قوس، سه رنگ','')}
      <p class="lead">نشانه‌ی سومر با حرکتی خوشنویسانه، یک قاب و دو قوس را در هم می‌تند؛ همان‌طور که اثر و فضا در هم تنیده‌اند.</p>
      <ul class="ab-colors">${[['var(--red)','قرمز','خرید آثار آماده'],['var(--violet)','بنفش','سفارش اختصاصی'],['var(--yellow)','زرد','مشاوره‌ی انتخاب']].map(c=>`<li><i style="background:${c[0]}"></i><b>${c[1]}</b><span>${c[2]}</span></li>`).join('')}</ul></div>
  </div></section>

  <section class="sec-sm"><div class="manifesto reveal"><blockquote>در سومر، هنر را تنها برای دیده شدن نمی‌خواهیم؛ آن را برای زندگی کردن در کنارش انتخاب می‌کنیم.</blockquote>
    <div style="display:flex;gap:13px;flex-wrap:wrap;margin-top:34px"><a class="btn btn-consult" href="#/consult">${icon('chat')}مشاوره‌ی رایگان</a><a class="btn btn-white" href="#/collab">همکاری با سومر</a></div></div></section></div>`}});

route(/^\/faq$/,()=>({title:'پرسش‌های متداول',html:`<div class="wrap">${crumbs([['خانه','#/'],['پرسش‌های متداول']])}<div class="faq-wrap"><div class="phead" style="text-align:center"><h1 class="h2">پرسش‌های متداول</h1><p class="muted">پاسخ سؤال‌های رایج درباره‌ی خرید، سفارش اختصاصی، ارسال و همکاری.</p></div>
  <div class="coupon" style="margin-bottom:24px"><input class="input" id="fq" placeholder="جست‌وجو در پرسش‌ها…" aria-label="جست‌وجو در پرسش‌ها"></div><div id="fl">${acc(FAQ.concat(...Object.values(CAT_FAQ)))}</div>
  <div class="split" style="margin-top:40px;grid-template-columns:1fr"><div class="body" style="text-align:center;align-items:center"><h3 class="h3">پاسخ سؤالتان را پیدا نکردید؟</h3><p class="muted">با کارشناسان سومر صحبت کنید.</p><div class="btns"><a class="btn btn-consult" href="#/consult">${icon('chat')}مشاوره</a><a class="btn btn-tg" href="${TG.url}" target="_blank" rel="noopener">${icon('telegram')}پیام در تلگرام</a></div></div></div></div></div>`,
  mount(root){$('#fq',root).addEventListener('input',e=>{const n=norm(e.target.value);$$('.acc',root).forEach(a=>{a.hidden=n&&!norm(a.textContent).includes(n)})})}}));

function pageNotFound(){return {title:'صفحه پیدا نشد',html:`<div class="wrap nf"><div class="big">۴۰۴</div><h1 class="h2">این دیوار هنوز خالی است</h1><p class="lead" style="margin:10px auto 24px;max-width:480px">صفحه‌ای که دنبالش بودید پیدا نشد؛ شاید جابه‌جا شده باشد.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn btn-buy" href="#/">بازگشت به خانه</a><a class="btn btn-ghost" href="#/shop">دیدن آثار</a></div></div>`}}

loadContent().finally(boot);
