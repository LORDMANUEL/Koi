"""Verify the assembled APK contains only original local assets and no online Site adapter."""
from pathlib import Path
import zipfile,hashlib,sys
root=Path(__file__).resolve().parents[1]
known={'renderer.html': '4fbeee73dc01656e7c234a149acff199428e97299b05c718e1702523cb32c9aa', 'eye-v8.js': '7f341145d2b66fc5999711176938862e91a785152cbad14a2e768cd5d0ea3609', 'dragon-landscape-v10.js': '8337bed9500bc8ef32e06e77750c8c19fcbb5b59688d4d5ce2d0f3faf88f5cec', 'dragon-mobile-v10.js': 'de2920794c23c6d44d3a3ed5130efea635fca949e35ab691f25897cfab9dc047', 'dragon-responsive-v10.js': '69bd368961f502f9b42d74c175d4f57c7bf52e80c6712c23135d79039b02c3fd', 'dragon-reference-v4.webp': '275e8abb01406e6e55f023ac02f72864238c08c35abf3ceb3efba76d0836e8d8', 'dragon-mobile-v10.webp': '52a656a932561ffad434e00fcc3d5e117d8bdbd918fda7528784f50c5050b1e0', 'space-scene.js': 'ffe34a1c6d190a0956204e1bda62a9a34796950848a68a9299840379e5c18863'}
# Source-only verification also runs without the SDK or a signing key.
assert {p.name for p in (root/'assets').iterdir() if p.is_file()}==set(known)
for name,digest in known.items():
 assert hashlib.sha256((root/'assets'/name).read_bytes()).hexdigest()==digest,name
print('PASS: eight source assets matching expected SHA-256')
if '--source-only' in sys.argv:
 sys.exit(0)
with zipfile.ZipFile(root/'out'/'KIN-Next-V6.3-UNSIGNED.apk') as z:
 entries=set(z.namelist())
 assert {n for n in entries if n.startswith('assets/')}=={'assets/'+n for n in known}
 for name,digest in known.items():assert hashlib.sha256(z.read('assets/'+name)).hexdigest()==digest
 assert 'classes.dex' in entries and not any(n.startswith('META-INF/') for n in entries)
s=(root/'src'/'com'/'kin'/'wallpaper'/'next'/'KinWallpaperService.java').read_text()
assert 'setBlockNetworkLoads(true)' in s and "connect-src 'none'" in s and 'https://kin.local/' in s
assert 'GitHubReleasePolicy' not in s and 'UpdateChecker' not in s
for p in (root/'src').rglob('*.java'):
 t=p.read_text();assert all(x not in t for x in ('chatgpt.site','OnlineActivity','source_online','kinSiteFrame'))
print('PASS: eight local assets matching release SHA, no Site code, network-disabled WallpaperService, unsigned APK')
