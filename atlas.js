const encyclopedia=ENCYCLOPACK
const rarity17={'Common':'معمولی','Rare':'کمیاب','Super Rare':'بسیار کمیاب','Epic':'حماسی','Mythic':'اسطوره‌ای','Legendary':'افسانه‌ای','Ultra Legendary':'فوق افسانه‌ای'}
const rarityColor17={'Common':'#b8c5d5','Rare':'#65df7e','Super Rare':'#6aaeff','Epic':'#c48afc','Mythic':'#fc8594','Legendary':'#ffd675','Ultra Legendary':'#ffbbee'}
const mode17={'brawl-ball':'براول بال','gem-grab':'جم‌گرَب','knockout':'ناک‌اوت','heist':'هایست','hot-zone':'هات زون','bounty':'بانتی','solo-showdown':'انفرادی','duo-showdown':'دونفره','trio-showdown':'سه‌نفره','wipeout':'وایپ‌اوت'}
let atlasTab=0,atlasRole='',atlasRarity='',atlasQuery='',atlasId=null,mapFilter='',mapId=-1
function openAtlas(tab=0){atlasTab=tab;atlasId=null;mapId=-1;go('atlas')}
function atlasView(){
 return `<section class="atlas17"><div class="atlasHero"><img src="BRANDIMAGE" alt=""><div><h2>دانشنامه براولینو</h2><small>آفلاین · آرشیو ۲۵ دسامبر ۲۰۲۶</small></div></div>
 <div class="chips">${['براولرها','نقشه‌ها','مفاهیم بازی'].map((t,i)=>`<button aria-pressed="${atlasTab===i}" class="${atlasTab===i?'on':''}" onclick="atlasTab=${i};atlasId=null;mapId=-1;render()">${t}</button>`).join('')}</div>
 ${atlasTab===0?brawlerAtlas():atlasTab===1?mapAtlas():generalAtlas()}</section>`
}
function brawlerAtlas(){
 if(atlasId!==null){
  const b=encyclopedia[atlasId]
  if(!b){atlasId=null;return brawlerAtlas()}
  const list=a=>a.length?a.map(n=>`<li dir="ltr">${esc(n)}</li>`).join(''):'<li>در آرشیو موجود نیست</li>'
  return `<button class="full" onclick="atlasId=null;render()">← فهرست براولرها</button><article class="atlasProfile" style="--rare:${rarityColor17[b.rarity]||'#ffc735'}">
  ${faces[atlasId]?'<img alt="" src="'+faces[atlasId]+'">':''}<h2 dir="ltr">${esc(b.name)}</h2><span>${esc(rarity17[b.rarity]||b.rarity)} · ${esc(bcRoles[b.role]?.[0]||b.role)}</span>
  <div class="card"><h3>گجت‌ها</h3><ul>${list(b.gadgets)}</ul></div><div class="card"><h3>استارپاورها</h3><ul>${list(b.powers)}</ul></div>
  <small>فقط اطلاعات ثبت‌شده در آرشیو. اعداد سلامتی، آسیب و تغییرات جدید در صفحه منبع.</small><a class="full toolLink17" href="https://brawlify.com/brawlers/${Number(atlasId)}">مشخصات به‌روز در Brawlify ↗</a></article>`
 }
 return `<div class="row"><b>${fa(Object.keys(encyclopedia).length)} براولر</b><a href="https://brawlify.com/brawlers">فهرست آنلاین ↗</a></div>
 <input id="atlasQ" aria-label="جستجوی براولر" placeholder="نام انگلیسی یا نقش فارسی" value="${esc(atlasQuery)}" oninput="atlasQuery=this.value;fillAtlas()">
 <div class="atlasFilters"><select aria-label="نقش" onchange="atlasRole=this.value;fillAtlas()"><option value="">همه نقش‌ها</option>${Object.keys(bcRoles).map(k=>`<option value="${k}" ${atlasRole===k?'selected':''}>${bcRoles[k][0]}</option>`).join('')}</select>
 <select aria-label="کمیابی" onchange="atlasRarity=this.value;fillAtlas()"><option value="">همه کمیابی‌ها</option>${Object.entries(rarity17).map(([k,v])=>`<option value="${k}" ${atlasRarity===k?'selected':''}>${v}</option>`).join('')}</select></div>
 <div id="atlasGrid">${atlasGrid()}</div>`
}
function atlasGrid(){
 const q=atlasQuery.trim().toLowerCase()
 const items=Object.entries(encyclopedia).filter(([,b])=>(!atlasRole||b.role===atlasRole)&&(!atlasRarity||b.rarity===atlasRarity)&&(!q||[b.name,b.role,bcRoles[b.role]?.[0],rarity17[b.rarity]].some(x=>x?.toLowerCase().includes(q)))).sort((a,b)=>a[1].name.localeCompare(b[1].name))
 return `<div class="atlasCount">${fa(items.length)} نتیجه</div><div class="atlasGrid17">${items.map(([id,b])=>`<button class="atlasTile17" onclick="atlasId=${Number(id)};render();scrollTo(0,0)" style="--rare:${rarityColor17[b.rarity]||'#ffc735'}">${faces[id]?'<img alt="" loading="lazy" src="'+faces[id]+'">':''}<bdi>${esc(b.name)}</bdi><small>${esc(rarity17[b.rarity]||b.rarity)}</small></button>`).join('')}</div>`
}
function fillAtlas(){if($('atlasGrid'))$('atlasGrid').innerHTML=atlasGrid()}
function mapAtlas(){
 if(mapId>=0){
  const m=mapData[mapId]
  if(!m){mapId=-1;return mapAtlas()}
  const rows=Object.entries(m.stats||{}).filter(([,a])=>Number.isFinite(a[0])&&Number.isFinite(a[1])).sort((a,b)=>b[1][1]-a[1][1]).slice(0,12)
  return `<button class="full" onclick="mapId=-1;render()">← فهرست نقشه‌ها</button><article class="mapHero17"><span>${esc(mode17[m.mode]||m.mode)}</span><h2 dir="ltr">${esc(m.map)}</h2></article><p>آمار آرشیوی · منبع Brawl Time Ninja. داده‌ها زنده نیستند و ترتیب فهرست براساس درصد استفاده است.</p><div class="mapTable17"><div class="row"><b>براولر</b><small>استفاده ٪ · برد ٪</small></div>${rows.map(([n,a])=>`<div class="row mapStat17">${face(n)}<bdi class="grow">${esc(n)}</bdi><span dir="ltr">${a[1].toFixed(2)} · ${a[0].toFixed(1)}</span></div>`).join('')}</div><a class="full toolLink17" href="${esc(m.source)}">آمار و جزئیات نقشه در منبع ↗</a>`
 }
 return toolLink(3)+`<label>مود<select onchange="mapFilter=this.value;render()"><option value="">همه نقشه‌ها</option>${[...new Set(mapData.map(m=>m.mode))].map(k=>`<option value="${esc(k)}" ${mapFilter===k?'selected':''}>${esc(mode17[k]||k)}</option>`).join('')}</select></label><small>آرشیو نقشه و آمار · ۲۵ دسامبر ۲۰۲۶</small><div class="mapGrid17">${mapData.map((m,i)=>({m,i})).filter(({m})=>!mapFilter||m.mode===mapFilter).map(({m,i})=>`<button class="mapTile17" onclick="mapId=${i};render();scrollTo(0,0)"><span>${esc(mode17[m.mode]||m.mode)}</span><bdi>${esc(m.map)}</bdi><small>آمار نقشه ←</small></button>`).join('')}</div>`
}
function generalAtlas(){
 const facts=[
 ['گجت','قابلیت ویژه براولر که در کنار حمله و سوپر فعال می‌شود. نام و تعداد گجت‌ها برای هر براولر در فهرست مشخص است.'],
 ['استارپاور','قابلیت قابل تجهیز براولر؛ اثر هر مورد را از صفحه جزئیات به‌روز بررسی کن.'],
 ['رنکد','حالت رقابتی بازی با رتبه‌ها و امتیاز جدا از شمار کاپ‌ها. جدول براولینو فقط تگ‌های ثبت‌شده را پوشش می‌دهد.'],
 ['درفت','مرحله انتخاب و بن براولرها پیش از مسابقه. پیک یعنی انتخاب، بن یعنی خارج کردن یک گزینه از انتخاب‌ها.'],
 ['مود و نقشه','مود قوانین مسابقه را تعیین می‌کند و نقشه چیدمان محیط را. چرخش امروز ممکن است با آرشیو متفاوت باشد.'],
 ['نرخ برد و استفاده','نرخ برد سهم پیروزی‌ها در نمونه داده است. نرخ استفاده سهم انتخاب‌های یک براولر است. این اعداد تضمین برد نیستند.']
 ]
 return facts.map(([h,t])=>`<section class="card"><h3>${h}</h3><p>${t}</p></section>`).join('')+toolLink(2)
}
function atlasBack(){if(atlasId!==null||mapId>=0){atlasId=null;mapId=-1;render();return true}return false}
