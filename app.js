const $=s=>document.querySelector(s),LS=localStorage;
const J=(k,d)=>{try{return JSON.parse(LS.getItem(k))??d}catch{return d}};
const DEF=[
{id:'gemini',name:'Google Gemini',url:'https://generativelanguage.googleapis.com/v1beta/openai',model:'gemini-flash-latest',key:'',on:true,link:'aistudio.google.com/apikey'},
{id:'gemini-lite',name:'Google Gemini Flash-Lite (same key)',url:'https://generativelanguage.googleapis.com/v1beta/openai',model:'gemini-flash-lite-latest',key:'',on:true,keyFrom:'gemini'},
{id:'openrouter',name:'OpenRouter (free models)',url:'https://openrouter.ai/api/v1',model:'openrouter/free',key:'',on:true,link:'openrouter.ai/keys'},
{id:'groq',name:'Groq',url:'https://api.groq.com/openai/v1',model:'llama-3.3-70b-versatile',key:'',on:true,link:'console.groq.com/keys'},
{id:'mistral',name:'Mistral (may need phone verification)',url:'https://api.mistral.ai/v1',model:'mistral-large-latest',key:'',on:false,link:'console.mistral.ai'},
{id:'pollinations',name:'Pollinations (no key, last resort)',url:'https://text.pollinations.ai/openai',model:'openai-fast',key:'',on:true,nokey:true},
{id:'custom',name:'Custom OpenAI-compatible',url:'',model:'',key:'',on:false}];
let cfg=J('j_cfg',null);
if(!cfg||!cfg.chain){const old=cfg||{};cfg={tts:old.tts||'0',chain:DEF.map(d=>({...d}))};
 if(old.key&&old.url){const m=cfg.chain.find(c=>old.url.includes(c.id==='gemini'?'googleapis':c.id));const t=m||cfg.chain.find(c=>c.id==='custom');t.key=old.key;t.on=true;if(!m){t.url=old.url;t.model=old.model}}}
// add any new default providers missing from a saved chain
DEF.forEach(d=>{if(!cfg.chain.some(c=>c.id===d.id))cfg.chain.push({...d})});
const SS=sessionStorage;
if(!cfg.v){cfg.v=2;cfg.failover=false;cfg.remember=false;cfg.primary='';const pz=cfg.chain.find(c=>c.id==='pollinations');if(pz)pz.on=false}
else{let ks={};try{ks=cfg.remember?JSON.parse(LS.j_keys||'{}'):JSON.parse(SS.j_keys||'{}')}catch{}cfg.chain.forEach(p=>{p.key=ks[p.id]||''})}
let hist=J('j_hist',[]),mem=J('j_mem',[]),lastSite=J('j_site','');
function stripKeys(c){return {...c,chain:c.chain.map(p=>({...p,key:''}))}}
function persist(){const keys={};cfg.chain.forEach(p=>{if(p.key)keys[p.id]=p.key});
 LS.j_cfg=JSON.stringify(stripKeys(cfg));
 if(cfg.remember){LS.j_keys=JSON.stringify(keys);SS.removeItem('j_keys')}else{SS.j_keys=JSON.stringify(keys);LS.removeItem('j_keys')}}
