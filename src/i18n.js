/* =========================================================
   SOOMER — Language layer (فارسی / English)
   Persian is the source language. In English mode every text node and
   UI attribute is translated live from I18N_EN (including content added
   later), the page switches to LTR, and digits/dates use Latin forms.
   Elements marked .cg or [data-keep] (calligraphy, user text) are left as-is.
   ========================================================= */
const LANG=(()=>{try{return localStorage.getItem('soomer.lang')==='en'?'en':'fa'}catch(e){return 'fa'}})();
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
  const dict=I18N_EN,keys=Object.keys(dict).filter(k=>k&&dict[k]!==undefined).sort((a,b)=>b.length-a.length);
  const FAR=/[؀-ۿ]/,isL=c=>/[؀-ۿ‌]/.test(c);
  const missing=new Set(),ATTRS=['placeholder','aria-label','title','alt'];
  const tidy=s=>s.replace(/«/g,'“').replace(/»/g,'”').replace(/،/g,',').replace(/؛/g,';').replace(/؟/g,'?').replace(/‌/g,'')
    .replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٬/g,',').replace(/٫/g,'.').replace(/[ \t]+([.,;:!?])/g,'$1').replace(/ {2,}/g,' ');
  function str(s){
    if(!IS_EN||!s||!FAR.test(s))return s;
    const t=s.trim();
    if(dict[t]!==undefined)return tidy(s.replace(t,dict[t]));
    let out=s;
    for(const k of keys){
      if(out.length<k.length)continue;let i=out.indexOf(k);
      while(i>-1){const b=out[i-1],a=out[i+k.length];
        if((!b||!isL(b)||!isL(k[0]))&&(!a||!isL(a)||!isL(k[k.length-1]))){out=out.slice(0,i)+dict[k]+out.slice(i+k.length);i=out.indexOf(k,i+dict[k].length)}else i=out.indexOf(k,i+1)}
      if(!FAR.test(out))break;
    }
    out=tidy(out);if(FAR.test(out))missing.add(t);return out;
  }
  const skip=el=>el&&el.closest&&el.closest('.cg,[data-keep],noscript');
  const skipT=el=>el&&el.closest&&el.closest('.cg,[data-keep],noscript,script,style,textarea');
  function txt(n){const v=n.nodeValue;if(!v||!/[؀-ۿ]/.test(v)||skipT(n.parentElement))return;const t=str(v);if(t!==v)n.nodeValue=t}
  function attrs(el){if(!el.getAttribute)return;for(const a of ATTRS){const v=el.getAttribute(a);if(v&&FAR.test(v)){const t=str(v);if(t!==v)el.setAttribute(a,t)}}}
  function node(root){
    if(!IS_EN||!root)return;
    if(root.nodeType===3)return txt(root);
    if(root.nodeType!==1||skip(root))return;
    attrs(root);
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>{if(n.nodeType!==1)return NodeFilter.FILTER_ACCEPT;if(n.classList.contains('cg')||n.hasAttribute('data-keep')||n.tagName==='NOSCRIPT')return NodeFilter.FILTER_REJECT;if(n.tagName==='TEXTAREA'){attrs(n);return NodeFilter.FILTER_REJECT}return NodeFilter.FILTER_ACCEPT}});
    let n;while((n=w.nextNode()))n.nodeType===3?txt(n):attrs(n);
  }
  function start(){
    if(!IS_EN)return;node(document.body);
    new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(node);else if(m.type==='characterData')txt(m.target);else attrs(m.target)}})
      .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  }
  return {str,node,start,missing};
})();
const T=s=>TR.str(s);
function switchLang(){
  try{localStorage.setItem('soomer.lang',IS_EN?'fa':'en');sessionStorage.setItem('soomer.langswitch','1')}catch(e){}
  (typeof MOTION!=='undefined'&&!REDUCED?MOTION.cover():Promise.resolve()).then(()=>location.reload());
}
