/* =========================================================
   SOOMER — Pages
   ========================================================= */

/* ---------- shared components ---------- */
function card(p,o={}){
  const on=S.wish.includes(p.id),sp=o.space||p.spaces[0];
  const badges=[p.badge==='new'?'<span class="badge v">جدید</span>':'',p.badge==='hot'?'<span class="badge r">محبوب</span>':'',
    p.stock===0?'<span class="badge d">ناموجود</span>':(p.kind==='edition'&&p.stock<=3?`<span class="badge y">${fa(p.stock)} نسخه باقی‌مانده</span>`:'')].join('');
  return `<article class="pcard reveal${p.stock===0?' sold':''}" data-id="${p.id}" data-space="${sp}">
    <div class="mwrap"><a class="media" href="#/p/${p.id}" aria-label="${esc(p.t)}"><div class="v v-art">${ART.matted(p)}</div><div class="v v-room"></div></a>
    <div class="badges">${badges}</div>
    <button class="wish${on?' on':''}" data-act="wish" data-id="${p.id}" aria-pressed="${on}" aria-label="افزودن به علاقه‌مندی‌ها">${icon('heart')}</button>
    ${p.stock>0?`<button class="qa" data-act="add" data-id="${p.id}" aria-label="افزودن ${esc(p.t)} به سبد">${icon('bag')}<span>افزودن</span></button>`:''}</div>
    <div class="info"><a class="t" href="#/p/${p.id}">${p.t}</a><span class="m">${CATS[p.cat].t} · ${p.style} · ${dimsText(p)}</span>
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
function successBlock({title,text,code,stages,stage=0,actions,tg,tgNote}){
  return `<div class="success"><div class="ok-ico">${icon('check')}</div><h1>${title}</h1><p class="lead">${text}</p>
    ${tg?`<div class="tg-box"><div class="tg-hd"><span class="tg-ic">${icon('telegram')}</span><div><b>مرحله‌ی آخر: ارسال در تلگرام</b><small>همه‌ی هماهنگی‌های سومر در تلگرام <span dir="ltr">@${TG.id}</span> انجام می‌شود.</small></div></div><pre class="tg-msg" data-keep>${esc(tg)}</pre>${tgBtn(tg,'ارسال پیام در تلگرام','btn btn-tg btn-lg btn-block')}<small class="muted tg-note">${tgNote||'با کلیک، متن پیام کپی هم می‌شود؛ اگر در تلگرام خالی بود، آن را Paste کنید.'}</small></div>`:''}
    ${code?`<div class="code-box"><span>${code}</span><button data-act="copy" data-v="${code}">کپی کد پیگیری</button></div>`:''}
    ${stages?`<div style="text-align:start;max-width:440px;margin:10px auto 0">${timeline(stages,stage)}</div>`:''}
    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:20px">${actions}</div></div>`;
}
function timeline(stages,cur){return `<ol class="tl">${stages.map((s,i)=>`<li class="${i<cur?'done':i===cur?'cur':'todo'}"><span class="b">${i<cur?icon('check'):i===cur?icon('clock'):''}</span><b>${s}</b><small>${i<cur?'انجام شد':i===cur?'در حال انجام':'مرحله‌ی بعد'}</small></li>`).join('')}</ol>`}

function marquee(){const w=['نقاشی','کالیگرافی','نقش‌برجسته','مجسمه','اکسسوری','سفارش اختصاصی','مشاوره'],c=['#FCCB76','#E4503D','#7068DD'];
  const seq=w.map((x,i)=>`<span class="${i%2?'o':''}">${x}</span><i style="background:${c[i%3]}"></i>`).join('');return `<div class="marquee" aria-hidden="true"><div class="mq">${seq}${seq}</div></div>`}
function expoHTML(ids){
  const ps=ids.map(byId).filter(Boolean);
  const item=(p,i)=>{const is3=ART.is3D(p),f=p.art.k==='bowls'?.42:p.art.k==='vases'?.72:.8,ar=p.art.k==='sculpt'?'320/380':'440/380';
    const lab=`<figcaption class="label"><span class="no">${fa(String(i+1).padStart(2,'0'))}</span><b>${p.t}</b><span>${p.tech}</span><span>${dimsText(p)}</span><span class="pl"><span class="price">${money(p.price)}</span>${p.stock>0?`<button data-act="add" data-id="${p.id}" aria-label="افزودن ${esc(p.t)} به سبد">${icon('bag')}</button>`:''}</span></figcaption>`;
    return is3?`<figure class="exhibit obj" style="--w:${p.w};--h:${r1(p.h/f)}"><div class="spot" aria-hidden="true"></div><a class="ex-art" href="#/p/${p.id}" style="aspect-ratio:${ar}" aria-label="${esc(p.t)}">${ART.object(p)}</a><div class="plinth">${lab}</div></figure>`
      :`<figure class="exhibit" style="--w:${p.w};--h:${p.h}"><div class="spot" aria-hidden="true"></div><a class="ex-art" href="#/p/${p.id}" aria-label="${esc(p.t)}">${ART.svg(p)}</a>${lab}</figure>`};
  return `<section class="expo" id="expo" aria-label="نمایشگاه آثار منتخب"><div class="expo-pin">
    <div class="expo-head"><div class="wrap"><div><span class="eyebrow light"><i></i>نمایشگاه سومر</span><h2>آثار منتخب این فصل</h2></div><p>آثار با نسبت ابعاد واقعی‌شان کنار هم نصب شده‌اند. اسکرول کنید و در گالری قدم بزنید؛ نور روی هر اثر که برسد، روشن می‌شود.</p></div></div>
    <div class="expo-wall"><div class="expo-track" id="expoTrack">${ps.map(item).join('')}<a class="exhibit end" href="#/shop"><span>همه‌ی آثار</span><b>${fa(PRODUCTS.length)} اثر در فروشگاه</b>${icon('arrow')}</a></div></div>
    <div class="expo-foot"><div class="wrap"><span id="expoCount" class="expo-count">${fa('01')} / ${fa(String(ps.length).padStart(2,'0'))}</span><div class="expo-progress"><i id="expoBar"></i></div><a class="link" href="#/shop">ورود به فروشگاه ${icon('arrow')}</a></div></div>
  </div></section>`;
}
const r1=n=>Math.round(n*10)/10;

/* =========================================================
   HOME
   ========================================================= */
