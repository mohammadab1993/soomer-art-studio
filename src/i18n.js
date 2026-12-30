/* =========================================================
   SOOMER — Language layer (فارسی / English)
   Persian is the source language. In English mode every text node and
   UI attribute is translated live from I18N_EN (including content added
   later), the page switches to LTR, and digits/dates use Latin forms.
   Elements marked .cg or [data-keep] (calligraphy, user text) are left as-is.
   ========================================================= */
const LANG=(()=>{let q=null;try{q=new URLSearchParams(location.search).get('lang')}catch(e){}
  if(q==='en'||q==='fa'){try{localStorage.setItem('soomer.lang',q)}catch(e){}return q}
  try{return localStorage.getItem('soomer.lang')==='en'?'en':'fa'}catch(e){return 'fa'}})();
const IS_EN=LANG==='en';
document.documentElement.lang=LANG;document.documentElement.dir=IS_EN?'ltr':'rtl';
/* theme: saved choice, else the system setting */
const THEME_KEY='soomer.theme';
const savedTheme=(()=>{try{return localStorage.getItem(THEME_KEY)}catch(e){return null}})();
const sysDark=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)');
function applyTheme(t){document.documentElement.dataset.theme=t;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'#151210':'#F6F1EA'}
applyTheme(savedTheme||(sysDark&&sysDark.matches?'dark':'light'));
if(sysDark&&sysDark.addEventListener)sysDark.addEventListener('change',e=>{try{if(!localStorage.getItem(THEME_KEY))applyTheme(e.matches?'dark':'light')}catch(_){}});
const LOC=IS_EN?'en-GB':'fa-IR-u-ca-persian';
const YR=()=>IS_EN?'2026':'۱۴۰۵';

const TR=(()=>{
  /* English: the built-in dictionary plus admin edits. Persian: admin edits only (original text → new text). */
  let dict=IS_EN?Object.assign({},I18N_EN):{};
  let keys=[];const sortKeys=()=>{keys=Object.keys(dict).filter(k=>k&&dict[k]!==undefined&&dict[k]!==k).sort((a,b)=>b.length-a.length)};sortKeys();
  let active=IS_EN;
  function extend(fa,en){const add=IS_EN?en:fa;let n=0;for(const k in add){const v=add[k];if(k&&typeof v==='string'&&v.trim()){dict[k.trim()]=v;n++}}if(n){sortKeys();active=true;if(started)node(document.body)}}
  let started=false;
  const FAR=/[؀-ۿ]/,isL=c=>/[؀-ۿ‌]/.test(c);
  const missing=new Set(),ATTRS=['placeholder','aria-label','title','alt'];
  const tidy=s=>s.replace(/«/g,'“').replace(/»/g,'”').replace(/،/g,',').replace(/؛/g,';').replace(/؟/g,'?').replace(/‌/g,'')
    .replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٬/g,',').replace(/٫/g,'.').replace(/[ \t]+([.,;:!?])/g,'$1').replace(/ {2,}/g,' ');
  const fin=s=>IS_EN?tidy(s):s;
  function str(s){
    if(!active||!s||!FAR.test(s))return s;
    const t=s.trim();
    if(dict[t]!==undefined)return fin(s.replace(t,dict[t]));
    let out=s;
    for(const k of keys){
      if(out.length<k.length)continue;let i=out.indexOf(k);
      while(i>-1){const b=out[i-1],a=out[i+k.length];
        if((!b||!isL(b)||!isL(k[0]))&&(!a||!isL(a)||!isL(k[k.length-1]))){out=out.slice(0,i)+dict[k]+out.slice(i+k.length);i=out.indexOf(k,i+dict[k].length)}else i=out.indexOf(k,i+1)}
      if(IS_EN&&!FAR.test(out))break;
    }
    if(!IS_EN)return out;
    out=tidy(out);if(FAR.test(out))missing.add(t);return out;
  }
  const skip=el=>el&&el.closest&&el.closest('.cg,[data-keep],noscript');
  const skipT=el=>el&&el.closest&&el.closest('.cg,[data-keep],noscript,script,style,textarea');
  const doneT=new WeakMap(),doneA=new WeakMap();
  function txt(n){const v=n.nodeValue;if(!v||!/[؀-ۿ]/.test(v)||doneT.get(n)===v||skipT(n.parentElement))return;const t=str(v);if(t!==v){doneT.set(n,t);n.nodeValue=t}}
  function attrs(el){if(!el.getAttribute)return;let m=doneA.get(el);for(const a of ATTRS){const v=el.getAttribute(a);if(v&&FAR.test(v)&&!(m&&m[a]===v)){const t=str(v);if(t!==v){if(!m){m={};doneA.set(el,m)}m[a]=t;el.setAttribute(a,t)}}}}
  function node(root){
    if(!active||!root)return;
    if(root.nodeType===3)return txt(root);
    if(root.nodeType!==1||skip(root))return;
    attrs(root);
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>{if(n.nodeType!==1)return NodeFilter.FILTER_ACCEPT;if(n.classList.contains('cg')||n.hasAttribute('data-keep')||n.tagName==='NOSCRIPT')return NodeFilter.FILTER_REJECT;if(n.tagName==='TEXTAREA'){attrs(n);return NodeFilter.FILTER_REJECT}return NodeFilter.FILTER_ACCEPT}});
    let n;while((n=w.nextNode()))n.nodeType===3?txt(n):attrs(n);
  }
  function start(){
    started=true;if(!active&&!IS_EN){/* Persian without edits: nothing to do until extend() */}
    node(document.body);
    new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(node);else if(m.type==='characterData')txt(m.target);else attrs(m.target)}})
      .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  }
  return {str,node,start,missing,extend};
})();
const T=s=>TR.str(s);
function switchLang(){
  try{localStorage.setItem('soomer.lang',IS_EN?'fa':'en');sessionStorage.setItem('soomer.langswitch','1')}catch(e){}
  const go=()=>{let u=null;try{u=new URL(location.href)}catch(e){}
    if(u&&u.protocol!=='file:'){if(IS_EN)u.searchParams.delete('lang');else u.searchParams.set('lang','en');location.href=u.toString()}else location.reload()};
  (typeof MOTION!=='undefined'&&!REDUCED?MOTION.cover():Promise.resolve()).then(go);
}
