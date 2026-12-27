#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
node test.mjs
python3 pack.py
python3 guide.py
python3 - <<'PY'
from pathlib import Path
import re, subprocess
page=Path('assets/index.html').read_text()
assert not re.search(r'INCLUDE_\w+|RANKPACK|ARTPACK|FACEPACK|ICONPACK|FONTDATA|MAPJSON|ENCYCLOPACK|CARDARTPACK',page)
assert len(list(Path('ranks').glob('*.png')))==22
subprocess.run(['node','--check','-'],input=page.split('<script>')[1].split('</script>')[0],text=True,check=True)
print('Pack and syntax OK')
PY
if [ "${1:-}" = ui ];then python3 tests/ui.py;fi
