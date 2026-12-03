import asyncio
from playwright.async_api import async_playwright
S = [
 ('hub','OBSERVATION NETWORK','The unknown,<br>in your pocket.','#7fe8d6','#2a1850'),
 ('vault','THE VAULT','Read the real<br>government UFO files.','#ff7a8a','#2a0d18'),
 ('watch','THE LONG WATCH','Eighty years of<br>sightings, told in order.','#f2c879','#1d1606'),
 ('decrypt','DAILY DECRYPT','A new redacted<br>record every day.','#7fe8d6','#06201c'),
 ('earths','OTHER EARTHS','Explore real worlds<br>beyond our Sun.','#c9a2ff','#1b0d33'),
]
HTML = """<html><head><style>
*{margin:0;box-sizing:border-box}body{width:1290px;height:2796px;overflow:hidden;font-family:'Inter Display',Inter,sans-serif;
background:radial-gradient(1200px 1100px at 50% 18%,{bg} 0%,#01030a 70%);color:#fff;position:relative}
.k{position:absolute;top:190px;left:0;right:0;text-align:center;font:600 40px/1 'DejaVu Sans Mono',monospace;letter-spacing:.24em;color:{ac}}
h1{position:absolute;top:270px;left:60px;right:60px;text-align:center;font-weight:800;font-size:112px;line-height:1.04;letter-spacing:-.02em}
.ph{position:absolute;left:50%;top:640px;transform:translateX(-50%);width:1050px;height:2276px;border-radius:120px;padding:26px;
background:linear-gradient(160deg,#3a4652,#0c1117 40%,#2b333c);box-shadow:0 60px 160px rgba(0,0,0,.7),0 0 0 3px rgba(255,255,255,.08) inset}
.sc{width:100%;height:100%;border-radius:96px;overflow:hidden;background:#000}
.sc img{width:100%;display:block}
.isl{position:absolute;top:60px;left:50%;transform:translateX(-50%);width:300px;height:86px;border-radius:50px;background:#000}
</style></head><body><div class="k">{k}</div><h1>{t}</h1><div class="ph"><div class="sc"><img src="{n}.png"></div></div></body></html>"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width':1290,'height':2796})
        for i,(n,k,t,ac,bg) in enumerate(S,1):
            open(f'/tmp/store/f.html','w').write(HTML.replace('{n}',n).replace('{k}',k).replace('{t}',t).replace('{ac}',ac).replace('{bg}',bg))
            await pg.goto('file:///tmp/store/f.html'); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'/tmp/store/AppStore-{i}-{n}.png')
        await b.close()
asyncio.run(main())
