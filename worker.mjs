export default {async fetch(req,e){
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type,Authorization','Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store'}
const reply=o=>Response.json(o,{headers}),bad=error=>reply({error})
if(req.method==='OPTIONS')return new Response(null,{headers})
if(req.method!=='POST'||Number(req.headers.get('content-length'))>4096)return bad('درخواست نامعتبر')
try{
let key=req.headers.get('Authorization')||''
if(!/^Bearer [a-f0-9]{64}$/.test(key))return bad('شناسه نامعتبر')
let me=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))),v=>v.toString(16).padStart(2,'0')).join('')
let {op,p,id,admin}=await req.json(),now=Date.now(),mod=!!e.ADMIN&&admin===e.ADMIN
let q=(s,...a)=>a.length?e.DB.prepare(s).bind(...a):e.DB.prepare(s)
if(await q('SELECT 1 FROM bans WHERE owner=?',me).first())return bad('حساب محدود شده است')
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
return reply({posts:rows.map(r=>({...JSON.parse(r.body),id:r.id,mine:r.owner===me,author:r.owner.slice(0,20),expires:r.expires,reports:mod?r.reports:0})),telegram:e.TELEGRAM||'',donate:e.DONATE||''})
}catch{return bad('خطای سرور یا پایگاه داده')}
}}
