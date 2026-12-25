"""Pure browser-level test of the bundled manual JS frame API; not an Android device test."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
import base64, hashlib, json, io
from PIL import Image

root=Path(__file__).resolve().parent
assets=root/'assets'
requests=[]; errors=[]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=str(root/'tools/chrome-headless-shell-linux64/chrome-headless-shell'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking'])
    ctx=browser.new_context(viewport={'width':480,'height':960},service_workers='block')
    def route(r):
        u=urlsplit(r.request.url)
        if u.netloc!='kin.local':
            errors.append('External '+u.netloc);r.abort();return
        name=u.path.removeprefix('/')
        requests.append(name)
        if name not in {'renderer.html','eye-v5.js','dragon-v6.js','dragon-reference-v4.webp'}:
            r.fulfill(status=403,body='');return
        mime={'renderer.html':'text/html','eye-v5.js':'application/javascript','dragon-v6.js':'application/javascript','dragon-reference-v4.webp':'image/webp'}
        r.fulfill(status=200,body=(assets/name).read_bytes(),content_type=mime[name])
    ctx.route('**/*',route)
    page=ctx.new_page();page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.goto('https://kin.local/renderer.html?theme=koi',wait_until='load')
    page.wait_for_function("typeof kinNativeFrame==='function'")
    seen=set()
    for scene in ('koi','eye','dragon'):
        frames=[]
        for i in range(12):
            touches=[[.52,.36,1]] if i in (3,4,5) else []
            encoded=page.evaluate("([s,t])=>kinNativeFrame(480,960,s,true,.1,t,.85)",[scene,touches])
            data=base64.b64decode(encoded)
            img=Image.open(io.BytesIO(data));assert img.size==(480,960)
            assert img.convert('RGB').getextrema()!=((0,0),(0,0),(0,0))
            frames.append(hashlib.sha256(data).hexdigest())
        assert len(set(frames))>4, (scene,frames)
        assert frames[-1] not in seen;seen.add(frames[-1])
        (root/'out'/f'preview-{scene}.jpg').write_bytes(data)
        print(scene,len(data),'bytes; unique animated frames',len(set(frames)))
        with_clock=page.evaluate("s=>kinNativeFrame(480,960,s,true,0,[],.85)",scene)
        no_clock=page.evaluate("s=>kinNativeFrame(480,960,s,false,0,[],.85)",scene)
        assert with_clock!=no_clock
    assert not errors,errors
    assert 'dragon-reference-v4.webp' in requests and 'dragon-v6.js' in requests
    print('PASS: 36 frames from exact bundled V6 assets; three distinct scenes, touch calls, clock toggle, portrait image dimensions; zero network requests.')
    browser.close()
