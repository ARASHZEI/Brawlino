async function sample(log,tag,q,db,now){
let rows=[]
for(let {event,battle:b,battleTime:time} of (log?.items||[]).slice(0,12)){
 if(!event?.map||!event.mode||b?.teams?.length!==2||b.type==='friendly'||!['victory','defeat'].includes(b.result)||!b.teams.every(t=>t.length===3&&t.every(x=>x.brawler?.name)))continue
 let t=Date.parse(String(time).replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)/,'$1-$2-$3T$4:$5:$6'))
 if(!Number.isFinite(t)||t>now||now-t>604800000)continue
 let ix=b.teams.findIndex(team=>team.some(x=>x.tag===tag))
 if(ix<0)continue
 let teams=b.teams.map(team=>team.map(x=>x.brawler.name).sort())
 if((ix===0)!==(b.result==='victory'))teams.reverse()
 let code=JSON.stringify(teams)
 rows.push(q('INSERT OR IGNORE INTO samples VALUES(?,?,?,?)',event.map,event.mode.toLowerCase(),t,code))
}
if(rows.length)await db.batch([...rows,q('DELETE FROM samples WHERE stamp<?',now-604800000)])
}
let ready=false
const pending=new Map(), limits=new Map()
const schema=["CREATE TABLE IF NOT EXISTS ladder16(owner TEXT PRIMARY KEY,tag TEXT NOT NULL,name TEXT NOT NULL,elo INTEGER NOT NULL,level INTEGER,stamp INTEGER NOT NULL);","CREATE TABLE IF NOT EXISTS snapshots(k TEXT PRIMARY KEY, ts INTEGER, body TEXT);","CREATE TABLE IF NOT EXISTS posts(id TEXT PRIMARY KEY, owner TEXT, body TEXT, expires INTEGER);", "CREATE INDEX IF NOT EXISTS recent ON posts(expires);", "CREATE UNIQUE INDEX IF NOT EXISTS pertype ON posts(owner,json_extract(body,'$.kind'));", "CREATE TABLE IF NOT EXISTS flags(id TEXT, reporter TEXT, PRIMARY KEY(id,reporter));", "CREATE TABLE IF NOT EXISTS bans(owner TEXT PRIMARY KEY);", "CREATE TABLE IF NOT EXISTS cups(id TEXT PRIMARY KEY,host TEXT UNIQUE,created INTEGER,rev INTEGER,body TEXT);", "CREATE INDEX IF NOT EXISTS cups_date ON cups(created);", "CREATE TABLE IF NOT EXISTS kudos(owner TEXT, voter TEXT,PRIMARY KEY(owner,voter));", "CREATE TABLE IF NOT EXISTS samples(map TEXT,mode TEXT,stamp INTEGER,teams TEXT,PRIMARY KEY(map,mode,stamp,teams));", "CREATE INDEX IF NOT EXISTS samples_age ON samples(stamp);"]
export default {async fetch(req,e,ctx){
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type,Authorization','Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store'}
const reply=o=>Response.json(o,{headers}),bad=error=>reply({error})
if(req.method==='OPTIONS')return new Response(null,{headers})
if(req.method==='GET')return reply({version:'1.6',database:!!e.DB,stats:!!e.BS_TOKEN})
if(req.method!=='POST'||Number(req.headers.get('content-length'))>4096)return bad('درخواست نامعتبر')
try{
if(!e.DB)return bad('اتصال D1 با نام DB را تنظیم کن')
if(!ready){await e.DB.batch(schema.map(sql=>e.DB.prepare(sql)));ready=true}
let key=req.headers.get('Authorization')||''
if(!/^Bearer [a-f0-9]{64}$/.test(key))return bad('شناسه نامعتبر')
let me=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))),v=>v.toString(16).padStart(2,'0')).join('')
let {op,p,id,admin}=await req.json(),now=Date.now(),mod=!!e.ADMIN&&admin===e.ADMIN
let q=(s,...a)=>a.length?e.DB.prepare(s).bind(...a):e.DB.prepare(s)
if(await q('SELECT 1 FROM bans WHERE owner=?',me).first())return bad('حساب محدود شده است')
if(op==='meta'){
 if(typeof p?.map!=='string'||p.map.length>80||typeof p?.mode!=='string'||p.mode.length>32)return bad('نقشه نامعتبر است')
 let rows=(await q('SELECT teams FROM samples WHERE map=? AND mode=? AND stamp>? ORDER BY stamp DESC LIMIT 500',p.map,p.mode,now-604800000).all()).results
 let counts=Object.create(null)
 for(let row of rows)JSON.parse(row.teams).forEach((team,i)=>team.forEach(name=>{let v=counts[name]??=[0,0];v[0]+=1-i;v[1]++}))
 return reply({size:rows.length,counts})
}
if(op==='arena'){
let {cmd='list',cup,team,slot,win,rev,room}=p||{}
const modern=p?.arenaVersion===2
const sizes=[4,8,16,32,64,128]
let clean=t=>typeof t==='string'&&t.trim()&&t.length<=24&&!/[<>\u202a-\u202e]/.test(t)
if(cmd==='create'){
const capacity=modern?(p.capacity??4):4
if(!sizes.includes(capacity))return bad('ظرفیت نامعتبر')
if(!clean(cup))return bad('نام مسابقه را بررسی کن')
await q('DELETE FROM cups WHERE created<?',now-1209600000).run()
await q('INSERT OR IGNORE INTO cups VALUES(?,?,?,?,?)',crypto.randomUUID(),me,now,0,JSON.stringify({name:cup,capacity,solo:modern&&p.solo===true,teams:[],games:Array.from({length:capacity-1},()=>({}))})).run()
if(!(await q('SELECT id FROM cups WHERE host=? AND created=?',me,now).first()))return bad('اول مسابقه قبلی خود را ببند')
}else if(cmd!=='list'){
let row=await q('SELECT * FROM cups WHERE id=?',id).first()
if(!row||row.created<=now-1209600000||row.rev!==rev)return bad('جدول تغییر کرده؛ تازه‌سازی کن')
let c=JSON.parse(row.body),host=row.host===me||mod
const n=c.capacity||4, staff=c.staff??=[], person=staff.find(x=>x.owner===me)
if(!modern&&(n!==4||c.solo))return bad('نسخه تازه براولینو لازم است')
const manager=host||person?.admin===true
if(cmd==='close'&&host)await q('DELETE FROM cups WHERE id=? AND rev=?',id,rev).run()
else{
if(cmd==='apply'&&modern&&!host&&!person&&staff.length<64&&clean(p.name)){
 staff.push({name:p.name,owner:me,id:crypto.randomUUID(),admin:false})
}else if(['admin','dismiss','ref'].includes(cmd)&&modern&&row.host===me){
 const target=staff.find(x=>x.id===p.staffId)
 if(cmd==='ref'&&Number.isInteger(slot)&&slot>=0&&slot<n-1&&(target||p.staffId==='')&&c.games[slot].winner==null){
  c.games[slot].judge=target?.id
 }else if(target&&cmd==='admin')target.admin=!target.admin
 else if(target&&cmd==='dismiss'){
  c.staff=staff.filter(x=>x!==target)
  for(const g of c.games)if(g.judge===target.id)delete g.judge
 }else return bad('درخواست نامعتبر')
}else if(cmd==='join'){
if(c.teams.length>=n||!clean(team)||!/^#[0289PYLQGRJCUV]{3,15}$/.test(p.tag)||c.teams.some(t=>t.owner===me||t.tag===p.tag||t.name===team))return bad('تیم تکراری، ظرفیت تکمیل یا تگ نامعتبر')
c.teams.push({name:team,tag:p.tag,owner:me})
}else if(cmd==='leave'&&c.teams.length<n)c.teams=c.teams.filter(x=>x.owner!==me)
else{
if(!Number.isInteger(slot)||slot<0||slot>=n-1||c.teams.length!==n)return bad('جدول آماده نیست')
let g=c.games[slot],base=2*slot-n
let pair=base<0?[slot*2,slot*2+1]:[c.games[base].winner,c.games[base+1].winner]
const official=manager||!!person&&person.id===g.judge
if(!pair.every(Number.isInteger)||g.winner!=null)return bad('این بازی فعال نیست')
let ix=pair.find(x=>c.teams[x].owner===me)
if(cmd==='room'&&(ix!=null||official)&&/^X[A-Z0-9]{5,11}$/.test(room))g.room=room
else if(cmd==='vote'&&ix!=null&&pair.includes(win)){
g.votes??={};g.votes[ix]=win
if(pair.every(x=>g.votes[x]===win)){g.winner=win;g.time=now}
}else if(cmd==='decide'&&official&&pair.includes(win)&&pair.every(x=>g.votes?.[x]!=null)){
g.winner=win;g.time=now;g.referee=true
}else return bad('این عملیات مجاز نیست')
}
let up=await q('UPDATE cups SET rev=rev+1,body=? WHERE id=? AND rev=?',JSON.stringify(c),id,rev).run()
if(up.meta?.changes===0)return bad('جدول تغییر کرده؛ تازه‌سازی کن')
}}
let rows=(await q('SELECT * FROM cups WHERE created>? ORDER BY created DESC LIMIT 50',now-1209600000).all()).results
return reply({arenaVersion:2,cups:rows.map(r=>{
 const {staff=[],teams,...c}=JSON.parse(r.body)
 const owner=r.host===me
 const visible=staff.filter(x=>owner||x.owner===me||x.admin||c.games.some(g=>g.judge===x.id))
 return {...c,id:r.id,rev:r.rev,creator:owner,host:owner||mod,
  staff:visible.map(x=>({id:x.id,name:x.name,admin:x.admin,mine:x.owner===me})),
  teams:teams.map(t=>({tag:t.tag,name:t.name,mine:t.owner===me}))}
}).filter(c=>modern||(!c.solo&&(c.capacity||4)===4))})
}
async function ladder16(){
 const since=now-7*86400000
 const items=(await q('SELECT tag,name,elo,level AS rank,stamp FROM (SELECT *,ROW_NUMBER() OVER(PARTITION BY tag ORDER BY stamp DESC) AS pos FROM ladder16 WHERE stamp>? ) WHERE pos=1 ORDER BY elo DESC,stamp DESC,tag LIMIT 20',since).all()).results
 const entry=await q('SELECT tag FROM ladder16 WHERE owner=? AND stamp>?',me,since).first()
 return reply({items,entry:entry?.tag||null,board:16})
}
if(op==='ladder')return ladder16()
if(op==='unrank'){
 await q('DELETE FROM ladder16 WHERE owner=?',me).run()
 return ladder16()
}
if(['rankMe','player','iran','club','events','roster'].includes(op)){
if(!e.BS_TOKEN&&op!=='roster')return bad('کلید آمار روی سرور تنظیم نشده است')
const base=e.USE_ROYALE==='yes'?'https://bsproxy.royaleapi.dev/v1':'https://api.brawlstars.com/v1'
if(['rankMe','player','club'].includes(op)&&!/^#[0289PYLQGRJCUV]{3,15}$/.test(id))return bad('تگ معتبر وارد کن')
const path=op==='roster'?'/roster':op==='events'?'/events/rotation':op==='club'?'/clubs/'+encodeURIComponent(id):op==='iran'?'/rankings/IR/players?limit=50':'/players/'+encodeURIComponent(id)
let sampled=false,stale=false,asOf=now
const ttl=({iran:600,events:120,roster:86400})[op]
const get=async path=>{
let shared=ttl&&await q('SELECT * FROM snapshots WHERE k=?',op).first()
if(shared&&now-shared.ts<ttl*1000){asOf=shared.ts;return JSON.parse(shared.body)}
if(pending.has(path))return pending.get(path)
let job=(async()=>{
let cache=globalThis.caches?.default,k=new Request(new URL(req.url).origin+'/stats'+path)
let hit=await cache?.match(k);if(hit&&!ttl)return hit.json()
let ip=req.headers.get('CF-Connecting-IP')
if(ip&&!ttl&&!path.endsWith('/battlelog')){
let x=limits.get(ip)
if(!x||now-x.time>=60000){if(limits.size>=5000)limits.delete(limits.keys().next().value);limits.set(ip,x={time:now,n:0})}
if(++x.n>60)throw Error('429')
}
let r=op==='roster'?await fetch('https://api.brawlapi.com/v1/brawlers',{signal:AbortSignal.timeout(9000)}):await fetch(base+path,{signal:AbortSignal.timeout(9000),headers:{Authorization:'Bearer '+e.BS_TOKEN},redirect:'error'})
if(!r.ok)throw Error(String(r.status))
let v=await r.json()
if(op==='roster'){
v={list:v.list.filter(x=>x.released&&Number.isInteger(x.id)).map(x=>[x.id,x.name,x.class?.name,(x.gadgets||[]).map(g=>g.name),(x.starPowers||[]).map(g=>g.name)])}
if(!v.list.length)throw Error()
}
if(op==='iran'&&!Array.isArray(v.items))throw Error()
if(path.endsWith('/battlelog'))sampled=true
if(ttl)await q('INSERT OR REPLACE INTO snapshots VALUES(?,?,?)',op,now,JSON.stringify(v)).run()
else if(cache)await cache.put(k,Response.json(v,{headers:{'Cache-Control':'public,max-age=300'}})).catch(()=>{})
return v})()
pending.set(path,job)
try{return await job}catch(err){
if(shared&&now-shared.ts<(op==='roster'?7:1)*86400000){stale=true;asOf=shared.ts;return JSON.parse(shared.body)}
throw err
}finally{pending.delete(path)}}
try{
let v=await get(path)
if(op==='roster')return reply({list:v.list,stale,asOf})
if(op==='events')return reply({items:Array.isArray(v)?v:v.items||[]})
if(op==='club')return reply({tag:v.tag,name:v.name,cups:v.requiredTrophies||0,members:v.members?.length||0,total:v.trophies})
if(op==='iran')return reply({stale,asOf,items:v.items.slice(0,50).map(x=>({name:x.name,tag:x.tag,cups:x.trophies}))})
if(op==='rankMe'){
 if(v.tag!==id||typeof v.name!=='string'||!Number.isSafeInteger(v.rankedElo)||v.rankedElo<=0)return bad('امتیاز معتبر رنکد از بازی دریافت نشد')
 const level=Number.isInteger(v.rankedRank)?v.rankedRank:null
 await q('DELETE FROM ladder16 WHERE stamp<=?',now-604800000).run()
 await q('INSERT OR REPLACE INTO ladder16(owner,tag,name,elo,level,stamp) VALUES(?,?,?,?,?,?)',me,id,v.name,v.rankedElo,level,now).run()
 return ladder16()
}
let battles=await get(path+'/battlelog').catch(()=>null)
if(sampled){let work=sample(battles,id,q,e.DB,now).catch(()=>{})
if(ctx?.waitUntil)ctx.waitUntil(work);else await work}
return reply({name:v.name,tag:v.tag,cups:v.trophies,rank:v.rankedRank,rankName:v.rankedRankName,elo:v.rankedElo,bestRank:v.highestAllTimeRankedRank,bestRankName:v.highestAllTimeRankedRankName,bestElo:v.highestAllTimeRankedElo,icon:v.icon?.id,prestige:v.totalPrestigeLevel,count:v.brawlers?.length,peak:v.highestTrophies,club:v.club?.name||'',wins:v['3vs3Victories'],solo:v.soloVictories,duo:v.duoVictories,brawlers:(v.brawlers||[]).sort((a,b)=>b.trophies-a.trophies).slice(0,5).map(x=>({id:x.id,name:x.name,cups:x.trophies})),matches:battles?.items?.slice(0,10).map(x=>({mode:x.event.mode,map:x.event.map,result:x.battle.result,rank:x.battle.rank,change:x.battle.trophyChange}))||[]})
}catch(err){return bad(err.message==='429'?'تعداد درخواست‌ها زیاد است. یک دقیقه دیگر تلاش کن':err.message==='403'?'مجوز کلید یا IP خروجی را بررسی کن':err.message==='404'?'نتیجه پیدا نشد':'آمار بازی فعلاً در دسترس نیست')}
}
if(op==='post'){
if(!p||!['team','club'].includes(p.kind)||![p.name,p.tag,p.mode,p.goal].every(v=>typeof v==='string'&&v.trim()&&v.length<=24&&!/[<>\u202a-\u202e]/.test(v))||!/^#[0289PYLQGRJCUV]{3,15}$/.test(p.tag)||!Number.isInteger(p.cups)||p.cups<0||p.cups>999999)return bad('اطلاعات آگهی معتبر نیست')
if(p.room&&(!/^X[A-Z0-9]{5,11}$/.test(p.room)||p.kind!=='team'))return bad('کد لابی نامعتبر است')
let t=now+(p.kind==='club'?604800000:1800000)
let info={}
if(p.kind==='team'&&e.BS_TOKEN){
let key=new Request(new URL(req.url).origin+'/stats/players/'+encodeURIComponent(p.tag))
let hit=await globalThis.caches?.default?.match(key)
if(hit){let a=await hit.json();info={rank:a.rankedRank,rankName:a.rankedRankName,elo:a.rankedElo}}
}
let body=JSON.stringify({...info,name:p.name,tag:p.tag,mode:p.mode,goal:p.goal,room:p.room||"",cups:p.cups,kind:p.kind})
await e.DB.batch([q('DELETE FROM posts WHERE expires<=?',now),q('INSERT OR REPLACE INTO posts VALUES(?,?,?,?)',crypto.randomUUID(),me,body,t),q('DELETE FROM flags WHERE id NOT IN (SELECT id FROM posts)')])
}else if(op==='like')await q('INSERT OR IGNORE INTO kudos SELECT owner,? FROM posts WHERE id=? AND owner<>? AND expires>?',me,id,me,now).run()
else if(op==='flag')await q('INSERT OR IGNORE INTO flags SELECT id,? FROM posts WHERE id=? AND owner<>?',me,id,me).run()
else if(op==='remove')await q('DELETE FROM posts WHERE id=? AND (owner=? OR ?=1)',id,me,+mod).run()
else if(op==='ban'&&mod)await e.DB.batch([q('INSERT OR IGNORE INTO bans SELECT owner FROM posts WHERE id=?',id),q('DELETE FROM posts WHERE owner IN (SELECT owner FROM bans)')])
else if(op!=='list'&&op!=='admin')return bad('دسترسی ندارید')
if(op==='admin'&&!mod)return bad('رمز مدیریت درست نیست')
let rows=(await q('SELECT posts.*, (SELECT count(*) FROM kudos WHERE kudos.owner=posts.owner) AS likes, (SELECT count(*) FROM flags WHERE flags.id=posts.id) AS reports FROM posts WHERE expires>? ORDER BY '+(mod?'reports DESC,':'') +" (expires-CASE WHEN json_extract(body,'$.kind')='club' THEN 604800000 ELSE 1800000 END) DESC LIMIT 200",now).all()).results
return reply({version:'1.4',posts:rows.map(r=>({...JSON.parse(r.body),id:r.id,likes:r.likes,mine:r.owner===me,author:r.owner.slice(0,20),expires:r.expires,reports:mod?r.reports:0})),telegram:e.TELEGRAM||'arzyn09',donate:e.DONATE||'https://daramet.com/Random_bs',fund:{goal:Number(e.FUND_GOAL),raised:Number(e.FUND_RAISED),count:Number(e.FUND_COUNT),updated:e.FUND_UPDATED||''}})
}catch{return bad('خطای سرور یا پایگاه داده')}
}}
