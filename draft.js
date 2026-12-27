const mapData=MAPJSON
let currentMap=4,roles13=Array(12).fill(''),ownedOnly=false
const mapsFor=()=>mapData.map((x,i)=>({...x,i})).filter(x=>x.mode.replace(/-/g,'').includes(bcPlans[bcMode][1]))
function draft13(){
 let maps=mapsFor(),meta=maps.find(m=>m.i===currentMap),known=new Set((mine?.brawlers||[]).map(x=>x.name.toUpperCase()))
 let h='<div class="bcPair">'+bcSelector('مود',bcPlans.map(x=>x[0]),bcMode,"bcMode=+this.value;currentMap=mapsFor()[0]?.i??-1")+bcSelector('زمین',bcTerrain.map(x=>x[0]),bcMap,'bcMap=+this.value')+'</div>'
 h+=bcSelector('نقشه',['سایر نقشه‌ها',...maps.map(m=>m.map+(bcMode===6?' · '+m.mode.split('-')[0]:''))],maps.findIndex(m=>m.i===currentMap)+1,'currentMap=mapsFor()[this.value-1]?.i??-1')
 h+=meta?'<small>برد و استفاده در این مپ · داده ذخیره‌شده ۲۵ دسامبر ۲۰۲۶</small>':'<small>برای این مپ آمار نداریم. پیشنهادها بر اساس نقش و زمین‌اند.</small>'
 h+=metaInfo(meta)
 h+='<div class="row"><h3>انتخاب‌های درفت</h3><button onclick="roles13.fill(\'\');render()">پاک کردن</button></div>'
 for(let [label,start,len] of (bcMode===6?[['انتخاب من',0,1]]:[['تیم ما',0,3],['حریف',3,3],['بن‌ها',6,6]])){
 h+='<small>'+label+'</small><div class="slot r'+start+'">'
 for(let k=start;k<start+len;k++){
 h+='<button onclick="openPick('+k+')">'+(roles13[k]?face(roles13[k])+'<bdi>'+esc(roles13[k])+'</bdi>':'<em>＋</em> آزاد')+'</button>' 
 }h+='</div>'
 }
 let our=roles13.slice(0,bcMode===6?1:3).filter(Boolean),enemies=roles13.slice(3,bcMode===6?3:6).filter(Boolean)
 let role=n=>bcRoster[n][1],stats=n=>blend13(meta,n),pool=bcNames.filter(n=>!roles13.slice(0,bcMode===6?1:12).includes(n))
 function rank(n,team){
 let [w,u]=stats(n)||[50,0],vs=enemies.filter(x=>bcRoles[role(x)].slice(2,4).includes(n)),terrain=bcTerrain[bcMap][1].split(' ').includes(n),balanced=!team.some(t=>role(t)===role(n)),onMode=bcPlans[bcMode][2].split(' ').includes(n),weak=enemies.filter(x=>bcRoles[role(n)].slice(2,4).includes(x))
 return {n,w,u,score:(w-50)*Math.min(1,u/0.4)+vs.length*5-weak.length*5+(terrain?4:0)+(balanced?2:-4)+(onMode?2:0)+(known.has(n.toUpperCase())?1:0),why:[vs.length?'کانتر نقش '+vs.join(' و '):'',terrain?'مناسب این زمین':'',balanced&&team.length?'تکمیل نقش تیم':'',onMode?'مناسب مود':'',known.has(n.toUpperCase())?'از برترین‌های تو':'',weak.length?'احتیاط مقابل '+weak.join(' و '):''].filter(Boolean).join(' · ')}
 }
 let sorted=team=>pool.filter(n=>!team.includes(n)).map(n=>rank(n,team)).sort((a,b)=>b.score-a.score||a.n.localeCompare(b.n))
 let top=sorted(our),combo=[...our]
 while(combo.length<(bcMode===6?1:3))combo.push(sorted(combo)[0].n)
 let ban=top.filter(x=>!combo.includes(x.n)).sort((a,b)=>((stats(b.n)?.[2]||0)+b.score)-((stats(a.n)?.[2]||0)+a.score))[0]
 h+='<button class="full lime" onclick="document.getElementById(\'rec13\').scrollIntoView()">دیدن پیشنهادها ↓</button><div id="rec13"></div>'
 h+='<h3>ترکیب پیشنهادی</h3><div class="bcPicks">'+combo.map(bcPick).join('')+'</div><p>'+bcPlans[bcMode][3]+'</p>'
 if(bcMode!==6)h+='<div class="row"><small>پیشنهاد بن</small><bdi>'+esc(ban.n)+'</bdi></div>'
 if(our.length===(bcMode===6?1:3))return h+'<small>ترکیب کامل است. برای تعویض روی براولر بزن.</small>';h+='<h3>گزینه‌های انتخاب بعدی</h3><small>درصدها برای خود براولر روی این نقشه‌اند و احتمال برد تیم نیستند.</small>'
 return h+top.slice(0,5).map(x=>'<div class="metaChoice"><button class="lime" onclick="pickSlot=roles13.indexOf(&quot;&quot;);setPick('+bcNames.indexOf(x.n)+')">＋ تیم ما</button><div class="row">'+face(x.n)+'<bdi>'+esc(x.n)+'</bdi><span class="win">'+(stats(x.n)?fa(x.w)+'٪ برد':'')+'</span></div><p>'+bcRoles[role(x.n)][0]+' · '+bcRoles[role(x.n)][1]+'</p><small>'+esc(x.why||'عملکرد روی نقشه و تناسب با نقش')+'</small>'+(stats(x.n)?'<small>'+(stats(x.n)[3]?'نمونه براولینو · '+fa(stats(x.n)[3])+' حضور · ':'آرشیو · ')+'سهم استفاده '+fa(x.u)+'٪</small>':'')+'</div>').join('')+(meta?'<a href="'+meta.source+'">آمار مپ در Brawl Time Ninja ↗</a>':'')+'<details><summary>تمرین با Power League Prodigy</summary><a href="https://powerleagueprodigy.com/plprodigy">شبیه‌ساز پیک و بن ↗</a><a href="https://powerleagueprodigy.com/draftboard">تخته تاکتیکی ↗</a></details><small>ترتیب پیشنهادها ترکیبی از عملکرد مپ، نقش، حریف، زمین و براولرهای برتر توست. کانترها تخمینی‌اند.</small>'
}
let pickSlot=-1
let pickerMode='draft'
function openPick(i,mode='draft'){
 closePick();pickSlot=i;pickerMode=mode
 let box=document.createElement('div')
 box.setAttribute('role','dialog');box.setAttribute('aria-label','انتخاب براولر');box.id='picker';box.onclick=e=>{if(e.target===box)closePick()}
 box.innerHTML='<div class="sheet"><div class="row"><b>انتخاب براولر</b><button onclick="closePick()">بستن</button></div><input dir="ltr" aria-label="جستجوی براولر" id="query13" oninput="filter13(this.value)" placeholder="نام براولر"><select id="role14" aria-label="نقش" onchange="filter13(document.getElementById(&quot;query13&quot;).value)"><option value="">همه نقش‌ها</option>'+Object.keys(bcRoles).map(k=>'<option value="'+k+'">'+bcRoles[k][0]+'</option>').join('')+'</select><div id="grid13"></div></div>'
 document.body.appendChild(box);document.body.style.overflow='hidden';filter13('')
}
function closePick(){$('picker')?.remove();document.body.style.overflow='';pickSlot=-1;pickerMode='draft'}
function filter13(q){
 let blocked=pickerMode==='favorite'?[]:roles13.slice(0,bcMode===6?1:12)
 let names=bcNames.filter(n=>!blocked.includes(n)&&n.toLowerCase().includes(q.toLowerCase().trim()))
 if($('role14').value)names=names.filter(n=>bcRoster[n][1]===$('role14').value)
 $('grid13').scrollTop=0
 let m=mapData[currentMap]
 if(m&&pickerMode==='draft')names.sort((a,b)=>(m.stats[b]?.[0]||0)-(m.stats[a]?.[0]||0))
 $('grid13').innerHTML=('<button onclick="setPick(-1)">پاک کردن</button>')+(names.length?'':'<small>نتیجه‌ای نیست</small>')+names.map(n=>'<button onclick="setPick('+bcNames.indexOf(n)+')">'+face(n)+'<small>'+esc(n)+'</small></button>').join('')
}
function setPick(i){
 if(pickerMode==='favorite'){
  save('fav15:'+cardPlayer.tag,bcNames[i]||'');playFx('gem');closePick();redrawCard();return
 }
 if(pickSlot<0||i>=0&&roles13.slice(0,bcMode===6?1:12).includes(bcNames[i]))return;playFx('tap');roles13[pickSlot]=bcNames[i]||'';closePick();render()}
