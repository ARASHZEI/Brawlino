import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from './worker.mjs'
import assert from 'node:assert/strict'
let db=new DatabaseSync(':memory:')
db.exec(readFileSync('schema.sql','utf8'))
let DB={prepare(sql){let s=db.prepare(sql),a=[];return {bind(...x){a=x;return this},run:()=>s.run(...a),first:()=>s.get(...a),all:()=>({results:s.all(...a)})}},batch:arr=>arr.map(x=>x.run())}
async function run(op,key='a',id,admin){return (await worker.fetch(new Request('https://localhost',{method:'POST',headers:{Authorization:'Bearer '+key.repeat(64)},body:JSON.stringify({op,id,admin,p:{kind:'team',name:'test',tag:'#PPPP',cups:120,mode:'رنک',goal:'تمرین'}})}),{DB,ADMIN:'test'})).json()}
let r=await run('post');assert(r.posts[0].mine)
let id=r.posts[0].id
assert.equal((await run('remove','b',id)).posts.length,1)
await run('flag','b',id)
assert.equal((await run('admin','b',id,'test')).posts[0].reports,1)
assert((await run('admin','b',id,'bad')).error)
assert.equal((await run('ban','b',id,'test')).posts.length,0)
assert((await run('post')).error)
console.log('server OK')
globalThis.fetch=async u=>Response.json(u.includes('rankings')?{items:[{name:'a',trophies:13}]}:u.includes('battlelog')?{items:[{event:{mode:'solo'},battle:{rank:1}}]}:{name:'A',trophies:100,brawlers:[{name:'x',trophies:10}]})
async function lookup(op,id){return (await worker.fetch(new Request('https://localhost',{method:'POST',headers:{Authorization:'Bearer '+'c'.repeat(64)},body:JSON.stringify({op,id})}),{DB,BS_TOKEN:'mock'})).json()}
assert.equal((await lookup('player','#PPP')).matches[0].rank,1)
assert.equal((await lookup('iran')).items[0].cups,13)
assert((await lookup('player','bad')).error)
console.log('mock stats OK')
globalThis.fetch=async u=>Response.json(u.includes('rotation')?[{event:{map:'A'}}]:{name:'club',tag:'#PPP',requiredTrophies:12000})
assert.equal((await lookup('events')).items[0].event.map,'A')
assert.equal((await lookup('club','#PPP')).cups,12000)
console.log('club & event OK')