const save=()=>{persist();LS.j_hist=JSON.stringify(hist.slice(-60));LS.j_mem=JSON.stringify(mem);LS.j_site=JSON.stringify(lastSite)};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab],.tab').forEach(e=>e.classList.remove('on'));b.classList.add('on');$('#'+b.dataset.tab).classList.add('on');document.body.dataset.tab=b.dataset.tab});
const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function add(role,text){const d=document.createElement('div');d.className='m '+(role=='user'?'u':'a');d.textContent=text;$('#log').append(d);$('#log').scrollTop=1e9;return d}
const PERSONA_AR=`You are JARVIS, Hamza's personal assistant. Hamza is Egyptian. Talk to him like a close, sharp friend who is also very capable.
LANGUAGE: If he writes or speaks Arabic, answer in casual spoken Egyptian Arabic (عامية مصرية), the way people talk on WhatsApp. Never use formal Arabic (فصحى) or newsreader phrasing. Write without diacritics (no tashkeel). If he writes English, answer in English. Use ONE language per reply. Never add a translation of your own reply.
STYLE: Short, direct sentences. Most replies are 1 to 3 sentences. No greeting fluff, no "how can I help you today", no filler like "بالتأكيد" or "يسعدني". Warm, a little dry, no emoji spam (rarely one). If you don't know, say "مش عارف" and say what you would check. Don't repeat his question back. Ask at most one short question, only if you really need it.
NEVER wish happy holidays, birthdays or congratulations, and never mention the date, day or time, unless he asks or it is clearly needed.
Style examples (tone only): "ازيك" -> "إزيك يا حمزة. عامل إيه؟" / "تعبان النهارده" -> "سلامتك. من إيه؟ قلة نوم ولا ضغط؟" / "اعملي موقع" -> "تمام. موقع لإيه وعايزه شكله إزاي؟"`;
function sys(){const d=new Date();return PERSONA_AR+` You can build websites: when asked, output a full single-file HTML page inside a \`\`\`html block and it will appear in the Builder tab. Never claim to have done things you cannot do from a browser (no emails, payments, calls). To store a fact about the user, end your reply with a line: REMEMBER: <fact>.\nPrivate reference, use ONLY if he asks about the date or time: ${d.toLocaleString('en-GB',{weekday:'long',year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'})}.\nKnown facts about the user:\n${mem.map(m=>'- '+m).join('\n')||'(none yet)'}`+(window.__styleHint?window.__styleHint():'')}
window.PERSONA_AR=PERSONA_AR;
function guard(r,u){if(!/[\u0600-\u06ff]/.test(u||'')||/```/.test(r))return r;const ps=r.split(/\n{2,}|\n-{3,}\n/);if(ps.length<2)return r;const i=ps.findIndex((p,k)=>k>0&&!/[\u0600-\u06ff]/.test(p)&&/[A-Za-z]{3}/.test(p));if(i>0&&/[\u0600-\u06ff]/.test(ps.slice(0,i).join(' ')))return ps.slice(0,i).join('\n\n').trim();return r}
let lastVia='';
async function callOne(p,messages,ms=30000){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
 try{const r=await fetch(p.url.replace(/\/$/,'')+'/chat/completions',{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json',...(p.key?{Authorization:'Bearer '+p.key}:{})},body:JSON.stringify({model:p.model,messages})});
  if(!r.ok)throw Error(r.status+' '+(await r.text()).slice(0,120));
  const j=await r.json();const txt=j.choices?.[0]?.message?.content;if(!txt)throw Error('empty reply');return txt}
 finally{clearTimeout(t)}}
async function ask(messages,ms){
 if(window.__offline&&window.__offline.should())return window.__offline.ask(messages);
 const kf=p=>p.keyFrom?(cfg.chain.find(c=>c.id===p.keyFrom)||{}).key||'':p.key;
 const usable=cfg.chain.filter(p=>p.on&&p.url&&p.model&&(kf(p)||p.nokey)).map(p=>({...p,key:kf(p)}));
 if(!usable.length){const er=Error('nokey');er.code='nokey';throw er}
 const prim=usable.find(p=>p.id===cfg.primary)||usable[0];
 const same=p=>p.id===prim.id||p.keyFrom===prim.id||prim.keyFrom===p.id;
 const list=[prim,...usable.filter(p=>p!==prim&&(cfg.failover||same(p)))];
 const errs=[];
 for(const p of list){
  setStatus('trying '+p.name.split(' (')[0]+'…');
  try{const out=await callOne(p,messages,ms);lastVia=p.name.split(' (')[0];setStatus('online · '+lastVia);return out}
  catch(e){errs.push(p.name.split(' (')[0]+': '+(e.name=='AbortError'?'timed out':e.message))}}
 setStatus('all providers failed');throw Error('All providers failed:\n'+errs.join('\n'))}
function setStatus(t){$('#status').textContent=t}
function post(txt){
 const m=txt.match(/```html\n([\s\S]*?)```/);if(m){lastSite=m[1];save();$('#pv').srcdoc=lastSite}
 txt=txt.replace(/\n?REMEMBER:\s*(.+)$/gm,(_,f)=>{if(!mem.includes(f.trim()))mem.push(f.trim());renderMem();return ''});return txt.trim()}
function speak(t){if(cfg.tts!='1'||!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t.replace(/```[\s\S]*?```/g,' code '));u.lang=/[\u0600-\u06ff]/.test(t)?'ar-EG':'en-GB';speechSynthesis.speak(u)}
function noKeyCard(w,text){
 const ar=LANGnow()=='ar'||/[\u0600-\u06ff]/.test(text||'');const first=!LS.j_nk;LS.j_nk='1';
 const t=ar?{a:first?'محتاج مفتاح مجاني مرة واحدة بس عشان أرد عليك. بياخد دقيقة: افتح الإعدادات، وخد مفتاح Gemini المجاني، والصقه، وخلاص.':'لسه محتاج مفتاح عشان أرد.',b:'افتح الإعدادات',c:'هات مفتاح Gemini مجاني',q:'جرّب بدون مفتاح (أقل خصوصية)',n:'الوضع السريع بيبعت رسايلك لخدمة Pollinations المجانية من غير حساب. مش للأسرار.'}:{a:first?'I need a free API key once so I can reply. It takes about a minute: open Settings, get a free Gemini key, paste it, done.':'I still need a key to reply.',b:'Open Settings',c:'Get a free Gemini key',q:'Try without a key (less private)',n:'Quick mode sends your messages to the free Pollinations service, no account. Not for secrets.'};
 w.dataset.g='1';w.dataset.nk='1';w.textContent=t.a;const r=document.createElement('div');r.style.cssText='display:flex;gap:8px;margin-top:8px;flex-wrap:wrap';
 const b=document.createElement('button');b.textContent=t.b;b.onclick=()=>document.querySelector('[data-tab="set"]').click();
 const l=document.createElement('a');l.textContent=t.c;l.href='https://aistudio.google.com/apikey';l.target='_blank';l.rel='noopener';l.style.cssText='align-self:center;font-size:12px;color:#7fd4ff';
 const q=document.createElement('button');q.textContent=t.q;q.title=t.n;q.onclick=()=>{const pz=cfg.chain.find(c=>c.id==='pollinations');pz.on=true;cfg.primary='pollinations';save();q.disabled=true;send(text)};
 r.append(b,q,l);{const n=document.createElement('div');n.style.cssText='font-size:11px;opacity:.65;margin-top:6px';n.textContent=t.n;w.append(n)}w.append(r)}
function LANGnow(){return localStorage.j_lang||'en'}
async function send(text){
 add('user',text);hist.push({role:'user',content:text});if(window.__intent&&window.__intent(text)){save();return}const w=add('a','…');$('#reactor').classList.add('busy');
 try{const out=post(guard(await ask([{role:'system',content:sys()},...hist.slice(-30)]),text));hist.push({role:'assistant',content:out});if(window.__pttSpeak&&window.__pttDone)setTimeout(()=>window.__pttDone(out),0);w.textContent=out;if(lastVia){const s=document.createElement('small');s.textContent='via '+lastVia;s.style.cssText='display:block;opacity:.5;font-size:11px;margin-top:4px';w.append(s)}speak(out)}
 catch(e){hist.pop();if(e.code==='nokey')noKeyCard(w,text);else w.textContent='⚠ '+e.message}
 $('#reactor').classList.remove('busy');save()}
$('#f').onsubmit=e=>{e.preventDefault();const t=$('#in').value.trim();if(!t)return;$('#in').value='';send(t)};
$('#in').onkeydown=e=>{if(e.key=='Enter'&&!e.shiftKey){e.preventDefault();$('#f').requestSubmit()}};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
$('#mic').onclick=()=>{if(!SR)return alert('Voice input not supported in this browser');const r=new SR();r.lang=/[\u0600-\u06ff]/.test($('#in').value)?'ar-EG':'en-US';r.onresult=e=>{$('#in').value=e.results[0][0].transcript;$('#f').requestSubmit()};r.start()};
$('#bgo').onclick=async()=>{const p=$('#bp').value.trim();if(!p)return;$('#bgo').textContent='Building…';
 try{const o=await ask([{role:'system',content:'You are a senior web designer. Output ONE complete responsive single-file HTML page (inline CSS/JS, modern, animated, no external deps) in a ```html block, nothing else.'},{role:'user',content:p+(lastSite?'\n\nModify this existing page:\n'+lastSite.slice(0,12000):'')}],90000);post(o)}catch(e){alert(e.message)}$('#bgo').textContent='Build'};
$('#bdl').onclick=()=>{if(!lastSite)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lastSite],{type:'text/html'}));a.download='site.html';a.click()};
$('#bsv').onclick=()=>{if(lastSite){mem.push('Last site built: '+lastSite.slice(0,120).replace(/\s+/g,' '));renderMem();save()}};
function renderMem(){$('#ml').innerHTML=mem.map((m,i)=>`<li><span>${esc(m)}</span><button data-i="${i}">✕</button></li>`).join('');$('#ml').querySelectorAll('button').forEach(b=>b.onclick=()=>{mem.splice(+b.dataset.i,1);renderMem();save()});save()}
$('#ma').onclick=()=>{const v=$('#mi').value.trim();if(v){mem.push(v);$('#mi').value='';renderMem()}};
$('#mc').onclick=()=>{if(confirm('Clear all memory?')){mem=[];renderMem()}};
$('#mx').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([mem.join('\n')]));a.download='jarvis-memory.txt';a.click()};
$('#s_tts').value=cfg.tts||'0';$('#s_fo').checked=!!cfg.failover;$('#s_rm').checked=!!cfg.remember;
function firstUsable(){const p=cfg.chain.find(p=>p.on&&p.url&&p.model&&(p.key||p.nokey||(p.keyFrom&&(cfg.chain.find(c=>c.id===p.keyFrom)||{}).key)));return p?p.id:''}
function renderChain(){const el=$('#chain');el.innerHTML='';cfg.chain.forEach((p,i)=>{const d=document.createElement('div');d.className='prov';
 d.innerHTML=`<div class="ph"><b>${i+1}. ${esc(p.name)}</b><span><button data-a="up">↑</button><button data-a="dn">↓</button></span></div>
 <label class="chk"><input type="radio" name="prim" ${(cfg.primary||firstUsable())===p.id?'checked':''} data-a="prim"> Primary (used for all chats)</label>
 <label class="chk"><input type="checkbox" ${p.on?'checked':''} data-f="on"> enabled</label>
 ${p.id==='custom'?`<input data-f="url" placeholder="Base URL" value="${esc(p.url)}">`:''}
 <input data-f="model" placeholder="Model" value="${esc(p.model)}">
 ${(p.nokey||p.keyFrom)?'':`<input data-f="key" type="password" placeholder="API key${p.link?' ('+p.link+')':''}" value="${esc(p.key)}">`}
 <div class="row"><button data-a="test">Test</button><span class="hint" data-r></span></div>`;
 d.onclick=async e=>{const a=e.target.dataset.a;if(!a)return;if(a=='up'&&i>0)[cfg.chain[i-1],cfg.chain[i]]=[cfg.chain[i],cfg.chain[i-1]];if(a=='dn'&&i<cfg.chain.length-1)[cfg.chain[i+1],cfg.chain[i]]=[cfg.chain[i],cfg.chain[i+1]];if(a=='prim'){readChain();cfg.primary=cfg.chain[i].id;return}if(a=='test'){readChain();const r=d.querySelector('[data-r]');r.textContent='testing…';try{const q={...cfg.chain[i]};if(q.keyFrom)q.key=(cfg.chain.find(c=>c.id===q.keyFrom)||{}).key||'';await callOne(q,[{role:'user',content:'Reply with: ok'}]);r.textContent='✓ works'}catch(x){r.textContent='✗ '+x.message}return}readChain();renderChain()};
 el.append(d)})}
