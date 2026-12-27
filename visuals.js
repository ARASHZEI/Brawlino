const cardArt17=CARDARTPACK
const themes17=['طلایی','اقیانوس','کهکشانی','آتشفشان','مدار','یخبندان','جنگل','نئون','مس','فولاد','ستاره‌ها','غروب','کریستال','یاقوت','کربن','مه بنفش','موج','رز','شفق','ماسه']
const accents17=['#ffd47d','#8df9ff','#dda4ff','#ff9976','#83bcff','#a2e8ff','#8be39c','#ff9bdc','#ffc296','#d7dde4','#a7b3ff','#ffc083','#83bfff','#ff8a9e','#d1fa6f','#c4b0ff','#86dfff','#ffb9cc','#bcaaff','#ffe3aa']
function chosenTheme17(){let n=read('theme15',0);return Number.isInteger(n)&&n>=0&&n<themes17.length?n:0}
function themeStyle17(i){return '--card-art:url('+cardArt17[i]+');--card-accent:'+accents17[i]}
function themePanel17(i){return '<details class="themeBox17" open><summary>طرح کارت · '+themes17[i]+' (۲۰ طرح)</summary><div class="themes15">'+themes17.map((t,n)=>'<button style="'+themeStyle17(n)+'" aria-pressed="'+(i===n)+'" onclick="changeTheme17('+n+')">'+(i===n?'✓ ':'')+t+'</button>').join('')+'</div></details>'}
function changeTheme17(n){save('theme15',n);redrawCard();document.querySelector('.themes15 [aria-pressed=true]')?.focus({preventScroll:true})}
function motionOn17(){return L.motion17!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches}
function motionSettings17(){return '<section class="card"><h3>جلوه‌های بصری</h3><button class="full" aria-pressed="'+(L.motion17!=='off')+'" onclick="L.motion17=L.motion17===\'off\'?\'on\':\'off\';motionCheck17();render()">انیمیشن‌ها · '+(L.motion17==='off'?'خاموش':'روشن')+'</button><small>تنظیم کاهش حرکت سیستم نیز رعایت می‌شود.</small></section>'}
function motionCheck17(){document.body.classList.toggle('noMotion17',!motionOn17())}
function animatePage17(){motionCheck17();if(motionOn17()&&$('root').animate)$('root').animate([{opacity:.65,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'})}
function celebrate17(t){if(!motionOn17())return;document.getElementById('celebrate17')?.remove();const el=document.createElement('div');el.id='celebrate17';el.setAttribute('role','status');el.textContent=t;document.body.append(el);setTimeout(()=>el.remove(),1700)}
function milestone17(old,v){if(!old||old.tag!==v.tag||!old.v14)return;const previous=new Set(medals15(old).earned);const gained=medals15(v).earned.filter(x=>!previous.has(x));const delta=Number.isFinite(old.cups)&&Number.isFinite(v.cups)?v.cups-old.cups:0;if(gained.length||delta>0){setTimeout(()=>{if((page==='stats'&&section===0)||page==='profile')celebrate17(gained.length?'نشان تازه: '+gained.join('، '):'+'+fa(delta)+' کاپ')},250)}}
