let treeOpen=false
function toggleTree(open){
 roundStart=0;treeOpen=open;render();scrollTo(0,0)
}
function cupTree(c){
 const n=c.capacity||4,f=c.games[n-2]
 function game(g,pair,title){
  const decided=Number.isInteger(g.winner)
  const votes=pair.filter(x=>Number.isInteger(x)&&Number.isInteger(g.votes?.[x])).length
  const state=decided?'نتیجه قطعی':c.teams.length<n?'در انتظار تکمیل ظرفیت':!pair.every(Number.isInteger)?'در انتظار صعود':votes===2?'در انتظار داوری':votes?'یک تأیید':'آماده بازی'
  return `<article><strong>${title}</strong>${pair.map((x,i)=>{
   const t=c.teams[x],win=decided&&x===g.winner
   return `<div class="${win?'won15':''}">${win?'✓ ':''}<bdi>${t?esc(t.name):Number.isInteger(x)?(c.solo?'نفر ':'تیم ')+fa(x+1):'برنده بازی '+fa(2*c.games.indexOf(g)-n+i+1)}</bdi>${t?.mine?' · من':''}</div>`
  }).join('')}<small>${state}</small></article>`
 }
 return `<h2>براکت · ${esc(c.name)}</h2><div class="chips rounds15">${rounds15(n).map(r=>`<button class="${r.start===roundStart?'on':''}" onclick="roundStart=${r.start};render()">${r.title}</button>`).join('')}</div>
 <section class="tree15">${roundView(c,game)}</section>
 <div class="crown15">🏆 ${Number.isInteger(f.winner)?'قهرمان · '+esc(c.teams[f.winner].name):'قهرمان هنوز مشخص نشده'}</div>
 <button class="full" onclick="toggleTree(false)">بازگشت به جام و ثبت نتیجه</button>`
}
function redrawCard(){
 $('battle15').outerHTML=passport(cardPlayer)
}
function copyStats(){
 const v=cardPlayer, fav=read('fav15:'+v.tag,'')
 const el=document.createElement('textarea')
 el.value=['BRAWLINO',v.name,v.tag,'کاپ '+(v.cups??'—'),'رکورد '+(v.peak??'—'),fav?'براولر محبوب '+fav:''].filter(Boolean).join('\n')
 document.body.append(el);el.select()
 const ok=document.execCommand('copy');el.remove()
 msg(ok?'آمار کپی شد':'کپی در این دستگاه در دسترس نیست')
}
let roundStart=0
function rounds15(n){
 const list=[]
 for(let count=n/2,start=0;count>=1;start+=count,count/=2)
  list.push({start,count,title:count===1?'فینال':count===2?'نیمه‌نهایی':count===4?'یک‌چهارم':fa(2*count)+' برتر'})
 return list
}
function gamePair(c,i){
 const base=2*i-(c.capacity||4)
 return base<0?[2*i,2*i+1]:[c.games[base].winner,c.games[base+1].winner]
}
function gameTitle(n,i){
 const r=rounds15(n).find(x=>i<x.start+x.count)
 return r.title+' · بازی '+fa(i+1)
}
function roundView(c,game){
 const n=c.capacity||4,r=rounds15(n).find(x=>x.start===roundStart)||rounds15(n)[0]
 const card=i=>game(c.games[i],gamePair(c,i),gameTitle(n,i))
 if(r.count===1)return '<aside class="last15">'+card(r.start)+'</aside>'
 let h=''
 for(let i=r.start;i<r.start+r.count;i+=2)
  h+='<div>'+card(i)+card(i+1)+'</div>'+card((n+i)/2)
 return h
}
function cupForm(){
 return `<div class="card gap"><label>نام جام عمومی<input id="cupName" maxlength="24"></label>
 ${modernArena?`<label>نوع جام<select id="format15"><option value="team">تیمی</option><option value="solo">فردی</option></select></label>
 <label>ظرفیت<select id="size15">${[4,8,16,32,64,128].map(n=>`<option value="${n}">${fa(n)}</option>`).join('')}</select></label>`:'<small>برای ظرفیت بیشتر از ۴ تیم و تعیین داور، سرور ۱.۵ لازم است.</small>'}
 <button class="full lime" onclick="arena('create',{cup:$('cupName').value.trim(),capacity:+$('size15')?.value||4,solo:$('format15')?.value==='solo'})">ساخت جام</button>
 <small>هر دستگاه یک جام فعال دارد. با تکمیل ظرفیت، بازی‌ها به ترتیب ثبت‌نام شروع می‌شوند.</small></div>`
}
function staffPanel(c,me){
 if(!modernArena)return ''
 const code=x=>esc(x.name)+' · <bdi>'+esc(x.id.slice(0,8))+'</bdi>'
 const rows=(c.staff||[]).map(x=>`<div class="card">${code(x)} ${x.admin?' · ادمین':''}${x.mine?' · من':''}
 ${c.creator?`<div><button onclick="arena('admin',{staffId:'${x.id}'})">${x.admin?'لغو ادمینی':'ادمین کن'}</button>
 <button onclick="arena('dismiss',{staffId:'${x.id}'})">حذف از عوامل</button></div>`:''}</div>`).join('')
 return `<details><summary id="staff16">عوامل جام و داوری</summary>${c.creator?'کد داوطلب را با خودش بررسی کن. ادمین می‌تواند لابی ثبت کند و اختلاف همه بازی‌ها را حل کند. داور هر بازی را پایین‌تر تعیین کن.':me?'کد کنار نامت را به سازنده بده.':`<input id="staffName" maxlength="24" placeholder="نام نمایشی"><button onclick="arena('apply',{name:$('staffName').value.trim()})">درخواست همکاری</button>`}${rows}</details>`
}
function judgePanel(c,i,judge){
 if(!c.creator||!c.staff?.length)return judge?'داور · '+esc(judge.name):''
 return `<label>داور بازی<select onchange="arena('ref',{slot:${i},staffId:this.value})"><option value="">بدون داور اختصاصی</option>${c.staff.map(x=>`<option value="${x.id}" ${x===judge?'selected':''}>${esc(x.name)} · ${x.id.slice(0,8)}</option>`).join('')}</select></label>`
}
function medals15(v){
 const goals=[
  ['کاپ‌گیر','رکورد کاپ',v.peak,10000],['فاتح جام','رکورد کاپ',v.peak,50000],
  ['هم‌تیمی حرفه‌ای','برد ۳×۳',v.wins,1000],['تک‌رو','برد انفرادی',v.solo,500],
  ['زوج طلایی','برد دونفره',v.duo,500],['کلکسیونر','براولر',v.count,75],
  ['ستاره رنکد','رکورد امتیاز رنکد',v.bestElo,7500],['پیشکسوت','پرستیژ',v.prestige,100]
 ]
 const earned=goals.filter(([, ,n,t])=>Number.isFinite(n)&&n>=t)
 return {
  earned:earned.map(([name])=>name),
  strip:earned.length?'<div class="medals15">'+earned.map(([name])=>'<span>'+['🏅','🏆','★','◆','✦','▣','✪','◇'][goals.findIndex(g=>g[0]===name)]+' '+name+'</span>').join('')+'</div>':'',
  panel:`<details class="goals15"><summary>نشان‌های براولینو · ${fa(earned.length)} از ${fa(goals.length)}</summary>
  <small>این نشان‌ها براساس آخرین آمار دریافتی محاسبه می‌شوند و رسمی نیستند.</small>
  ${goals.map(([name,label,n,t])=>`<div><b>${Number.isFinite(n)&&n>=t?'★ ':''}${name}</b> · ${label}
  <small>${Number.isFinite(n)?fa(n):'نامشخص'} از ${fa(t)}</small>
  ${Number.isFinite(n)?`<progress value="${Math.min(n,t)}" max="${t}"></progress>`:''}</div>`).join('')}</details>`
 }
}
function captureBounds(){
 const el=document.querySelector('#battle15 .pass14')
 if(!el)return null
 document.body.classList.add('taking15')
 const r=el.getBoundingClientRect()
 return [r.left,r.top,r.width,r.height,innerWidth]
}
