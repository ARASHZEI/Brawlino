"""Export committed main to a portable offline Git bundle and a source ZIP."""
from pathlib import Path
import subprocess as sp,sys,tempfile,zipfile,os,re
os.chdir(Path(__file__).resolve().parents[1])
def git(*args):
 return sp.check_output(['git',*args],text=True).strip()
if git('branch','--show-current')!='main' or git('status','--porcelain'):
 sys.exit('Finish the intended commits on main before exporting.')
for path in git('log','--format=','--name-only','HEAD','--tags').splitlines():
 if re.search(r'(?i)(\.(p12|pfx|keystore|jks|pem|apk|aab|key|db|bundle|zip)$|(^|/)(\.env|\.dev.vars|local.properties))',path):
  sys.exit('Private or generated path in history: '+path)
out=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path('out').resolve()
out.mkdir(parents=True,exist_ok=True)
stem='Brawlino-'+git('rev-parse','--short','HEAD')
bundle=out/(stem+'.bundle')
kit=out/(stem+'-DevKit.zip')
if bundle.exists() or kit.exists():sys.exit('Choose a fresh output directory')
git('bundle','create',str(bundle),'HEAD','refs/heads/main','--tags')
git('bundle','verify',str(bundle))
with tempfile.TemporaryDirectory() as d:
 source=Path(d)/'source.zip'
 git('archive','--format=zip','-o',str(source),'HEAD')
 with zipfile.ZipFile(source) as src,zipfile.ZipFile(kit,'x',zipfile.ZIP_DEFLATED) as z:
  for f in src.infolist():z.writestr('source/'+f.filename,src.read(f))
  z.write(bundle,'Brawlino.bundle')
  z.write('START-FA.md','START-FA.md')
  z.writestr('HEAD.txt',git('rev-parse','HEAD')+'\n')
with zipfile.ZipFile(kit) as z:assert z.testzip() is None
print(kit,bundle,sep='\n')
