let ready=false
const schema=["CREATE TABLE IF NOT EXISTS posts(id TEXT PRIMARY KEY, owner TEXT, body TEXT, expires INTEGER);", "CREATE INDEX IF NOT EXISTS recent ON posts(expires);", "CREATE UNIQUE INDEX IF NOT EXISTS pertype ON posts(owner,json_extract(body,'$.kind'));", "CREATE TABLE IF NOT EXISTS flags(id TEXT, reporter TEXT, PRIMARY KEY(id,reporter));", "CREATE TABLE IF NOT EXISTS bans(owner TEXT PRIMARY KEY);"]
export default {async fetch(req,e){
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type,Authorization','Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store'}
const reply=o=>Response.json(o,{headers}),bad=error=>reply({error})
if(req.method==='OPTIONS')return new Response(null,{headers})
if(req.method==='GET')return reply({version:'1.2',database:!!e.DB,stats:!!e.BS_TOKEN})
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
if(['player','iran','club','events'].includes(op)){
if(!e.BS_TOKEN)return bad('کلید آمار روی سرور تنظیم نشده است')
const base=e.USE_ROYALE==='yes'?'https://bsproxy.royaleapi.dev/v1':'https://api.brawlstars.com/v1'
if(['player','club'].includes(op)&&!/^#[0289PYLQGRJCUV]{3,15}$/.test(id))return bad('تگ معتبر وارد کن')
const path=op==='events'?'/events/rotation':op==='club'?'/clubs/'+encodeURIComponent(id):op==='iran'?'/rankings/IR/players?limit=50':'/players/'+encodeURIComponent(id)
const get=async path=>{
let cache=globalThis.caches?.default,k=new Request(new URL(req.url).origin+'/stats'+path)
let hit=await cache?.match(k);if(hit)return hit.json()
let r=await fetch(base+path,{headers:{Authorization:'Bearer '+e.BS_TOKEN},redirect:'error'})
if(!r.ok)throw Error(String(r.status))
let v=await r.json()
if(cache)await cache.put(k,Response.json(v,{headers:{'Cache-Control':'public,max-age=300'}})).catch(()=>{})
return v}
try{
let v=await get(path)
if(op==='events')return reply({items:Array.isArray(v)?v:v.items||[]})
if(op==='club')return reply({tag:v.tag,name:v.name,cups:v.requiredTrophies||0,members:v.members?.length||0,total:v.trophies})
if(op==='iran')return reply({items:v.items.slice(0,50).map(x=>({name:x.name,tag:x.tag,cups:x.trophies}))})
let battles=await get(path+'/battlelog').catch(()=>null)
return reply({name:v.name,tag:v.tag,cups:v.trophies,peak:v.highestTrophies,club:v.club?.name||'',wins:v['3vs3Victories'],solo:v.soloVictories,duo:v.duoVictories,brawlers:(v.brawlers||[]).sort((a,b)=>b.trophies-a.trophies).slice(0,5).map(x=>({name:x.name,cups:x.trophies})),matches:battles?.items?.slice(0,10).map(x=>({mode:x.event.mode,map:x.event.map,result:x.battle.result,rank:x.battle.rank,change:x.battle.trophyChange}))||[]})
}catch(err){return bad(err.message==='403'?'مجوز کلید یا IP خروجی را بررسی کن':err.message==='404'?'نتیجه پیدا نشد':'آمار بازی فعلاً در دسترس نیست')}
}
if(op==='post'){
if(!p||!['team','club'].includes(p.kind)||![p.name,p.tag,p.mode,p.goal].every(v=>typeof v==='string'&&v.trim()&&v.length<=24&&!/[<>\u202a-\u202e]/.test(v))||!/^#[0289PYLQGRJCUV]{3,15}$/.test(p.tag)||!Number.isInteger(p.cups)||p.cups<0||p.cups>999999)return bad('اطلاعات آگهی معتبر نیست')
let t=now+(p.kind==='club'?604800000:1800000)
let body=JSON.stringify({name:p.name,tag:p.tag,mode:p.mode,goal:p.goal,cups:p.cups,kind:p.kind})
await e.DB.batch([q('DELETE FROM posts WHERE expires<=?',now),q('INSERT OR REPLACE INTO posts VALUES(?,?,?,?)',crypto.randomUUID(),me,body,t),q('DELETE FROM flags WHERE id NOT IN (SELECT id FROM posts)')])
}else if(op==='flag')await q('INSERT OR IGNORE INTO flags SELECT id,? FROM posts WHERE id=? AND owner<>?',me,id,me).run()
else if(op==='remove')await q('DELETE FROM posts WHERE id=? AND (owner=? OR ?=1)',id,me,+mod).run()
else if(op==='ban'&&mod)await e.DB.batch([q('INSERT OR IGNORE INTO bans SELECT owner FROM posts WHERE id=?',id),q('DELETE FROM posts WHERE owner IN (SELECT owner FROM bans)')])
else if(op!=='list'&&op!=='admin')return bad('دسترسی ندارید')
if(op==='admin'&&!mod)return bad('رمز مدیریت درست نیست')
let rows=(await q('SELECT posts.*, (SELECT count(*) FROM flags WHERE flags.id=posts.id) AS reports FROM posts WHERE expires>? ORDER BY '+(mod?'reports DESC,':'') +" (expires-CASE WHEN json_extract(body,'$.kind')='club' THEN 604800000 ELSE 1800000 END) DESC LIMIT 200",now).all()).results
return reply({posts:rows.map(r=>({...JSON.parse(r.body),id:r.id,mine:r.owner===me,author:r.owner.slice(0,20),expires:r.expires,reports:mod?r.reports:0})),telegram:e.TELEGRAM||'arzyn09',donate:e.DONATE||'',fund:{goal:Number(e.FUND_GOAL),raised:Number(e.FUND_RAISED),count:Number(e.FUND_COUNT),updated:e.FUND_UPDATED||''}})
}catch{return bad('خطای سرور یا پایگاه داده')}
}}
