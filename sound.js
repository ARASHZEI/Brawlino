const fxFiles=SOUNDPACK
let fxContext,fxSource,fxEpoch=0
const soundLevel=()=>L.fxLevel==null?0.35:Math.max(0,Math.min(1,Number(L.fxLevel)||0))
function stopFx(){
 fxEpoch++
 if(fxSource){try{fxSource.stop()}catch{}fxSource=null}
}
function wakeFx(){
 if(!soundLevel()||document.hidden)return
 try{
  fxContext??=new AudioContext()
  if(fxContext.state==='suspended')fxContext.resume().catch(()=>{})
 }catch{}
}
document.addEventListener('click',wakeFx,true)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFx()})
async function playFx(key,manual=false){
 stopFx()
 if(!soundLevel()||document.hidden){if(manual)msg('بلندی صدا را بیشتر کن');return}
 wakeFx()
 const epoch=fxEpoch
 try{
  const bytes=Uint8Array.from(atob(fxFiles[key]),c=>c.charCodeAt(0)).buffer
  const clip=await fxContext.decodeAudioData(bytes)
  if(epoch!==fxEpoch||document.hidden)return
  const gain=fxContext.createGain()
  gain.gain.value=soundLevel()*(key==='tap'?0.45:0.8)
  fxSource=fxContext.createBufferSource()
  fxSource.buffer=clip
  fxSource.connect(gain);gain.connect(fxContext.destination);fxSource.start()
 }catch{if(manual)msg('این صدا قابل پخش نیست')}
}
function audioPanel(){
 return `<section class="card"><label>بلندی افکت‌ها · <output id="vol15">${fa(Math.round(soundLevel()*100))}٪</output>
 <input type="range" min="0" max="100" step="5" value="${soundLevel()*100}" oninput="stopFx();L.fxLevel=this.value/100;$('vol15').textContent=fa(+this.value)+'٪'" onchange="playFx('tap')"></label>
 <small>برای قطع افکت‌ها روی صفر بگذار.</small></section>`
}
