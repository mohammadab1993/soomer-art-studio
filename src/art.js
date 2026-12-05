/* =========================================================
   SOOMER — Generative artwork + room scenes (SVG)
   Placeholder visuals in brand palette. If a product has
   `img`, the real photo is used instead (see ART.media()).
   ========================================================= */
const ART = (() => {
  const cache = new Map();
  let inst=0;
  /* make gradient/clip ids unique per rendered instance (shared fx-* filters stay global) */
  const U=s=>{const n=++inst;return s.replace(/id="(?!fx-)([^"]+)"/g,`id="$1_${n}"`).replace(/url\(#(?!fx-)([^)]+)\)/g,`url(#$1_${n})`)};
  function rng(seed){let a=(seed*2654435761)>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  const r1 = n => Math.round(n*10)/10;
  const pick = (R,a) => a[Math.floor(R()*a.length)];
  const hex2rgb = h => {h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
  const rgb2hex = a => '#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
  const shade = (h,t) => {const c=hex2rgb(h);return rgb2hex(c.map(v=>t>0?v+(255-v)*t:v*(1+t)))};
  const mix = (a,b,t) => {const A=hex2rgb(a),B=hex2rgb(b);return rgb2hex(A.map((v,i)=>v+(B[i]-v)*t))};

  /* ---------- shared defs (filters referenced by every artwork) ---------- */
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  <filter id="fx-brush" x="-25%" y="-25%" width="150%" height="150%"><feTurbulence type="fractalNoise" baseFrequency=".017" numOctaves="3" seed="2" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="36" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="fx-brush2" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="9" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="16" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="fx-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="5" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="4.5" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="fx-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .22  0 0 0 0 .16  0 0 0 0 .1  .55 0 0 0 -.2"/></filter>
  <filter id="fx-relief" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .33 .33 .33 0 0" result="h"/><feGaussianBlur in="h" stdDeviation="3.4" result="b"/><feDiffuseLighting in="b" surfaceScale="4.5" diffuseConstant="1.12" lighting-color="#ffffff"><feDistantLight azimuth="225" elevation="58"/></feDiffuseLighting></filter>
  <filter id="fx-shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="5" dy="12" stdDeviation="9" flood-color="#2a1d12" flood-opacity=".32"/></filter>
  <filter id="fx-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="fx-soft2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  </defs></svg>`;

  /* ---------- geometry ---------- */
  function blobPath(cx,cy,r,R,n=9,j=.4,sx=1,sy=1){
    const pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2+R()*.35;const rr=r*(1-j/2+R()*j);pts.push([cx+Math.cos(a)*rr*sx,cy+Math.sin(a)*rr*sy])}
    let d=`M${r1(pts[0][0])} ${r1(pts[0][1])}`;
    for(let i=0;i<n;i++){const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];
      d+=` C${r1(p1[0]+(p2[0]-p0[0])/6)} ${r1(p1[1]+(p2[1]-p0[1])/6)} ${r1(p2[0]-(p3[0]-p1[0])/6)} ${r1(p2[1]-(p3[1]-p1[1])/6)} ${r1(p2[0])} ${r1(p2[1])}`}
    return d+'Z';
  }
  const archPath=(x,y,w,h)=>{const r=w/2;return `M${x} ${y+h}V${y+r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h}Z`};
  const grain=(W,H,o=1)=>`<rect width="${W}" height="${H}" filter="url(#fx-grain)" opacity="${o}"/>`;
  const dims=p=>{const s=400/Math.max(p.w,p.h);return [r1(p.w*s),r1(p.h*s)]};

  /* ---------- painting generators ---------- */
  function blobs(W,H,R,pal,bg='#F1E8DA'){
    let s=`<rect width="${W}" height="${H}" fill="${bg}"/>`;
    s+=`<path d="${blobPath(W*.5,H*.5,Math.max(W,H)*.45,R,10,.3)}" fill="${shade(bg,-.04)}" filter="url(#fx-brush)"/>`;
    const n=5+Math.floor(R()*3);
    for(let i=0;i<n;i++){const c=pal[i%pal.length];const r=Math.min(W,H)*(.16+R()*.2);
      s+=`<path d="${blobPath(W*(.12+R()*.76),H*(.12+R()*.76),r,R,8+Math.floor(R()*4),.5,1+R()*.5,1)}" fill="${c}" opacity="${r1(.82+R()*.16)}" filter="url(#fx-brush)" style="mix-blend-mode:multiply"/>`}
    for(let i=0;i<5;i++){s+=`<path d="${blobPath(W*R(),H*R(),Math.min(W,H)*(.03+R()*.05),R,7,.6)}" fill="${pick(R,pal)}" filter="url(#fx-brush2)" opacity=".9"/>`}
    const y=H*(.3+R()*.4);s+=`<path d="M${W*.08} ${y} C ${W*.35} ${y-H*.25}, ${W*.6} ${y+H*.25}, ${W*.92} ${y-H*.05}" stroke="#2B2420" stroke-width="2.4" fill="none" opacity=".7" stroke-linecap="round" filter="url(#fx-brush2)"/>`;
    return s+grain(W,H);
  }
  function mosaic(W,H,R,pal,bg='#F3EADC',muted=false){
    const cell=20+R()*6, cols=Math.ceil(W/cell)+1, rows=Math.ceil(H/cell)+1, cw=W/(cols-1), ch=H/(rows-1);
    const g=[];for(let y=0;y<rows;y++){g[y]=[];for(let x=0;x<cols;x++){const ex=(x===0||x===cols-1)?0:(R()-.5)*cw*.7,ey=(y===0||y===rows-1)?0:(R()-.5)*ch*.7;g[y][x]=[x*cw+ex,y*ch+ey]}}
    const centers=[];const nc=4+Math.floor(R()*3);for(let i=0;i<nc;i++)centers.push({x:W*R(),y:H*R(),c:pal[i%pal.length],r:Math.min(W,H)*(.18+R()*.25)});
    const creams=['#EFE3CF','#E8D9C2','#F6EEDF','#E2D0B5'];
    let s=`<rect width="${W}" height="${H}" fill="${bg}"/><g filter="url(#fx-rough)">`;
    for(let y=0;y<rows-1;y++)for(let x=0;x<cols-1;x++){
      const q=[g[y][x],g[y][x+1],g[y+1][x+1],g[y+1][x]];const cx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cy=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4;
      let best=null,bd=1e9;for(const c of centers){const d=Math.hypot(cx-c.x,cy-c.y)/c.r+R()*.35;if(d<bd){bd=d;best=c}}
      let col=bd<1?best.c:pick(R,creams); if(bd<1&&R()<.18)col=shade(col,(R()-.5)*.3); if(muted&&bd<1)col=mix(col,'#EFE3CF',.25);
      const k=.86; const pts=q.map(p=>`${r1(cx+(p[0]-cx)*k)},${r1(cy+(p[1]-cy)*k)}`).join(' ');
      s+=`<polygon points="${pts}" fill="${col}"/>`;
    }
    return s+`</g>`+grain(W,H,.8);
  }
  function fields(W,H,R,pal,bg='#EFE5D6'){
    let s=`<rect width="${W}" height="${H}" fill="${bg}"/>`;const m=W*.08;let y=m;const hs=[.38,.24,.22];
    hs.forEach((h,i)=>{const hh=H*h;s+=`<rect x="${m}" y="${y}" width="${W-m*2}" height="${hh-8}" rx="6" fill="${pal[i]}" filter="url(#fx-brush2)" opacity=".95"/>`;y+=hh});
    s+=`<circle cx="${W*(.25+R()*.5)}" cy="${H*.83}" r="${W*.06}" fill="#2B2420" opacity=".85" filter="url(#fx-brush2)"/>`;
    s+=`<line x1="${m}" y1="${H-m*.7}" x2="${W-m}" y2="${H-m*.7}" stroke="#2B2420" stroke-width="2" opacity=".6"/>`;
    return s+grain(W,H);
  }
  function land(W,H,R,pal){
    const sky1=shade(pal[4]||pal[2],.55), sky2=shade(pal[2],.2);
    let s=`<defs><linearGradient id="ls${Math.floor(R()*1e6)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient></defs>`;
    const gid=s.match(/id="(ls\d+)"/)[1];
    s+=`<rect width="${W}" height="${H}" fill="url(#${gid})"/>`;
    s+=`<circle cx="${W*(.25+R()*.5)}" cy="${H*.32}" r="${Math.min(W,H)*.13}" fill="${pal[2]}" filter="url(#fx-brush2)"/>`;
    const layers=4;for(let i=0;i<layers;i++){const base=H*(.48+i*.13);let d=`M0 ${H} L0 ${base}`;const segs=5;
      for(let k=1;k<=segs;k++){const x=W*k/segs,cy=base+(R()-.5)*H*.22;d+=` Q ${W*(k-.5)/segs} ${cy-H*.12*R()} ${x} ${base+(R()-.5)*H*.08}`}
      d+=` L${W} ${H}Z`;const c=i===layers-1?shade(pal[3]||pal[1],-.25):mix(pal[(i+1)%pal.length],pal[3]||'#3B302A',i*.18);
      s+=`<path d="${d}" fill="${c}" filter="url(#fx-brush2)"/>`}
    return s+grain(W,H);
  }
  function archArt(W,H,R,pal){
    const bg=mix(pal[pal.length-1]||'#F1E8DA','#F4ECE0',.5);
    let s=`<rect width="${W}" height="${H}" fill="${bg}"/>`;
    const aw=W*.48,ah=H*.62,ax=W*(.18+R()*.12),ay=H*.22;
    s+=`<path d="${archPath(ax,ay,aw,ah)}" fill="${pal[0]}" filter="url(#fx-brush2)"/>`;
    s+=`<circle cx="${ax+aw*.95}" cy="${ay+aw*.28}" r="${aw*.26}" fill="${pal[1]}" opacity=".92" style="mix-blend-mode:multiply" filter="url(#fx-brush2)"/>`;
    s+=`<line x1="${W*.82}" y1="${H*.12}" x2="${W*.82}" y2="${H*.9}" stroke="#2B2420" stroke-width="2"/>`;
    for(let i=0;i<3;i++)s+=`<circle cx="${W*.82}" cy="${H*(.3+i*.12)}" r="4" fill="#2B2420"/>`;
    s+=`<rect x="${ax-10}" y="${ay+ah}" width="${aw+20}" height="3" fill="#2B2420" opacity=".7"/>`;
    return s+grain(W,H);
  }
  function callig(W,H,R,p){
    const a=p.art,pal=PALETTES[a.pal];let s='',ink='#1B1512';
    if(a.bg==='mosaic')s+=mosaic(W,H,R,pal,'#F3EADC',true);
    else if(a.bg==='wash')s+=blobs(W,H,R,pal.slice(0,3).map(c=>mix(c,'#F1E8DA',.45)),'#F3ECE3');
    else if(a.bg==='dark'){s+=`<rect width="${W}" height="${H}" fill="#2B2522"/>`+grain(W,H,.6);ink='#D4AE5A'}
    else s+=`<rect width="${W}" height="${H}" fill="#F2EAD9"/><path d="${blobPath(W*.6,H*.4,W*.3,R)}" fill="#E6D6BC" opacity=".5" filter="url(#fx-brush)"/>`+grain(W,H);
    const fs=Math.min(W,H)*.36;const ff=`font-family:'Noto Nastaliq Urdu','Markazi Text Variable',serif`;
    let t='';for(let i=0;i<7;i++){t+=`<text x="${r1(W*(.15+R()*.7))}" y="${r1(H*(.2+R()*.7))}" font-size="${r1(fs*(.4+R()*.5))}" text-anchor="middle" fill="${ink}" opacity="${r1(.1+R()*.22)}" class="cg" transform="rotate(${r1(-14+R()*28)} ${W/2} ${H/2})" style="${ff}">${a.word}</text>`}
    t+=`<text x="${W/2}" y="${H*.56}" font-size="${r1(fs)}" text-anchor="middle" dominant-baseline="middle" fill="${ink}" class="cg" transform="rotate(-6 ${W/2} ${H/2})" style="${ff};font-weight:700">${a.word}</text>`;
    return s+t;
  }
  function relief(W,H,R,p){
    const a=p.art;let sh='';
    if(a.pat==='arches'){const n=4,gap=W*.05,aw=(W-gap*(n+1))/n;for(let row=0;row<2;row++){const ah=H*.38,y=H*.07+row*(ah+H*.08);for(let i=0;i<n;i++){const x=gap+i*(aw+gap);sh+=`<path d="${archPath(x,y,aw,ah)}" fill="none" stroke="#fff" stroke-width="${r1(aw*.13)}"/><path d="${archPath(x+aw*.28,y+ah*.32,aw*.44,ah*.6)}" fill="#bbb"/>`}}}
    else if(a.pat==='waves'){for(let i=0;i<11;i++){const y=H*(.06+i*.088);let d=`M-20 ${y}`;for(let x=0;x<=W+40;x+=W/6)d+=` Q ${x+W/12} ${y+(i%2?1:-1)*H*.05} ${x+W/6} ${y}`;sh+=`<path d="${d}" fill="none" stroke="#fff" stroke-width="${r1(H*.035)}" stroke-linecap="round"/>`}}
    else if(a.pat==='circles'){const n=4,c=W/n;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const rr=c*(.18+R()*.22);sh+=`<circle cx="${c*(x+.5)}" cy="${(H/n)*(y+.5)}" r="${r1(rr)}" fill="#fff"/>`}}
    else if(a.pat==='lattice'){const st=W/5;for(let i=-6;i<12;i++){sh+=`<line x1="${i*st}" y1="0" x2="${i*st+H}" y2="${H}" stroke="#fff" stroke-width="10"/><line x1="${i*st}" y1="0" x2="${i*st-H}" y2="${H}" stroke="#fff" stroke-width="10"/>`}for(let y=0;y<=H/st*2+1;y++)for(let x=0;x<=6;x++){sh+=`<circle cx="${x*st+(y%2?st/2:0)}" cy="${y*st/2}" r="${st*.13}" fill="#fff"/>`}}
    else{for(let i=0;i<6;i++)sh+=`<path d="${blobPath(W*R(),H*R(),Math.min(W,H)*.18,R)}" fill="#fff"/>`}
    return `<g filter="url(#fx-relief)"><rect width="${W}" height="${H}" fill="#000"/>${sh}</g><rect width="${W}" height="${H}" fill="${a.tint}" style="mix-blend-mode:multiply"/>`+grain(W,H,.7);
  }

  /* ---------- 3D objects (sculpture / accessory) ---------- */
  function grad(id,c,type='r'){
    return type==='r'
      ?`<radialGradient id="${id}" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="${shade(c,.42)}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-.45)}"/></radialGradient>`
      :`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(c,.32)}"/><stop offset=".35" stop-color="${shade(c,.08)}"/><stop offset="1" stop-color="${shade(c,-.42)}"/></linearGradient>`;
  }
  const circ=(cx,cy,r)=>`M${cx-r} ${cy}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0Z`;
  const ell=(cx,cy,rx,ry)=>`M${cx-rx} ${cy}a${rx} ${ry} 0 1 0 ${rx*2} 0a${rx} ${ry} 0 1 0 ${-rx*2} 0Z`;
  function objBody(p,cx,baseY,hS,uid){
    const a=p.art,R=rng(a.seed);let d='',s='';
    const shadow=(w)=>`<ellipse cx="${cx}" cy="${baseY}" rx="${w*.6}" ry="${w*.09}" fill="#2a1d12" opacity=".35" filter="url(#fx-soft2)"/>`;
    if(a.k==='sculpt'){
      const c=a.mat,gid=`g${uid}`;d+=grad(gid,c);
      if(a.form==='ring'){const Ro=hS*.47,ri=Ro*.42,cy=baseY-Ro-hS*.04;s+=shadow(Ro*1.4)+`<rect x="${cx-Ro*.35}" y="${baseY-hS*.06}" width="${Ro*.7}" height="${hS*.06}" rx="3" fill="${shade(c,-.3)}"/><path d="${circ(cx,cy,Ro)}${circ(cx,cy,ri)}" fill-rule="evenodd" fill="url(#${gid})"/><path d="${circ(cx,cy,ri)}" fill="none" stroke="${shade(c,-.5)}" stroke-width="${hS*.03}" opacity=".5"/>`}
      else if(a.form==='eight'){const r2=hS*.24,r1_=hS*.27;const c1y=baseY-r1_-hS*.05,c2y=c1y-r1_-r2*.55;d+=grad(gid+'b',shade(c,.05));
        s+=shadow(r1_*1.6)+`<rect x="${cx-hS*.12}" y="${baseY-hS*.05}" width="${hS*.24}" height="${hS*.05}" rx="3" fill="${shade(c,-.3)}"/><path d="${ell(cx,c1y,r1_*1.05,r1_)}${ell(cx+r1_*.12,c1y+r1_*.05,r1_*.42,r1_*.5)}" fill-rule="evenodd" fill="url(#${gid})"/><path d="${ell(cx+r2*.15,c2y,r2,r2*1.08)}${ell(cx+r2*.05,c2y-r2*.05,r2*.42,r2*.48)}" fill-rule="evenodd" fill="url(#${gid}b)"/>`}
      else if(a.form==='ovoid'){const rx=hS*.3,ry=hS*.5,cy=baseY-ry;s+=shadow(rx*1.8)+`<path d="${ell(cx,cy,rx,ry)}${ell(cx+rx*.12,cy-ry*.1,rx*.3,ry*.42)}" fill-rule="evenodd" fill="url(#${gid})"/><path d="${ell(cx+rx*.12,cy-ry*.1,rx*.3,ry*.42)}" fill="none" stroke="${shade(c,-.55)}" stroke-width="3" opacity=".6"/>`}
      else if(a.form==='stack'){let y=baseY;s+=shadow(hS*.5);[[.5,.17],[.4,.15],[.3,.13],[.2,.11]].forEach(([w,h],i)=>{const rx=hS*w*.5*(1+R()*.1),ry=hS*h*.5+hS*.03;y-=ry;d+=grad(gid+i,shade(c,(i%2?.06:-.04)));s+=`<path d="${ell(cx+(R()-.5)*8,y,rx,ry)}" fill="url(#${gid+i})"/>`;y-=ry*.82})}
      else{const w=hS*.78,h=hS,x=cx-w/2,y=baseY-h;s+=shadow(w)+`<path d="${archPath(x,y,w,h)} ${archPath(x+w*.24,y+w*.24,w*.52,h-w*.24)}" fill-rule="evenodd" fill="url(#${gid})"/>`}
      s+=`<g opacity=".5" style="mix-blend-mode:multiply">`;for(let i=0;i<40;i++)s+=`<circle cx="${r1(cx+(R()-.5)*hS*.7)}" cy="${r1(baseY-R()*hS)}" r="${r1(.6+R()*1.2)}" fill="${shade(c,-.5)}"/>`;s+='</g>';
    } else {
      const pal=PALETTES[a.pal];
      if(a.k==='vases'){const items=[{w:.32,h:.92,t:'bottle'},{w:.44,h:.62,t:'round'},{w:.26,h:.75,t:'cyl'}];let x=cx-hS*.5;s+=shadow(hS*1.1);
        items.forEach((it,i)=>{const c=pal[i%pal.length],w=hS*it.w,h=hS*it.h,gid=`g${uid}${i}`;d+=grad(gid,c,'l');const xx=x+w/2;let path;
          if(it.t==='bottle')path=`M${xx-w*.14} ${baseY-h} h${w*.28} v${h*.18} C ${xx+w*.6} ${baseY-h*.62}, ${xx+w*.55} ${baseY-h*.05}, ${xx+w*.3} ${baseY} H${xx-w*.3} C ${xx-w*.55} ${baseY-h*.05}, ${xx-w*.6} ${baseY-h*.62}, ${xx-w*.14} ${baseY-h*.82}Z`;
          else if(it.t==='round')path=`M${xx-w*.18} ${baseY-h} h${w*.36} v${h*.1} C ${xx+w*.62} ${baseY-h*.8}, ${xx+w*.62} ${baseY}, ${xx} ${baseY} C ${xx-w*.62} ${baseY}, ${xx-w*.62} ${baseY-h*.8}, ${xx-w*.18} ${baseY-h*.9}Z`;
          else path=`M${xx-w/2} ${baseY-h} h${w} v${h-6} q0 6 -6 6 h${-w+12} q-6 0 -6 -6Z`;
          s+=`<path d="${path}" fill="url(#${gid})"/>`;x+=w+hS*.06});
      } else {const c=pal[0],gid=`g${uid}`;d+=grad(gid,c,'l');const w=hS*1.2,h=hS*.42;let rim=`M${cx-w/2} ${baseY-h}`;for(let i=1;i<=10;i++)rim+=` Q ${cx-w/2+w*(i-.5)/10} ${baseY-h-(i%2?10:-4)} ${cx-w/2+w*i/10} ${baseY-h}`;
        s+=shadow(w)+`<path d="${rim} C ${cx+w*.48} ${baseY-h*.2}, ${cx+w*.2} ${baseY}, ${cx} ${baseY} C ${cx-w*.2} ${baseY}, ${cx-w*.48} ${baseY-h*.2}, ${cx-w/2} ${baseY-h}Z" fill="url(#${gid})"/><path d="${ell(cx,baseY-h,w*.5,h*.14)}" fill="${shade(c,-.25)}" opacity=".6"/>`;
        const c2=pal[1],g2=`g${uid}b`;d+=grad(g2,c2,'l');const w2=hS*.5,h2=hS*.22,cx2=cx+w*.62;s+=`<path d="M${cx2-w2/2} ${baseY-h2} C ${cx2-w2/2} ${baseY}, ${cx2+w2/2} ${baseY}, ${cx2+w2/2} ${baseY-h2}Z" fill="url(#${g2})"/>`}
    }
    return {defs:d,body:s};
  }
  function objectScene(p){
    const W=400,H=460,uid=p.id+'s';const base=H*.64,hS=H*.4;const o=objBody(p,W/2,base,hS,uid);
    return {vb:[W,H],inner:`<defs><linearGradient id="w${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEE5D9"/><stop offset="1" stop-color="#E1D3C1"/></linearGradient>${o.defs}</defs>
      <rect width="${W}" height="${H}" fill="url(#w${uid})"/><ellipse cx="${W*.75}" cy="${H*.25}" rx="${W*.4}" ry="${H*.35}" fill="#FBF4E8" opacity=".5" filter="url(#fx-soft)"/>
      <rect y="${H*.82}" width="${W}" height="${H*.18}" fill="#D3C3AE"/>
      <rect x="${W*.27}" y="${base}" width="${W*.46}" height="${H*.82-base}" fill="#E8DDCF"/><rect x="${W*.27}" y="${base}" width="${W*.46}" height="6" fill="#F4ECE1"/><rect x="${W*.6}" y="${base}" width="${W*.13}" height="${H*.82-base}" fill="#000" opacity=".06"/>
      ${o.body}${grain(W,H,.5)}`};
  }

  /* ---------- public: artwork ---------- */
  function build(p){
    if(cache.has(p.id))return cache.get(p.id);
    const a=p.art,R=rng(a.seed);let out;
    if(a.k==='sculpt'||a.k==='vases'||a.k==='bowls')out=objectScene(p);
    else{const [W,H]=dims(p);let inner;const pal=PALETTES[a.pal];
      switch(a.k){case'blobs':inner=blobs(W,H,R,pal);break;case'mosaic':inner=mosaic(W,H,R,pal);break;case'fields':inner=fields(W,H,R,pal);break;case'land':inner=land(W,H,R,pal);break;case'arch':inner=archArt(W,H,R,pal);break;case'callig':inner=callig(W,H,R,p);break;case'relief':inner=relief(W,H,R,p);break;default:inner=blobs(W,H,R,pal)}
      out={vb:[W,H],inner}}
    cache.set(p.id,out);return out;
  }
  const is3D=p=>['sculpture','accessory'].includes(p.cat);
  function svg(p,cls='art'){
    if(p.img)return `<img class="${cls}" src="${p.img}" alt="" loading="lazy" style="object-fit:cover;width:100%;height:100%">`;
    const b=build(p);return U(`<svg class="${cls}" viewBox="0 0 ${b.vb[0]} ${b.vb[1]}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.t}">${b.inner}</svg>`);
  }
  /* artwork on a mat (gallery presentation) */
  function matted(p,frame){
    if(is3D(p)||p.img)return svg(p);
    const b=build(p),[W,H]=b.vb,pad=Math.max(W,H)*.22,VW=W+pad*2,VH=H+pad*2;const S=Math.max(VW,VH);const ox=(S-W)/2,oy=(S-H)/2;
    const fr=frame&&frame!=='none'?FRAMES.find(f=>f.id===frame):null;const ft=fr?Math.max(W,H)*.035:0;
    return U(`<svg class="art" viewBox="0 0 ${S} ${S*1.15}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.t}"><rect width="${S}" height="${S*1.15}" fill="#EDE3D6"/><ellipse cx="${S*.7}" cy="${S*.2}" rx="${S*.45}" ry="${S*.35}" fill="#F7F0E6" opacity=".7" filter="url(#fx-soft)"/>
      <g filter="url(#fx-shadow)" transform="translate(0 ${S*.075})">${fr?`<rect x="${ox-ft}" y="${oy-ft}" width="${W+ft*2}" height="${H+ft*2}" fill="${fr.c}"/>`:''}<svg x="${ox}" y="${oy}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${b.inner}</svg></g></svg>`);
  }
  /* close-up detail */
  function detail(p){
    const b=build(p),[W,H]=b.vb;const s=.38;const x=W*(.3),y=H*(.25);
    return U(`<svg class="art" viewBox="${x} ${y} ${W*s} ${W*s}" preserveAspectRatio="xMidYMid slice">${b.inner}</svg>`);
  }

  /* ---------- rooms ---------- */
  const ROOM = {
    home:{wall:'#E9DFD2',floor:'#CDB9A0'}, office:{wall:'#E5E1DA',floor:'#B7A895'},
    cafe:{wall:'#E6CDB6',floor:'#9E7E63'}, hotel:{wall:'#ECE2D3',floor:'#D9CDBD'}
  };
  const K=1.55; // px per cm
  function placement(p,space){
    if(is3D(p)){const hS=Math.max(70,Math.min(190,Math.max(p.h,p.w)*2.4));return {x:600,y:330-hS/2,hS,obj:true}}
    let w=p.w*K,h=p.h*K;const sc=Math.min(1,430/w,250/h);w*=sc;h*=sc;const cy=Math.min(205,space==='home'?318-h/2:300-h/2);
    return {x:400,y:Math.max(40+h/2,cy),w,h};
  }
  function furniture(space,shift){
    const t=`transform="translate(${shift} 0)"`;
    if(space==='home')return `<g ${t}><rect x="232" y="318" width="336" height="64" rx="22" fill="#EFE7DB"/><rect x="214" y="352" width="372" height="62" rx="20" fill="#E5DACB"/><rect x="200" y="338" width="44" height="82" rx="18" fill="#EDE4D7"/><rect x="556" y="338" width="44" height="82" rx="18" fill="#EDE4D7"/><rect x="262" y="330" width="70" height="46" rx="14" fill="#E4503D" transform="rotate(-6 297 353)"/><rect x="470" y="330" width="66" height="44" rx="14" fill="#7068DD" transform="rotate(5 503 352)"/><rect x="230" y="414" width="8" height="18" fill="#6B5644"/><rect x="562" y="414" width="8" height="18" fill="#6B5644"/>
      <circle cx="660" cy="392" r="26" fill="#D8C7AF"/><rect x="656" y="392" width="8" height="40" fill="#A88B6C"/><path d="M705 432h50l-6-46h-38z" fill="#B8754E"/><g fill="#6E7F58"><path d="M730 388c-30-40-10-90 0-110 8 30 22 70 0 110z"/><path d="M728 390c-40-20-60-60-56-84 22 14 52 40 56 84z"/><path d="M732 390c34-24 44-64 40-90-18 18-40 50-40 90z"/></g></g>`;
    if(space==='office')return `<g ${t}><rect x="200" y="356" width="400" height="12" rx="3" fill="#3B302A"/><rect x="220" y="368" width="10" height="64" fill="#3B302A"/><rect x="570" y="368" width="10" height="64" fill="#3B302A"/><rect x="300" y="318" width="90" height="38" rx="4" fill="#2B2522"/><rect x="341" y="356" width="8" height="2" fill="#2B2522"/>
      <path d="M440 390h70v-60a8 8 0 0 0-8-8h-54a8 8 0 0 0-8 8z" fill="#5B50CC"/><rect x="448" y="390" width="54" height="14" rx="4" fill="#4A41A8"/><rect x="472" y="404" width="6" height="26" fill="#2B2522"/>
      <rect x="640" y="250" width="110" height="182" fill="#D8CDBF"/><g fill="#C9BBA8"><rect x="640" y="300" width="110" height="5"/><rect x="640" y="350" width="110" height="5"/></g><rect x="652" y="268" width="10" height="32" fill="#E4503D"/><rect x="664" y="272" width="8" height="28" fill="#3B302A"/><rect x="674" y="266" width="12" height="34" fill="#FCCB76"/><circle cx="720" cy="335" r="14" fill="#7068DD"/></g>`;
    if(space==='cafe')return `<g ${t}><line x1="290" y1="0" x2="290" y2="70" stroke="#3B302A" stroke-width="2"/><path d="M262 92a28 22 0 0 1 56 0z" fill="#E4503D"/><line x1="510" y1="0" x2="510" y2="90" stroke="#3B302A" stroke-width="2"/><path d="M482 112a28 22 0 0 1 56 0z" fill="#FCCB76"/>
      <ellipse cx="400" cy="378" rx="70" ry="10" fill="#3B302A"/><rect x="396" y="378" width="8" height="54" fill="#3B302A"/><ellipse cx="400" cy="432" rx="26" ry="4" fill="#3B302A"/>
      <g fill="none" stroke="#5A3E2B" stroke-width="5"><path d="M280 432v-58h46v58M280 374c0-30 46-30 46 0"/><path d="M474 432v-58h46v58M474 374c0-30 46-30 46 0"/></g><rect x="276" y="396" width="54" height="7" rx="3" fill="#5A3E2B"/><rect x="470" y="396" width="54" height="7" rx="3" fill="#5A3E2B"/>
      <path d="M660 432h44l-5-40h-34z" fill="#7068DD"/><g fill="#6E7F58"><path d="M682 394c-26-34-8-78 0-96 8 26 20 62 0 96z"/><path d="M680 396c-34-18-50-50-46-70 18 12 42 34 46 70z"/></g></g>`;
    return `<g ${t}><path d="M90 430V170a90 90 0 0 1 180 0v260z" fill="#E2D4C1"/><path d="M110 430V176a70 70 0 0 1 140 0v254z" fill="#F4EBDD"/><g fill="#6E7F58"><path d="M180 420c-40-60-20-150 0-190 18 50 36 120 0 190z"/><path d="M176 422c-56-36-84-100-76-140 30 26 72 70 76 140z"/><path d="M184 422c50-40 70-104 62-144-26 28-62 80-62 144z"/></g><path d="M150 432h60l-8-26h-44z" fill="#3B302A"/>
      <rect x="300" y="388" width="250" height="24" rx="10" fill="#C9B79F"/><rect x="310" y="412" width="12" height="20" fill="#3B302A"/><rect x="528" y="412" width="12" height="20" fill="#3B302A"/><rect x="330" y="372" width="56" height="22" rx="8" fill="#FCCB76"/></g>`;
  }
  function room(p,space='home',opts={}){
    const key=`${p.id}|${space}|${opts.frame||''}`;if(cache.has(key))return U(cache.get(key));
    const rm=ROOM[space]||ROOM.home,pl=placement(p,space),u=('r'+p.id+space+(opts.frame||'')).replace(/\W/g,'');
    let art='';
    if(pl.obj){const o=objBody(p,pl.x,330,pl.hS,u);art=`<defs>${o.defs}</defs><rect x="540" y="330" width="120" height="102" fill="#E8DDCF"/><rect x="540" y="330" width="120" height="5" fill="#F6EFE5"/><rect x="625" y="330" width="35" height="102" fill="#000" opacity=".07"/>${o.body}`}
    else{const b=p.img?null:build(p);const x=pl.x-pl.w/2,y=pl.y-pl.h/2;const fr=opts.frame&&opts.frame!=='none'?FRAMES.find(f=>f.id===opts.frame):null;const ft=fr?6:0;
      art=`<g filter="url(#fx-shadow)">${fr?`<rect x="${x-ft}" y="${y-ft}" width="${pl.w+ft*2}" height="${pl.h+ft*2}" fill="${fr.c}"/>`:''}${b?`<svg x="${x}" y="${y}" width="${pl.w}" height="${pl.h}" viewBox="0 0 ${b.vb[0]} ${b.vb[1]}" preserveAspectRatio="none">${b.inner}</svg>`:`<image href="${p.img}" x="${x}" y="${y}" width="${pl.w}" height="${pl.h}" preserveAspectRatio="xMidYMid slice"/>`}</g>`}
    const out=`<svg class="art" viewBox="0 0 800 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.t} در فضای ${SPACES[space].t}">
      <defs><linearGradient id="lw${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".05"/></linearGradient></defs>
      <rect width="800" height="560" fill="${rm.wall}"/><rect width="800" height="432" fill="url(#lw${u})"/><rect y="428" width="800" height="6" fill="${shade(rm.wall,.25)}"/>
      <rect y="432" width="800" height="128" fill="${rm.floor}"/>${space==='hotel'?'<g stroke="#C7B9A7" stroke-width="1.5"><line x1="0" y1="480" x2="800" y2="480"/><line x1="200" y1="432" x2="120" y2="560"/><line x1="600" y1="432" x2="680" y2="560"/></g>':''}
      <path d="M0 432 L170 432 L330 560 L0 560Z" fill="#fff" opacity=".12"/>
      ${furniture(space,pl.obj?-110:0)}${art}${grain(800,560,.45)}</svg>`;
    cache.set(key,out);return U(out);
  }

  /* ---------- scale comparison ---------- */
  function scale(p){
    const k=1.05,floor=230,W=640;const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
    const person=`<g fill="#B9AA97"><circle cx="560" cy="${floor-170*k+11}" r="11"/><path d="M546 ${floor-170*k+26}h28a8 8 0 0 1 8 8v62h-8v86h-11v-82h-6v82h-11v-86h-8v-62a8 8 0 0 1 8-8z"/></g><text x="560" y="${floor+18}" text-anchor="middle" font-size="11" fill="#6B6158">${fa(170)} سانتی‌متر</text>`;
    let obj;
    if(is3D(p)){const pw=60*k,ph=90*k,x=300-pw/2;const w=p.w*k,h=p.h*k;obj=`<rect x="${x}" y="${floor-ph}" width="${pw}" height="${ph}" fill="#E2D6C6"/><rect x="${300-w/2}" y="${floor-ph-h}" width="${w}" height="${h}" rx="6" fill="#7068DD" opacity=".85"/><text x="300" y="${floor-ph-h-8}" text-anchor="middle" font-size="12" font-weight="700" fill="#1F1A17">${fa(p.h)} × ${fa(p.w)}</text>`}
    else{const w=p.w*k,h=p.h*k,cy=floor-150*k,x=300-w/2,y=cy-h/2;obj=`<line x1="${x}" y1="${y-12}" x2="${x+w}" y2="${y-12}" stroke="#1F1A17"/><text x="300" y="${y-18}" text-anchor="middle" font-size="12" font-weight="700" fill="#1F1A17">${fa(p.w)} سانتی‌متر</text><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#E4503D" opacity=".88"/><text x="${x-8}" y="${cy}" text-anchor="end" font-size="12" font-weight="700" fill="#1F1A17">${fa(p.h)}</text><rect x="${300-110*k}" y="${floor-45*k}" width="${220*k}" height="${45*k}" rx="10" fill="#E2D6C6"/>`}
    return `<svg viewBox="0 0 ${W} ${floor+28}" style="direction:ltr" role="img" aria-label="مقایسه‌ی ابعاد اثر با قد انسان"><line x1="0" y1="${floor}" x2="${W}" y2="${floor}" stroke="#CDBBA4" stroke-width="2"/>${obj}${person}</svg>`;
  }

  /* ---------- logo ---------- */
  function logo(colored=false,stroke='currentColor'){
    const fill=colored?`<defs><clipPath id="lgc"><path d="M520 300H648Q668 300 668 320V500Q668 522 646 522H526Q504 522 504 500V316Q504 300 520 300Z"/></clipPath></defs><g clip-path="url(#lgc)"><rect x="500" y="290" width="90" height="240" fill="#FCCB76"/><rect x="586" y="290" width="90" height="240" fill="#E4503D"/><ellipse cx="511" cy="478" rx="123" ry="134" fill="#7068DD"/></g>`:'';
    return `<svg viewBox="372 284 426 254" aria-hidden="true" fill="none" stroke="${stroke}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round">${fill}<path pathLength="1" d="M388 462C388 392 446 344 520 344C590 344 634 398 634 470"/><path pathLength="1" d="M668 522V320Q668 300 648 300H520Q504 300 504 316V500Q504 522 526 522H668"/><path pathLength="1" d="M668 478C740 478 782 438 782 358"/></svg>`;
  }
  function decoBlob(seed,color,size=300,animate=false){
    const ds=[0,1,2].map(k=>blobPath(size/2,size/2,size*.38,rng(seed+k*101),9,.45));
    const an=animate&&!REDUCED?`<animate attributeName="d" dur="${14+seed%6}s" repeatCount="indefinite" values="${ds[0]};${ds[1]};${ds[2]};${ds[0]}" calcMode="spline" keyTimes="0;.33;.66;1" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/>`:'';
    return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><path d="${ds[0]}" fill="${color}" filter="url(#fx-brush)">${an}</path></svg>`}
  /* 3D object alone (transparent background) for the exhibition wall */
  function object(p){
    const k=p.art.k,W=k==='sculpt'?320:440,H=380,hS=k==='bowls'?H*.42:k==='vases'?H*.72:H*.8,cx=k==='bowls'?W*.4:k==='vases'?W*.47:W/2;
    const o=objBody(p,cx,H-8,hS,p.id+'ob');
    return U(`<svg class="art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${p.t}"><defs>${o.defs}</defs>${o.body}</svg>`);
  }
  /* artwork on a dark gallery wall under a spotlight */
  function gallery(p,frame){
    const u=('gl'+p.id+(frame||'')).replace(/\W/g,''),W=800,H=800,floor=690;let art,top,aw;
    if(is3D(p)){const hS=Math.min(300,Math.max(150,Math.max(p.h,p.w)*4));const o=objBody(p,400,520,hS,u);aw=hS;top=520-hS;
      art=`<defs>${o.defs}</defs><rect x="310" y="520" width="180" height="${floor-520}" fill="#2E2824"/><rect x="310" y="520" width="180" height="5" fill="#3E3630"/><rect x="450" y="520" width="40" height="${floor-520}" fill="#000" opacity=".25"/>${o.body}`}
    else{const b=build(p);let w=p.w*3.4,h=p.h*3.4;const sc=Math.min(1,460/w,400/h);w*=sc;h*=sc;const x=400-w/2,y=360-h/2;aw=w;top=y;
      const fr=frame&&frame!=='none'?FRAMES.find(f=>f.id===frame):null,ft=fr?9:0;
      art=`<g filter="url(#fx-shadow)">${fr?`<rect x="${x-ft}" y="${y-ft}" width="${w+ft*2}" height="${h+ft*2}" fill="${fr.c}"/>`:''}<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${b.vb[0]} ${b.vb[1]}" preserveAspectRatio="none">${b.inner}</svg></g>
        <g style="direction:rtl"><rect x="${x+w+28}" y="${y+h-58}" width="120" height="58" rx="3" fill="#EDE3D6"/><text x="${x+w+138}" y="${y+h-34}" font-size="12" font-weight="700" fill="#1F1A17" text-anchor="start" style="font-family:'Vazirmatn Variable',Tahoma">${(t=>t.length>(IS_EN?22:18)?t.slice(0,IS_EN?21:17)+'…':t)(T(p.t))}</text><text x="${x+w+138}" y="${y+h-14}" font-size="10" fill="#6B6158" text-anchor="start" style="font-family:'Vazirmatn Variable',Tahoma">${String(p.w).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])} × ${String(p.h).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d])} سانتی‌متر</text></g>`}
    const out=`<svg class="art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${p.t} روی دیوار گالری">
      <defs><linearGradient id="gw${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B2521"/><stop offset="1" stop-color="#1A1613"/></linearGradient>
      <linearGradient id="gc${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEBCB" stop-opacity=".42"/><stop offset="1" stop-color="#FFEBCB" stop-opacity="0"/></linearGradient>
      <radialGradient id="gp${u}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFE6C2" stop-opacity=".3"/><stop offset="1" stop-color="#FFE6C2" stop-opacity="0"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#gw${u})"/><rect y="${floor}" width="${W}" height="${H-floor}" fill="#110E0C"/><rect y="${floor}" width="${W}" height="2" fill="#3A322C"/>
      <rect x="380" y="0" width="40" height="14" rx="3" fill="#0E0B09"/><circle cx="400" cy="18" r="5" fill="#FFE9C8" class="bulb"/>
      <g class="cone"><path d="M392 20 L408 20 L${400+aw*.9} ${floor} L${400-aw*.9} ${floor}Z" fill="url(#gc${u})"/><ellipse cx="400" cy="${top+aw*.35}" rx="${aw*.95}" ry="${aw*.8}" fill="url(#gp${u})"/><ellipse cx="400" cy="${floor+30}" rx="${aw*.8}" ry="26" fill="#FFE6C2" opacity=".07"/></g>
      ${art}${grain(W,H,.35)}</svg>`;
    return U(out);
  }

  return {DEFS,svg,matted,detail,room,placement,scale,logo,decoBlob,object,gallery,is3D,build};
})();
