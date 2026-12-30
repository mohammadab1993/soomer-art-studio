/* =========================================================
   SOOMER — Motion & interactive art layer
   intro · page curtain · gallery cursor · tilt + glare · magnetic CTAs
   word reveals · parallax · scroll progress · exhibition wall · paint wall
   Everything respects prefers-reduced-motion.
   ========================================================= */
const MOTION=(()=>{
  const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const desktopPin=()=>matchMedia('(min-width:981px)').matches&&!REDUCED;
  let pEls=[],expo=null;

  /* ---------- intro (first visit only) ---------- */
  function intro(){
    const el=$('#intro');if(!el)return;let seen=null;try{seen=localStorage.getItem('soomer.intro')}catch(e){}
    if(REDUCED||seen||navigator.webdriver||/bot|crawl|spider|preview|lighthouse/i.test(navigator.userAgent)){el.remove();return}
    try{localStorage.setItem('soomer.intro','1')}catch(e){}
    setTimeout(()=>{el.classList.add('done');setTimeout(()=>el.remove(),1000)},1100);
  }

  /* ---------- page curtain ---------- */
  async function cover(){const c=$('#curtain');c.classList.remove('out');void c.offsetWidth;c.classList.add('in');await wait(430)}
  function uncover(){const c=$('#curtain');c.classList.add('out');setTimeout(()=>c.classList.remove('in','out'),720)}

  /* ---------- gallery cursor ---------- */
  function cursor(){
    if(!FINE||REDUCED)return;
    const ring=document.createElement('div');ring.className='cring';ring.innerHTML='<span></span>';document.body.appendChild(ring);
    const lab=ring.firstChild;let x=-200,y=-200,tx=-200,ty=-200,mode=null;
    addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;
      const t=e.target.closest&&e.target.closest('[data-cursor],.pcard .media,.cat-card,.ex-art,.paint canvas,.cat-pick a,.proj .art-frame,.mini');
      let m='';if(t){m=t.dataset.cursor||(t.matches('.paint canvas')?'brush':'مشاهده')}
      if(m!==mode){mode=m;ring.classList.toggle('on',!!m);ring.classList.toggle('brush',m==='brush');lab.textContent=m==='brush'?'':m}
    },{passive:true});
    addEventListener('pointerdown',()=>ring.classList.add('down'));addEventListener('pointerup',()=>ring.classList.remove('down'));
    document.addEventListener('mouseleave',()=>ring.classList.remove('on'));
    const loop=()=>{x+=(tx-x)*.2;y+=(ty-y)*.2;ring.style.transform=`translate3d(${x}px,${y}px,0)`;requestAnimationFrame(loop)};loop();
    MOTION.setBrush=c=>ring.style.setProperty('--pc',c);
  }

  /* ---------- tilt + glare on artworks ---------- */
  function tilt(){
    if(!FINE||REDUCED)return;let cur=null,raf=0,ev=null;
    const reset=t=>{t.style.transform='';t.classList.remove('tilting')};
    document.addEventListener('pointermove',e=>{ev=e;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;
      const t=ev.target.closest&&ev.target.closest('.pcard .media,.cat-card,.tilt');
      if(cur&&cur!==t){reset(cur);cur=null}if(!t)return;cur=t;
      const r=t.getBoundingClientRect(),px=(ev.clientX-r.left)/r.width,py=(ev.clientY-r.top)/r.height,mx=t.classList.contains('cat-card')?3.5:7;
      t.style.transform=`perspective(1000px) rotateX(${((.5-py)*mx).toFixed(2)}deg) rotateY(${((px-.5)*mx).toFixed(2)}deg) scale(1.015)`;
      t.style.setProperty('--gx',(px*100).toFixed(1)+'%');t.style.setProperty('--gy',(py*100).toFixed(1)+'%');t.classList.add('tilting')})},{passive:true});
  }

  /* ---------- magnetic CTAs ---------- */
  function magnet(){
    if(!FINE||REDUCED)return;let m=null;
    document.addEventListener('pointermove',e=>{
      const t=e.target.closest&&e.target.closest('.btn-lg,.path .ico,.rail-nav button,.hero-tag .go,.tg-fab,.cat-card .go,[data-magnet]');
      if(m&&m!==t){m.style.translate='';m=null}if(!t)return;m=t;
      const r=t.getBoundingClientRect();t.style.translate=`${((e.clientX-r.left-r.width/2)*.2).toFixed(1)}px ${((e.clientY-r.top-r.height/2)*.3).toFixed(1)}px`},{passive:true});
  }

  /* ---------- word-by-word reveal (splits on spaces only, Persian joins stay intact) ---------- */
  function split(root){
    $$('.hero h1,.sec-head .h2,.cat-hero h1,.phead h1,.manifesto blockquote,.expo-head h2,.about-hero h1,.nf h1',root).forEach(el=>{
      if(el.dataset.split)return;el.dataset.split='1';let i=0;
      const walk=n=>[...n.childNodes].forEach(c=>{
        if(c.nodeType===3){const frag=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(pt=>{if(!pt)return;if(/^\s+$/.test(pt)){frag.appendChild(document.createTextNode(pt));return}
          const w=document.createElement('span');w.className='w';const s=document.createElement('span');s.textContent=pt;s.style.setProperty('--i',i++);w.appendChild(s);frag.appendChild(w)});c.replaceWith(frag)}
        else if(c.nodeType===1&&!c.classList.contains('w'))walk(c)});
      walk(el);
    });
  }

  /* ---------- scroll: progress bar, parallax, exhibition ---------- */
  function onScroll(){
    const bar=$('#sprog'),h=document.documentElement.scrollHeight-innerHeight;bar.style.transform=`scaleX(${h>0?Math.min(1,scrollY/h):0})`;
    if(!REDUCED)for(const el of pEls){const r=el.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+200)continue;const c=(r.top+r.height/2-innerHeight/2)/innerHeight;el.style.translate=`0 ${(c*(+el.dataset.par)).toFixed(1)}px`}
    expoUpdate();
  }
  function bindScroll(){let raf=0;const f=()=>{raf=0;onScroll()};addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(f)},{passive:true});addEventListener('resize',()=>{expoSize();f()})}

  /* ---------- exhibition wall (pinned horizontal walk on desktop, swipe on mobile) ---------- */
  function expoMount(root){
    const sec=$('#expo',root);expo=null;if(!sec)return;
    const track=$('#expoTrack',sec),pin=$('.expo-pin',sec),items=$$('.exhibit:not(.end)',sec);expo={sec,track,pin,items,dist:0};
    pin.addEventListener('pointermove',e=>{const r=pin.getBoundingClientRect();pin.style.setProperty('--mx',(e.clientX-r.left)+'px');pin.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
    track.addEventListener('scroll',()=>{if(desktopPin())return;const max=track.scrollWidth-track.clientWidth;const p=max>0?Math.abs(track.scrollLeft)/max:0;$('#expoBar',sec).style.transform=`scaleX(${p})`;lightNearest()},{passive:true});
    expoSize();expoUpdate();setTimeout(()=>{expoSize();expoUpdate()},400);
  }
  function expoSize(){
    if(!expo||!document.body.contains(expo.sec))return;
    if(desktopPin()){expo.dist=Math.max(0,expo.track.scrollWidth-expo.pin.clientWidth);expo.sec.style.height=`calc(100vh - var(--header) + ${expo.dist}px)`}
    else{expo.sec.style.height='';expo.track.style.transform=''}
  }
  function lightNearest(){
    const cx=innerWidth/2;let best=null,bd=1e9;
    expo.items.forEach(it=>{const b=it.getBoundingClientRect(),d=Math.abs(b.left+b.width/2-cx);if(d<bd){bd=d;best=it}});
    expo.items.forEach(it=>{const b=it.getBoundingClientRect();it.classList.toggle('lit',it===best||Math.abs(b.left+b.width/2-cx)<innerWidth*.2)});
    const n=expo.items.indexOf(best)+1;const c=$('#expoCount',expo.sec);if(c&&best)c.textContent=`${fa(String(n).padStart(2,'0'))} / ${fa(String(expo.items.length).padStart(2,'0'))}`;
  }
  function expoUpdate(){
    if(!expo||!document.body.contains(expo.sec))return;
    if(desktopPin()){const r=expo.sec.getBoundingClientRect(),span=expo.sec.offsetHeight-expo.pin.offsetHeight;const p=Math.min(1,Math.max(0,-r.top/(span||1)));
      expo.track.style.transform=`translate3d(${((IS_EN?-1:1)*p*expo.dist).toFixed(1)}px,0,0)`;$('#expoBar',expo.sec).style.transform=`scaleX(${p})`}
    lightNearest();
  }

  /* ---------- paint wall: an empty frame the visitor paints in brand colours ---------- */
  function paintMount(root){
    const wrap=$('#paint',root);if(!wrap)return;
    const cv=$('canvas',wrap),ctx=cv.getContext('2d'),BG='#F3EADC',dpr=Math.min(2,devicePixelRatio||1);
    const COLS={yellow:'#F4B860',red:'#E4503D',violet:'#7068DD',ink:'#2B2420'};let key='red',W=0,H=0,vis=false,user=0,frame=0,lx=null,ly=null,down=false,ax=null,ay=null;const used={yellow:0,red:0,violet:0,ink:0};
    const size=()=>{const r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=BG;ctx.fillRect(0,0,W,H)};
    size();addEventListener('resize',()=>{if(document.body.contains(cv))size()});
    const bristles=Array.from({length:16},()=>({a:Math.random()*Math.PI*2,r:Math.sqrt(Math.random()),w:.5+Math.random()*2.4,o:.2+Math.random()*.5}));
    function stroke(x0,y0,x1,y1,s,col){
      ctx.globalCompositeOperation='multiply';ctx.lineCap='round';ctx.strokeStyle=col;
      for(const b of bristles){ctx.globalAlpha=b.o*.5;ctx.lineWidth=b.w*s/9;const ox=Math.cos(b.a)*b.r*s,oy=Math.sin(b.a)*b.r*s;ctx.beginPath();ctx.moveTo(x0+ox,y0+oy);ctx.lineTo(x1+ox,y1+oy);ctx.stroke()}
      ctx.globalAlpha=.07;ctx.fillStyle=col;const d=Math.hypot(x1-x0,y1-y0);for(let i=0;i<=d;i+=4){const t=d?i/d:0;ctx.beginPath();ctx.ellipse(x0+(x1-x0)*t,y0+(y1-y0)*t,s*.95,s*.7,(x1-x0)*.05,0,6.3);ctx.fill()}
      ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    }
    const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
    const hint=$('.paint-hint',wrap),cta=$('#paintCTA',root);
    const touched=()=>{user=performance.now();hint&&hint.classList.add('gone');
      const top=Object.entries(used).filter(([k,v])=>k!=='ink'&&v>60).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);if(cta)cta.href='#/custom'+(top.length?'?colors='+top.join(','):'')};
    cv.addEventListener('pointerdown',e=>{down=true;cv.setPointerCapture(e.pointerId);[lx,ly]=pos(e)});
    cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'&&!down)return;const [x,y]=pos(e);if(lx==null){lx=x;ly=y;return}
      const sp=Math.hypot(x-lx,y-ly);stroke(lx,ly,x,y,Math.max(6,Math.min(24,24-sp*.3)),COLS[key]);used[key]+=sp;lx=x;ly=y;touched()});
    const end=()=>{down=false;lx=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);cv.addEventListener('pointerleave',end);
    root.addEventListener('click',e=>{const b=e.target.closest('[data-pc]');if(b){key=b.dataset.pc;$$('[data-pc]',root).forEach(x=>x.setAttribute('aria-pressed',x===b));MOTION.setBrush&&MOTION.setBrush(COLS[key])}
      if(e.target.closest('[data-pclear]')){ctx.fillStyle=BG;ctx.fillRect(0,0,W,H);Object.keys(used).forEach(k=>used[k]=0);touched()}});
    MOTION.setBrush&&MOTION.setBrush(COLS[key]);
    new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(cv);
    const t0=performance.now(),auto=['yellow','red','violet'];
    const loop=now=>{if(!document.body.contains(cv))return;requestAnimationFrame(loop);if(!vis)return;
      if(++frame%2===0){ctx.globalAlpha=.006;ctx.fillStyle=BG;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
      if(!REDUCED&&now-user>3200){const t=(now-t0)/1000,x=W*(.5+.4*Math.sin(t*.61)*Math.cos(t*.19)),y=H*(.5+.38*Math.sin(t*.47+1.3));
        if(ax!=null)stroke(ax,ay,x,y,11+6*Math.sin(t*1.7),COLS[auto[Math.floor(t/5)%3]]);ax=x;ay=y}else ax=null};
    requestAnimationFrame(loop);
  }

  /* ---------- hero depth on pointer ---------- */
  function heroMount(root){
    const h=$('.hero',root);if(!h||!FINE||REDUCED)return;
    h.addEventListener('pointermove',e=>{const r=h.getBoundingClientRect();h.style.setProperty('--hx',((e.clientX-r.left)/r.width-.5).toFixed(3));h.style.setProperty('--hy',((e.clientY-r.top)/r.height-.5).toFixed(3))},{passive:true});
    h.addEventListener('pointerleave',()=>{h.style.setProperty('--hx',0);h.style.setProperty('--hy',0)});
  }

  /* ---------- per-page mount ---------- */
  function mount(root){
    split(root);
    $$('.grid,.paths,.steps,.cat-grid,.svc,.values,.logo-story,.proj-grid,.more-cats,.cat-pick',root).forEach(g=>[...g.children].forEach((c,i)=>c.style.setProperty('--d',(i%6)*80+'ms')));
    pEls=$$('[data-par]',root);
    heroMount(root);expoMount(root);paintMount(root);onScroll();
  }
  function boot(){intro();cursor();tilt();magnet();bindScroll()}
  return {boot,mount,cover,uncover,expoSize,setBrush:null};
})();
