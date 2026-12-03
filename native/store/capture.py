import asyncio, sys
from playwright.async_api import async_playwright
SHOTS = [('archive','#nav-stream',9),('hub',None,6),('intel','#nav-stream',9),('watch','#lw-launch',9),('vault','#vault-launch',10),('earths','#oe-launch',10),('decrypt','JS:window.PSHooked.decrypt().then(d=>d.open())',6)]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for name, act, wait in SHOTS:
            if len(sys.argv)>1 and name not in sys.argv[1:]: continue
            ctx = await b.new_context(viewport={'width':430,'height':932}, device_scale_factor=3, is_mobile=True, has_touch=True,
                user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148')
            await ctx.add_init_script("try{localStorage.setItem('ps-seen-intro','1')}catch(e){}")
            pg = await ctx.new_page(); errs=[]
            pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            await pg.goto('http://localhost:8765/index.html', wait_until='load'); await pg.wait_for_timeout(2500)
            try: await pg.click('.pg-silent', timeout=4000)
            except Exception as e: print('no gate', e)
            await pg.wait_for_timeout(6000)
            if act:
                if act.startswith('JS:'): await pg.evaluate(act[3:])
                else:
                    await pg.evaluate(f"document.querySelector('{act}') && document.querySelector('{act}').scrollIntoView({{block:'center'}})"); await pg.wait_for_timeout(600)
                    await pg.evaluate(f"document.querySelector('{act}').click()")
            await pg.wait_for_timeout(wait*1000)
            if name=='archive':
                await pg.evaluate("document.querySelector('[data-ix-archive]').click()"); await pg.wait_for_timeout(4000)
            await pg.screenshot(path=f'/tmp/shots/{name}.png')
            print(name, 'errors:', errs[:3]); await ctx.close()
        await b.close()
asyncio.run(main())
