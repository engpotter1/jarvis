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
const bg=document.querySelector('#bg'),bx=bg.getContext('2d');let W,H,stars=[];
function rs(){W=bg.width=innerWidth;H=bg.height=innerHeight;const n=Math.min(260,Math.floor(W*H/6000));stars=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,z:Math.random()*1+.2,p:Math.random()*6.28}))}
addEventListener('resize',rs);rs();
function drawBg(t){bx.clearRect(0,0,W,H);for(const s of stars){const a=.35+.65*Math.abs(Math.sin(t/1400*s.z+s.p));bx.fillStyle=`rgba(160,215,255,${a*.8})`;bx.fillRect(s.x,s.y,s.z*1.4,s.z*1.4);if(!RM){s.y+=s.z*.04;if(s.y>H)s.y=0}}if(!RM)requestAnimationFrame(drawBg)}
requestAnimationFrame(drawBg);
/* orb: rotating particle sphere */
const oc=document.querySelector('#orb'),ox=oc.getContext('2d');const pts=[];const N=420;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),th=i*2.399963;pts.push([Math.cos(th)*r,y,Math.sin(th)*r])}
function drawOrb(t){const w=oc.width,c=w/2,busy=isl.dataset.state=='think'||isl.dataset.state=='build';const sp=busy?.0016:.0006,pulse=1+(busy?.06:.025)*Math.sin(t/(busy?180:700));ox.clearRect(0,0,w,w);
 const g=ox.createRadialGradient(c,c,10,c,c,w*.48);g.addColorStop(0,'rgba(95,212,255,.22)');g.addColorStop(1,'rgba(95,212,255,0)');ox.fillStyle=g;ox.fillRect(0,0,w,w);
 const ay=t*sp,ax=.35,R=w*.3*pulse;for(const p of pts){let x=p[0]*Math.cos(ay)-p[2]*Math.sin(ay),z=p[0]*Math.sin(ay)+p[2]*Math.cos(ay),y=p[1]*Math.cos(ax)-z*Math.sin(ax);z=p[1]*Math.sin(ax)+z*Math.cos(ax);const k=(z+1)/2;ox.fillStyle=`rgba(${80+k*120|0},${200+k*40|0},255,${.25+k*.75})`;ox.beginPath();ox.arc(c+x*R,c+y*R,.8+k*1.8,0,6.28);ox.fill()}
 if(!RM||!window._o1){window._o1=1;requestAnimationFrame(drawOrb)}}
requestAnimationFrame(drawOrb);
/* splash */
const sw=document.querySelector('#sp_word');'JARVIS'.split('').forEach((ch,i)=>{const s=document.createElement('span');s.textContent=ch;s.style.animationDelay=(.25+i*.14)+'s';sw.append(s)});
const sp=document.querySelector('#splash');let gone=false;function endSplash(){if(gone)return;gone=true;sp.classList.add('out');setTimeout(()=>sp.remove(),900)}
sp.onclick=endSplash;setTimeout(endSplash,RM?600:3100);
applyLang();decorate();document.body.classList.toggle('chatting',log.querySelectorAll('.m').length>1);
