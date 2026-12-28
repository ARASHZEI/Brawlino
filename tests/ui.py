from playwright.sync_api import sync_playwright
from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parents[1])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-software-rasterizer'])
 p=b.new_page(viewport={'width':390,'height':845})
 p.set_default_timeout(2200)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 def route(r):
  if r.request.method=='OPTIONS':return r.fulfill(status=204,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Allow-Methods':'POST'})
  op=r.request.post_data_json['op']
  a={'posts':[],'version':'1.4'}
  if op=='ladder':a={'board':16,'items':[{'tag':'#PPP','name':'Demo','elo':5500}]}
  if op=='events':a={'items':[{'event':{'mode':'brawlBall','map':'Triple Dribble'}}]};a['items'][0]['startTime']='20200101T000000.000Z';a['items'][0]['endTime']='20990101T000000.000Z'
  if op=='club':a={'name':'Test','tag':'#PPP','cups':2000,'members':20,'total':3000}
  if op in ['player','iran']:
   a={'items':[dict(name=f'Test {i}',tag='#PP'+x+y,cups=5000-i) for i,(x,y) in enumerate([(x,y) for x in 'PYLQG' for y in '0289PYLQGR'])]} if op=='iran' else dict(name='Demo',cups=3045,peak=3300,club='Demo',wins=120,solo=32,duo=100,brawlers=[dict(name='SHADE',id=16000086,cups=799)],matches=[])
   if op=='player':a.update(rank=18,elo=7500,icon=28000403,bestRank=21,bestElo=12247,count=103,prestige=330);a['tag']=r.request.post_data_json['id']
  r.fulfill(json=a,headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'})
 p.route('https://**',lambda r:r.abort())
 p.route('https://teamyar-community.arzyndev.workers.dev/**',route)
 p.route('https://cdn.brawlify.com/profile-icons/regular/*',lambda r:r.fulfill(path='art/48000006.png') if r.request.url.endswith('/28000403.png') else r.abort())
 p.add_init_script("localStorage.tourOff='yes'")
 p.goto(os.getenv('APP_URL') or Path('assets/index.html').resolve().as_uri())
 p.wait_for_function('!busy');p.evaluate("L.tourOff='yes'")
 def snap(t):
  p.wait_for_timeout(120)
  assert p.evaluate('document.documentElement.scrollWidth<=390'),t
  p.set_viewport_size({'width':320,'height':740})
  assert p.evaluate('document.documentElement.scrollWidth<=320'),t
  p.set_viewport_size({'width':390,'height':845})
 snap('home')
 p.click('#status');p.fill('#apiTag','#29C8PULJ9');p.click('button[onclick="fillGame(false)"]');p.wait_for_selector('#target');snap('me')
 p.click('text=رتبه‌ها');p.click('text=دریافت ۵۰');p.wait_for_function('ranking?.length===50')
 p.locator('main .row.card').first.click();p.wait_for_selector('text=SHADE')
 p.evaluate("go('coach')");p.wait_for_selector('text=Triple Dribble');p.click('text=درفت و ترکیب');snap('draft')
 p.locator('.bcPick').first.click();snap('suggestion');p.evaluate("roles13.fill('')")
 p.evaluate("go('about')");snap('donate')
 assert p.locator('footer a[href="https://arashzei.github.io/Brawlino/"]').count()==1
 p.evaluate("go('club')");p.click('.banner button');p.fill('#apiTag','#PPP');p.click('button[onclick="fillGame(true)"]');p.wait_for_function("document.getElementById('cups').value==='2000'")
 p.evaluate("go('team')");p.click('.banner button');assert p.input_value('#name')!=''
 p.click('form .lime');p.wait_for_selector('.banner');print('errors',errors)
 p.evaluate("go('coach');bcChoose(0)");snap('team13')
 print(p.evaluate("mapData[currentMap].map"),p.evaluate("document.querySelector('.metaChoice').innerText"))
 p.evaluate("go('team');go('new')");p.fill('#room','Join my team! https://link.brawlstars.com/invite/gameroom/en?tag=XPLJNA7Z');snap('ad13')
 print(p.evaluate("""['XPLJNA7Z','https://link.brawlstars.com/invite/gameroom/en?tag=XPLJNA7Z','https://link.brawlstars.com.evil/invite/gameroom/en?tag=XPLJNA7Z','https://link.brawlstars.com/invite/friend/en?tag=XPLJNA7Z','XJNNRH4'].map(roomCode)"""))
 p.evaluate("""data.posts=[{name:'تست',tag:'#PPP',cups:1200,kind:'team',room:'XPLJNA7Z',expires:Date.now()+100000,goal:'تمرین',mode:'رنک'}];go('team')""")
 snap('lobby13');print(p.locator('.room a').get_attribute('href'))
 p.evaluate("go('about')");print(p.locator('.supGive').get_attribute('href'))
 p.evaluate("go('arena');cups=[{id:'xx',name:'جام اول',teams:[1,2,3,4].map(i=>({name:'تیم '+i,tag:'#PPP'+i,mine:i===1})),games:[{},{},{}]}];cupId='xx';render()");snap('cup13')
 print(errors)
 p.evaluate("go('coach');bcChoose(0)");p.locator('.slot button').first.click();p.fill('#query13','Spike');p.locator('#grid13 button').last.click();assert p.evaluate('roles13[0]')=='Spike'
 p.evaluate('go("stats");section=0;render()');snap('profile13')
 print('selector passed',errors)
 p.evaluate("go('team')");p.get_by_text('ابزارها',exact=True).click();assert p.locator('.tool13').count()==4;snap('tools13');print('tools OK')
 assert p.evaluate("""async()=>{let a=tiers.map((t,i)=>{let b=document.createElement('div');b.innerHTML=badge({rank:i+1});return b.firstChild});await Promise.all(a.map(img=>img.decode()));return new Set(a.map(x=>x.src)).size===22&&a[19].alt==='MASTERS II'}""")
 p.evaluate("""async()=>{save('cache14:'+url+'roster',{until:Date.now()+10000,data:{list:[[16000999,'NewTest','Tank',[],[]]]}});await roster14();go('coach');bcState=1;render();openPick(1)}""")
 p.select_option('#role14','Tank');p.fill('#query13','NewTest');p.click('text=NewTest')
 assert p.evaluate('roles13[1]')=='NewTest'
 p.locator('.metaChoice button').first.click()
 assert p.evaluate("new Set(roles13.slice(0,3)).size===3&&roles13[2]!==''")
 p.evaluate("openPick(4)");p.fill('#query13','Spike');assert p.locator('#grid13 button').count()==1
 p.evaluate('back()')
 p.evaluate("""document.getElementById('toast').hidden=true;mine.name='ARASH | DEMO';section=0;go('stats')""")
 assert not errors,errors
 print('all 22 badges, added brawler, team, duplicates OK')

 assert p.locator('.player15').evaluate('e=>e.naturalWidth===159')
 assert p.locator('.pass14 .game15').evaluate_all('els=>els.length===8&&els.every(e=>e.naturalWidth>0)')
 p.evaluate('mine.icon=28000999;render()')
 p.wait_for_selector('.portrait15 span')
 assert '28000999.png' in p.locator('.player15').get_attribute('src')
 p.evaluate('delete mine.icon;render()')
 assert p.locator('.portrait15 img').count()==0
 print('avatar & missing icon OK',errors)
 assert not errors,errors
 p.click('.themes15 button:nth-child(2)');p.click('#battle15 button.full')
 p.fill('#query13','Spike');p.locator('#grid13 button').last.click()
 assert 'Spike' in p.inner_text('.fav15') and p.locator('.skin1').count()
 assert p.locator('.medals15 span').count()==3
 assert p.evaluate("captureBounds()[2]>0")
 p.evaluate("document.body.classList.remove('taking15')")
 snap('medals')
 p.evaluate("""modernArena=true;go('arena');cups=[{id:'xx',name:'جام',creator:true,staff:[],capacity:128,teams:Array.from({length:128},(_,i)=>({name:'بازیکن '+i,tag:'#PPP'+i})),games:Array.from({length:127},()=>({}))}];cupId='xx';render()""")
 p.click('text=نمایش براکت جام');snap('tree')
 assert p.locator('.tree15 article').count()==96
 p.evaluate('cups[0].games.forEach(g=>g.winner=0);render()')
 p.locator('.rounds15 button').last.click()
 assert 'بازیکن 0' in p.inner_text('.crown15')
 p.evaluate('back();back()');assert p.locator('#size15 option').count()==6
 assert not errors,errors
 print('card, achievements and 128 bracket OK')
 p.evaluate("go('settings')")
 assert not p.locator('#learn,#rankAudio,input[type=file],.rankReplay').count()
 p.evaluate('resetTours()')
 def tour(key):
  p.wait_for_selector('#tip16')
  assert p.evaluate('active16.key')==key
  for i in range(p.evaluate('active16.steps.length')):
   assert p.evaluate("""()=>{let t=$('tip16').getBoundingClientRect(),h=$('halo16').getBoundingClientRect();return t.bottom<=innerHeight+1&&t.top>=0&&(h.bottom<=t.top||h.top>=t.bottom)}"""),(key,i)
   p.click('#tip16 .lime')
  assert not p.locator('#tour16').count()
 tour('team')
 p.evaluate("go('profile')");tour('profile')
 p.evaluate("section=0;go('stats')");tour('card')
 p.evaluate("bcState=0;go('coach')");tour('events')
 assert p.locator('.link3').count()==1
 p.set_viewport_size({'width':320,'height':650})
 p.click('.bcTabs button:nth-child(2)');tour('draft')
 p.click('.bcTabs button:last-child');tour('tools')
 p.evaluate("section=2;go('stats')");tour('ranks')
 p.click('#rank16');p.wait_for_selector('#rows16 .card')
 p.evaluate("go('about')");tour('about')
 assert "https://arashzei.github.io/Brawlino/" == p.locator("footer a").get_attribute("href")
 p.evaluate("go('arena')");tour('arena')
 p.evaluate("cupId='xx';render()");tour('cup')
 p.evaluate('toggleTree(true)');tour('tree')
 p.evaluate("go('team')");p.wait_for_timeout(450)
 assert not p.locator('#tour16').count()
 assert not errors,errors
 print('First-entry spotlight, tools, ranked board and dismiss persistence OK')
 p.evaluate("L.tourOff='yes';openAtlas(0)")
 p.context.set_offline(True)
 assert p.locator('.atlasTile17').count()==108
 p.fill('#atlasQ','Spike')
 assert p.locator('.atlasTile17').count()==1
 p.click('.atlasTile17')
 assert 'Popping Pincushion' in p.inner_text('.atlasProfile')
 assert 'https://brawlify.com/brawlers/16000005'==p.locator('.atlasProfile a').get_attribute('href')
 p.evaluate('back()')
 p.fill('#atlasQ','no result xyz');assert p.locator('.atlasTile17').count()==0
 p.fill('#atlasQ','');p.select_option('.atlasFilters select:first-child','Tank')
 assert 0<p.locator('.atlasTile17').count()<108
 p.select_option('.atlasFilters select:first-child','')
 p.select_option('.atlasFilters select:last-child','Legendary')
 assert 0<p.locator('.atlasTile17').count()<108
 snap('atlas')
 p.click('.atlas17 .chips button:nth-child(2)')
 assert p.locator('.mapTile17').count()==21
 p.select_option('.atlas17 select','bounty')
 assert 0<p.locator('.mapTile17').count()<21
 p.click('.mapTile17 >> nth=0');assert p.locator('.mapStat17').count()>0
 snap('map detail')
 p.click('.atlas17 .chips button:nth-child(3)');assert 'گجت' in p.inner_text('.atlas17')
 p.evaluate("section=0;go('stats')")
 assert p.locator('.themes15 button').count()==20
 p.click('.themes15 button:last-child')
 assert p.locator('.skin19').count()==1 and p.evaluate("read('theme15',0)===19")
 assert p.evaluate("async()=>{const imgs=cardArt17.map(src=>{let i=new Image();i.src=src;return i});await Promise.all(imgs.map(i=>i.decode()));return imgs.every(i=>i.naturalWidth>200)&&new Set(cardArt17).size===20}")
 snap('all themes')
 p.evaluate("go('settings')")
 p.click('button[onclick*="motionCheck17"]')
 assert p.evaluate("!motionOn17()")
 p.evaluate("celebrate17('test')");assert p.locator('#celebrate17').count()==0
 p.click('button[onclick*="motionCheck17"]')
 p.emulate_media(reduced_motion='reduce')
 assert p.evaluate("!motionOn17()")
 p.emulate_media(reduced_motion='no-preference')
 p.evaluate("celebrate17('test')");assert p.locator('#celebrate17').count()==1
 assert not errors,errors
 print('Offline encyclopedia, map filters, 20 themes, reduced motion OK')
 b.close()
