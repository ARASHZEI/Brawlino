"""Run from repo root with Pillow and Zig 0.13 on PATH."""
from pathlib import Path
from subprocess import run
from PIL import Image
import hashlib

run(['python3','pack.py'],check=True)
out=Path('out')
out.mkdir(exist_ok=True)
app=Path('docs/app')
logo=Image.open('res/drawable/logo.png')
logo.save(out/'brawlino.ico')
for size in (180,192,512):
    logo.resize((size,size),Image.Resampling.LANCZOS).save(app/f'{size}.png')
page=Path('assets/index.html').read_text().replace('<title>', '<base target="_blank"><meta name="referrer" content="no-referrer"><title>')
page=page.replace('<a id="save15" href="brawlino://save-card">ذخیره تصویر کارت (PNG)</a>', '<small>برای ذخیرهٔ کارت از صفحه عکس بگیر.</small>')
(out/'windows.html').write_text(page)
page=page.replace('<title>', '''<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="theme-color" content="#10121f">
<script>if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js')</script>
<title>''')
page = '\n'.join(line.rstrip() for line in page.split('\n'))
(app/'index.html').write_text(page)
revision=hashlib.sha256(page.encode()).hexdigest()[:16]
(app/'sw.js').write_text(Path('ports/sw.js').read_text().replace('REVISION',revision))
run(['zig','rc','/fo','out/windows.res','ports/windows.rc'],check=True)
run(['zig','cc','-target','x86_64-windows-gnu','-Os','-s','-Wl,--subsystem,windows',
     'ports/windows.c','out/windows.res','-lshell32','-lshlwapi','-luser32',
     '-o','docs/downloads/Brawlino-2.0.1-x64.exe'],check=True)
