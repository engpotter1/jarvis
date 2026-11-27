/* JARVIS shell: i18n, splash, background, orb, island, translate */
const I18={en:{greet:'At your service, Hamza. How can I help?',hero:'At your service',send:'Send',ph_chat:'Talk to Jarvis',t_chat:'Chat',t_build:'Builder',t_mem:'Memory',t_set:'Settings',idle:'Ready',proto:'PROTOTYPE · this page is public, not access-restricted. Your chats, memory and keys stay in this browser only.',splash_sub:'personal intelligence',thinking:'Thinking…',building:'Building…',listening:'Listening…',failed:'All providers failed',translate:'Translate'},
ar:{greet:'تحت أمرك يا حمزة. أقدر أساعدك في إيه؟',hero:'تحت أمرك',send:'إرسال',ph_chat:'كلّم جارفيس',t_chat:'الشات',t_build:'البناء',t_mem:'الذاكرة',t_set:'الإعدادات',idle:'جاهز',proto:'نسخة تجريبية · الصفحة دي عامة وغير مقيّدة. الشات والذاكرة والمفاتيح بتفضل في المتصفح ده بس.',splash_sub:'ذكاء شخصي',thinking:'بفكّر…',building:'ببني…',listening:'بسمع…',failed:'كل المزوّدين فشلوا',translate:'ترجمة'}};
let LANG=localStorage.j_lang||'en';
window.T=k=>(I18[LANG]||I18.en)[k]||I18.en[k]||k;
function applyLang(){document.documentElement.lang=LANG;document.documentElement.dir=LANG=='ar'?'rtl':'ltr';
 document.querySelectorAll('[data-i]').forEach(e=>e.textContent=T(e.dataset.i));
 document.querySelectorAll('[data-ip]').forEach(e=>e.placeholder=T(e.dataset.ip));
 const g=document.querySelector('#log [data-g]');if(g)g.firstChild.textContent=T('greet');
 document.querySelector('#langlbl').textContent=LANG=='ar'?'EN':'AR';
 document.querySelectorAll('.tr-btn').forEach(b=>b.textContent='🌐 '+T('translate'))}
document.querySelector('#langbtn').onclick=()=>{LANG=LANG=='ar'?'en':'ar';localStorage.j_lang=LANG;applyLang()};
/* island */
const isl=document.querySelector('#island'),islT=document.querySelector('#island_t'),islP=document.querySelector('#island_p');
function island(state,text,prov){isl.dataset.state=state;islT.textContent=text;islP.textContent=prov||''}
const _ss=window.setStatus;
window.setStatus=function(t){_ss&&_ss(t);
 if(/^trying/.test(t))island('think',T('thinking'),t.replace(/^trying |…$/g,''));
 else if(/failed/.test(t))island('err',T('failed'));
 else if(/^online/.test(t)){island('done',T('idle'),(t.split('· ')[1]||''));setTimeout(()=>{if(isl.dataset.state=='done')island('idle',T('idle'))},4000)}};
const _bgo=document.querySelector('#bgo');if(_bgo)new MutationObserver(()=>{if(/Building/.test(_bgo.textContent))island('build',T('building'));else if(isl.dataset.state=='build')island('idle',T('idle'))}).observe(_bgo,{childList:true,characterData:true,subtree:true});
window.island=island;
/* translate button on assistant messages */
const log=document.querySelector('#log');
function decorate(){log.querySelectorAll('.m.a:not([data-g])').forEach(m=>{if(m.textContent.trim()==='…'||m.querySelector('.tr-btn,.trout'))return;const b=document.createElement('button');b.className='tr-btn';b.textContent='🌐 '+T('translate');b.onclick=async()=>{const src=(m.firstChild.textContent||'').trim();const to=/[\u0600-\u06ff]/.test(src)?'English':'Arabic';b.disabled=true;island('think',T('thinking'));try{const out=await ask([{role:'system',content:'Translate the user text to '+to+'. Output only the translation.'},{role:'user',content:src}]);const d=document.createElement('div');d.className='trout';d.textContent=out;m.append(d)}catch(e){alert(e.message)}b.remove();island('idle',T('idle'))};m.append(b)})}
new MutationObserver(()=>{decorate();document.body.classList.toggle('chatting',log.querySelectorAll('.m').length>1)}).observe(log,{childList:true,subtree:true,characterData:true});
/* background stars + horizon glow */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const bg=document.querySelector('#bg'),bx=bg.getContext('2d');let W,H,stars=[],neb=null,shoot=null,px=0,py=0,tx=0,ty=0,boost=0;
const DPR=Math.min(devicePixelRatio||1,1.5),LOW=(navigator.hardwareConcurrency||4)<=4;
function mkNeb(){neb=document.createElement('canvas');neb.width=Math.ceil(W*1.3);neb.height=Math.ceil(H*1.3);const c=neb.getContext('2d');
 [[.25,.3,.5,'60,140,255',.16],[.75,.65,.55,'120,80,255',.13],[.5,.9,.45,'0,200,220',.10],[.85,.15,.35,'90,160,255',.09]].forEach(([x,y,r,col,a])=>{const R=r*Math.max(neb.width,neb.height)*.6,g=c.createRadialGradient(x*neb.width,y*neb.height,0,x*neb.width,y*neb.height,R);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(0,0,neb.width,neb.height)})}
