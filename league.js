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
let modernArena=false,cups=[],cupId='',arenaState='در حال دریافت…',working=false,league=false
function arenaOpen(){go('arena');arena()}
async function arena(cmd='list',args={}){
 if(working)return
 let c=cups.find(t=>t.id===cupId)
 working=true
 try{
 if(!url)throw Error('برای شرکت به سرور وصل شو')
 let v=await(await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+L['token:'+url],'Content-Type':'application/json'},body:JSON.stringify({op:'arena',id:cupId,p:{arenaVersion:2,cmd,rev:c?.rev,...args}}),signal:AbortSignal.timeout?.(14000)})).json()
 if(!v.cups)throw Error(v.error==='دسترسی ندارید'?'مسابقات به Worker ۱.۳ نیاز دارد.':v.error||'خطای سرور')
 modernArena=v.arenaVersion===2;cups=v.cups;arenaState=''
 if(cmd==='create')cupId=cups.find(x=>x.creator??x.host)?.id||''
 if(cmd==='close')cupId=''
 if(page==='arena'){
  render()
  const updated=cups.find(t=>t.id===cupId)
  if(['vote','decide'].includes(cmd)&&updated?.games[args.slot]?.winner!=null){
   playFx(args.slot===updated.games.length-1?'crowd':'steel');
   if(args.slot===updated.games.length-1&&c?.games[args.slot]?.winner==null)celebrate17('قهرمان مشخص شد!')
  }
  else if(['create','join','vote','room'].includes(cmd))playFx('spark')
 }
 }catch(e){arenaState=reason(e);msg(arenaState);if(page==='arena'&&!cups.length)render()}finally{working=false}
}
function arenaView(){
 let c=cups.find(t=>t.id===cupId)
 let html='<div class="row"><h2>جام براولینو</h2><button class="small" onclick="arena()">تازه‌سازی</button></div>'
 if(!c){
 treeOpen=false
 html+='<div class="chips"><button class="'+(!league?'on':'')+'" onclick="league=false;render()">جام‌های حذفی</button><button class="'+(league?'on':'')+'" onclick="league=true;render()">لیگ ۷ روزه</button></div>'
 if(league){
 let scores={}
 for(let x of cups)for(let g of x.games)if(g.time>Date.now()-604800000){let t=x.teams[g.winner];scores[t.tag]=(scores[t.tag]||0)+1}
 return html+'<p>هر برد تأییدشده در جام‌های موجود یک امتیاز برای تگ کاپیتان دارد.</p>'+(Object.entries(scores).sort((a,b)=>b[1]-a[1]).map(([tag,n],i)=>'<div class="card row"><b>'+(['🥇','🥈','🥉'][i]||fa(i+1))+ '</b><bdi>'+esc(tag)+'</bdi>'+fa(n)+' برد</div>').join('')||'هنوز بردی ثبت نشده.')
 }
 return html+'<p class="muted">ورود رایگان · حذفی · مهلت هر جام ۱۴ روز</p>'+cups.map((x,i)=>`<button class="card full row" onclick="cupId=cups[${i}].id;render()"><b>${esc(x.name)}</b><small>${x.games[x.games.length-1].winner!=null?'پایان‌یافته':fa(x.teams.length)+' از '+fa(x.capacity||4)+(x.solo?' نفر':' تیم')} ‹</small></button>`).join('')+(cups.length?'':esc(arenaState||'اولین جام را بساز.'))+cupForm()
 }
 const n=c.capacity||4, me=c.staff?.find(x=>x.mine), manager=c.host||me?.admin
 if(treeOpen)return html+cupTree(c)
 html+='<button id="treeLink" class="full lime" onclick="toggleTree(true)">نمایش براکت جام</button>'
 html+='<button onclick="cupId=\'\';render()">همه جام‌ها</button><h2>'+esc(c.name)+'</h2>'+c.teams.map(t=>'<div class="row"><b>'+esc(t.name)+(t.mine?' · من':'')+'</b><bdi>'+esc(t.tag)+'</bdi></div>').join('')
 html+=staffPanel(c,me)
 if(c.teams.length<n)html+=c.teams.some(t=>t.mine)?'<button class="full" onclick="arena(\'leave\')">انصراف</button>':profile.tag?`<div class="card gap"><label>${c.solo?'نام بازیکن':'نام تیم'}<input maxlength="24" id="teamName"></label><small>تگ عمومی · <bdi>${esc(profile.tag)}</bdi></small><button class="full lime" onclick="arena('join',{team:$('teamName').value.trim(),tag:profile.tag})">${c.solo?'ثبت‌نام':'ثبت تیم'}</button></div>`:'<button class="full" onclick="go(\'profile\')">اول پروفایل بساز</button>'
 else c.games.forEach((g,i)=>{
 let pair=gamePair(c,i), judge=c.staff?.find(x=>x.id===g.judge)
 let official=manager||judge?.mine
 if(!pair.every(Number.isInteger))return
 let ix=pair.find(x=>c.teams[x].mine),both=pair.every(x=>g.votes?.[x]!=null)
 html+='<article class="card gap"><small>'+gameTitle(n,i)+'</small><h3>'+pair.map(x=>esc(c.teams[x].name)).join(' × ')+'</h3>'
 if(g.winner!=null)html+='<b class="win">'+(i===n-2?'🏆 قهرمان':'برنده')+' · '+esc(c.teams[g.winner].name)+'</b>'
 else{
 html+=judgePanel(c,i,judge)+lobby(g.room)
 if(ix!=null||official)html+=`<input id="r${i}" placeholder="کد یا لینک عمومی لابی"><button onclick="postRoom(${i})">ثبت دعوت</button>`
 if(ix!=null)html+=`<p>برنده را انتخاب کن. هر دو طرف باید نتیجه را تأیید کنند.</p>`+pair.map(x=>`<button class="${g.votes?.[ix]===x?'on':''}" onclick="arena('vote',{slot:${i},win:${x}})">${esc(c.teams[x].name)}</button>`).join(' ')
 if(both&&official)html+='<p>اختلاف نتیجه؛ رأی نهایی</p>'+pair.map(x=>`<button onclick="arena('decide',{slot:${i},win:${x}})">${esc(c.teams[x].name)}</button>`).join(' ')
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
