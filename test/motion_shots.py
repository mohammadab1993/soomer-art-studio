import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        page=await b.new_page(viewport={'width':1440,'height':900})
        errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
        await page.goto('file:///home/claude/soomer/dist/index.html');await page.wait_for_timeout(700)
        await page.screenshot(path='test/mo_intro.png')
        await page.wait_for_timeout(2400);await page.mouse.move(1000,400);await page.wait_for_timeout(900)
        await page.screenshot(path='test/mo_hero.png')
        top=await page.evaluate("document.querySelector('#expo').getBoundingClientRect().top+scrollY")
        h=await page.evaluate("document.querySelector('#expo').offsetHeight")
        print('expo',top,h)
        for i,f in enumerate([0.05,0.45,0.9]):
            await page.evaluate(f"scrollTo(0,{top}-76+{h-824}*{f})");await page.wait_for_timeout(1300)
            await page.mouse.move(720,450);await page.screenshot(path=f'test/mo_expo{i}.png')
        pt=await page.evaluate("document.querySelector('#paint').getBoundingClientRect().top+scrollY")
        await page.evaluate(f"scrollTo(0,{pt}-200)");await page.wait_for_timeout(600)
        box=await page.locator('#paint canvas').bounding_box()
        import math
        for k in range(80):
            await page.mouse.move(box['x']+box['width']*(0.2+0.6*k/80),box['y']+box['height']*(0.5+0.3*math.sin(k/6)))
        await page.click('[data-pc=violet]')
        for k in range(60):
            await page.mouse.move(box['x']+box['width']*(0.8-0.6*k/60),box['y']+box['height']*(0.3+0.2*math.cos(k/5)))
        await page.wait_for_timeout(4500)
        await page.screenshot(path='test/mo_paint.png')
        print('cta',await page.get_attribute('#paintCTA','href'))
        await page.evaluate("scrollTo(0,0)");await page.wait_for_timeout(300)
        await page.click('.cat-pick a >> nth=1');await page.wait_for_timeout(250);await page.screenshot(path='test/mo_curtain.png');await page.wait_for_timeout(1500)
        await page.hover('#grid .pcard >> nth=1 >> .media');await page.mouse.move(900,700);await page.wait_for_timeout(200)
        await page.evaluate("document.querySelector('#grid').scrollIntoView()");await page.wait_for_timeout(500)
        bb=await page.locator('#grid .pcard >> nth=0 >> .media').bounding_box();await page.mouse.move(bb['x']+bb['width']*.8,bb['y']+bb['height']*.3);await page.wait_for_timeout(700)
        await page.screenshot(path='test/mo_tilt.png')
        await page.evaluate("location.hash='#/p/c04'");await page.wait_for_timeout(1500)
        await page.click('.g-thumbs button[data-view=gallery]');await page.wait_for_timeout(1400);await page.screenshot(path='test/mo_pdp_gallery.png')
        print(errs);await b.close()
asyncio.run(main())