function rs(){W=innerWidth;H=innerHeight;bg.width=W*DPR;bg.height=H*DPR;const n=Math.min(LOW?110:200,Math.floor(W*H/(LOW?9000:6500)));stars=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,z:Math.random()*1+.25,p:Math.random()*6.28}));mkNeb()}
addEventListener('resize',rs);rs();
addEventListener('pointermove',e=>{tx=(e.clientX/W-.5)*2;ty=(e.clientY/H-.5)*2;boost=1},{passive:true});
addEventListener('pointerdown',()=>{boost=1.6},{passive:true});
if(window.DeviceOrientationEvent&&matchMedia('(pointer:coarse)').matches)addEventListener('deviceorientation',e=>{if(e.gamma==null)return;tx=Math.max(-1,Math.min(1,e.gamma/30));ty=Math.max(-1,Math.min(1,(e.beta-45)/30))},{passive:true});
let last=0,run=true;const FRAME=1000/30;
function drawBg(t){if(!run)return;requestAnimationFrame(drawBg);if(t-last<FRAME)return;const dt=Math.min(64,t-last)/16.7;last=t;
 px+=(tx-px)*.05;py+=(ty-py)*.05;boost*=.96;
 bx.setTransform(DPR,0,0,DPR,0,0);bx.clearRect(0,0,W,H);
 const nx=-(neb.width-W)/2-px*28+Math.sin(t/9000)*18,ny=-(neb.height-H)/2-py*28+Math.cos(t/11000)*14;
 bx.globalAlpha=.85+.15*Math.sin(t/4000);bx.drawImage(neb,nx,ny,neb.width,neb.height);bx.globalAlpha=1;
 for(const s of stars){const a=.3+.7*Math.abs(Math.sin(t/1400*s.z+s.p));bx.fillStyle=`rgba(${170+s.z*40|0},${215+s.z*20|0},255,${a*.85})`;
  const x=s.x-px*s.z*14,y=s.y-py*s.z*14,sz=s.z*(1.3+boost*.5);bx.fillRect(x,y,sz,sz);
  s.y+=s.z*.05*dt*(1+boost*2);if(s.y>H+2){s.y=-2;s.x=Math.random()*W}}
 if(!shoot&&Math.random()<.0025)shoot={x:Math.random()*W*.8,y:Math.random()*H*.35,l:0};
 if(shoot){shoot.l+=dt*2.2;const k=shoot.l/50,a=Math.sin(Math.min(1,k)*Math.PI);const x=shoot.x+shoot.l*6,y=shoot.y+shoot.l*2.6;const g=bx.createLinearGradient(x,y,x-60,y-26);g.addColorStop(0,`rgba(200,235,255,${a})`);g.addColorStop(1,'rgba(200,235,255,0)');bx.strokeStyle=g;bx.lineWidth=1.5;bx.beginPath();bx.moveTo(x,y);bx.lineTo(x-60,y-26);bx.stroke();if(k>=1)shoot=null}
}
if(RM){drawBg(0);run=false}else{requestAnimationFrame(drawBg)}
document.addEventListener('visibilitychange',()=>{if(RM)return;if(document.hidden)run=false;else if(!run){run=true;last=0;requestAnimationFrame(drawBg)}});
window.__bgInfo=()=>({run,stars:stars.length,dpr:DPR,fps:30,rm:RM});
/* orb: rotating particle sphere */
const oc=document.querySelector('#orb'),ox=oc.getContext('2d');const pts=[];const N=420;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),th=i*2.399963;pts.push([Math.cos(th)*r,y,Math.sin(th)*r])}
function drawOrb(t){if(document.hidden){setTimeout(()=>requestAnimationFrame(drawOrb),500);return}const w=oc.width,c=w/2,busy=isl.dataset.state=='think'||isl.dataset.state=='build';const sp=busy?.0016:.0006,pulse=1+(busy?.06:.025)*Math.sin(t/(busy?180:700));ox.clearRect(0,0,w,w);
 const g=ox.createRadialGradient(c,c,10,c,c,w*.48);g.addColorStop(0,'rgba(95,212,255,.22)');g.addColorStop(1,'rgba(95,212,255,0)');ox.fillStyle=g;ox.fillRect(0,0,w,w);
 const ay=t*sp,ax=.35,R=w*.3*pulse;for(const p of pts){let x=p[0]*Math.cos(ay)-p[2]*Math.sin(ay),z=p[0]*Math.sin(ay)+p[2]*Math.cos(ay),y=p[1]*Math.cos(ax)-z*Math.sin(ax);z=p[1]*Math.sin(ax)+z*Math.cos(ax);const k=(z+1)/2;ox.fillStyle=`rgba(${80+k*120|0},${200+k*40|0},255,${.25+k*.75})`;ox.beginPath();ox.arc(c+x*R,c+y*R,.8+k*1.8,0,6.28);ox.fill()}
 if(!RM||!window._o1){window._o1=1;requestAnimationFrame(drawOrb)}}
requestAnimationFrame(drawOrb);
/* splash */
const sw=document.querySelector('#sp_word');'JARVIS'.split('').forEach((ch,i)=>{const s=document.createElement('span');s.textContent=ch;s.style.animationDelay=(.25+i*.14)+'s';sw.append(s)});
const sp=document.querySelector('#splash');let gone=false;function endSplash(){if(gone)return;gone=true;sp.classList.add('out');setTimeout(()=>sp.remove(),900)}
sp.onclick=endSplash;setTimeout(endSplash,RM?600:3100);
applyLang();decorate();document.body.classList.toggle('chatting',log.querySelectorAll('.m').length>1);
