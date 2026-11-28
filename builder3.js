/* JARVIS Builder v3: chat-like history, follow-ups, premium prompt, sandbox self-check + auto-repair */
(()=>{
const $=s=>document.querySelector(s);const B=window.__builder;if(!B||!$('#bgo'))return;
const AR=()=>(localStorage.j_lang||'en')=='ar';
const T=(a,e)=>AR()?a:e;
const MAXFIX=2;
const LIBS={three:'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js',gsap:'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js'};
const SYS=`You are a world-class product designer and senior front-end engineer. Build or modify a small static web app/site that looks premium and works 100% on the first run.
OUTPUT FORMAT: reply with ONLY fenced blocks. Each block starts with a line \`\`\`file:PATH (e.g. \`\`\`file:index.html, \`\`\`file:css/style.css, \`\`\`file:js/app.js), then the full file, then a line \`\`\`. When editing an existing project output the FULL new content of each file you change or add and omit unchanged files. No prose outside blocks. Link files with relative paths.
QUALITY BAR (like a polished Gemini canvas result):
- Mobile-first, responsive from 360px up. Include <meta name="viewport" content="width=device-width,initial-scale=1">. Touch-friendly (44px targets), no horizontal scroll.
- Distinctive modern visual design: a considered color palette via CSS variables, good typography (system font stack), generous spacing, gradients, glass/blur or soft shadows, rounded corners, a clear hierarchy. Never plain default browser styling. No lorem ipsum or placeholder text; write real content.
- Soft motion: entrance/scroll reveals, hover and press states, smooth transitions (ease-out, 200-600ms), subtle idle animation. Respect prefers-reduced-motion.
- Real working interactions: every button, tab, input and control must do something real. Keep state in JS variables. Handle edge cases (empty input, divide by zero, game over/restart).
- No external images or fonts. Draw visuals with CSS, inline SVG or canvas. No alert()/prompt().
- Allowed libraries, load ONLY these exact pinned URLs and only when needed: three.js (global THREE): ${LIBS.three}  and GSAP (global gsap): ${LIBS.gsap}  . For 3D prefer three.js with a simple lit scene (MeshStandardMaterial + lights), OrbitControls-like drag rotation written by hand, and a resize handler. Guard 3D code with try/catch and show a friendly fallback message if WebGL is unavailable. Everything else must be plain HTML/CSS/JS with no build step.
- Defensive code: wait for DOMContentLoaded, null-check elements, no undefined variables, no console errors. Mentally run the code before answering.`;
let H=[];try{H=JSON.parse(localStorage.j_bhist||'[]')}catch{}if(!Array.isArray(H))H=[];
const save=()=>{try{localStorage.j_bhist=JSON.stringify(H.slice(-40))}catch{}};
const sec=$('#build'),top=$('#b_top');
const hist=document.createElement('div');hist.id='bhist';
top.before(hist);
const st=document.createElement('style');st.textContent=`
#bhist{display:flex;flex-direction:column;gap:6px;max-height:17vh;overflow:auto;padding:4px 2px;font-size:13px}#bhist:empty{display:none}
.bb{padding:7px 11px;border-radius:14px;max-width:88%;white-space:pre-wrap;word-break:break-word;line-height:1.4}
.bb.u{align-self:flex-end;background:rgba(40,110,170,.55);color:#fff;border-end-end-radius:4px}
.bb.j{align-self:flex-start;background:rgba(10,24,36,.85);border:1px solid rgba(95,212,255,.22);color:#cfe8f8;border-end-start-radius:4px}
.bb.j .ok{color:#6fe3a3}.bb.j .bad{color:#ffb15c}.bb.j.run{animation:bpulse 1.2s ease-in-out infinite}
@keyframes bpulse{50%{opacity:.55}}
#bhtools{display:flex;gap:6px;justify-content:flex-end}#bhtools button{padding:3px 9px;font-size:11px;opacity:.8}
#bchk{position:fixed;left:-9999px;top:0;width:390px;height:720px;border:0;visibility:hidden}
`;document.head.append(st);
const tools=document.createElement('div');tools.id='bhtools';
tools.innerHTML='<button id="bundo" type="button"></button><button id="bclr" type="button"></button>';hist.before(tools);
const lbl=()=>{$('#bundo').textContent=T('تراجع عن آخر بناء','Undo last build');$('#bclr').textContent=T('مسح السجل','Clear history');$('#bp').placeholder=H.length?T('عدّل أو اطلب إضافة…','Ask for a change or addition…'):T('اوصف اللي عايز تبنيه…','Describe what to build…')};
function esc(s){return String(s)}
function draw(){hist.textContent='';H.forEach(h=>{const d=document.createElement('div');d.className='bb '+(h.r=='u'?'u':'j')+(h.run?' run':'');if(h.r=='j'&&h.cls){const sp=document.createElement('span');sp.className=h.cls;sp.textContent=h.t;d.append(sp);if(h.x){d.append(document.createTextNode(' '+h.x))}}else d.textContent=h.t;hist.append(d)});hist.scrollTop=hist.scrollHeight;tools.style.display=H.length?'flex':'none';lbl()}
let prev=null;try{prev=JSON.parse(localStorage.j_bprev||'null')}catch{}
$('#bundo').onclick=()=>{if(!prev){B.msg(T('مفيش حاجة أرجع لها.','Nothing to undo.'));return}B.setP(prev);prev=null;try{localStorage.removeItem('j_bprev')}catch{}H.push({r:'j',t:T('رجّعت النسخة اللي قبلها.','Restored the previous version.')});save();draw()};
$('#bclr').onclick=()=>{H=[];save();draw()};
/* sandbox self-check */
function inject(html,id){const hook=`<script>(function(){var E=[];function s(m){m=String(m).slice(0,260);if(E.length<12&&E.indexOf(m)<0)E.push(m)}
addEventListener('error',function(e){var t=e.target;if(t&&t!==window&&t.tagName){s('Failed to load '+(t.src||t.href||t.tagName))}else s((e.message||'error')+(e.lineno?' (line '+e.lineno+')':''))},true);
addEventListener('unhandledrejection',function(e){s('Unhandled promise rejection: '+(e.reason&&e.reason.message||e.reason))});
var ce=console.error;console.error=function(){s('console.error: '+[].slice.call(arguments).join(' '));try{ce.apply(console,arguments)}catch(x){}};
function done(){var b=document.body;var vis=b&&(b.innerText||'').trim().length>1||(b&&b.querySelector('canvas,svg,img,video'));parent.postMessage({jchk:${id},errors:E,blank:!vis},'*')}
addEventListener('submit',function(e){e.preventDefault()},true);addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a)e.preventDefault()},true);
function poke(){try{var q=[].slice.call(document.querySelectorAll('button,[role=button],summary,input[type=button],input[type=submit],input[type=checkbox],select,[onclick],canvas,.card,li,td')).filter(function(el){var r=el.getBoundingClientRect();return r.width>2&&r.height>2});if(q.length<8){[].slice.call(document.querySelectorAll('body *')).slice(0,400).forEach(function(el){if(q.indexOf(el)<0&&!el.closest('a[href]')&&getComputedStyle(el).cursor=='pointer')q.push(el)})}q.slice(0,40).forEach(function(el){try{['pointerdown','pointerup'].forEach(function(t){el.dispatchEvent(new PointerEvent(t,{bubbles:true}))});el.click()}catch(x){s('click failed: '+x.message)}});[].slice.call(document.querySelectorAll('input[type=text],input:not([type]),input[type=number],textarea')).slice(0,6).forEach(function(el){try{el.value=el.type=='number'?'7':'test';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))}catch(x){}})}catch(x){s('smoke test: '+x.message)}}
function run(){setTimeout(function(){poke();setTimeout(done,700)},1500)}
if(document.readyState=='complete')run();else addEventListener('load',run)})()<\/script>`;
 if(/<head[^>]*>/i.test(html))return html.replace(/<head[^>]*>/i,m=>m+hook);if(/<html[^>]*>/i.test(html))return html.replace(/<html[^>]*>/i,m=>m+hook);return hook+html}
let cid=0;
function check(){return new Promise(res=>{const html=B.bundle(B.entry());if(!html)return res({errors:['no HTML entry file (index.html) exists'],blank:true});
 const id=++cid;let fr=document.getElementById('bchk');if(fr)fr.remove();fr=document.createElement('iframe');fr.id='bchk';fr.setAttribute('sandbox','allow-scripts');fr.setAttribute('aria-hidden','true');
 let fin=false;const done=r=>{if(fin)return;fin=true;removeEventListener('message',on);clearTimeout(to);setTimeout(()=>fr.remove(),50);res(r)};
 const on=e=>{if(e.source===fr.contentWindow&&e.data&&e.data.jchk===id)done({errors:e.data.errors||[],blank:!!e.data.blank})};
 addEventListener('message',on);const to=setTimeout(()=>done({errors:['the page did not finish loading within 9 seconds (possible infinite loop or hang)'],blank:false}),9000);
 fr.srcdoc=inject(html,id);document.body.append(fr)})}
const isNet=e=>/^Failed to load https?:/.test(e);
const isEnv=e=>/WebGL|webgl/i.test(e)&&/context/i.test(e);
function problems(r){const net=r.errors.filter(isNet),env=r.errors.filter(isEnv),code=r.errors.filter(e=>!isNet(e)&&!isEnv(e));if(r.blank&&!code.length&&!net.length)code.push('the page renders blank (no visible content)');return{net,env,code}}
/* build */
function parse(out){const f=B.parseFiles(out);return f}
async function build(p){
 const P=B.P();const have=Object.keys(P.files).filter(k=>!k.endsWith('/.keep'));let ctx='';
 if(have.length){let tot=0;ctx='\n\nCurrent project files:\n';have.forEach(k=>{const c=P.files[k];if(tot+c.length<30000){tot+=c.length;ctx+='```file:'+k+'\n'+c+'\n```\n'}else ctx+='(file '+k+' omitted for size)\n'})}
 const past=H.filter(h=>h.r=='u').slice(-4,-1).map(h=>'- '+h.t.slice(0,160)).join('\n');
 const user=(past&&have.length?'Earlier requests in this project:\n'+past+'\n\n':'')+'Request: '+p+ctx;
 const status=(t)=>{const l=H[H.length-1];l.t=t;draw()};
 H.push({r:'j',t:T('بصمّم…','Designing…'),run:true});draw();
 let msgs=[{role:'system',content:SYS},{role:'user',content:user}];
 prev=JSON.parse(JSON.stringify(P));try{localStorage.j_bprev=JSON.stringify(prev)}catch{}
 const before=JSON.stringify(P.files);let out=await ask(msgs,120000);let f=parse(out);if(!Object.keys(f).length)throw Error(T('الرد مفيهوش ملفات','reply had no files'));
 B.applyFiles(f);B.showPane('prev');
 let fixes=0,r,pr;
 for(;;){status(T('بفحص الصفحة في بيئة معزولة…','Checking the page in a sandbox…'));r=await check();pr=problems(r);
  if(!pr.code.length||pr.net.length&&!pr.code.length)break;
  if(fixes>=MAXFIX)break;
  fixes++;status(T('لقيت أخطاء. بصلّحها ('+fixes+'/'+MAXFIX+')…','Found errors. Repairing ('+fixes+'/'+MAXFIX+')…'));
  msgs=[...msgs,{role:'assistant',content:out},{role:'user',content:'Running your code in a sandbox produced these errors:\n'+pr.code.map(e=>'- '+e).join('\n')+'\nFix every one of them. Output the full corrected content of each file that needs changes, in the same fenced file format, nothing else.'}];
  out=await ask(msgs,120000);const g=parse(out);if(!Object.keys(g).length)break;B.applyFiles(g)}
 return{fixes,pr,files:Object.keys(B.P().files).filter(k=>!k.endsWith('/.keep')).length,changed:before!==JSON.stringify(B.P().files)}}
const btn0=$('#bgo');const btn=btn0.cloneNode(true);btn0.replaceWith(btn);let busy=false;
btn.onclick=async()=>{if(busy)return;const p=$('#bp').value.trim();if(!p)return;busy=true;btn.disabled=true;btn.textContent=T('بيبني…','Building…');B.msg('');
 H.push({r:'u',t:p});$('#bp').value='';draw();
 try{const R=await build(p);const l=H[H.length-1];delete l.run;const net=R.pr.net.length,code=R.pr.code.length;
  if(!code&&!net){l.cls='ok';l.t=T('جاهز. اتفحص في بيئة معزولة: 0 أخطاء','Done. Checked in a sandbox: 0 errors')+(R.fixes?T(' بعد '+R.fixes+' تصليح تلقائي',' after '+R.fixes+' auto-repair'+(R.fixes>1?'s':'')):'');l.x=R.files+T(' ملف.',' files.')}
  else if(!code){l.cls='bad';l.t=T('جاهز، بس مكتبة خارجية ماتحمّلتش (النت؟)','Done, but an external library did not load (offline?)');l.x=R.pr.net.slice(0,2).join('; ')}
  else{l.cls='bad';l.t=T('اتبنى بس لسه فيه '+code+' خطأ بعد '+R.fixes+' محاولة تصليح','Built, but '+code+' error(s) remain after '+R.fixes+' repair attempt(s)');l.x=R.pr.code.slice(0,2).join('; ')}
  if(R.pr.env.length)l.x=(l.x?l.x+' ':'')+T('(WebGL مش متاح هنا)','(WebGL unavailable in the test sandbox)');
  save();draw();if(R.changed||true)dispatchEvent(new CustomEvent('jbuilt',{detail:{prompt:p}}));window.__lastBuild={fixes:R.fixes,code:R.pr.code,net:R.pr.net,env:R.pr.env}}
 catch(e){const l=H[H.length-1];if(l&&l.r=='j'){delete l.run;l.cls='bad';l.t=e.code==='nokey'?T('محتاج مفتاح Gemini من الإعدادات.','Add a Gemini key in Settings first.'):T('فشل: ','Failed: ')+e.message;l.x=''}save();draw();window.__lastBuild={error:e.message}}
 busy=false;btn.disabled=false;btn.textContent=T('ابنِ','Build')};
document.querySelector('#langbtn')&&document.querySelector('#langbtn').addEventListener('click',()=>setTimeout(()=>{btn.textContent=T('ابنِ','Build');draw()},80));
btn.textContent=T('ابنِ','Build');
draw();
window.__builder3={check,problems,H:()=>H,SYS,busy:()=>busy};
})();
