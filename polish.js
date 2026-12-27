const badges=RANKPACK
const tiers=['BRONZE','SILVER','GOLD','DIAMOND','MYTHIC','LEGENDARY','MASTERS'].flatMap(x=>['I','II','III'].map(n=>x+' '+n)).concat('PRO')
function rankIndex(v,best=false){
 let n=v?.[best?'bestRank':'rank'],s=v?.[best?'bestRankName':'rankName']
 let i=s?tiers.indexOf(String(s).toUpperCase().replaceAll('_',' ').replace(/^MASTER /,'MASTERS ')):Number(n)-1
 return Number.isInteger(i)&&tiers[i]?i:-1
}
function badge(v,best=false){
 let i=rankIndex(v,best),s=v?.[best?'bestRankName':'rankName']
 if(!badges[i])return s?esc(s):''
 return '<img class="tier14" src="'+badges[i]+'" alt="'+tiers[i]+'" title="'+tiers[i]+'">'
}
let cardPlayer
function passport(v){
 cardPlayer=v
 const medals=medals15(v)
 const theme=chosenTheme17(),fav=read('fav15:'+v.tag,'')

 const top=v.brawlers?.[0]
 const icon=Number(v.icon?.id??v.icon)
 const avatar=Number.isSafeInteger(icon)&&icon>0?'<img class="player15" alt="آواتار داخل بازی" src="https://cdn.brawlify.com/profile-icons/regular/'+icon+'.png" onload="this.nextElementSibling.hidden=true" onerror="this.hidden=true;this.nextElementSibling.hidden=false">':''
 let val=n=>Number.isFinite(n)?fa(n):'—'
 const tile=(key,title,n)=>'<div>'+gameIcon(key)+'<span><small>'+title+'</small><strong>'+val(n)+'</strong></span></div>'
 const level=b=>'<div>'+(badge(v,b)||ico('shield'))+'<span><small>'+(b?'رکورد رنکد':'رنکد فعلی')+'</small><strong>'+val(b?v.bestElo:v.elo)+'</strong></span></div>'
 return `<div id="battle15">
 <div class="cardHead15"><b>بتل کارت</b><button onclick="copyStats()">کپی آمار</button></div>

 <section class="pass14 skin${theme}" style="${themeStyle17(theme)}">
 <div class="mark15"><img src="BRANDIMAGE" alt=""> BRAWLINO</div>
 <div class="identity14"><div><bdi>${esc(v.name)}</bdi><small dir="ltr">${esc(v.tag)}</small></div></div>
 <div class="hero14"><div class="portrait15">${avatar}<span ${avatar?'hidden':''}>${ico('user-round')}<small>آواتار در دسترس نیست</small></span></div>
 <div class="stack14">${tile('trophy','کاپ',v.cups)+tile('trophy','بیشترین کاپ',v.peak)+tile('prestige','پرستیژ',v.prestige)+tile('Unlocked','براولرها',v.count)}</div>
 ${top?'<div class="main14">'+face(top.name)+'<span><small>براولر برتر</small><bdi>'+esc(top.name)+'</bdi><small>'+ico('trophy')+val(top.cups)+'</small></span></div>':''}</div>
 <div class="wins14">${tile('3v3','برد ۳×۳',v.wins)+tile('48000009','دونفره',v.duo)+tile('48000006','انفرادی',v.solo)}</div>
 <div class="levels14">${level(false)+level(true)}</div>
 ${fav?`<div class="fav15">${face(fav)} براولر محبوب <bdi>${esc(fav)}</bdi></div>`:''}
 ${medals.strip}
 <small>${esc(v.club||'بدون کلن')}${v.elo==null||v.bestElo==null?' · خط تیره یعنی داده نرسیده':''}</small></section>
 <a id="save15" href="brawlino://save-card">ذخیره تصویر کارت (PNG)</a>
 ${themePanel17(theme)}
 <button class="full" onclick="openPick(0,'favorite')">${fav?'تغییر':'انتخاب'} براولر محبوب</button>${medals.panel}</div>`
}
const waiting14=new Map(),memory14=new Map()
let iranTime=0,search14=0,sortElo=false
async function stats14(op,id,force=false){
 const key='cache14:'+url+op+(id||''),disk=['roster','iran'].includes(op)
 const old=disk?read(key,null):memory14.get(key)
 if(!force&&old&&Date.now()<old.until)return old.data
 if(waiting14.has(key))return waiting14.get(key)
 const job=(async()=>{
 try{
 let r=await (await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+L['token:'+url],'Content-Type':'application/json'},body:JSON.stringify({op,id}),signal:AbortSignal.timeout?.(21000)})).json()
 if(r.error){if(old&&disk&&/آمار بازی|تعداد درخواست/.test(r.error))throw Error();return r}
 if(op==='roster'&&!Array.isArray(r.list)||op==='iran'&&!Array.isArray(r.items))throw Error()
 const row={data:r,until:Date.now()+(r.stale?60000:({iran:600000,roster:86400000}[op]||180000))}
 if(disk){try{save(key,row)}catch{}}else{if(memory14.size>60)memory14.clear();memory14.set(key,row)}
 return r
 }catch(e){if(disk&&old&&Date.now()-old.until<86400000)return {...old.data,stale:true};throw e}
 })()
 waiting14.set(key,job)
 try{return await job}finally{waiting14.delete(key)}
}
function faceId(n){return n&&bcRoster[bcNames.find(t=>t.toUpperCase()===n.toUpperCase())]?.[0]}
function face(n){let id=faceId(n);return id?'<img class="avatar" alt="" src="'+(faces[id]||'https://cdn.brawlify.com/brawlers/borderless/'+id+'.png')+'" onerror="this.remove()">':''}
async function roster14(){
 if(!url)return
 try{
 let row=await stats14('roster')
 if(!Array.isArray(row.list))return
 bcRoles.Unknown=['تازه','هنوز راهنمای نقش ندارد','','']
 for(let [id,name,role,g,s] of row.list){
 if(!Number.isInteger(id)||typeof name!=='string'||!name.trim()||name.length>40||/[<>&"]/.test(name)||name in Object.prototype||!Array.isArray(g)||!Array.isArray(s))continue
 let key=bcNames.find(n=>bcRoster[n][0]===id)
 if(!key&&!bcRoster[name])bcNames.push(name)
 bcRoster[key||name]=[id,Object.hasOwn(bcRoles,role)?role:'Unknown',g,s]
 }
 if(pickSlot!==-1)filter13($('query13').value)
 else if(page==='coach')render()
 }catch{}
}
