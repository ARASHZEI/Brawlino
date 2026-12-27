from pathlib import Path
import base64,json
encode=lambda p:base64.b64encode(Path(p).read_bytes()).decode()
png=lambda p:'data:image/png;base64,'+encode(p)
s=Path('ui.html').read_text().replace('FONTDATA',encode('assets/v.woff2')).replace('PORTRAITS',json.dumps([png(p) for p in sorted(Path('portraits').glob('*.png'))]))
for mod in ('design','coach','support','league','draft','rolling','polish','companion','sound','tour','atlas','visuals'):
 for ext in ('css','js'):
  p=Path(mod+'.'+ext)
  s=s.replace('INCLUDE_'+mod+'_'+ext,p.read_text() if p.exists() else '')
s=s.replace('CARDARTPACK',json.dumps(['data:image/webp;base64,'+encode(p) for p in sorted(Path('cardart').glob('*.webp'))]))
s=s.replace('ENCYCLOPACK',Path('encyclopedia.json').read_text())
s=s.replace('SOUNDPACK',json.dumps({p.stem:encode(p) for p in Path('effects').glob('*.wav')}))
s=s.replace('RANKPACK',json.dumps([png(p) for p in sorted(Path('ranks').glob('*.png'))])).replace('MAPJSON',Path('meta.json').read_text()).replace('ICONPACK',json.dumps({x.stem:x.read_text() for x in Path('icons').glob('*.svg')})).replace('ARTPACK',json.dumps({x.stem:png(x) for x in Path('art').glob('*.png')})).replace('BOLDFONT',encode('assets/b.woff2')).replace('BRANDIMAGE',png('res/drawable/logo.png'))
Path('assets/index.html').write_text(s)
Path('assets/index.html').write_text(s.replace('FACEPACK',json.dumps({x.stem:png(x) for x in Path('faces').glob('*.png') if x.read_bytes().startswith(b'\x89PNG')})))
