import asyncio, json, sys
from playwright.async_api import async_playwright
URL='file:///home/claude/soomer/dist/index.html'
R=['/','/shop','/c/calligraphy','/c/sculpture','/space/hotel','/p/an2','/p/sc1','/custom','/consult','/cart','/checkout','/wishlist','/projects','/collab','/about','/faq','/nope']
W=[360,390,768,1024,1280,1440]
JS="""(()=>{const vw=document.documentElement.clientWidth;const res={sw:document.documentElement.scrollWidth,vw,off:[]};
const clips=el=>{for(let p=el.parentElement;p&&p!==document.body;p=p.parentElement){const cs=getComputedStyle(p);if(cs.position==='fixed')return true;if(cs.overflowX!=='visible'||cs.overflow==='hidden'||cs.overflow==='clip')return true}return false};
document.querySelectorAll('#app *,.hdr *,.ftr *').forEach(el=>{const r=el.getBoundingClientRect();if(!r.width)return;if((r.right>vw+1||r.left<-1)&&!clips(el)&&getComputedStyle(el).position!=='fixed'){res.off.push((el.className&&el.className.baseVal===undefined?el.tagName.toLowerCase()+'.'+String(el.className).split(' ').join('.'):el.tagName.toLowerCase())+' ['+Math.round(r.left)+','+Math.round(r.right)+']')}});
res.off=res.off.slice(0,6);return res})()"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for lang in ['fa','en']:
            for w in W:
                ctx=await b.new_context(viewport={'width':w,'height':900},reduced_motion='reduce',is_mobile=w<800,has_touch=w<800)
                page=await ctx.new_page();errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
                await page.goto(URL);await page.evaluate(f"localStorage.setItem('soomer.lang','{lang}');localStorage.setItem('soomer.cart',JSON.stringify([{{key:'ca1|none',id:'ca1',frame:'none',qty:1}},{{key:'sc1|none',id:'sc1',frame:'none',qty:2}}]))");await page.reload();await page.wait_for_timeout(500)
                for r in R:
                    await page.evaluate(f"location.hash='#{r}'");await page.wait_for_timeout(450)
                    res=await page.evaluate(JS)
                    if res['sw']>res['vw']+1 or res['off']: print(lang,w,r,res)
                if errs: print(lang,w,'ERR',errs)
                await ctx.close()
        await b.close()
asyncio.run(main())
