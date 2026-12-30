// Exports the built-in catalogue and the translatable text list for the admin panel.
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..'),out=process.argv[2]||path.join(root,'dist','data');
const ctx={console};vm.createContext(ctx);
const run=f=>vm.runInContext(fs.readFileSync(path.join(root,'src',f),'utf8')+'\n;this.__x={CATS:typeof CATS!=="undefined"?CATS:null,PRODUCTS:typeof PRODUCTS!=="undefined"?PRODUCTS:null,I18N_EN:typeof I18N_EN!=="undefined"?I18N_EN:null,FAQ:typeof FAQ!=="undefined"?FAQ:null,CAT_FAQ:typeof CAT_FAQ!=="undefined"?CAT_FAQ:null,HOME_ABOUT:typeof HOME_ABOUT!=="undefined"?HOME_ABOUT:null,HOME_FAQ:typeof HOME_FAQ!=="undefined"?HOME_FAQ:null,COLORS:typeof COLORS!=="undefined"?COLORS:null,SPACES:typeof SPACES!=="undefined"?SPACES:null};',ctx);
run('i18n_dict.js');const dict=ctx.__x.I18N_EN;
run('data.js');const {CATS,PRODUCTS,COLORS,SPACES,FAQ,CAT_FAQ,HOME_ABOUT,HOME_FAQ}=ctx.__x;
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

// SEO data for the server-rendered head (index.php): page titles and descriptions, FAQs, and English for all of it
const PAGES={
  '/':        {t:'از روح هنر تا جان فضا',h:'استودیو هنر سومر',d:'خرید تابلو دکوراتیو و آثار هنری دست‌ساز: آبستره، کالیگرافی، نقش‌برجسته و منظره. سفارش اثر اختصاصی و مشاوره‌ی رایگان انتخاب در استودیو هنر سومر.',
               en:{t:'From the soul of art to the life of a space',h:'Art Studio Soomer',d:'Buy decorative wall art and handmade pieces: abstract, calligraphy, relief and landscape. Custom commissions and free advice from Art Studio Soomer.'}},
  '/shop':    {t:'فروشگاه آثار هنری',h:'فروشگاه آثار هنری',d:'خرید تابلو نقاشی، کالیگرافی، نقش‌برجسته، منظره و مجسمه‌ی دست‌ساز با قیمت مشخص و ارسال بیمه‌شده؛ فیلتر بر اساس سبک، رنگ، ابعاد و فضا.',
               en:{t:'Art shop',h:'Art shop',d:'Buy handmade paintings, calligraphy, reliefs, landscapes and sculpture with clear prices and insured delivery; filter by style, colour, size and space.'}},
  '/custom':  {t:'سفارش اثر اختصاصی',h:'سفارش اثر اختصاصی',d:'سفارش تابلو و اثر هنری اختصاصی با ابعاد، رنگ و طرح دلخواه؛ طرح اولیه پیش از ساخت و پرداخت بعد از تأیید طرح.',
               en:{t:'Custom commission',h:'Custom commission',d:'Commission a painting or artwork in your own size, colours and design; see an initial design first and pay after you approve it.'}},
  '/consult': {t:'مشاوره‌ی رایگان انتخاب اثر',h:'مشاوره‌ی رایگان انتخاب اثر',d:'عکس فضای خود را بفرستید تا کارشناس سومر اثر مناسب از نظر ابعاد، رنگ و سبک را پیشنهاد دهد؛ رایگان و بدون تعهد خرید.',
               en:{t:'Free art advice',h:'Free art advice',d:'Send a photo of your space and a Soomer adviser will suggest pieces that suit its size, colours and style; free and with no obligation.'}},
  '/projects':{t:'پروژه‌های تجاری',h:'هنر در مقیاس پروژه',d:'کیوریشن، تولید حجمی و نصب آثار هنری برای هتل، کافه، رستوران، دفتر کار و پروژه‌های معماری.',
               en:{t:'Commercial projects',h:'Art at project scale',d:'Curation, volume production and installation of artwork for hotels, cafés, restaurants, offices and architecture projects.'}},
  '/collab':  {t:'همکاری با ما',h:'همکاری با ما',d:'همکاری هنرمندان، معماران و طراحان داخلی با استودیو هنر سومر.',
               en:{t:'Work with us',h:'Work with us',d:'Artists, architects and interior designers working with Art Studio Soomer.'}},
  '/about':   {t:'درباره سومر',h:'درباره سومر',d:'استودیو هنر سومر؛ آثار هنری دست‌ساز برای خانه و محل کار، از ایده تا نصب.',
               en:{t:'About Soomer',h:'About Soomer',d:'Art Studio Soomer: handmade art for homes and workplaces, from idea to installation.'}},
  '/faq':     {t:'پرسش‌های متداول',h:'پرسش‌های متداول',d:'پاسخ پرسش‌های پرتکرار درباره‌ی خرید، سفارش اختصاصی، ارسال و نصب آثار هنری سومر.',
               en:{t:'FAQ',h:'Frequently asked questions',d:'Answers about buying, custom commissions, delivery and installation of Soomer artworks.'}},
};
const NOINDEX=['/cart','/checkout','/wishlist','/done','/track','/account'];
const en={};const add=v=>{if(v&&dict[v])en[v]=dict[v]};
products.forEach(p=>{add(p.t);add(p.desc);add(p.tech);add(p.mat);add(p.style)});
for(const k in CATS){add(CATS[k].t);add(CATS[k].sub);add(CATS[k].intro)}
for(const k in SPACES){add(SPACES[k].t);add(SPACES[k].sub);add(SPACES[k].intro)}
[...FAQ,...Object.values(CAT_FAQ).flat()].forEach(f=>{add(f.q);add(f.a)});add(HOME_ABOUT);
['استودیو هنر سومر','خانه','فروشگاه','سانتی‌متر','انتخاب براساس فضا'].forEach(add);
const seo={pages:PAGES,noindex:NOINDEX,cats:Object.fromEntries(Object.entries(CATS).map(([k,c])=>[k,{t:c.t,sub:c.sub,intro:c.intro}])),
  spaces:Object.fromEntries(Object.entries(SPACES).map(([k,c])=>[k,{t:c.t,sub:c.sub,intro:c.intro}])),faq:FAQ,catFaq:CAT_FAQ,homeAbout:HOME_ABOUT,homeFaq:HOME_FAQ,en};
fs.writeFileSync(path.join(out,'seo.json'),JSON.stringify(seo));
console.log('seo.json:',Object.keys(en).length,'english strings');
