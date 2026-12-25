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
let keys='123456'
async function req13(i,p,id,op='arena'){
return (await worker.fetch(new Request('https://localhost',{method:'POST',headers:{Authorization:'Bearer '+keys[i].repeat(64)},body:JSON.stringify({op,id,p})}),{DB})).json()}
let post={name:'N',kind:'team',tag:'#PPP',mode:'رنک',goal:'تمرین',cups:9}
assert((await req13(0,{...post,room:'http://example.org'},null,'post')).error)
assert.equal((await req13(0,{...post,room:'XPLJNA7Z'},null,'post')).posts[0].room,'XPLJNA7Z')
let cup=(await req13(0,{cmd:'create',cup:'A'})).cups[0]
async function move(i,cmd,args={}){let res=await req13(i,{cmd,rev:cup.rev,...args},cup.id);assert(!res.error,res.error);cup=res.cups[0]}
for(let i=0;i<4;i++)await move(i,'join',{team:'Team'+i,tag:'#PPP'+'0289'[i]})
assert((await req13(5,{cmd:'vote',rev:cup.rev,win:0,slot:0},cup.id)).error)
await move(0,'room',{room:'XPLJNA7Z',slot:0})
for(let [i,slot,win] of [[0,0,0],[1,0,0],[2,1,2],[3,1,3]])await move(i,'vote',{slot,win})
await move(0,'decide',{slot:1,win:2})
await move(0,'vote',{slot:2,win:2})
await move(2,'vote',{slot:2,win:2})
assert.equal(cup.games[2].winner,2)
assert.equal(cup.teams[0].owner,undefined)
await move(0,'close')
console.log('league OK')
let ad=(await req13(0,{},null,'list')).posts[0]
for(let i=0;i<2;i++)assert.equal((await req13(1,{},ad.id,'like')).posts[0].likes,1)
console.log('kudos ok')
let duo=[[{name:'a',tag:'#PPP',brawler:{name:'SPIKE'}},{brawler:{name:'RICO'}},{brawler:{name:'MAX'}}],[{brawler:{name:'PIPER'}},{brawler:{name:'LOU'}},{brawler:{name:'GALE'}}]]
globalThis.fetch=async u=>Response.json(u.includes('battlelog')?{items:[{event:{mode:'brawlBall',map:'Triple Dribble'},battleTime:new Date(Date.now()-60000).toISOString().slice(0,19)+'Z',battle:{result:'victory',teams:duo}}]}:{name:'Player',tag:'#PPP',trophies:100})
await lookup('player','#PPP')
let liveData=await req13(0,{map:'Triple Dribble',mode:'brawlball'},null,'meta')
assert.deepEqual(liveData.counts.SPIKE,[1,1])
assert.deepEqual(liveData.counts.GALE,[0,1])
assert(!JSON.stringify(liveData).includes('#PPP'))
console.log('meta ok')
let hits=0
globalThis.fetch=async u=>{
 hits++
 if(u.includes('brawlapi.com'))return Response.json({list:[{name:'New',id:16000999,released:true,class:{name:'Tank'}}]})
 if(u.includes('rankings'))return new Response('',{status:429})
 return Response.json({tag:'#PPP',name:'test',trophies:12,rankedRank:20,rankedRankName:'MASTERS II',rankedElo:10600,highestAllTimeRankedRank:21,highestAllTimeRankedElo:12000})
}
assert.equal((await lookup('iran')).items[0].cups,13)
assert.equal(hits,0)
db.exec("UPDATE snapshots SET ts=ts-700000 WHERE k='iran'")
assert((await lookup('iran')).stale)
let both=await Promise.all([lookup('roster'),lookup('roster')])
assert.equal(hits,2)
assert.equal(both[0].list[0][1],'New')
let player14=await lookup('player','#PPP')
assert.deepEqual([player14.rank,player14.elo,player14.bestRank,player14.bestElo],[20,10600,21,12000])
console.log('rank, roster, cache & 429 fallback OK')
