const roomRE=/^X[A-Z0-9]{5,11}$/
function roomCode(s){
 let t=s.trim()
 if(!t)return ''
 if(roomRE.test(t.toUpperCase()))return t.toUpperCase()
 let links=t.match(/https?:\/\/[^\s]+/gi)
 if(!links||links.length!==1)return null
 let m=links[0].match(/^https:\/\/link\.brawlstars\.com\/invite\/gameroom\/[a-z]{2}(?:[-_][a-z]{2})?\/?\?tag=(X[A-Z0-9]{5,11})$/i)
 return m?m[1].toUpperCase():null
}
function lobby(r){return roomRE.test(r)?`<div class="room"><a href="https://link.brawlstars.com/invite/gameroom/en?tag=${r}">${ico('gamepad-2')} ورود به لابی</a><button dir="ltr" onclick="copyRoom('${r}')">${r} ⧉</button></div>`:''}
function copyRoom(r){let n=document.createElement('textarea');n.value=r;n.style.position='fixed';n.style.top='0';document.body.appendChild(n);n.select();let ok=document.execCommand('copy');n.remove();msg(ok?'کد تیم کپی شد':r)}
function lobbyForm(){return '<label>دعوت به لابی (اختیاری)<input id="room" dir="ltr" maxlength="500" placeholder="X…  /  https://link.brawlstars.com/…" oninput="roomHint(this)"></label><small id="roomHint">کد تیم یا پیام دعوت بازی را بچسبان. کد عمومی می‌شود.</small>'}
function roomHint(el){let code=roomCode(el.value);$('roomHint').textContent=code===null?'فقط لینک رسمی لابی یا کد تیم با X پذیرفته می‌شود.':code?'قالب درست است · '+code+' · اعتبار لابی داخل بازی بررسی می‌شود.':'اختیاری'}
function passport(v){
 if(!v?.tag)return ''
 let best=v.brawlers?.[0],name=best?.name||'',hero=face(name)
 return `<section class="passport"><div class="row"><div class="grow"><small dir="ltr">${esc(v.tag)}</small><h2><bdi>${esc(v.name)}</bdi></h2><span dir="auto">${esc(v.club||'بدون کلن')}</span></div><div class="star">${hero||'<img class="avatar" src="'+pics[1]+'" alt="">'}<small dir="ltr">${esc(name)}</small></div></div><div class="nums">${statbox(v.cups,'کاپ')+statbox(v.peak,'رکورد')+statbox(v.wins,'برد ۳×۳')}</div><div class="lineup">${(v.brawlers||[]).map(b=>'<div>'+face(b.name)+'<small>'+fa(b.cups)+'</small></div>').join('')}</div></section>`
}
let cups=[],cupId='',arenaState='در حال دریافت…',working=false,league=false
function arenaOpen(){go('arena');arena()}
async function arena(cmd='list',args={}){
 if(working)return
 let c=cups.find(t=>t.id===cupId)
 working=true
 try{
 if(!url)throw Error('برای شرکت به سرور وصل شو')
 let v=await(await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+L['token:'+url],'Content-Type':'application/json'},body:JSON.stringify({op:'arena',id:cupId,p:{cmd,rev:c?.rev,...args}}),signal:AbortSignal.timeout?.(14000)})).json()
 if(!v.cups)throw Error(v.error==='دسترسی ندارید'?'مسابقات به Worker ۱.۳ نیاز دارد.':v.error||'خطای سرور')
 cups=v.cups;arenaState=''
 if(cmd==='create')cupId=cups.find(x=>x.host)?.id||''
 if(cmd==='close')cupId=''
 if(page==='arena')render()
 }catch(e){arenaState=reason(e);msg(arenaState);if(page==='arena'&&!cups.length)render()}finally{working=false}
}
function arenaView(){
 let c=cups.find(t=>t.id===cupId)
 let html='<div class="row"><h2>جام براولینو</h2><button class="small" onclick="arena()">تازه‌سازی</button></div>'
 if(!c){
 html+='<div class="chips"><button class="'+(!league?'on':'')+'" onclick="league=false;render()">جام‌های حذفی</button><button class="'+(league?'on':'')+'" onclick="league=true;render()">لیگ ۷ روزه</button></div>'
 if(league){
 let scores={}
 for(let x of cups)for(let g of x.games)if(g.time>Date.now()-604800000){let t=x.teams[g.winner];scores[t.tag]=(scores[t.tag]||0)+1}
 return html+'<p>هر برد تأییدشده در جام‌های موجود یک امتیاز برای تگ کاپیتان دارد.</p>'+(Object.entries(scores).sort((a,b)=>b[1]-a[1]).map(([tag,n],i)=>'<div class="card row"><b>'+(['🥇','🥈','🥉'][i]||fa(i+1))+ '</b><bdi>'+esc(tag)+'</bdi>'+fa(n)+' برد</div>').join('')||'هنوز بردی ثبت نشده.')
 }
 return html+'<p class="muted">ورود رایگان · ۴ تیم · مهلت هر جام ۱۴ روز</p>'+cups.map((x,i)=>`<button class="card full row" onclick="cupId=cups[${i}].id;render()"><b>${esc(x.name)}</b><small>${x.games[2].winner!=null?'پایان‌یافته':fa(x.teams.length)+' از ۴ تیم'} ‹</small></button>`).join('')+(cups.length?'':esc(arenaState||'اولین جام را بساز.'))+'<div class="card gap"><label>نام جام عمومی<input id="cupName" maxlength="24"></label><button class="full lime" onclick="arena(\'create\',{cup:$(\'cupName\').value.trim()})">ساخت جام</button><small>هر دستگاه یک جام فعال دارد. میزبان اختلاف نتیجه را داوری می‌کند.</small></div>'
 }
 html+='<button onclick="cupId=\'\';render()">همه جام‌ها</button><h2>'+esc(c.name)+'</h2>'+c.teams.map(t=>'<div class="row"><b>'+esc(t.name)+(t.mine?' · من':'')+'</b><bdi>'+esc(t.tag)+'</bdi></div>').join('')
 if(c.teams.length<4)html+=c.teams.some(t=>t.mine)?'<button class="full" onclick="arena(\'leave\')">انصراف</button>':profile.tag?`<div class="card gap"><label>نام تیم<input maxlength="24" id="teamName"></label><small>تگ عمومی کاپیتان · <bdi>${esc(profile.tag)}</bdi></small><button class="full lime" onclick="arena('join',{team:$('teamName').value.trim(),tag:profile.tag})">ثبت تیم</button></div>`:'<button class="full" onclick="go(\'profile\')">اول پروفایل بساز</button>'
 else c.games.forEach((g,i)=>{
 let pair=i===2?[c.games[0].winner,c.games[1].winner]:[i*2,i*2+1]
 if(!pair.every(Number.isInteger))return
 let ix=pair.find(x=>c.teams[x].mine),both=pair.every(x=>g.votes?.[x]!=null)
 html+='<article class="card gap"><small>'+(i===2?'فینال':'نیمه‌نهایی '+fa(i+1))+'</small><h3>'+pair.map(x=>esc(c.teams[x].name)).join(' × ')+'</h3>'
 if(g.winner!=null)html+='<b class="win">'+(i===2?'🏆 قهرمان':'برنده')+' · '+esc(c.teams[g.winner].name)+'</b>'
 else{
 html+=lobby(g.room)
 if(ix!=null)html+=`<input id="r${i}" placeholder="کد یا لینک عمومی لابی"><button onclick="postRoom(${i})">ثبت دعوت</button><p>برنده را انتخاب کن. هر دو کاپیتان باید نتیجه را تأیید کنند.</p>`+pair.map(x=>`<button class="${g.votes?.[ix]===x?'on':''}" onclick="arena('vote',{slot:${i},win:${x}})">${esc(c.teams[x].name)}</button>`).join(' ')
 if(both&&c.host)html+='<p>اختلاف نتیجه؛ رأی نهایی میزبان</p>'+pair.map(x=>`<button onclick="arena('decide',{slot:${i},win:${x}})">${esc(c.teams[x].name)}</button>`).join(' ')
 }
 html+='</article>'
 })
 return html+(c.host?'<details><summary>مدیریت جام</summary><p>حذف جام امتیازهای آن را نیز پاک می‌کند.</p><button class="danger" onclick="arena(\'close\')">حذف قطعی جام</button></details>':'')
}
function postRoom(slot){let room=roomCode($('r'+slot).value);if(!room)return msg('کد لابی معتبر وارد کن');arena('room',{slot,room})}
function challenge13(){
 if(!mine||!url)return ''
 let stamp=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tehran'}).format(Date.now()),k='challenge13'+mine.tag
 let a=read(k,{})
 if(a.day!==stamp){
 if(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tehran'}).format(mine.saved)!==stamp)return ''
 a={day:stamp,start:mine.cups};save(k,a)
 }
 let n=Math.max(0,mine.cups-a.start)
 return '<div class="card day"><div class="row"><b>چالش روز · ۳۰ کاپ</b><span class="win">'+(n>=30?'🏅 انجام شد':fa(n)+' از ۳۰')+'</span></div><progress max="30" value="'+n+'"></progress><small>از اولین ثبت امروز روی این گوشی · '+(n>=30?'به هدفت رسیدی!':'با تازه‌سازی پروفایل به‌روز می‌شود.')+'</small></div>'
}
