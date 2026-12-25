from pathlib import Path
import base64,json
encode=lambda p:base64.b64encode(Path(p).read_bytes()).decode()
Path('assets/index.html').write_text(Path('ui.html').read_text().replace('FONTDATA',encode('assets/v.woff2')).replace('PORTRAITS',json.dumps(['data:image/png;base64,'+encode(p) for p in sorted(Path('portraits').glob('*.png'))])))