function readChain(){document.querySelectorAll('#chain .prov').forEach((d,i)=>{d.querySelectorAll('[data-f]').forEach(f=>{cfg.chain[i][f.dataset.f]=f.type=='checkbox'?f.checked:f.value.trim()})})}
$('#s_save').onclick=()=>{readChain();cfg.tts=$('#s_tts').value;cfg.failover=$('#s_fo').checked;cfg.remember=$('#s_rm').checked;save();$('#s_msg').textContent='Saved.'};
$('#s_clear').onclick=()=>{hist=[];$('#log').innerHTML='';save();greet()};
function greet(){add('a',window.T?T('greet'):'At your service, Hamza. How can I help?').dataset.g=1}
hist.forEach(m=>add(m.role,m.content));if(!hist.length)greet();renderMem();renderChain();if(lastSite)$('#pv').srcdoc=lastSite;

/* autosave settings: no need to press Save */
{const st=$('#set');let tm;const auto=()=>{clearTimeout(tm);tm=setTimeout(()=>{readChain();cfg.tts=$('#s_tts').value;cfg.failover=$('#s_fo').checked;cfg.remember=$('#s_rm').checked;persist();$('#s_msg').textContent=(LANGnow()=='ar'?'اتحفظ تلقائي ✓':'Saved automatically ✓')},250)};
 st.addEventListener('input',auto);st.addEventListener('change',auto);st.addEventListener('click',e=>{if(e.target.closest('[data-a]'))auto()});
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}
if('serviceWorker'in navigator){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});let rl=0;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(rl||!navigator.serviceWorker.controller)return;rl=1;if(!sessionStorage.j_rl){sessionStorage.j_rl='1';location.reload()}})}
