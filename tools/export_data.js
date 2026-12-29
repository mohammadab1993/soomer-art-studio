// Exports the built-in catalogue and the translatable text list for the admin panel.
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..'),out=process.argv[2]||path.join(root,'dist','data');
const ctx={console};vm.createContext(ctx);
const run=f=>vm.runInContext(fs.readFileSync(path.join(root,'src',f),'utf8')+'\n;this.__x={CATS:typeof CATS!=="undefined"?CATS:null,PRODUCTS:typeof PRODUCTS!=="undefined"?PRODUCTS:null,I18N_EN:typeof I18N_EN!=="undefined"?I18N_EN:null,COLORS:typeof COLORS!=="undefined"?COLORS:null,SPACES:typeof SPACES!=="undefined"?SPACES:null};',ctx);
run('i18n_dict.js');const dict=ctx.__x.I18N_EN;
run('data.js');const {CATS,PRODUCTS,COLORS,SPACES}=ctx.__x;
const keep=['id','t','cat','cut','style','colors','spaces','w','h','d','ar','obj','price','kind','stock','tech','mat','year','badge','pop','desc','img','imgS','room','roomS','mocks','spots'];
const products=PRODUCTS.map(p=>{const o={};keep.forEach(k=>{if(p[k]!==undefined&&p[k]!==null)o[k]=p[k]});return o});
const cats={};for(const k in CATS){const c=CATS[k];cats[k]={t:c.t,sub:c.sub,ez:c.ez,icon:c.icon}}
const meta={colors:Object.fromEntries(Object.entries(COLORS).map(([k,v])=>[k,{t:v.t,c:v.c}])),spaces:Object.fromEntries(Object.entries(SPACES).map(([k,v])=>[k,{t:v.t}]))};
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'default.json'),JSON.stringify({version:1,settings:{telegram:'m_banihosseini',phone:'',formKey:''},cats,products,text:{fa:{},en:{}},meta}));
// text list: every Persian string the site can show, with its English translation
const skip=new Set();products.forEach(p=>{skip.add(p.t);skip.add(p.desc)});
const strings=Object.keys(dict).filter(k=>k&&/[؀-ۿ]/.test(k)&&!skip.has(k)&&k.replace(/[۰-۹0-9\s.,:،؛٬\-–()«»]/g,'').length>=3).map(k=>({fa:k,en:dict[k]})).sort((a,b)=>(a.fa.length<8)-(b.fa.length<8));
fs.writeFileSync(path.join(out,'strings.json'),JSON.stringify(strings));
console.log('exported',products.length,'products,',strings.length,'strings →',out);
