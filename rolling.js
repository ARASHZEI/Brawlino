let recent13=new Map()
function load13(m,force=false){
 if(!m||m.mode.includes('showdown')||!url)return
 const prev=recent13.get(m.source)
 if(prev?.pending||(!force&&prev&&Date.now()-prev.time<600000))return
 recent13.set(m.source,{time:Date.now(),pending:true})
 fetch(url,{method:'POST',headers:{Authorization:'Bearer '+L['token:'+url],'Content-Type':'application/json'},body:JSON.stringify({op:'meta',p:{map:m.map,mode:m.mode.replace(/-/g,'')}}),signal:AbortSignal.timeout?.(14000)}).then(r=>r.json()).then(r=>{
 if(!r.counts)throw Error()
 recent13.set(m.source,{...r,time:Date.now()})
 }).catch(()=>recent13.set(m.source,{time:Date.now(),error:true})).finally(()=>{if(page==='coach'&&bcState===1&&mapData[currentMap]?.source===m.source)render()})
}
function metaInfo(m){
 load13(m)
 let v=recent13.get(m?.source)
 if(!v)return ''
 return '<div class="row"><small>'+(v.pending?'در حال بررسی متا…':v.error?'متای سرور در دسترس نیست':fa(v.size)+' نبرد ۳×۳ در ۷ روز · حداقل ۳۰ حضور برای هر براولر')+'</small><button onclick="load13(mapData[currentMap],true);render()">'+ico('refresh-cw')+'</button></div>'
}
function blend13(m,n){
 let base=m?.stats[n],v=recent13.get(m?.source),a=v?.counts?.[n.toUpperCase()]
 if(!a||a[1]<30)return base
 return [Math.round(a[0]/a[1]*1000)/10,Math.round(a[1]/(v.size*6)*10000)/100,base?.[2]||0,a[1]]
}
