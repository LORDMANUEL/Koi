#!/usr/bin/env python3
"""Generate a release manifest only after verifying the signed APK externally."""
import argparse, hashlib, json, re
from pathlib import Path
p=argparse.ArgumentParser(); p.add_argument('apk', type=Path); p.add_argument('--code',type=int,required=True); p.add_argument('--name',required=True); p.add_argument('--tag',required=True); p.add_argument('--output',type=Path,default=Path('updates.json'))
a=p.parse_args()
if 'unsigned' in a.apk.name.lower() or not a.apk.is_file(): p.error('A signed final APK is required')
if not re.fullmatch(r'[A-Za-z0-9._-]+',a.tag) or not re.fullmatch(r'[A-Za-z0-9._-]+',a.apk.name): p.error('Invalid asset or tag')
b=a.apk.read_bytes()
if not (0<len(b)<=25*1024*1024):p.error('APK exceeds limit')
data={'android':{'versionCode':a.code,'versionName':a.name,'downloadUrl':f'https://github.com/LORDMANUEL/Koi/releases/download/{a.tag}/{a.apk.name}','sha256':hashlib.sha256(b).hexdigest(),'sizeBytes':len(b)}}
a.output.write_text(json.dumps(data,indent=2)+'\n')
