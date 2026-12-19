import asyncio, json
from playwright.async_api import async_playwright
URL='file:///home/claude/soomer/dist/index.html'
R=['/','/shop','/c/abstract','/c/geometric','/c/calligraphy','/c/mixed','/c/sculpture','/space/cafe','/space/hotel','/p/ca1','/p/sc1','/p/sc3','/p/an2','/custom','/consult','/cart','/checkout','/wishlist','/projects','/collab','/about','/faq','/nope']
SCAN="""(()=>{const out=new Set();const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const p=n.parentElement;if(!p||p.closest('.cg,[data-keep],script,style,textarea'))continue;if(/[\\u0600-\\u06FF]/.test(n.nodeValue))out.add(n.nodeValue.trim().slice(0,90))}
document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(e=>{if(e.closest('[data-keep]'))return;['placeholder','aria-label','title'].forEach(a=>{const v=e.getAttribute(a);if(v&&/[\\u0600-\\u06FF]/.test(v))out.add('@'+a+': '+v.slice(0,80))})});
if(/[\\u0600-\\u06FF]/.test(document.title))out.add('TITLE '+document.title);return [...out]})()"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce')
        page=await ctx.new_page();errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
        await page.goto(URL);await page.evaluate("localStorage.setItem('soomer.lang','en');localStorage.setItem('soomer.cart',JSON.stringify([{key:'ab1|none',id:'ab1',frame:'none',qty:1},{key:'sc1|none',id:'sc1',frame:'none',qty:2}]))")
        await page.reload();await page.wait_for_timeout(800)
        left={}
        for r in R:
            await page.evaluate(f"location.hash='#{r}'");await page.wait_for_timeout(900)
            if r=='/shop':
                await page.click('#roomSw',force=True);await page.wait_for_timeout(400)
                await page.click('#filters input[data-fk="style"][value="مینیمال"]');await page.wait_for_timeout(500)
            if r=='/p/ca1':
                await page.click('.g-thumbs button[data-view=detail]');await page.wait_for_timeout(300)
                for b_ in ['#addBtn']:
                    await page.click(b_);await page.wait_for_timeout(500)
                for x in await page.evaluate(SCAN): left.setdefault(x,r+' (drawer)')
                await page.keyboard.press('Escape')
            if r=='/custom':
                await page.click('#next');await page.wait_for_timeout(200)
                await page.click('[data-group=type] .choice[data-v=calligraphy]');await page.click('#next');await page.wait_for_timeout(300)
                await page.click('[data-group=space] .choice[data-v=office]');await page.click('#next');await page.wait_for_timeout(300)
                await page.click('#sizeGrid .choice[data-v=m]');await page.click('#next');await page.wait_for_timeout(300)
                await page.click('#next');await page.wait_for_timeout(200)
                for x in await page.evaluate(SCAN): left.setdefault(x,r+' step3')
                await page.fill('#f-text','The word hope in nastaliq on violet');await page.click('#next');await page.wait_for_timeout(300)
                await page.click('#next');await page.wait_for_timeout(200)
                for x in await page.evaluate(SCAN): left.setdefault(x,r+' step4')
                await page.fill('#f-name','Sara Smith');await page.fill('#f-phone','+447700900123');await page.click('#next');await page.wait_for_timeout(1500)
                msg=await page.get_attribute('.tg-box [data-act=tg]','data-msg');print('CUSTOM MSG\n',msg)
            if r=='/consult':
                await page.click('[data-g=time] button >> nth=1');await page.wait_for_timeout(200)
                for x in await page.evaluate(SCAN): left.setdefault(x,r+' picked')
            if r=='/checkout':
                await page.click('#payBtn');await page.wait_for_timeout(300)
                for x in await page.evaluate(SCAN): left.setdefault(x,r+' errors')
                await page.fill('#f-name','Sara Smith');await page.fill('#f-phone','+447700900123');await page.fill('#f-address','12 Example Street, London, UK');await page.click('#payBtn');await page.wait_for_timeout(2000)
                for x in await page.evaluate(SCAN): left.setdefault(x,'/done')
                print('DONE MSG\n',await page.get_attribute('.tg-box [data-act=tg]','data-msg'))
                continue
            if r=='/account':
                pass
            for x in await page.evaluate(SCAN): left.setdefault(x,r)
        for pid in ['ab1','ab2','ab3','an1','an3','ca2','ca3','mx1','mx2','mx3','sc2']:
            await page.evaluate(f"location.hash='#/p/{pid}'");await page.wait_for_timeout(500)
            for x in await page.evaluate(SCAN): left.setdefault(x,'/p/'+pid)
        await page.click('[data-act=search]');await page.fill('#q','sculp');await page.wait_for_timeout(300)
        print('search results',await page.locator('#qres .mini').count())
        for x in await page.evaluate(SCAN): left.setdefault(x,'search')
        await page.keyboard.press('Escape')
        await page.evaluate("location.hash='#/c/abstract'");await page.wait_for_timeout(700);await page.click('.qa >> nth=0',force=True);await page.wait_for_timeout(300)
        for x in await page.evaluate(SCAN): left.setdefault(x,'toast')
        for k,v in left.items(): print(v,'|',k)
        ms=await page.evaluate('[...TR.missing]');json.dump(ms,open('/tmp/missing.json','w'),ensure_ascii=False);print('missing-set',len(ms))
        print('ERR',errs)
        await b.close()
asyncio.run(main())
