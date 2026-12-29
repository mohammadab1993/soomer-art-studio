/* =========================================================
   SOOMER — Editable content
   The admin panel (/admin) publishes data/site.json. At start-up it is
   merged over the built-in catalogue: products, categories, settings and
   text overrides (Persian and English). Without that file the built-in
   content is used as is.
   ========================================================= */
const CONTENT={loaded:false};
function normProduct(o,i){
  const p=Object.assign({colors:[],spaces:[],price:0,stock:1,pop:50,kind:'original',year:''},o);
  p.w=+p.w||100;p.h=+p.h||100;p.price=+p.price||0;p.stock=+p.stock||0;p.pop=+p.pop||0;
  if(!p.ar)p.ar=p.obj?1:+(p.w/p.h).toFixed(3);
  if(!p.imgS)p.imgS=p.img;
  if(p.mocks&&typeof p.mocks==='object'){for(const k in p.mocks)if(!p.mocks[k])delete p.mocks[k]}
  if(p.mocks&&!Object.keys(p.mocks).length)delete p.mocks;
  if(p.obj){delete p.mocks;p.room=p.room||null}
  else if(p.mocks){const first=p.spaces.find(s=>p.mocks[s])||Object.keys(p.mocks)[0];p.room=p.mocks[first];
    const sp=p.spots||{};p.spots={};p.spaces.forEach(s=>{if(p.mocks[s]&&/img\/works\//.test(p.mocks[s]))p.spots[s]=sp[s]||SCENE_SPOT[s==='hotel'?(p.ar>.9?'hotel1':'hotel2'):s]})}
  else p.room=null;
  if(!p.roomS)p.roomS=p.room;
  p.order=i;p.orient=p.obj?null:(Math.abs(p.w-p.h)<6?'q':(p.w>p.h?'l':'p'));const m=Math.max(p.w,p.h);p.size=m<=60?'s':(m<=120?'m':'l');
  return p;
}
function applyContent(c){
  if(!c||typeof c!=='object')return;
  const s=c.settings||{};
  if(s.telegram){TG.id=String(s.telegram).replace(/^@/,'');TG.url='https://t.me/'+TG.id}
  if(s.phone!==undefined)CONFIG.phone=s.phone;
  if(s.formKey!==undefined)CONFIG.formKey=s.formKey;
  if(c.cats&&typeof c.cats==='object')for(const k in c.cats){CATS[k]=Object.assign(CATS[k]||{icon:'grid'},c.cats[k])}
  if(Array.isArray(c.products)&&c.products.length){
    // works added to the built-in catalogue after the last publish are kept, unless the admin removed them
    const seen=new Set(c.products.map(p=>p&&p.id)),removed=new Set(Array.isArray(c.removed)?c.removed:[]);
    const fresh=PRODUCTS.filter(p=>!seen.has(p.id)&&!removed.has(p.id));
    // mockup positions come with the built-in images; fill them in for published works that predate them
    const builtIn=Object.fromEntries(PRODUCTS.map(p=>[p.id,p]));
    c.products.forEach(p=>{const b=p&&builtIn[p.id];if(b&&b.spots&&!p.spots)p.spots=b.spots});
    const list=c.products.filter(p=>p&&p.id&&p.img&&!p.hidden&&CATS[p.cat]).concat(fresh);
    if(list.length){PRODUCTS.length=0;list.forEach((p,i)=>PRODUCTS.push(normProduct(p,i)));
      STYLES.length=0;[...new Set(PRODUCTS.map(p=>p.style).filter(Boolean))].forEach(x=>STYLES.push(x))}
  }
  if(c.text)TR.extend(c.text.fa||{},c.text.en||{});
  CONTENT.loaded=true;
}
function loadContent(){
  if(location.protocol==='file:')return Promise.resolve();
  const ctl=typeof AbortController!=='undefined'?new AbortController():null;
  const t=setTimeout(()=>ctl&&ctl.abort(),3500);
  return fetch('data/site.json?v='+Date.now(),{cache:'no-store',signal:ctl&&ctl.signal})
    .then(r=>r.ok?r.json():null).then(applyContent).catch(()=>{}).finally(()=>clearTimeout(t));
}
