import asyncio, json
from playwright.async_api import async_playwright
URL = 'file:///home/claude/soomer/dist/index.html'
results = []
def ok(name, cond, extra=''):
    results.append(('PASS' if cond else 'FAIL', name, extra))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce')
        page = await ctx.new_page()
        errs = []
        page.on('pageerror', lambda e: errs.append(f'pageerror: {e}'))
        page.on('console', lambda m: errs.append(f'{m.type}: {m.text}') if m.type == 'error' else None)
        await page.goto(URL); await page.wait_for_timeout(500)
        go = lambda h: page.evaluate(f"location.hash='#{h}'")
        txt = lambda s: page.locator(s).first.inner_text()

        try:
         await run(page,go,txt,errs)
        except Exception as e: print('EXC',e)
        for r in results: print(*r)
        print('ERRORS', json.dumps(errs, ensure_ascii=False))
        await b.close()

async def run(page,go,txt,errs):
        # 1 home category pick
        await page.click('.cat-pick a:nth-child(2)'); await page.wait_for_timeout(500)
        ok('home cat pick -> geometric', 'geometric' in page.url, page.url)
        # 2 shop filters
        await go('/shop'); await page.wait_for_timeout(700)
        c0 = await txt('#cnt')
        await page.click('#filters input[value="مجسمه"]', force=True) if await page.locator('#filters input[value="مجسمه"]').count() else None
        await page.click('#filters input[data-fk="style"][value="مینیمال"]'); await page.wait_for_timeout(600)
        c1 = await txt('#cnt'); ok('filter style minimal', c0 != c1 and '۳' in c1, f'{c0} -> {c1}')
        chips = await page.locator('#activeF .chip').count(); ok('active chip shown', chips == 1)
        await page.click('#filters button[data-fk="color"][data-v="mono"]'); await page.wait_for_timeout(600)
        c2 = await txt('#cnt'); ok('filter color mono', '۲' in c2, c2)
        await page.click('#activeF .clear'); await page.wait_for_timeout(600)
        ok('clear all', (await txt('#cnt')) == c0)
        await page.click('label.switch:has(#roomSw)'); await page.wait_for_timeout(300)
        ok('room view toggle fills rooms', await page.locator('#grid.show-room .v-room img').count() > 5)
        await page.select_option('#sort', 'pa'); await page.wait_for_timeout(600)
        first = await txt('#grid .pcard .t'); ok('sort price asc', 'سه‌گانه' in first, first)
        # empty state
        await page.click('#filters input[data-fk="style"][value="مینیمال"]'); await page.wait_for_timeout(500)
        await page.click('#filters button[data-fk="color"][data-v="green"]'); await page.wait_for_timeout(600)
        ok('empty state', await page.locator('#grid .empty').count() == 1)
        await page.click('#grid .empty [data-clear-all]'); await page.wait_for_timeout(500)
        # 3 quick add
        await page.hover('#grid .pcard >> nth=0'); await page.click('#grid .pcard >> nth=0 >> .qa'); await page.wait_for_timeout(300)
        ok('quick add count', (await page.locator('.hdr [data-count=cart]').inner_text()) == '۱')
        # 4 product page
        await go('/p/ab1'); await page.wait_for_timeout(700)
        ok('three gallery views', await page.locator('.g-thumbs button').count() == 3)
        await page.click('.g-thumbs button[data-view="photo"]'); await page.wait_for_timeout(300)
        ok('real room photo view', await page.locator('[data-v=photo].on img').count() == 1)
        await page.click('.g-thumbs button[data-view="detail"]'); await page.wait_for_timeout(300)
        ok('detail view', await page.locator('[data-v=detail].on img').count() == 1)
        await page.click('#addBtn'); await page.wait_for_timeout(500)
        ok('cart drawer open', await page.locator('#cartDrawer.open').count() == 1)
        ok('mini cart 2 items', await page.locator('#miniCart .citem').count() == 2)
        await page.keyboard.press('Escape'); await page.wait_for_timeout(300)
        await page.click('#addBtn'); await page.wait_for_timeout(400)
        ok('original duplicate blocked', 'تک‌نسخه' in (await page.locator('#toasts').inner_text()))
        await page.keyboard.press('Escape')
        await page.click('.pinfo [data-act=wish]'); await page.wait_for_timeout(200)
        ok('wishlist count', (await page.locator('.hdr [data-count=wish]').inner_text()) == '۱')
        # 6 cart + coupon
        await go('/cart'); await page.wait_for_timeout(600)
        await page.fill('#cpf input', 'BAD'); await page.click('#cpf button'); await page.wait_for_timeout(200)
        ok('bad coupon error', 'معتبر' in await txt('#cmsg'))
        await page.fill('#cpf input', 'soomer10'); await page.click('#cpf button'); await page.wait_for_timeout(300)
        ok('coupon applied', await page.locator('.sumrow.disc').count() == 1)
        # 7 checkout
        await page.click('a[href="#/checkout"].btn'); await page.wait_for_timeout(700)
        await page.click('#payBtn'); await page.wait_for_timeout(300)
        ok('checkout validation', await page.locator('.field.err').count() >= 3)
        await page.fill('#f-name', 'مریم احمدی'); await page.fill('#f-phone', '۰۹۱۲۳۴۵۶۷۸۹'); await page.fill('#f-address', 'تهران، خیابان ولیعصر، کوچه‌ی بهار، پلاک ۱۲')
        await page.select_option('#f-city', 'اصفهان'); await page.wait_for_timeout(200)
        ok('city switches shipping to freight', await page.locator('input[name=ship][value=freight]').is_checked())
        await page.click('#payBtn'); await page.wait_for_timeout(2200)
        ok('order done page', '/done/' in page.url, page.url)
        om = await page.get_attribute('.tg-box [data-act=tg]','data-msg'); ok('order tg message', om and 'افق طلایی' in om and 'اصفهان' in om)
        code = page.url.split('/done/')[1]
        ok('cart cleared', (await page.locator('.hdr [data-count=cart]').inner_text()) == '۰')
        ok('no tracking on done page', await page.locator('.code-box,.tl').count() == 0)
        # 8 track removed -> home
        await go('/track?code=' + code); await page.wait_for_timeout(600)
        ok('track redirects home', page.url.endswith('#/'), page.url)
        # 9 custom wizard
        await go('/custom'); await page.wait_for_timeout(600)
        await page.click('#next'); await page.wait_for_timeout(200)
        ok('wizard step0 validation', await page.locator('[data-f=type].err').count() == 1)
        await page.click('[data-group=type] .choice[data-v=calligraphy]'); await page.click('#next'); await page.wait_for_timeout(300)
        await page.click('[data-group=space] .choice[data-v=office]'); await page.click('#next'); await page.wait_for_timeout(300)
        await page.click('#sizeGrid .choice[data-v=c]'); await page.fill('#f-w', '۱۵۰'); await page.fill('#f-h', '10'); await page.click('#next'); await page.wait_for_timeout(200)
        ok('custom dims validation', await page.locator('[data-f=h].err').count() == 1)
        await page.fill('#f-h', '100'); await page.click('[data-multi=colors] button[data-v=red]'); await page.click('#next'); await page.wait_for_timeout(300)
        est = await txt('#est'); ok('estimate shown', 'میلیون' in est, est)
        await page.fill('#f-text', 'کلمه‌ی «امید» با نستعلیق روی زمینه‌ی قرمز'); await page.click('#next'); await page.wait_for_timeout(300)
        await page.fill('#f-name', 'علی رضایی'); await page.fill('#f-phone', '09121112233'); await page.click('#next'); await page.wait_for_timeout(1500)
        ok('custom submitted', await page.locator('.success .next-steps li').count() == 3)
        msg = await page.get_attribute('.tg-box [data-act=tg]','data-msg'); ok('custom tg message', msg and 'کالیگرافی' in msg and 'CU-' in msg, (msg or '')[:60])
        # 10 consult
        await go('/consult?type=biz'); await page.wait_for_timeout(600)
        await page.click('#csub'); await page.wait_for_timeout(200)
        ok('consult validation', await page.locator('.field.err[data-f=time]').count() == 1)
        await page.click('[data-g=time] button >> nth=1')
        await page.fill('#f-name', 'نگار کاظمی'); await page.fill('#f-phone', '09351234567'); await page.click('#csub'); await page.wait_for_timeout(1500)
        ok('consult submitted', await page.locator('.success').count() == 1)
        # 11 search
        await page.click('[data-act=search]'); await page.wait_for_timeout(300); await page.fill('#q', 'کالیگرافی'); await page.wait_for_timeout(200)
        ok('search results', await page.locator('#qres .mini').count() >= 3)
        await page.fill('#q', 'zzzz'); await page.wait_for_timeout(200); ok('search empty', await page.locator('#qres .empty').count() == 1)
        await page.keyboard.press('Escape')
        # 12 account (already logged in via checkout) -> logout -> login
        await go('/account'); await page.wait_for_timeout(600)
        ok('account redirects home', page.url.endswith('#/'), page.url)
        # 13 collab
        await go('/collab?tab=arch'); await page.wait_for_timeout(600)
        await page.fill('#f-name', 'استودیو نمونه'); await page.fill('#f-phone', '09121234567'); await page.fill('#f-link', 'behance'); await page.fill('#f-msg', 'طراح داخلی پروژه‌های تجاری هستیم.')
        await page.click('#clsub'); await page.wait_for_timeout(200); ok('collab link validation', await page.locator('[data-f=link].err').count() == 1)
        await page.fill('#f-link', 'https://behance.net/x'); await page.click('#clsub'); await page.wait_for_timeout(1500); ok('collab submitted', await page.locator('.success').count() == 1)
        # 14 faq + 404 + other pages
        await go('/faq'); await page.wait_for_timeout(500); await page.fill('#fq', 'ارسال'); await page.wait_for_timeout(200)
        ok('faq filter', await page.locator('.acc:not([hidden])').count() < await page.locator('.acc').count())
        for r in ['/about', '/projects', '/space/cafe', '/wishlist', '/nope']:
            await go(r); await page.wait_for_timeout(500)
        ok('404', await page.locator('.nf').count() == 1)
        # telegram touchpoints
        ok('fab telegram', (await page.get_attribute('.tg-fab','href'))=='https://t.me/m_banihosseini')
        ok('footer telegram', await page.locator('.ftr a[href="https://t.me/m_banihosseini"]').count()>=1)
asyncio.run(main())