route(/^\/$/,()=>{
  const slides=[{p:byId('c01'),s:'home'},{p:byId('p01'),s:'office'},{p:byId('s05'),s:'cafe'}];
  const feat=['p01','c01','s01','r01','p06','a01','p02','c04','s02'].map(byId);
  const cnt=k=>PRODUCTS.filter(p=>p.cat===k).length;
  const catOrder=['painting','calligraphy','relief','sculpture','accessory'];
  return {title:'از روح هنر تا جان فضا',html:`
  <section class="hero"><div class="wrap hero-grid">
    <div class="hero-copy">
      <span class="eyebrow"><i></i>استودیو هنر سومر</span>
      <h1 class="display"><span>از روح هنر</span><span>تا <em>جان فضا</em></span></h1>
      <p class="lead">آثار هنری و دکوراتیو برای فضاهای زندگی و کار؛ از تابلوهای آماده تا اثری که فقط برای دیوار شما ساخته می‌شود.</p>
      <div class="start-q">از کدام هنر شروع کنیم؟</div>
      <div class="cat-pick">${catOrder.map(k=>{const p=PRODUCTS.find(x=>x.cat===k);return `<a href="#/c/${k}"><div class="art-frame">${ART.svg(p)}</div><b>${CATS[k].t}</b><small>${fa(cnt(k))} اثر</small></a>`}).join('')}</div>
      <div class="hero-alt"><a class="link link-violet" href="#/custom">سفارش اثر اختصاصی ${icon('arrow')}</a><a class="link link-yellow" href="#/consult">مشاوره‌ی رایگان انتخاب ${icon('arrow')}</a></div>
    </div>
    <div class="hero-stage" data-par="-50">
      <div class="blob-deco" style="width:46%;top:-6%;inset-inline-end:-12%">${ART.decoBlob(4,'#FCCB76',300,true)}</div>
      <div class="blob-deco" style="width:30%;bottom:-6%;inset-inline-start:-10%">${ART.decoBlob(9,'#7068DD',300,true)}</div>
      <div class="arch-win">${slides.map((s,i)=>`<div class="hero-slide${i===0?' on':''}">${ART.room(s.p,s.s)}</div>`).join('')}</div>
      <a class="hero-tag" id="heroTag" href="#/p/${slides[0].p.id}"></a>
      <div class="hero-ctrl" role="tablist" aria-label="اسلایدها">${slides.map((s,i)=>`<button role="tab" aria-label="اسلاید ${fa(i+1)}" data-i="${i}" class="${i===0?'on':''}"></button>`).join('')}</div>
    </div>
  </div></section>

  <section class="sec-sm"><div class="wrap"><div class="paths">
    <a class="path p-buy reveal" href="#/shop"><span class="num">۰۱</span><div class="ico">${icon('bag')}</div><h3>خرید آثار آماده</h3><p>تابلو، کالیگرافی، مجسمه و نقش‌برجسته؛ با قیمت و موجودی شفاف، آماده‌ی ارسال.</p><span class="link"><span>ورود به فروشگاه</span>${icon('arrow')}</span><div class="shape">${ART.decoBlob(3,'#fff')}</div></a>
    <a class="path p-custom reveal" href="#/custom"><span class="num">۰۲</span><div class="ico">${icon('brush')}</div><h3>سفارش اثر اختصاصی</h3><p>ابعاد، رنگ و حال‌وهوای فضای خود را بگویید؛ اثری فقط برای دیوار شما می‌سازیم.</p><span class="link"><span>شروع سفارش</span>${icon('arrow')}</span><div class="shape">${ART.decoBlob(5,'#fff')}</div></a>
    <a class="path p-consult reveal" href="#/consult"><span class="num">۰۳</span><div class="ico">${icon('chat')}</div><h3>مشاوره‌ی انتخاب اثر</h3><p>عکس فضایتان را بفرستید؛ کارشناس سومر اثر متناسب با معماری و دکوراسیون را پیشنهاد می‌دهد.</p><span class="link"><span>رزرو مشاوره‌ی رایگان</span>${icon('arrow')}</span><div class="shape">${ART.decoBlob(7,'#fff')}</div></a>
  </div></div></section>
  ${marquee()}
  <section class="sec"><div class="wrap">
    ${head('دسته‌بندی آثار','هر هنر، یک زبان برای فضا','<span style="display:block;max-width:520px">مجموعه‌ای از آثار هنری و دکوراتیو برای فضاهای خاص؛ دسته‌ی مورد علاقه‌تان را انتخاب کنید.</span>',`<a class="link" href="#/shop">همه‌ی آثار ${icon('arrow')}</a>`)}
    <div class="cat-grid">${catOrder.map((k,i)=>{const p=PRODUCTS.filter(x=>x.cat===k).sort((a,b)=>b.pop-a.pop)[0];return `<a class="cat-card reveal" href="#/c/${k}"><div class="art-frame">${i===0?ART.room(p,'home'):ART.svg(p)}</div><span class="n">${fa(cnt(k))} اثر</span><div class="cap"><div><b>${CATS[k].t}</b><span>${CATS[k].sub}</span></div><span class="go">${icon('arrow')}</span></div></a>`}).join('')}</div>
  </div></section>

  <section class="sec" style="background:var(--paper-2)"><div class="wrap">
    ${head('انتخاب براساس فضا','برای هر فضا، انتخابی الهام‌بخش','آثار متناسب با سبک و نیاز فضای شما؛ فضا را انتخاب کنید تا ببینید چه آثاری در آن می‌نشینند.','','v')}
    <div class="space-tabs" role="tablist">${Object.entries(SPACES).map(([k,s],i)=>`<button role="tab" aria-selected="${i===0}" data-space="${k}">${icon(s.icon)}${s.t}</button>`).join('')}</div>
    <div class="space-wrap"><div class="space-scene reveal-img" id="spaceScene"></div><div class="space-list" id="spaceList"></div></div>
  </div></section>

  ${expoHTML(['c04','p06','s01','p01','r04','c01','s05','p04','r01','a01'])}

  <section class="sec"><div class="wrap"><div class="manifesto mf reveal">
    <div class="mf-text"><span class="eyebrow light"><i></i>یک تجربه‌ی کوچک</span>
      <blockquote>دیوار خالی، فقط یک <mark>فضای خالی</mark> نیست.</blockquote>
      <p>با انتخاب یک اثر هنری، به فضای زندگی و کار خود شخصیت بدهید. این بوم خالی مال شماست؛ رنگ‌ها را روی آن بکشید تا ببینید یک دیوار چطور جان می‌گیرد. اگر حس آن را دوست داشتید، همان را برایتان می‌سازیم.</p>
      <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:28px"><a class="btn btn-consult" href="#/consult">${icon('chat')}کمک می‌خواهم انتخاب کنم</a><a class="btn btn-white" href="#/about">داستان سومر</a></div></div>
    <div class="mf-art"><div class="paint-light" aria-hidden="true"></div>
      <div class="paint" id="paint"><canvas role="img" aria-label="بوم نقاشی تعاملی"></canvas><div class="paint-hint">${icon('brush')}<span>${matchMedia('(pointer:fine)').matches?'ماوس را روی بوم حرکت دهید':'با انگشت روی بوم نقاشی کنید'}</span></div></div>
      <div class="plaque"><b>بی‌عنوان، ${YR()}</b><span>اثر شما · رنگ روی دیوار خالی</span></div>
      <div class="paint-tools"><div class="pcols" role="group" aria-label="رنگ قلم">${[['yellow','#F4B860','زرد'],['red','#E4503D','قرمز'],['violet','#7068DD','بنفش'],['ink','#2B2420','مرکب']].map(([k,c,n])=>`<button type="button" data-pc="${k}" aria-pressed="${k==='red'}" style="--c:${c}" aria-label="${n}"></button>`).join('')}</div><button type="button" class="ptool" data-pclear>پاک کردن بوم</button><a class="btn btn-custom btn-sm" id="paintCTA" href="#/custom">${icon('brush')}سفارش اثری با این رنگ‌ها</a></div></div>
  </div></div></section>

  <section class="sec"><div class="wrap">
    ${head('سفارش اختصاصی','اثری که فقط برای دیوار شما ساخته می‌شود','از ایده تا نصب، در چهار مرحله‌ی شفاف.',`<a class="btn btn-custom" href="#/custom">${icon('brush')}شروع سفارش اختصاصی</a>`,'v')}
    <div class="steps">${[['درخواست و عکس فضا','نوع اثر، ابعاد و حال‌وهوا را انتخاب کنید و عکس دیوار را بفرستید.'],['طرح اولیه و پیش‌نمایش','طرح اولیه را روی عکس فضای خودتان می‌بینید و تأیید می‌کنید.'],['ساخت اثر','با پیش‌پرداخت، ساخت شروع می‌شود و گزارش مراحل را دریافت می‌کنید.'],['ارسال و نصب','بسته‌بندی هنری، ارسال بیمه‌شده و نصب در محل.']].map((s,i)=>`<div class="step reveal"><div class="n">${fa(i+1)}</div><h4>${s[0]}</h4><p>${s[1]}</p></div>`).join('')}</div>
  </div></section>

  <section class="sec-sm"><div class="wrap"><div class="split biz reveal">
    <div class="art-frame">${ART.room(byId('c04'),'hotel')}</div>
    <div class="body"><span class="eyebrow v"><i></i>برای کسب‌وکارها و معماران</span><h2 class="h2">هتل، کافه، دفتر کار؛ هنر در مقیاس پروژه</h2><p class="lead">کیوریشن آثار متناسب با معماری، سفارش حجمی، تولید اختصاصی و نصب در محل؛ با یک کارشناس اختصاصی از ابتدا تا تحویل.</p>
      <div class="btns"><a class="btn btn-consult" href="#/consult?type=biz">${icon('chat')}درخواست مشاوره‌ی تجاری</a><a class="btn btn-ghost" href="#/projects">خدمات پروژه‌ای</a></div></div>
  </div></div></section>

  <section class="sec-sm"><div class="wrap"><div class="split reveal">
    <div class="body"><span class="eyebrow"><i></i>همکاری با ما</span><h2 class="h2">با هم، هنر را به فضاهای بیشتری می‌رسانیم</h2><p class="lead">از هنرمندان، استودیوهای تولید، آرت‌شاپ‌ها و فعالان حوزه‌ی دکوراسیون برای همکاری در تولید، عرضه و فروش آثار هنری دعوت می‌کنیم.</p>
      <div class="btns"><a class="btn btn-buy" href="#/collab">${icon('hand')}درخواست همکاری</a></div></div>
    <div class="art-frame">${ART.svg(byId('p09'))}</div>
  </div></div></section>`,
  mount(root){
    // hero slider
    const sl=$$('.hero-slide',root),dots=$$('.hero-ctrl button',root),tag=$('#heroTag',root);let i=0,tm;
    const setTag=()=>{const p=slides[i].p;tag.href='#/p/'+p.id;tag.innerHTML=`<div class="art-frame">${ART.svg(p)}</div><div><b>${p.t}</b><span>${money(p.price)}</span></div><span class="go">${icon('arrow')}</span>`};
    const go=n=>{sl[i].classList.remove('on');dots[i].classList.remove('on');i=(n+sl.length)%sl.length;sl[i].classList.add('on');dots[i].classList.add('on');setTag()};
    const play=()=>{if(REDUCED)return;clearInterval(tm);tm=setInterval(()=>{if(!document.body.contains(root.querySelector('.hero')))return clearInterval(tm);go(i+1)},5500)};
    dots.forEach(d=>d.addEventListener('click',()=>{go(+d.dataset.i);play()}));
    $('.hero-stage',root).addEventListener('mouseenter',()=>clearInterval(tm));$('.hero-stage',root).addEventListener('mouseleave',play);
    setTag();play();
    // spaces
    const scene=$('#spaceScene',root),list=$('#spaceList',root);
    const showSpace=k=>{const items=PRODUCTS.filter(p=>p.spaces.includes(k)&&p.stock>0).sort((a,b)=>b.pop-a.pop);const hero=items.find(p=>!ART.is3D(p))||items[0];const pl=ART.placement(hero,k);
      const draw=()=>{scene.innerHTML=ART.room(hero,k)+`<a class="hot" href="#/p/${hero.id}" style="left:${pl.x/8}%;top:${pl.y/5.6}%;transform:translate(-50%,-50%)" aria-label="${esc(hero.t)}">${icon('plus').replace('<svg','<svg style="width:16px;height:16px"')}</a>`;scene.classList.remove('swap')};
      if(scene.innerHTML){scene.classList.add('swap');setTimeout(draw,260)}else draw();
      list.innerHTML=`<div class="intro"><h3>${SPACES[k].t}</h3><p class="muted" style="font-size:14.5px">${SPACES[k].intro}</p></div>`+items.slice(0,3).map(p=>`<a class="mini" href="#/p/${p.id}"><div class="art-frame">${ART.svg(p)}</div><div><b>${p.t}</b><span>${CATS[p.cat].t} · ${dimsText(p)}</span></div><span class="pr">${money(p.price)}</span></a>`).join('')+`<a class="btn btn-ghost" href="#/space/${k}" style="margin-top:4px">همه‌ی آثار مناسب ${SPACES[k].t} ${AR}</a>`};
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
  const heroP=space?base.filter(p=>!ART.is3D(p)).sort((a,b)=>b.pop-a.pop)[0]:isCat?base.slice().sort((a,b)=>b.pop-a.pop)[0]:byId('p06');
  const heroSpace=space||(heroP.spaces[0]);
  const grp=(key,label,body,closed=false)=>`<div class="fgroup${closed?' closed':''}"><button type="button" data-fg aria-expanded="${!closed}">${label}${icon('chev')}</button><div class="fbody${key==='color'||key==='size'?' wrap-chips':''}">${body}</div></div>`;
  const checks=(key,items)=>items.map(([v,t])=>{const c=count(key,v);return c?`<label class="check"><input type="checkbox" data-fk="${key}" value="${v}" ${F[key].has(v)?'checked':''}>${t}<span class="c">${fa(c)}</span></label>`:''}).join('');
  const filtersHTML=`
    <div class="sheet-hd"><h3>فیلترها</h3><button class="icon-btn" data-close-sheet aria-label="بستن">${icon('close')}</button></div>
    ${!isCat?grp('cat','نوع اثر',checks('cat',Object.entries(CATS).map(([k,c])=>[k,c.t]))):''}
    ${grp('style','سبک',checks('style',styles.map(s=>[s,s])))}
    ${!space?grp('space','فضا',checks('space',Object.entries(SPACES).map(([k,s])=>[k,s.t]))):''}
    ${grp('color','رنگ غالب',Object.entries(COLORS).filter(([k])=>count('color',k)).map(([k,c])=>`<button type="button" class="swatch-btn" data-fk="color" data-v="${k}" aria-pressed="false" title="${c.t}" aria-label="${c.t}" style="background:${c.c}"></button>`).join(''))}
    ${grp('size','ابعاد',Object.entries(SIZES).filter(([k])=>count('size',k)).map(([k,s])=>`<button type="button" class="chip" data-fk="size" data-v="${k}" aria-pressed="false">${s.t}</button>`).join(''))}
    ${hasWall?grp('orient','جهت اثر',checks('orient',Object.entries(ORIENTS).map(([k,t])=>[k,t])),true):''}
    ${grp('price','بازه‌ی قیمت',`<div class="range"><div class="track"></div><div class="fill" id="pfill"></div><input type="range" id="pmin" min="${PMIN}" max="${PMAX}" step="500000" value="${PMIN}" aria-label="حداقل قیمت"><input type="range" id="pmax" min="${PMIN}" max="${PMAX}" step="500000" value="${PMAX}" aria-label="حداکثر قیمت"></div><div class="range-vals"><span id="pminv"></span><span id="pmaxv"></span></div>`)}
    <div class="fgroup"><label class="switch"><input type="checkbox" id="avail">فقط آثار موجود</label></div>
    <div class="sheet-ft"><button class="btn btn-soft" data-clear-all style="flex:1">پاک کردن</button><button class="btn btn-buy" data-close-sheet style="flex:2" id="sheetApply">نمایش آثار</button></div>`;
  const tabs=`<div class="cat-tabs">${[['all','همه']].concat(Object.entries(CATS).map(([k,c])=>[k,c.t])).map(([k,t])=>{const n=PRODUCTS.filter(p=>(k==='all'||p.cat===k)&&(!space||p.spaces.includes(space))).length;const href=space?(k==='all'?`#/space/${space}`:`#/c/${k}`):(k==='all'?'#/shop':`#/c/${k}`);return n?`<a href="${href}" class="${(k===cat&&!space)||(space&&k==='all')?'on':''}">${t}<span>${fa(n)}</span></a>`:''}).join('')}</div>`;
  const quick=`<div class="qrow">${styles.length>1?`<span class="lbl">سبک‌ها</span><div class="chips scroll">${styles.map(s=>`<button class="chip" data-quick="style" data-v="${s}" aria-pressed="${F.style.has(s)}">${s}</button>`).join('')}</div>`:''}
    ${!space?`<span class="lbl">براساس فضا</span><div class="chips scroll">${Object.entries(SPACES).filter(([k])=>count('space',k)).map(([k,s])=>`<button class="chip" data-quick="space" data-v="${k}" aria-pressed="false">${icon(s.icon).replace('<svg','<svg style="width:18px;height:18px"')}${s.t}</button>`).join('')}</div>`:`<span class="lbl">فضاهای دیگر</span><div class="chips scroll">${Object.entries(SPACES).filter(([k])=>k!==space).map(([k,s])=>`<a class="chip" href="#/space/${k}">${icon(s.icon).replace('<svg','<svg style="width:18px;height:18px"')}${s.t}</a>`).join('')}</div>`}</div>`;
  const others=Object.keys(CATS).filter(k=>k!==cat);
  return {title,html:`<div class="wrap">
    ${crumbs([['خانه','#/'],space?['انتخاب براساس فضا','#/space/home']:['فروشگاه','#/shop'],...(isCat||space?[[title]]:[])].filter(Boolean).map(x=>x.length===1?[x[0]]:x))}
    <section class="cat-hero">
      <div><span class="eyebrow ${space?'v':''}"><i></i>${space?SPACES[space].sub:isCat?CATS[cat].sub:'استودیو هنر سومر'}</span><h1>${title}</h1><p class="lead">${intro}</p>
        <div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:20px"><a class="link link-violet" href="#/custom${isCat?`?cat=${cat}`:''}">${isCat?`${CATS[cat].ez} اختصاصی سفارش دهید`:'سفارش اثر اختصاصی'} ${icon('arrow')}</a><a class="link link-yellow" href="#/consult${space?`?space=${space}`:''}">کمک برای انتخاب ${icon('arrow')}</a></div></div>
      <div class="art-frame reveal-img" data-par="-24">${ART.room(heroP,heroSpace)}</div>
    </section>
    ${tabs}${quick}
    <div class="shop">
      <aside class="filters" id="filters" aria-label="فیلترها">${filtersHTML}</aside>
      <section aria-label="آثار">
        <div class="toolbar"><span class="cnt" id="cnt"></span><span class="sp"></span>
          <label class="switch" title="نمایش آثار در فضای واقعی"><input type="checkbox" id="roomSw" ${S.roomView?'checked':''}><span class="sw-label">نمایش در فضا</span>${icon('room').replace('<svg','<svg style="width:20px;height:20px"')}</label>
          <div class="select">${icon('sort')}<select id="sort" aria-label="مرتب‌سازی"><option value="pop">محبوب‌ترین</option><option value="new">جدیدترین</option><option value="pa">ارزان‌ترین</option><option value="pd">گران‌ترین</option><option value="big">بزرگ‌ترین</option></select></div>
          <button class="btn btn-soft btn-sm fbtn" id="openF">${icon('filter')}فیلترها <span id="fcount"></span></button>
        </div>
        <div class="active-f" id="activeF"></div>
        <div class="grid${S.roomView?' show-room':''}" id="grid"></div>
      </section>
    </div>
    ${isCat&&CAT_FAQ[cat]?`<section class="cat-faq"><div class="row2" style="align-items:start;gap:40px"><div>${head('پرسش‌ها',`درباره‌ی ${CATS[cat].t}`,'پاسخ سؤال‌های رایج خریداران این دسته.')}</div><div>${acc(CAT_FAQ[cat],true)}</div></div></section>`:''}
    <section class="sec-sm">${head('بیشتر ببینید',isCat?'دسته‌های دیگر':'براساس نوع اثر','')}
      <div class="more-cats">${(isCat?others:Object.keys(CATS)).slice(0,4).map(k=>{const p=PRODUCTS.find(x=>x.cat===k);return `<a class="cat-card reveal" href="#/c/${k}" style="min-height:220px"><div class="art-frame">${ART.svg(p)}</div><div class="cap"><div><b>${CATS[k].t}</b><span>${CATS[k].sub}</span></div><span class="go">${icon('arrow')}</span></div></a>`}).join('')}</div></section>
    </div><div class="sheet-scrim" id="sheetScrim"></div>`,
  mount(root){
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
      const ins=`<div class="insert reveal"><div><h3>${isCat?`${CATS[cat].ez} دلخواهتان را پیدا نکردید؟`:'اثر دلخواهتان را پیدا نکردید؟'}</h3><p>ابعاد، رنگ و حال‌وهوای فضای خود را بگویید؛ اثری مخصوص دیوار شما می‌سازیم.</p></div><a class="btn btn-white" href="#/custom${isCat?`?cat=${cat}`:''}">${icon('brush')}سفارش اختصاصی</a><div class="shape">${ART.decoBlob(21,'#fff')}</div></div>`;
      const ins2=`<div class="insert y reveal"><div><h3>بین چند اثر مردد هستید؟</h3><p>عکس فضایتان را بفرستید؛ کارشناس سومر پیش‌نمایش آثار را روی دیوار خودتان آماده می‌کند.</p></div><a class="btn" href="#/consult${space?`?space=${space}`:''}">${icon('chat')}مشاوره‌ی رایگان</a><div class="shape">${ART.decoBlob(25,'#fff')}</div></div>`;
      grid.innerHTML=list.map((p,i)=>card(p,{space})+(i===4&&list.length>6?ins:'')+(i===12&&list.length>14?ins2:'')).join('')+(list.length<=6?ins:'');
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
route(/^\/p\/(\w+)$/,(m)=>{
  const p=byId(m[1]);if(!p)return pageNotFound();
  const is3=ART.is3D(p),canFrame=['painting','calligraphy'].includes(p.cat);
  let frame='none',space=p.spaces[0];
  const related=PRODUCTS.filter(x=>x.id!==p.id&&(x.cat===p.cat||x.spaces.some(s=>p.spaces.includes(s)))).sort((a,b)=>(b.cat===p.cat)-(a.cat===p.cat)||b.pop-a.pop).slice(0,8);
  const stock=p.stock===0?'<span class="stock out"><span class="dot"></span>ناموجود</span>':p.kind==='original'?'<span class="stock"><span class="dot"></span>تک‌نسخه · آماده‌ی ارسال</span>':p.stock<=3?`<span class="stock low"><span class="dot"></span>فقط ${fa(p.stock)} نسخه باقی‌مانده</span>`:`<span class="stock"><span class="dot"></span>نسخه‌ی محدود · موجود</span>`;
  const on=S.wish.includes(p.id);
  return {title:p.t,html:`<div class="wrap">
    ${crumbs([['خانه','#/'],['فروشگاه','#/shop'],[CATS[p.cat].t,'#/c/'+p.cat],[p.t]])}
    <div class="pdp">
      <div class="gallery">
        <div class="g-main" id="gmain">
          <div class="view on" data-v="art"><div class="zoomable" style="width:100%;height:100%">${ART.matted(p)}</div></div>
          <div class="view" data-v="detail">${is3?`<div style="width:100%;height:100%;transform:scale(1.9);transform-origin:50% 45%">${ART.svg(p)}</div>`:ART.detail(p)}</div>
          <div class="view" data-v="room"></div>
          <div class="view" data-v="gallery"></div>
          <div class="g-tools"><div class="seg" id="spaceSeg" hidden>${Object.entries(SPACES).map(([k,s])=>`<button data-sp="${k}" aria-pressed="${k===space}">${s.t}</button>`).join('')}</div><span></span></div>
        </div>
        <div class="g-thumbs">
          <button data-view="art" aria-pressed="true">${ART.svg(p)}<span>نمای اثر</span></button>
          <button data-view="detail" aria-pressed="false">${is3?`<div style="width:100%;height:100%;transform:scale(1.9);transform-origin:50% 45%">${ART.svg(p)}</div>`:ART.detail(p)}<span>جزئیات</span></button>
          <button data-view="room" data-sp="${p.spaces[0]}" aria-pressed="false">${ART.room(p,p.spaces[0])}<span>در ${SPACES[p.spaces[0]].t}</span></button>
          <button data-view="room" data-sp="${p.spaces[1]||'hotel'}" aria-pressed="false">${ART.room(p,p.spaces[1]||'hotel')}<span>در ${SPACES[p.spaces[1]||'hotel'].t}</span></button>
          <button data-view="gallery" aria-pressed="false">${ART.gallery(p)}<span>دیوار گالری</span></button>
        </div>
      </div>
      <div class="pinfo">
        <a class="cat-l" href="#/c/${p.cat}">${CATS[p.cat].t} · ${p.style}</a>
        <h1>${p.t}</h1>${stock}
        <div class="pprice"><span class="price" id="pprice">${money(p.price)}</span></div>
        <p class="lead" style="font-size:16.5px">${p.desc}</p>
        <dl class="specs"><div><dt>ابعاد</dt><dd>${dimsText(p)}${p.d?` · عمق ${fa(p.d)}`:''}</dd></div><div><dt>تکنیک</dt><dd>${p.tech}</dd></div><div><dt>متریال</dt><dd>${p.mat}</dd></div><div><dt>نوع اثر</dt><dd>${p.kind==='original'?'اورجینال، تک‌نسخه':'نسخه‌ی محدود با امضا'}</dd></div><div><dt>سال ساخت</dt><dd>${p.year}</dd></div><div><dt>هنرمند</dt><dd>استودیو سومر</dd></div></dl>
        ${canFrame?`<div class="opt"><div class="lbl">قاب<span id="frameName">بدون قاب</span></div><div class="opts">${FRAMES.map(f=>`<button class="optc" data-frame="${f.id}" aria-pressed="${f.id==='none'}" style="--c:${f.c==='transparent'?'#E2D6C6':f.c}"><span class="fr"></span><span><b>${f.t}</b><small>${f.add?'+ '+moneyT(Math.round(p.price*f.add/10000)*10000):f.sub}</small></span></button>`).join('')}</div></div>`:''}
        <div class="buy-row">${p.stock>0?`<button class="btn btn-buy btn-lg" id="addBtn" data-act="add" data-id="${p.id}" data-frame="none" data-drawer="1">${icon('bag')}افزودن به سبد خرید</button>`:`<a class="btn btn-custom btn-lg" style="flex:1" href="#/custom?ref=${p.id}">${icon('brush')}سفارش اثر مشابه</a>`}<button class="icon-btn${on?' on':''}" data-act="wish" data-id="${p.id}" aria-pressed="${on}" aria-label="علاقه‌مندی">${icon('heart')}</button></div>
        <div class="alt-row"><a class="alt v" href="#/custom?ref=${p.id}"><span class="ic">${icon('brush')}</span><span><b>همین اثر با ابعاد دلخواه</b><small>سفارش اختصاصی براساس این اثر</small></span></a><a class="alt y" href="#/consult?ref=${p.id}"><span class="ic">${icon('chat')}</span><span><b>به فضای من می‌آید؟</b><small>مشاوره‌ی رایگان با عکس فضا</small></span></a></div>
        <button type="button" class="ask-tg" data-act="tg" data-msg="${esc(T(`سلام، درباره‌ی اثر «${p.t}» (کد ${p.id}) سؤال دارم.`))}">${icon('telegram')}<span>سؤالی درباره‌ی این اثر دارید؟ <b>در تلگرام بپرسید</b></span></button>
        <div class="trust"><div>${icon('box')}بسته‌بندی چندلایه‌ی هنری</div><div>${icon('truck')}ارسال بیمه‌شده و نصب</div><div>${icon('shield')}گواهی اصالت اثر</div></div>
        <div class="scale-box"><div class="hd">ابعاد در مقایسه با فضا<span>${dimsText(p)}</span></div>${ART.scale(p)}</div>
        <div style="margin-top:14px">${acc([{q:'درباره‌ی اثر',a:`${p.desc} این اثر در استودیو سومر و با ${p.tech} ساخته شده است.`},{q:'ارسال و نصب',a:'<ul><li>تهران: پیک ویژه‌ی آثار هنری، ۱ تا ۲ روز کاری</li><li>سایر شهرها: باربری مطمئن با بسته‌بندی چندلایه، ۳ تا ۵ روز کاری</li><li>امکان نصب در محل برای تهران و کرج</li></ul>'},{q:'نگهداری',a:'اثر را دور از تابش مستقیم و طولانی آفتاب و رطوبت نگه دارید. برای تمیز کردن، از دستمال خشک و نرم استفاده کنید.'},{q:'شرایط بازگشت',a:'تا ۷ روز پس از تحویل، در صورت سالم بودن اثر و بسته‌بندی اولیه، امکان بازگشت وجود دارد.'}])}</div>
      </div>
    </div>
    <section class="sec-sm">${head('آثار مرتبط','شاید این‌ها را هم بپسندید','',railNav('relRail'))}<div class="rail" id="relRail">${related.map(x=>card(x)).join('')}</div></section>
  </div>
  ${p.stock>0?`<div class="sticky-buy" id="stickyBuy"><div style="flex:1;min-width:0"><b style="display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.t}</b><span class="price" style="font-size:14px" id="spPrice">${money(p.price)}</span></div><button class="btn btn-buy" data-act="add" data-id="${p.id}" data-frame="none" data-drawer="1" id="addBtn2">${icon('bag')}افزودن</button></div>`:''}`,
  mount(root){
    const gm=$('#gmain',root),seg=$('#spaceSeg',root);let view='art';
    const setView=(v,sp)=>{view=v;if(sp)space=sp;$$('.view',gm).forEach(x=>x.classList.toggle('on',x.dataset.v===v));
      if(v==='gallery')$('[data-v=gallery]',gm).innerHTML=ART.gallery(p,frame);
      if(v==='room'){$('[data-v=room]',gm).innerHTML=ART.room(p,space,{frame});seg.hidden=false;$$('button',seg).forEach(b=>b.setAttribute('aria-pressed',b.dataset.sp===space))}else seg.hidden=true;
      $$('.g-thumbs button',root).forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===v&&(v!=='room'||b.dataset.sp===space)));gm.style.cursor=v==='art'?'zoom-in':'default';gm.classList.remove('zooming')};
    $$('.g-thumbs button',root).forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view,b.dataset.sp)));
    $$('button',seg).forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();setView('room',b.dataset.sp)}));
    const z=$('.zoomable',gm);
    gm.addEventListener('pointermove',e=>{if(view!=='art'||e.pointerType!=='mouse')return;const r=gm.getBoundingClientRect();z.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`;gm.classList.add('zooming')});
    gm.addEventListener('pointerleave',()=>gm.classList.remove('zooming'));
    gm.addEventListener('click',e=>{if(view==='art'&&!e.target.closest('.g-tools'))gm.classList.toggle('zooming')});
    $$('.optc',root).forEach(b=>b.addEventListener('click',()=>{frame=b.dataset.frame;$$('.optc',root).forEach(x=>x.setAttribute('aria-pressed',x===b));const f=FRAMES.find(x=>x.id===frame);$('#frameName',root).textContent=f.t;
      const pr=money(priceWithFrame(p,frame));$('#pprice',root).innerHTML=pr;$('#spPrice',root)&&($('#spPrice',root).innerHTML=pr);
      $$('#addBtn,#addBtn2',root).forEach(x=>x.dataset.frame=frame);z.innerHTML=ART.matted(p,frame);if(view==='room'||view==='gallery')setView(view)}));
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
  const presets=t=>ART.is3D({cat:t})?[['s','کوچک','تا ۳۰ سانتی‌متر',25,30],['m','متوسط','۳۰ تا ۶۰ سانتی‌متر',40,50],['l','بزرگ','بیش از ۶۰ سانتی‌متر',60,90]]:[['s','کوچک','۵۰ × ۷۰',50,70],['m','متوسط','۸۰ × ۱۰۰',80,100],['l','بزرگ','۱۲۰ × ۱۵۰',120,150]];
  let step=0;
  const estimate=()=>{if(!C.type)return null;let w=+toEn(C.w)||0,h=+toEn(C.h)||0;if(C.size&&C.size!=='c'){const pr=presets(C.type).find(x=>x[0]===C.size);if(pr){w=pr[3];h=pr[4]}}if(!w||!h)return null;
    const rate={painting:9e6,calligraphy:11e6,relief:12e6}[C.type];let base=rate?(w*h/1e4)*rate+1.5e6:(C.type==='sculpture'?h*220000:h*90000+1e6);return [Math.round(base*.8/5e5)*5e5,Math.round(base*1.25/5e5)*5e5]};
  return {title:'سفارش اثر اختصاصی',html:`<div class="wrap">
    ${crumbs([['خانه','#/'],['سفارش اختصاصی']])}
    <div class="phead"><span class="eyebrow v"><i></i>سفارش اختصاصی</span><h1 class="h2" style="margin-top:8px">اثری که فقط برای دیوار شما ساخته می‌شود</h1><p class="lead" style="max-width:640px">در پنج گام کوتاه بگویید چه می‌خواهید؛ کارشناس سومر ظرف ۲۴ ساعت کاری تماس می‌گیرد و طرح اولیه را برای تأیید شما می‌فرستد. پرداختی در این مرحله لازم نیست.</p></div>
    <div class="wiz" id="wiz">
      <form class="wiz-card" id="wform" novalidate>
        <div class="progress" id="prog">${STEPS.map((s,i)=>`<div><i></i><span>${fa(i+1)}. ${s}</span></div>`).join('')}</div>
        <div class="wiz-step" data-step="0"><h2>چه اثری در ذهن دارید؟</h2><p class="sub">نوع اثر را انتخاب کنید؛ بعداً هم قابل تغییر است.</p>
          <div class="choice-grid c5" data-group="type">${Object.entries(CATS).map(([k,c])=>`<button type="button" class="choice" data-v="${k}" aria-pressed="${C.type===k}"><div class="art-frame">${ART.svg(PRODUCTS.find(p=>p.cat===k))}</div><b>${c.t}</b><small>${c.sub}</small></button>`).join('')}</div>
          <div class="field" data-f="type" style="margin-top:10px"><span class="msg">${icon('alert').replace('<svg','<svg style="width:16px;height:16px"')}<span></span></span></div></div>
        <div class="wiz-step" data-step="1"><h2>اثر برای کجاست؟</h2><p class="sub">با دانستن فضا، رنگ و مقیاس دقیق‌تری پیشنهاد می‌دهیم.</p>
          <div class="choice-grid c5" data-group="space">${Object.entries(SPACES).map(([k,s])=>`<button type="button" class="choice" data-v="${k}" aria-pressed="${C.space===k}"><span class="ci">${icon(s.icon)}</span><b>${s.t}</b></button>`).join('')}<button type="button" class="choice" data-v="other" aria-pressed="${C.space==='other'}"><span class="ci">${icon('sparkle')}</span><b>سایر فضاها</b></button></div>
          <div class="field" data-f="space"><span class="msg">${icon('alert').replace('<svg','<svg style="width:16px;height:16px"')}<span></span></span></div>
          <div class="fstack" style="margin-top:24px"><div class="field"><span class="lbl">عکس فضا یا دیوار <span class="opt-t muted" style="font-weight:500;font-size:13px">(اختیاری، اما بسیار کمک می‌کند)</span></span>${dropHTML('عکس دیوار را اینجا رها کنید یا کلیک کنید','تا ۵ تصویر · هر تصویر حداکثر ۱۰ مگابایت')}</div>
          <div class="row2">${field('wallW','عرض دیوار (سانتی‌متر)',{im:'numeric',ph:'مثلاً ۳۲۰',v:C.wallW})}${field('wallH','ارتفاع دیوار (سانتی‌متر)',{im:'numeric',ph:'مثلاً ۲۸۰',v:C.wallH})}</div></div></div>
        <div class="wiz-step" data-step="2"><h2>ابعاد و حال‌وهوا</h2><p class="sub">یک اندازه‌ی پیشنهادی انتخاب کنید یا ابعاد دقیق را وارد کنید.</p>
          <div class="choice-grid c4" data-group="size" id="sizeGrid"></div>
          <div class="row2" id="customDims" style="margin-top:14px" hidden>${field('w','عرض (سانتی‌متر)',{im:'numeric',ph:'۲۰ تا ۴۰۰',req:1,v:C.w})}${field('h','ارتفاع (سانتی‌متر)',{im:'numeric',ph:'۲۰ تا ۴۰۰',req:1,v:C.h})}</div>
          <div class="field" data-f="size"><span class="msg">${icon('alert').replace('<svg','<svg style="width:16px;height:16px"')}<span></span></span></div>
          <div class="field" style="margin-top:22px"><span class="lbl">سبک <span class="muted" style="font-weight:500;font-size:13px">(چند انتخاب)</span></span><div class="chips" data-multi="style">${STYLES.map(s=>`<button type="button" class="chip" data-v="${s}" aria-pressed="${C.style.includes(s)}">${s}</button>`).join('')}</div></div>
          <div class="field" style="margin-top:18px"><span class="lbl">رنگ‌های غالب</span><div class="pal" data-multi="colors">${Object.entries(COLORS).map(([k,c])=>`<button type="button" data-v="${k}" aria-pressed="${C.colors.includes(k)}"><i style="background:${c.c}"></i>${c.t}</button>`).join('')}</div></div></div>
        <div class="wiz-step" data-step="3"><h2>بودجه و توضیحات</h2><p class="sub">بودجه به ما کمک می‌کند تکنیک و متریال مناسب را پیشنهاد دهیم.</p>
          <div class="field"><span class="lbl" style="display:flex;justify-content:space-between">بودجه‌ی تقریبی<b id="budV"></b></span><input type="range" id="budget" min="3" max="80" step="1" value="${C.budget}" style="width:100%;accent-color:var(--violet-ink);direction:ltr" aria-label="بودجه"><div class="range-vals"><span>۳ میلیون</span><span>۸۰ میلیون+</span></div><span class="hint" id="budHint"></span></div>
          <div class="field" style="margin-top:18px"><span class="lbl">زمان مورد نیاز</span><div class="choice-grid" data-group="deadline">${[['fast','فوری','حدود ۲ هفته'],['month','یک ماه','زمان استاندارد'],['flex','انعطاف‌پذیر','بدون عجله']].map(([k,t,s])=>`<button type="button" class="choice row" data-v="${k}" aria-pressed="${C.deadline===k}"><span><b>${t}</b><br><small>${s}</small></span></button>`).join('')}</div></div>
          <div style="margin-top:18px">${field('text','ایده‌ی خود را توضیح دهید',{type:'textarea',req:1,ph:'حس و حال، کلمه یا بیت (برای کالیگرافی)، رنگ مبلمان، نور فضا، هر چیزی که به ما کمک کند…',v:C.text})}</div>
          <div class="field" style="margin-top:18px"><span class="lbl">تصاویر مرجع <span class="muted" style="font-weight:500;font-size:13px">(اختیاری)</span></span>${dropHTML('آثار یا تصاویری که دوست دارید','تا ۵ تصویر')}</div></div>
        <div class="wiz-step" data-step="4"><h2>اطلاعات تماس</h2><p class="sub">برای هماهنگی طرح اولیه با شما تماس می‌گیریم.</p>
          <div class="fstack"><div class="row2">${field('name','نام و نام خانوادگی',{req:1,ac:'name',v:C.name})}${field('phone','شماره‌ی موبایل',{req:1,im:'tel',ltr:1,ph:'09xxxxxxxxx',ac:'tel',v:C.phone})}</div>
          <div class="row2">${field('email','ایمیل',{type:'email',ltr:1,ac:'email',v:C.email})}${field('city','شهر',{type:'select',options:CITIES,v:C.city})}</div>
          <div class="field"><span class="lbl">روش ارتباط ترجیحی</span><div class="chips" data-group="contact">${[['telegram','تلگرام'],['call','تماس تلفنی']].map(([k,t])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${C.contact===k}">${t}</button>`).join('')}</div></div>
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
    const drawSizes=()=>{const ps=C.type?presets(C.type):presets('painting');$('#sizeGrid',root).innerHTML=ps.map(([k,t,s])=>`<button type="button" class="choice" data-v="${k}" aria-pressed="${C.size===k}"><span class="ci">${icon('ruler')}</span><b>${t}</b><small>${s}</small></button>`).join('')+`<button type="button" class="choice" data-v="c" aria-pressed="${C.size==='c'}"><span class="ci">${icon('pen')}</span><b>ابعاد دلخواه</b><small>وارد کردن دقیق</small></button>`;$('#customDims',root).hidden=C.size!=='c'};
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
    const show=n=>{step=n;$$('.wiz-step',root).forEach(s=>s.classList.toggle('on',+s.dataset.step===n));$$('#prog>div',root).forEach((d,i)=>{d.className=i<n?'done':i===n?'cur':''});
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
      const btn=$('#next',root);btn.classList.add('loading');const {photos,refs,...payload}=C;
      const res=await API.submitRequest('custom',{...payload,photoCount:photos.length,refCount:refs.length});btn.classList.remove('loading');
      if(!res.ok){toast('ارسال ناموفق بود؛ دوباره تلاش کنید.',{type:'err'});return}
      store.set('draftCustom',null);
      const tgm=msgOf('سلام، درخواست سفارش اثر اختصاصی دارم.',[['کد',res.code],['نوع اثر',lbl.type(C.type)],['فضا',lbl.space(C.space)],['ابعاد دیوار',C.wallW&&C.wallH?`${C.wallW} × ${C.wallH} سانتی‌متر`:''],['ابعاد اثر',sizeText()],['سبک',C.style.join('، ')],['رنگ‌ها',C.colors.map(c=>COLORS[c].t).join('، ')],['بودجه',`حدود ${C.budget} میلیون تومان`],['زمان',{fast:'فوری (حدود ۲ هفته)',month:'یک ماه',flex:'انعطاف‌پذیر'}[C.deadline]],['توضیحات',C.text.trim()],['نام',C.name],['موبایل',C.phone],['ایمیل',C.email],['شهر',C.city],['روش ارتباط',C.contact==='call'?'تماس تلفنی':'تلگرام'],['تصاویر',photos.length||refs.length?`${photos.length} عکس فضا و ${refs.length} تصویر مرجع؛ در ادامه همین‌جا می‌فرستم.`:'']]);
      $('#wiz',root).outerHTML=successBlock({title:'درخواست شما آماده است',text:`${esc(C.name)} عزیز، برای ثبت نهایی، خلاصه‌ی درخواست را در تلگرام بفرستید${photos.length||refs.length?' و عکس‌ها را در همان گفت‌وگو ارسال کنید':''}. کارشناس سومر همان‌جا طرح اولیه را با شما هماهنگ می‌کند.`,tg:tgm,code:res.code,stages:STAGES_CUSTOM,stage:1,actions:`<a class="btn btn-custom" href="#/track?code=${res.code}">${icon('eye')}پیگیری سفارش</a><a class="btn btn-ghost" href="#/shop">دیدن آثار آماده</a>`});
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
  const K={mode:'video',who:q.get('type')==='biz'?'biz':'home',space:q.get('space')||ref?.spaces[0]||'',date:'',slot:'',name:S.user?.name||'',phone:S.user?.phone||'',note:ref?(IS_EN?`About ${T(ref.t)}`:`درباره‌ی اثر «${ref.t}»`):'',photos:[]};
  const days=[];const d0=new Date();for(let i=1;i<=14&&days.length<14;i++){const d=new Date(d0);d.setDate(d0.getDate()+i);days.push(d)}
  const wd=new Intl.DateTimeFormat(LOC,{weekday:'short'}),dn=new Intl.DateTimeFormat(LOC,{day:'numeric'}),mn=new Intl.DateTimeFormat(LOC,{month:'long'});
  const SLOTS=['10:00','11:30','13:00','15:00','16:30','18:00'];
  return {title:'مشاوره‌ی رایگان انتخاب اثر',html:`<div class="wrap">
    ${crumbs([['خانه','#/'],['مشاوره']])}
    <div class="phead"><span class="eyebrow y"><i></i>مشاوره‌ی رایگان</span><h1 class="h2" style="margin-top:8px">کدام اثر به فضای شما جان می‌دهد؟</h1><p class="lead" style="max-width:640px">یک جلسه‌ی ۳۰ دقیقه‌ای با کارشناس سومر؛ عکس فضایتان را ببینیم، سبک و بودجه را بشنویم و آثار متناسب را روی دیوار خودتان پیش‌نمایش کنیم.</p></div>
    <div class="wiz" id="cwrap"><form class="wiz-card" id="cform" novalidate><div class="fstack">
      ${ref?`<a class="mini" href="#/p/${ref.id}"><div class="art-frame">${ART.svg(ref)}</div><div><b>${ref.t}</b><span>مشاوره درباره‌ی این اثر</span></div></a>`:''}
      <div class="field"><span class="lbl">نوع جلسه</span><div class="choice-grid" data-g="mode">${[['video','video','تماس تصویری','در تلگرام، از هر شهر'],['chat','telegram','گفت‌وگوی تلگرامی','ارسال عکس و پیام'],['visit','pin','بازدید حضوری','تهران و کرج']].map(([k,ic,t,s])=>`<button type="button" class="choice" data-v="${k}" aria-pressed="${K.mode===k}"><span class="ci">${icon(ic)}</span><b>${t}</b><small>${s}</small></button>`).join('')}</div></div>
      <div class="field"><span class="lbl">مشاوره برای</span><div class="chips" data-g="who">${[['home','فضای شخصی'],['biz','کسب‌وکار (هتل، کافه، دفتر)'],['arch','پروژه‌ی معماری / طراحی داخلی']].map(([k,t])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${K.who===k}">${t}</button>`).join('')}</div></div>
      <div class="field"><span class="lbl">فضا</span><div class="chips" data-g="space">${Object.entries(SPACES).map(([k,s])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${K.space===k}">${icon(s.icon).replace('<svg','<svg style="width:18px;height:18px"')}${s.t}</button>`).join('')}</div></div>
      <div class="field" data-f="date"><span class="lbl">روز جلسه</span><div class="date-chips" id="days">${days.map((d,i)=>`<button type="button" data-i="${i}" aria-pressed="false" ${d.getDay()===5?'disabled title="جمعه تعطیل است"':''}><small>${wd.format(d)}</small><b>${dn.format(d)}</b><small>${mn.format(d)}</small></button>`).join('')}</div><span class="msg">${icon('alert').replace('<svg','<svg style="width:16px;height:16px"')}<span></span></span></div>
      <div class="field" data-f="slot"><span class="lbl">ساعت</span><div class="slots" id="slots"><span class="muted" style="font-size:14px">ابتدا روز را انتخاب کنید.</span></div><span class="msg">${icon('alert').replace('<svg','<svg style="width:16px;height:16px"')}<span></span></span></div>
      <div class="field"><span class="lbl">عکس فضا <span class="muted" style="font-weight:500;font-size:13px">(اختیاری)</span></span>${dropHTML('عکس دیوار یا فضا را بفرستید','کارشناس پیش از جلسه آن را بررسی می‌کند')}</div>
      <div class="row2">${field('name','نام و نام خانوادگی',{req:1,ac:'name',v:K.name})}${field('phone','شماره‌ی موبایل',{req:1,im:'tel',ltr:1,ph:'09xxxxxxxxx',ac:'tel',v:K.phone})}</div>
      ${field('note','توضیحات',{type:'textarea',ph:'سبک مبلمان، رنگ دیوار، بودجه‌ی تقریبی…',v:K.note})}
      <button type="submit" class="btn btn-consult btn-lg btn-block" id="csub">${icon('calendar')}رزرو جلسه‌ی مشاوره‌ی رایگان</button>
    </div></form>
    <aside class="summary y"><h3>جلسه‌ی شما</h3><dl id="cs"></dl><div class="est"><small>هزینه‌ی مشاوره</small><b>رایگان</b><small style="margin-top:4px">در صورت خرید، پیش‌نمایش آثار روی عکس دیوار شما هم رایگان است.</small></div></aside></div></div>`,
  mount(root){
    const form=$('#cform',root);
    const draw=()=>{const modeT={video:'تماس تصویری',chat:'گفت‌وگوی تلگرامی',visit:'بازدید حضوری'}[K.mode],whoT={home:'فضای شخصی',biz:'کسب‌وکار',arch:'پروژه‌ی معماری'}[K.who];
      $('#cs',root).innerHTML=[['نوع جلسه',modeT],['برای',whoT],['فضا',SPACES[K.space]?.t||'—'],['زمان',K.date!==''?`${wd.format(days[K.date])} ${dn.format(days[K.date])} ${mn.format(days[K.date])}${K.slot?' · ساعت '+fa(K.slot):''}`:'—'],['عکس‌ها',fa(K.photos.length)]].map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')};
    const drawSlots=()=>{const seed=+K.date;$('#slots',root).innerHTML=SLOTS.map((s,i)=>`<button type="button" data-s="${s}" aria-pressed="${K.slot===s}" ${(i*7+seed*3)%5===0?'disabled':''}>${fa(s)}</button>`).join('')};
    root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!form.contains(b))return;const g=b.parentElement.dataset.g;
      if(g){K[g]=b.dataset.v;$$('button',b.parentElement).forEach(x=>x.setAttribute('aria-pressed',x===b))}
      else if(b.parentElement.id==='days'){K.date=b.dataset.i;K.slot='';$$('#days button',root).forEach(x=>x.setAttribute('aria-pressed',x===b));drawSlots();setErr(root,'date','')}
      else if(b.dataset.s){K.slot=b.dataset.s;$$('#slots button',root).forEach(x=>x.setAttribute('aria-pressed',x===b));setErr(root,'slot','')}
      draw()});
    form.addEventListener('input',e=>{const t=e.target;if(t.name in K){K[t.name]=t.value;setErr(root,t.name,'')}});
    dropzone($('.drop',root),K.photos,5,draw);
    form.addEventListener('submit',async e=>{e.preventDefault();let ok=true;const err=(k,m)=>{setErr(root,k,m);if(m)ok=false};
      err('date',K.date!==''?'':'روز جلسه را انتخاب کنید.');err('slot',K.slot?'':'ساعت جلسه را انتخاب کنید.');err('name',K.name.trim().length>=3?'':'نام خود را وارد کنید.');err('phone',isPhone(K.phone)?'':'شماره‌ی موبایل معتبر نیست.');
      if(!ok){$('.field.err',root).scrollIntoView({behavior:'smooth',block:'center'});return}
      const b=$('#csub',root);b.classList.add('loading');const {photos,...payload}=K;const res=await API.submitRequest('consult',{...payload,ref:ref?.id,photoCount:photos.length});b.classList.remove('loading');
      const when=`${wd.format(days[K.date])} ${dn.format(days[K.date])} ${mn.format(days[K.date])}، ساعت ${fa(K.slot)}`;
      const tgm=msgOf('سلام، درخواست جلسه‌ی مشاوره‌ی رایگان دارم.',[['کد',res.code],['نوع جلسه',{video:'تماس تصویری در تلگرام',chat:'گفت‌وگوی تلگرامی',visit:'بازدید حضوری'}[K.mode]],['برای',{home:'فضای شخصی',biz:'کسب‌وکار',arch:'پروژه‌ی معماری / طراحی داخلی'}[K.who]],['فضا',SPACES[K.space]?.t],['زمان پیشنهادی',when],['درباره‌ی اثر',ref?`${ref.t} (کد ${ref.id})`:''],['نام',K.name],['موبایل',K.phone],['توضیحات',K.note.trim()],['عکس فضا',photos.length?`${photos.length} عکس؛ در ادامه می‌فرستم.`:'']]);
      $('#cwrap',root).outerHTML=successBlock({title:'زمان جلسه انتخاب شد',text:`${when}. برای قطعی شدن، درخواست را در تلگرام بفرستید؛ تأیید زمان${K.mode==='video'?' و تماس تصویری':''} همان‌جا انجام می‌شود.`,tg:tgm,code:res.code,stages:STAGES_CONSULT,stage:1,actions:`<a class="btn btn-consult" href="#/shop">دیدن آثار تا زمان جلسه</a><a class="btn btn-ghost" href="#/track?code=${res.code}">پیگیری</a>`});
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
      <div class="wiz-card"><h3 class="h3" style="margin-bottom:18px">۳. پرداخت</h3><div class="ship-opts"><label class="radio-card"><input type="radio" name="pay" value="tg" checked><span><b>هماهنگی پرداخت در تلگرام</b><small>پس از تأیید موجودی، لینک پرداخت امن یا اطلاعات پرداخت در تلگرام برایتان ارسال می‌شود</small></span><span class="pr">${icon('telegram').replace('<svg','<svg style="width:22px;height:22px"')}</span></label><label class="radio-card"><input type="radio" name="pay" value="invoice"><span><b>پیش‌فاکتور برای شرکت‌ها</b><small>صدور پیش‌فاکتور رسمی و پرداخت پس از تأیید</small></span></label></div>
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
  return {title:'سفارش ثبت شد',html:`<div class="wrap">${successBlock({title:'سفارش شما ثبت شد',text:`مبلغ سفارش ${moneyT(o.total)} است. برای تأیید نهایی، هماهنگی پرداخت و زمان ارسال، پیام سفارش را در تلگرام بفرستید.`,tg:tgm,code:o.code,stages:STAGES_ORDER,stage:o.stage,actions:`<a class="btn btn-buy" href="#/track?code=${o.code}">${icon('eye')}پیگیری سفارش</a><a class="btn btn-ghost" href="#/">بازگشت به خانه</a>`})}</div>`}});

/* =========================================================
   TRACK / ACCOUNT / WISHLIST
   ========================================================= */
const DEMO_TRACK={'SM-10234':{type:'order',stage:3,title:'سفارش آثار آماده'},'CU-10233':{type:'custom',stage:4,title:'سفارش اختصاصی کالیگرافی'}};
function findTrack(code){code=toEn(code).trim().toUpperCase();const o=S.orders.find(x=>x.code===code);if(o)return {title:'سفارش آثار آماده',stages:STAGES_ORDER,stage:o.stage,code};
  const r=S.reqs.find(x=>x.code===code);if(r)return {title:r.type==='custom'?'سفارش اختصاصی':r.type==='consult'?'مشاوره':'درخواست همکاری',stages:r.type==='consult'?STAGES_CONSULT:r.type==='custom'?STAGES_CUSTOM:['ثبت درخواست','بررسی نمونه‌کار','تماس تیم سومر'],stage:1,code};
  const d=DEMO_TRACK[code];if(d)return {title:d.title+' (نمونه)',stages:d.type==='order'?STAGES_ORDER:STAGES_CUSTOM,stage:d.stage,code};return null}
route(/^\/track$/,(m,q)=>({title:'پیگیری سفارش',html:`<div class="wrap">${crumbs([['خانه','#/'],['پیگیری سفارش']])}
  <div class="auth" style="max-width:620px;text-align:start"><h1 class="h2" style="font-size:30px">پیگیری سفارش</h1><p class="muted" style="margin:6px 0 18px">کد پیگیری را که پس از ثبت سفارش یا درخواست دریافت کرده‌اید وارد کنید.</p>
   <form id="tf" class="coupon" novalidate><input class="input ltr" name="code" placeholder="مثلاً SM-10234" value="${esc(q.get('code')||'')}" aria-label="کد پیگیری"><button class="btn btn-buy">${icon('search')}پیگیری</button></form>
   <p class="muted" style="font-size:12.5px">برای دیدن نمونه: <button class="link" style="font-size:12.5px" data-demo="SM-10234">SM-10234</button> یا <button class="link" style="font-size:12.5px" data-demo="CU-10233">CU-10233</button></p>
   <div id="tres" style="margin-top:22px"></div></div></div>`,
  mount(root){const f=$('#tf',root);const go=v=>{const r=findTrack(v);$('#tres',root).innerHTML=r?`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;flex-wrap:wrap;gap:8px"><b style="font-size:18px">${r.title}</b><span class="badge v" dir="ltr">${r.code}</span></div>${timeline(r.stages,r.stage)}`:`<div class="empty" style="padding:28px">${icon('search','ill')}<h3>سفارشی با این کد پیدا نشد</h3><p>کد را بررسی کنید یا با پشتیبانی تماس بگیرید.</p></div>`};
    f.addEventListener('submit',e=>{e.preventDefault();const v=f.code.value.trim();if(!v){toast('کد پیگیری را وارد کنید.',{type:'err'});return}go(v)});
    root.addEventListener('click',e=>{const b=e.target.closest('[data-demo]');if(b){f.code.value=b.dataset.demo;go(b.dataset.demo)}});
    if(q.get('code'))go(q.get('code'))}}));

route(/^\/account$/,()=>({title:'حساب کاربری',html:`<div class="wrap">${crumbs([['خانه','#/'],['حساب کاربری']])}<div id="acc"></div></div>`,
  mount(root){const box=$('#acc',root);let phone='';
    const login=()=>{box.innerHTML=`<div class="auth"><a class="brand" href="#/">${ART.logo()}</a><h1 class="h3" style="font-size:24px">ورود یا ثبت‌نام</h1><p class="muted" style="margin:6px 0 20px">با شماره‌ی موبایل وارد شوید؛ کد تأیید برایتان پیامک می‌شود.</p>
      <form id="lf" novalidate class="fstack" style="text-align:start">${field('phone','شماره‌ی موبایل',{req:1,im:'tel',ltr:1,ph:'09xxxxxxxxx',ac:'tel'})}<button class="btn btn-buy btn-lg btn-block">دریافت کد تأیید</button></form></div>`;
      $('#lf',box).addEventListener('submit',async e=>{e.preventDefault();const v=e.target.phone.value;if(!isPhone(v)){setErr(box,'phone','شماره‌ی موبایل معتبر نیست.');return}phone=toEn(v);const b=$('button',e.target);b.classList.add('loading');await wait(700);otp()})};
    const otp=()=>{box.innerHTML=`<div class="auth"><h1 class="h3" style="font-size:24px">کد تأیید</h1><p class="muted" style="margin:6px 0 4px">کد ۴ رقمی ارسال‌شده به <span dir="ltr">${fa(phone)}</span> را وارد کنید.</p><p class="muted" style="font-size:12.5px">(نسخه‌ی نمایشی: کد ۱۲۳۴)</p>
      <form id="of"><div class="otp">${[0,1,2,3].map(i=>`<input inputmode="numeric" maxlength="1" aria-label="رقم ${fa(i+1)}">`).join('')}</div><button class="btn btn-buy btn-lg btn-block">ورود</button></form><button class="link" style="margin-top:16px;font-size:13px" id="back">تغییر شماره</button></div>`;
      const ins=$$('.otp input',box);ins[0].focus();ins.forEach((inp,i)=>{inp.addEventListener('input',()=>{inp.value=toEn(inp.value).replace(/\D/g,'');if(inp.value&&ins[i+1])ins[i+1].focus();if(ins.every(x=>x.value))fireSubmit($('#of',box))});inp.addEventListener('keydown',e=>{if(e.key==='Backspace'&&!inp.value&&ins[i-1])ins[i-1].focus()})});
      $('#back',box).addEventListener('click',login);
      $('#of',box).addEventListener('submit',e=>{e.preventDefault();if(ins.map(x=>x.value).join('')!=='1234'){toast('کد وارد‌شده درست نیست.',{type:'err'});ins.forEach(x=>x.value='');ins[0].focus();return}S.user={phone,name:''};save('user');toast('خوش آمدید!');dash()})};
    const dash=(tab='orders')=>{const reqs=S.reqs;box.innerHTML=`<div class="phead"><h1 class="h2">سلام${S.user.name?' '+esc(S.user.name):''}</h1><p class="muted" dir="ltr" style="text-align:right">${fa(S.user.phone)}</p></div><div class="acct">
      <nav class="acct-nav" role="tablist">${[['orders','box','سفارش‌ها'],['reqs','brush','درخواست‌ها'],['wish','heart','علاقه‌مندی‌ها'],['profile','user','مشخصات']].map(([k,ic,t])=>`<button role="tab" data-tab="${k}" aria-selected="${tab===k}">${icon(ic)}${t}</button>`).join('')}<button data-tab="logout">${icon('logout')}خروج</button></nav>
      <div>${tab==='orders'?(S.orders.length?S.orders.map(o=>`<div class="order-row"><b>${o.code}</b><span class="muted">${new Intl.DateTimeFormat(LOC,{dateStyle:'medium'}).format(o.date)}</span><span class="st">${STAGES_ORDER[o.stage]}</span><span class="sp"></span><span class="price">${money(o.total)}</span><a class="btn btn-soft btn-sm" href="#/track?code=${o.code}">پیگیری</a></div>`).join(''):`<div class="empty">${icon('box','ill')}<h3>هنوز سفارشی ثبت نکرده‌اید</h3><div class="btns"><a class="btn btn-buy" href="#/shop">ورود به فروشگاه</a></div></div>`)
        :tab==='reqs'?(reqs.length?reqs.map(r=>`<div class="order-row"><b>${r.code}</b><span class="st">${r.type==='custom'?'سفارش اختصاصی':r.type==='consult'?'مشاوره':'همکاری'}</span><span class="muted">${new Intl.DateTimeFormat(LOC,{dateStyle:'medium'}).format(r.date)}</span><span class="sp"></span><a class="btn btn-soft btn-sm" href="#/track?code=${r.code}">پیگیری</a></div>`).join(''):`<div class="empty">${icon('brush','ill')}<h3>درخواستی ثبت نشده است</h3><div class="btns"><a class="btn btn-custom" href="#/custom">سفارش اختصاصی</a><a class="btn btn-consult" href="#/consult">رزرو مشاوره</a></div></div>`)
        :tab==='wish'?(S.wish.length?`<div class="grid">${S.wish.map(byId).filter(Boolean).map(p=>card(p)).join('')}</div>`:`<div class="empty">${icon('heart','ill')}<h3>فهرست علاقه‌مندی‌ها خالی است</h3><div class="btns"><a class="btn btn-buy" href="#/shop">دیدن آثار</a></div></div>`)
        :`<form id="pf" class="wiz-card fstack" novalidate>${field('pname','نام و نام خانوادگی',{req:1,v:S.user.name})}<button class="btn btn-buy" style="align-self:flex-start">ذخیره</button></form>`}</div></div>`;
      $$('[data-tab]',box).forEach(b=>b.addEventListener('click',()=>{if(b.dataset.tab==='logout'){S.user=null;save('user');toast('از حساب خارج شدید.');login();return}dash(b.dataset.tab)}));
      const pf=$('#pf',box);pf&&pf.addEventListener('submit',e=>{e.preventDefault();const v=e.target.pname.value.trim();if(v.length<3){setErr(box,'pname','نام را کامل وارد کنید.');return}S.user.name=v;save('user');toast('مشخصات ذخیره شد.');dash('profile')});observe(box)};
    S.user?dash():login()}}));

route(/^\/wishlist$/,()=>({title:'علاقه‌مندی‌ها',html:`<div class="wrap">${crumbs([['خانه','#/'],['علاقه‌مندی‌ها']])}<div class="phead"><h1 class="h2">علاقه‌مندی‌ها</h1><p class="muted">آثاری که نشان کرده‌اید؛ این فهرست روی همین دستگاه ذخیره می‌شود.</p></div><div id="wl"></div></div>`,
  mount(root){const draw=()=>{const items=S.wish.map(byId).filter(Boolean);$('#wl',root).innerHTML=items.length?`<div class="grid g4">${items.map(p=>card(p)).join('')}</div>`:`<div class="empty">${icon('heart','ill')}<h3>هنوز اثری نشان نکرده‌اید</h3><p>روی آیکون قلب هر اثر بزنید تا اینجا ذخیره شود.</p><div class="btns"><a class="btn btn-buy" href="#/shop">دیدن آثار</a></div></div>`;observe(root)};
    draw();root.addEventListener('click',e=>{if(e.target.closest('[data-act=wish]'))setTimeout(draw,50)})}}));

/* =========================================================
   PROJECTS / COLLAB / ABOUT / FAQ / 404
   ========================================================= */
route(/^\/projects$/,()=>{const PJ=[{t:'لابی هتل',s:'hotel',p:'c04',tags:['کیوریشن','کالیگرافی','نصب']},{t:'کافه‌ی محله',s:'cafe',p:'p09',tags:['سفارش اختصاصی','نقاشی']},{t:'دفتر مرکزی شرکت',s:'office',p:'p05',tags:['هویت برند','سفارش حجمی']},{t:'لابی ساختمان مسکونی',s:'hotel',p:'s01',tags:['مجسمه','پلینت اختصاصی']}];
  return {title:'پروژه‌های تجاری',html:`<div class="wrap">${crumbs([['خانه','#/'],['پروژه‌ها']])}
  <section class="cat-hero"><div><span class="eyebrow v"><i></i>برای هتل‌ها، کافه‌ها، دفاتر و معماران</span><h1>هنر در مقیاس پروژه</h1><p class="lead">از انتخاب و کیوریشن آثار متناسب با معماری، تا تولید اختصاصی، سفارش حجمی و نصب در محل. یک کارشناس سومر از ابتدا تا تحویل همراه پروژه‌ی شماست.</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:22px"><a class="btn btn-consult" href="#/consult?type=biz">${icon('chat')}درخواست مشاوره‌ی تجاری</a><a class="btn btn-ghost" href="#/custom">سفارش اختصاصی</a></div></div>
    <div class="art-frame reveal-img">${ART.room(byId('c04'),'hotel')}</div></section>
  <section class="sec-sm">${head('خدمات','از ایده تا نصب','','','v')}<div class="svc">${[['sparkle','کیوریشن هنری','انتخاب مجموعه‌ی آثار متناسب با معماری، نور و هویت برند.'],['brush','تولید اختصاصی','ساخت آثار در ابعاد و رنگ‌های دقیق پروژه.'],['layers','سفارش حجمی','تأمین آثار برای ده‌ها اتاق یا شعبه با کیفیت یکسان.'],['truck','نصب و اجرا','ارسال بیمه‌شده، نصب در محل و تحویل پروژه.']].map(([ic,t,d])=>`<div class="reveal">${icon(ic)}<b>${t}</b><p>${d}</p></div>`).join('')}</div></section>
  <section class="sec-sm">${head('نمونه‌ها','نمونه‌ی پروژه‌ها','این بخش از طریق پنل مدیریت با پروژه‌های واقعی سومر به‌روزرسانی می‌شود.')}
    <div class="proj-grid">${PJ.map(x=>{const p=byId(x.p);return `<article class="proj reveal"><div class="art-frame">${ART.room(p,x.s)}</div><div class="body"><span class="badge y">نمونه</span><h3 style="margin-top:8px">${x.t}</h3><p class="muted" style="font-size:14px">${SPACES[x.s].t} · اثر شاخص: <a href="#/p/${p.id}" style="text-decoration:underline">${p.t}</a></p><div class="tags">${x.tags.map(t=>`<span class="chip" style="height:30px;font-size:12.5px">${t}</span>`).join('')}</div></div></article>`}).join('')}</div></section>
  <section class="sec-sm"><div class="split reveal" style="background:var(--yellow)"><div class="body"><h2 class="h2">معمار یا طراح داخلی هستید؟</h2><p class="lead" style="color:var(--ink)">برای پروژه‌های مستمر، همکاری ویژه‌ی طراحان با شرایط اختصاصی و پیش‌نمایش آثار روی رندر پروژه.</p><div class="btns"><a class="btn" href="#/collab?tab=arch">${icon('hand')}درخواست همکاری طراحان</a></div></div><div class="art-frame">${ART.room(byId('r02'),'office')}</div></div></section></div>`}});

route(/^\/collab$/,(m,q)=>{const TABS={artist:{t:'هنرمندان',spec:['نقاشی','کالیگرافی','مجسمه‌سازی','نقش‌برجسته','سرامیک','سایر']},shop:{t:'آرت‌شاپ‌ها و استودیوها',spec:['تولید','عرضه و فروش','قاب‌سازی','چاپ هنری']},arch:{t:'معماران و طراحان داخلی',spec:['طراحی داخلی مسکونی','طراحی تجاری و هتل','معماری','دکوراتور']}};let tab=TABS[q.get('tab')]?q.get('tab'):'artist';
  return {title:'همکاری با ما',html:`<div class="wrap">${crumbs([['خانه','#/'],['همکاری با ما']])}
  <div class="phead"><span class="eyebrow"><i></i>همکاری با ما</span><h1 class="h2" style="margin-top:8px">با هم، هنر را به فضاهای بیشتری می‌رسانیم</h1><p class="lead" style="max-width:680px">سومر به دنبال ایجاد یک شبکه‌ی خلاق و پایدار برای گسترش بازار هنر است. اگر هنرمند، استودیو یا طراح هستید، از همکاری با شما خوشحال می‌شویم.</p></div>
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
      const b=$('#clsub',root);b.classList.add('loading');const res=await API.submitRequest('collab',{tab,spec:[...sel],name:f.name.value,phone:f.phone.value,email:f.email.value,link:f.link.value,msg:f.msg.value,photoCount:photos.length});
      const tgm=msgOf('سلام، درخواست همکاری با سومر دارم.',[['کد',res.code],['نوع همکاری',TABS[tab].t],['حوزه',[...sel].join('، ')],['نام',f.name.value],['موبایل',f.phone.value],['ایمیل',f.email.value],['شهر',f.city.value],['نمونه‌کار',f.link.value],['توضیحات',f.msg.value.trim()],['تصاویر',photos.length?`${photos.length} تصویر؛ در ادامه می‌فرستم.`:'']]);
      $('#clw',root).outerHTML=successBlock({title:'درخواست همکاری آماده است',text:'برای ارسال نهایی، پیام را در تلگرام بفرستید؛ تیم هنری سومر نمونه‌کارها را بررسی می‌کند و همان‌جا پاسخ می‌دهد.',tg:tgm,code:res.code,actions:`<a class="btn btn-ghost" href="#/">بازگشت به خانه</a>`});$('.phead',root).remove()})}}});

route(/^\/about$/,()=>({title:'درباره سومر',html:`<div class="wrap">${crumbs([['خانه','#/'],['درباره سومر']])}
  <section class="about-hero"><div><span class="eyebrow"><i></i>معرفی سومر</span><h1 class="display" style="font-size:clamp(40px,5vw,76px);margin:12px 0 18px">جایی که هنر به فضا جان می‌دهد</h1>
    <p class="lead">سومر، استودیویی برای هنر و فضاست. مجموعه‌ای از آثار هنری و دکوراتیو، از نقاشی و کالیگرافی تا نقش‌برجسته، مجسمه و آبجکت‌های هنری را گرد هم می‌آوریم و در کنار آن، امکان طراحی و ساخت آثار اختصاصی متناسب با هر فضا را فراهم می‌کنیم.</p>
    <p class="lead" style="margin-top:14px">برای ما انتخاب یک اثر فقط به زیبایی آن محدود نمی‌شود؛ ابعاد، رنگ، بافت، معماری و شخصیت فضا بخشی از این انتخاب‌اند.</p></div>
    <div class="reveal" style="background:var(--paper-2);border-radius:var(--r-lg);padding:clamp(30px,5vw,70px);box-shadow:inset 0 0 0 1px var(--line);color:var(--ink)">${ART.logo(true)}<p class="serif" style="text-align:center;font-size:26px;margin-top:18px">سو + مر</p></div></section>
  <section class="sec-sm">${head('داستان لوگو','سه رنگ، یک قاب، دو نیمه','')}<div class="logo-story">
    <div class="cell reveal">${ART.logo()}<b>سو + مر</b><p class="muted" style="font-size:14.5px">لوگو از ترکیب دو نیمه‌ی نام «سومر» ساخته شده؛ قوس‌ها و قاب در هم تنیده‌اند، همان‌طور که اثر و فضا.</p></div>
    <div class="cell reveal"><svg viewBox="0 0 120 120" style="height:120px"><rect x="20" y="10" width="80" height="100" rx="10" fill="none" stroke="#1F1A17" stroke-width="7"/><path d="M8 80c0-30 22-48 52-48s52 18 52 48" fill="none" stroke="#1F1A17" stroke-width="7" stroke-linecap="round"/></svg><b>قاب و طاق</b><p class="muted" style="font-size:14.5px">مستطیل گوشه‌گرد یادآور قاب تابلو است و قوس، طاق معماری ایرانی؛ همان زبان فرمی که در سراسر سایت تکرار می‌شود.</p></div>
    <div class="cell reveal"><svg viewBox="0 0 120 120" style="height:120px"><circle cx="40" cy="45" r="28" fill="#FCCB76"/><circle cx="80" cy="45" r="28" fill="#E4503D" style="mix-blend-mode:multiply"/><circle cx="60" cy="78" r="28" fill="#7068DD" style="mix-blend-mode:multiply"/></svg><b>سه رنگ اصلی</b><p class="muted" style="font-size:14.5px">زرد، قرمز و بنفش؛ با الهام از سه رنگ اصلی نقاشی مدرن. در سایت هر رنگ یک مسیر است: قرمز خرید، بنفش سفارش، زرد مشاوره.</p></div></div></section>
  <section class="sec-sm"><div class="values">${[['var(--red)','۰۱','آثار آماده','خرید سریع و آسان آثاری که با دقت انتخاب و ساخته شده‌اند.'],['var(--violet)','۰۲','ساخت اختصاصی','گاهی باید هنر مخصوص همان فضا خلق شود؛ ما از ابتدا می‌سازیم.'],['var(--yellow);color:var(--ink)','۰۳','مشاوره','ارتباط میان اثر، انسان و فضا را پیدا می‌کنیم و انتخاب را ساده می‌کنیم.']].map(v=>`<div class="value reveal" style="background:${v[0]}"><div class="n">${v[1]}</div><h3>${v[2]}</h3><p>${v[3]}</p></div>`).join('')}</div></section>
  <section class="sec-sm"><div class="manifesto reveal"><div class="m-art">${ART.decoBlob(31,'#E4503D',400)}</div><blockquote>در سومر، هنر را تنها برای <mark>دیده شدن</mark> نمی‌خواهیم؛ آن را برای زندگی کردن در کنارش انتخاب می‌کنیم.</blockquote>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:28px"><a class="btn btn-consult" href="#/consult">${icon('chat')}مشاوره‌ی رایگان</a><a class="btn btn-white" href="#/shop">دیدن آثار</a></div></div></section></div>`}));

route(/^\/faq$/,()=>({title:'پرسش‌های متداول',html:`<div class="wrap">${crumbs([['خانه','#/'],['پرسش‌های متداول']])}<div class="faq-wrap"><div class="phead" style="text-align:center"><h1 class="h2">پرسش‌های متداول</h1><p class="muted">پاسخ سؤال‌های رایج درباره‌ی خرید، سفارش اختصاصی، ارسال و همکاری.</p></div>
  <div class="coupon" style="margin-bottom:24px"><input class="input" id="fq" placeholder="جست‌وجو در پرسش‌ها…" aria-label="جست‌وجو در پرسش‌ها"></div><div id="fl">${acc(FAQ.concat(...Object.values(CAT_FAQ)))}</div>
  <div class="split" style="margin-top:40px;grid-template-columns:1fr"><div class="body" style="text-align:center;align-items:center"><h3 class="h3">پاسخ سؤالتان را پیدا نکردید؟</h3><p class="muted">با کارشناسان سومر صحبت کنید.</p><div class="btns"><a class="btn btn-consult" href="#/consult">${icon('chat')}مشاوره</a><a class="btn btn-tg" href="${TG.url}" target="_blank" rel="noopener">${icon('telegram')}پیام در تلگرام</a></div></div></div></div></div>`,
  mount(root){$('#fq',root).addEventListener('input',e=>{const n=norm(e.target.value);$$('.acc',root).forEach(a=>{a.hidden=n&&!norm(a.textContent).includes(n)})})}}));

function pageNotFound(){return {title:'صفحه پیدا نشد',html:`<div class="wrap nf"><div class="big">۴۰۴</div><h1 class="h2">این دیوار هنوز خالی است</h1><p class="lead" style="margin:10px auto 24px;max-width:480px">صفحه‌ای که دنبالش بودید پیدا نشد؛ شاید جابه‌جا شده باشد.</p><div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a class="btn btn-buy" href="#/">بازگشت به خانه</a><a class="btn btn-ghost" href="#/shop">دیدن آثار</a></div></div>`}}

boot();
