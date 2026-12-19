import sys, asyncio, json
from playwright.async_api import async_playwright
URL = 'file:///home/claude/soomer/dist/index.html'
routes = sys.argv[1].split(',') if len(sys.argv) > 1 else ['/']
mode = sys.argv[2] if len(sys.argv) > 2 else 'desktop'
full = (sys.argv[3] if len(sys.argv) > 3 else '1') == '1'
lang = sys.argv[4] if len(sys.argv) > 4 else 'fa'

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        vp = {'desktop':{'width':1440,'height':900},'tablet':{'width':820,'height':1180},'small':{'width':360,'height':740}}.get(mode,{'width':390,'height':844})
        ctx = await b.new_context(viewport=vp, device_scale_factor=1, reduced_motion='reduce', is_mobile=(mode != 'desktop'), has_touch=(mode != 'desktop'))
        page = await ctx.new_page()
        errs = []
        page.on('console', lambda m: errs.append(f'{m.type}: {m.text}') if m.type in ('error', 'warning') else None)
        page.on('pageerror', lambda e: errs.append(f'pageerror: {e}'))
        await page.goto(URL)
        import os; th=os.environ.get('THEME','light')
        await page.evaluate(f"localStorage.setItem('soomer.lang','{lang}');localStorage.setItem('soomer.theme','{th}')"); await page.reload()
        await page.wait_for_timeout(600)
        for r in routes:
            await page.evaluate(f"location.hash='#{r}'")
            await page.wait_for_timeout(900)
            # force reveals
            await page.evaluate("document.querySelectorAll('.reveal,.reveal-img').forEach(e=>e.classList.add('in'))")
            await page.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')")
            await page.wait_for_timeout(900)
            name = r.strip('/').replace('/', '_').replace('?', '_') or 'home'
            await page.screenshot(path=f'/home/claude/soomer/test/{os.environ.get("THEME","light")[0]}{lang}_{mode}_{name}.png', full_page=full)
        print(json.dumps(errs[:20], ensure_ascii=False))
        await b.close()
asyncio.run(main())
