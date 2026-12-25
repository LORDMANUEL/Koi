"""Pure browser-level test of the bundled manual JS frame API; not an Android device test."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
import base64, hashlib, io, os, shutil
from PIL import Image

root=Path(__file__).resolve().parent
assets=root/'assets'
requests=[]; errors=[]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium') or str(root/'tools/chrome-headless-shell-linux64/chrome-headless-shell'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking'])
    ctx=browser.new_context(viewport={'width':480,'height':960},service_workers='block')
    def route(r):
        u=urlsplit(r.request.url)
        if u.netloc!='kin.local':
            errors.append('External '+u.netloc);r.abort();return
        name=u.path.removeprefix('/')
        requests.append(name)
        allowed={'renderer.html','eye-v8.js','dragon-landscape-v10.js','dragon-mobile-v10.js','dragon-responsive-v10.js','dragon-reference-v4.webp','dragon-mobile-v10.webp','space-scene.js'}
        if name not in allowed:
            errors.append('Unexpected request '+name);r.abort();return
        mime={'.html':'text/html','.js':'application/javascript','.webp':'image/webp'}[Path(name).suffix]
        r.fulfill(status=200,body=(assets/name).read_bytes(),content_type=mime)
    ctx.route('**/*',route)
    page=ctx.new_page();page.on('pageerror',lambda exc:errors.append(str(exc)))
    page.goto('https://kin.local/renderer.html?theme=koi',wait_until='load')
    page.wait_for_function("typeof kinNativeFrame==='function'")
    seen=set()
    (root/'out').mkdir(exist_ok=True)
    for width,height in ((480,960),(960,480)):
        for scene in ('koi','eye','dragon','space'):
            frames=[]
            for i in range(12):
                touches=[[.52,.36,1]] if i in (3,4,5) else []
                encoded=page.evaluate("([w,h,s,t,i])=>kinNativeFrame(w,h,s,true,i/12,t,.85)",[width,height,scene,touches,i])
                data=base64.b64decode(encoded)
                img=Image.open(io.BytesIO(data));assert img.size==(width,height)
                assert img.convert('RGB').getextrema()!=((0,0),(0,0),(0,0))
                frames.append(hashlib.sha256(data).hexdigest())
            assert len(set(frames))>4, (scene,frames)
            assert frames[-1] not in seen;seen.add(frames[-1])
            (root/'out'/f'preview-{scene}-{width}x{height}.jpg').write_bytes(data)
            print(scene,width,height,len(data),'bytes; unique animated frames',len(set(frames)))
            with_clock=page.evaluate("([w,h,s])=>kinNativeFrame(w,h,s,true,0,[],.85)",[width,height,scene])
            no_clock=page.evaluate("([w,h,s])=>kinNativeFrame(w,h,s,false,0,[],.85)",[width,height,scene])
            assert with_clock!=no_clock
    assert not errors,errors
    assert {'dragon-reference-v4.webp','dragon-mobile-v10.webp','dragon-responsive-v10.js','space-scene.js'}.issubset(requests),requests
    print('PASS: 96 frames, four scenes in portrait and landscape, touch calls, clock toggles, correct dimensions; zero external requests.')
    browser.close()
