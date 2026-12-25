const icons=ICONPACK, art=ARTPACK,gameIcon=k=>'<img class="game15" alt="" src="'+art[k]+'">',ico=k=>k==='trophy'?gameIcon(k):icons[k]||''
let mine=read('mine12',null),rival=null,loadingStats=false,online=null
function head(){
$('status').innerHTML=profile.tag?ico('trophy')+' '+fa(profile.cups):ico('user-round')+' پروفایل'
$('status').setAttribute('aria-label','پروفایل من')
}
function intro(team){
return `<section class="banner"><img src="${art[team?'spike':'11']}" alt=""><div><small>${team?'هم‌تیمی‌یاب':'کلن‌های ایرانی'}</small><h2>${team?'یه تیم بساز!':'کلنت رو معرفی کن'}</h2><button class="lime" onclick="go('new')">${ico('plus')}${team?'ثبت درخواست':'ثبت کلن'}</button></div></section>
${team&&!profile.tag?'<button class="quick" onclick="go(\'profile\')">'+ico('gamepad-2')+'<span>فقط تگت رو وارد کن<small>نام، کاپ و کلن از بازی دریافت می‌شوند</small></span>'+ico('chevron-left')+'</button>':''}
${team&&profile.tag?summary():''}
${team?`<div class="arenaLinks"><button onclick="arenaOpen()">${ico('trophy')} جام و لیگ</button><button onclick="bcState=1;go('coach')">${ico('swords')} درفت</button><button onclick="bcState=3;go('coach')">${ico('layout-grid')} ابزارها</button></div>`:''}
<div class="row gap"><h3>${team?'آماده‌ی بازی':'کلن‌های عضوگیر'}</h3><button class="small" onclick="refresh()">${ico('refresh-cw')} تازه‌سازی</button></div>`
}
function summary(){
let m=mine?.tag===profile.tag?mine:null
return `<button class="quick" onclick="section=0;go('stats')">${badge(m)||ico('chart-no-axes-column')}<span><bdi>${esc(profile.name)}</bdi><small>${m?.elo!=null?fa(m.elo)+' رنکد · ':''}${ico('trophy')}${fa(profile.cups)} کاپ · ${esc(m?.club||'مسیر پیشرفت من')}</small></span>${ico('chevron-left')}</button>`
}
function fetchBox(club=false){
return `<div class="card"><label>تگ ${club?'کلن':'بازیکن'}<input id="apiTag" dir="ltr" maxlength="16" placeholder="#2PPY" value="${club?'':esc(profile.tag||'')}"></label><button type="button" class="full lime" onclick="fillGame(${club})">${ico('refresh-cw')} ${club?'دریافت نام و حداقل کاپ':'دریافت از بازی'}</button><small id="fetchNote">${club?'نیازمند سرور ۱.۲':'تگ را از بازی کپی کن. نتیجه نبردهای ۳×۳ بدون نام یا تگ در آمار هفتگی درفت به کار می‌رود.'}</small></div>`
}
async function requestPlayer(tag,op='player',force=false){
if(!url)throw Error('حالت آزمایشی فعال است')
if(!/^#[0289PYLQGRJCUV]{3,15}$/.test(tag))throw Error('تگ بازی را بررسی کن')
let r=await stats14(op,tag,force)
if(r.error)throw Error(op==='club'&&r.error==='دسترسی ندارید'?'کد Worker را به نسخه ۱.۲ ارتقا بده':r.error)
if(r.tag!==tag||typeof r.name!=='string'||!Number.isInteger(r.cups))throw Error('پاسخ بازی ناقص است')
return r
}
function remember(v){
mine={...v,v14:true,saved:Date.now()};save('mine12',mine)
profile={tag:v.tag,name:v.name,cups:v.cups};save('player',profile);record(profile);head()
}
function reason(e){return /[آ-ی]/.test(e.message)?e.message:'دریافت انجام نشد. اینترنت را بررسی کن.'}
async function fillGame(club){
let el=$('apiTag'),n=$('fetchNote'),id=tagOf(el.value)
if(loadingStats)return msg('در حال دریافت…')
loadingStats=true;n.textContent='در حال دریافت از بازی…'
try{
let v=await requestPlayer(id,club?'club':'player')
if(el!==$('apiTag')||tagOf(el.value)!==id)return
if(page==='profile'){remember(v);live=v;section=0;go('stats');msg('پروفایل ذخیره شد');return}
for(let k of ['name','tag','cups'])$(k).value=v[k]
$('manual').open=true
n.textContent=club?fa(v.members)+' عضو · '+fa(v.total||0)+' کاپ کل':'اطلاعات وارد شد. مود و هدف را انتخاب کن.'
}catch(e){n.textContent=reason(e)}finally{loadingStats=false}}
async function syncMe(force=false){
let tag=profile.tag
if(!tag||!url||!force&&(mine?.tag!==tag||mine.v14&&Date.now()-mine.saved<900000))return
try{let v=await requestPlayer(tag,'player',force);if(profile.tag!==tag||!url)return
remember(v);if(force){live=v;msg('اطلاعات به‌روز شد')}
if((page==='stats'&&section===0&&!$('target')?.matches(':focus'))||page===kind)render()
}catch(e){if(force)msg(reason(e))}}
function compareView(){
let p=mine?.tag===profile.tag?mine:null
if(!p)return '<button class="full lime" onclick="go(\'profile\')">اول پروفایل را از بازی دریافت کن</button>'
let h=`<label>تگ بازیکن دوم<input id="other" dir="ltr" value="${esc(rival?.tag||'')}" placeholder="#2PPY"></label><button class="lime full" onclick="compareNow()">مقایسه با من</button>`
if(!rival)return h
return h+'<div class="card"><div class="row"><bdi>'+esc(p.name)+'</bdi><small>در برابر</small><bdi>'+esc(rival.name)+'</bdi></div>'+Object.entries({elo:'رنکد',bestElo:'رکورد رنکد',cups:'کاپ',peak:'رکورد کاپ',wins:'برد تیمی',solo:'برد انفرادی',duo:'برد دونفره'}).map(([k,t])=>`<div class="row duel"><b class="${p[k]>rival[k]?'win':''}">${k==='elo'||k==='bestElo'?badge(p,k==='bestElo'):''}${p[k]==null?'—':fa(p[k])}</b><small>${t}</small><b class="${p[k]<rival[k]?'win':''}">${k==='elo'||k==='bestElo'?badge(rival,k==='bestElo'):''}${rival[k]==null?'—':fa(rival[k])}</b></div>`).join('')+'</div>'
}
async function compareNow(){
let id=tagOf($('other').value)
if(id===profile.tag)return msg('تگ بازیکن دیگری را وارد کن')
msg('در حال مقایسه…')
try{rival=await requestPlayer(id);if(page==='stats'&&section===3)render();msg('مقایسه آماده شد')}catch(e){msg(reason(e))}}
function showPlayer(tag){section=1;go('stats');$('searchTag').value=tag;lookup('player')}
function recap(v){
let a=v.matches.filter(x=>['victory','defeat','draw'].includes(x.result)),w=a.filter(x=>x.result==='victory').length
return '<div class="card"><b>عملکرد اخیر</b><p>'+ (a.length?fa(w)+' برد از '+fa(a.length)+' نبرد دارای نتیجه · '+fa(Math.round(w*100/a.length))+'٪ برد':'نتیجه تیمی در دسترس نیست')+'</p><small>آخرین دریافت روی گوشی · '+new Date(v.saved).toLocaleString('fa-IR')+'</small><button class="full" onclick="live=mine;section=1;render()">نبردها و براولرها</button></div>'
}
const faces=FACEPACK

