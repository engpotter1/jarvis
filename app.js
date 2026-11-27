const $=s=>document.querySelector(s),LS=localStorage;
const J=(k,d)=>{try{return JSON.parse(LS.getItem(k))??d}catch{return d}};
const P={gemini:['https://generativelanguage.googleapis.com/v1beta/openai','gemini-flash-latest'],openai:['https://api.openai.com/v1','gpt-4o-mini']};
let cfg=J('j_cfg',{prov:'gemini',url:P.gemini[0],model:P.gemini[1],key:'',tts:'0'});if(!cfg.prov){if(!cfg.key)cfg={prov:'gemini',url:P.gemini[0],model:P.gemini[1],key:'',tts:cfg.tts||'0'};else cfg.prov=cfg.url.includes('openai.com')?'openai':'custom'}
let hist=J('j_hist',[]),mem=J('j_mem',[]),lastSite=J('j_site','');
const save=()=>{LS.j_cfg=JSON.stringify(cfg);LS.j_hist=JSON.stringify(hist.slice(-60));LS.j_mem=JSON.stringify(mem);LS.j_site=JSON.stringify(lastSite)};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button,.tab').forEach(e=>e.classList.remove('on'));b.classList.add('on');$('#'+b.dataset.tab).classList.add('on')});
const esc=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function add(role,text){const d=document.createElement('div');d.className='m '+(role=='user'?'u':'a');d.textContent=text;$('#log').append(d);$('#log').scrollTop=1e9;return d}
function sys(){return `You are JARVIS, the personal AI assistant of Hamza (like Tony Stark's J.A.R.V.I.S, but real). Be sharp, warm, a little witty, concise. Reply in the user's language (Egyptian Arabic or English). You can build websites: when asked, output a full single-file HTML page inside a \`\`\`html block and it will appear in the Builder tab. Never claim to have done things you cannot do from a browser (no emails, payments, calls). To store a fact about the user, end your reply with a line: REMEMBER: <fact>.\nCurrent time: ${new Date().toString()}\nKnown facts about the user:\n${mem.map(m=>'- '+m).join('\n')||'(none yet)'}`}
async function ask(messages){
 if(!cfg.key)throw Error('Add your API key in Settings first (Gemini keys are free at aistudio.google.com/apikey).');
 const r=await fetch(cfg.url.replace(/\/$/,'')+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+cfg.key},body:JSON.stringify({model:cfg.model,messages})});
 if(!r.ok)throw Error('API '+r.status+': '+(await r.text()).slice(0,200));
 return (await r.json()).choices[0].message.content}
function post(txt){
 const m=txt.match(/```html\n([\s\S]*?)```/);if(m){lastSite=m[1];save();$('#pv').srcdoc=lastSite}
 txt=txt.replace(/\n?REMEMBER:\s*(.+)$/gm,(_,f)=>{if(!mem.includes(f.trim()))mem.push(f.trim());renderMem();return ''});return txt.trim()}
function speak(t){if(cfg.tts!='1'||!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t.replace(/```[\s\S]*?```/g,' code '));u.lang=/[\u0600-\u06ff]/.test(t)?'ar-EG':'en-GB';speechSynthesis.speak(u)}
async function send(text){
 add('user',text);hist.push({role:'user',content:text});const w=add('a','…');$('#reactor').classList.add('busy');
 try{const out=post(await ask([{role:'system',content:sys()},...hist.slice(-30)]));hist.push({role:'assistant',content:out});w.textContent=out;speak(out)}
 catch(e){w.textContent='⚠ '+e.message;hist.pop()}
 $('#reactor').classList.remove('busy');save()}
$('#f').onsubmit=e=>{e.preventDefault();const t=$('#in').value.trim();if(!t)return;$('#in').value='';send(t)};
$('#in').onkeydown=e=>{if(e.key=='Enter'&&!e.shiftKey){e.preventDefault();$('#f').requestSubmit()}};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
$('#mic').onclick=()=>{if(!SR)return alert('Voice input not supported in this browser');const r=new SR();r.lang=/[\u0600-\u06ff]/.test($('#in').value)?'ar-EG':'en-US';r.onresult=e=>{$('#in').value=e.results[0][0].transcript;$('#f').requestSubmit()};r.start()};
$('#bgo').onclick=async()=>{const p=$('#bp').value.trim();if(!p)return;$('#bgo').textContent='Building…';
 try{const o=await ask([{role:'system',content:'You are a senior web designer. Output ONE complete responsive single-file HTML page (inline CSS/JS, modern, animated, no external deps) in a ```html block, nothing else.'},{role:'user',content:p+(lastSite?'\n\nModify this existing page:\n'+lastSite.slice(0,12000):'')}]);post(o)}catch(e){alert(e.message)}$('#bgo').textContent='Build'};
$('#bdl').onclick=()=>{if(!lastSite)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lastSite],{type:'text/html'}));a.download='site.html';a.click()};
$('#bsv').onclick=()=>{if(lastSite){mem.push('Last site built: '+lastSite.slice(0,120).replace(/\s+/g,' '));renderMem();save()}};
function renderMem(){$('#ml').innerHTML=mem.map((m,i)=>`<li><span>${esc(m)}</span><button data-i="${i}">✕</button></li>`).join('');$('#ml').querySelectorAll('button').forEach(b=>b.onclick=()=>{mem.splice(+b.dataset.i,1);renderMem();save()});save()}
$('#ma').onclick=()=>{const v=$('#mi').value.trim();if(v){mem.push(v);$('#mi').value='';renderMem()}};
$('#mc').onclick=()=>{if(confirm('Clear all memory?')){mem=[];renderMem()}};
$('#mx').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([mem.join('\n')]));a.download='jarvis-memory.txt';a.click()};
['url','model','key','tts','prov'].forEach(k=>$('#s_'+k).value=cfg[k]||'');
$('#s_prov').onchange=()=>{const p=P[$('#s_prov').value];if(p){$('#s_url').value=p[0];$('#s_model').value=p[1]}};
$('#s_list').onclick=async()=>{try{const r=await fetch($('#s_url').value.replace(/\/$/,'')+'/models',{headers:{Authorization:'Bearer '+$('#s_key').value.trim()}});if(!r.ok)throw Error(r.status);const j=await r.json();$('#models').innerHTML=(j.data||[]).map(m=>'<option value="'+esc(String(m.id).replace('models/',''))+'">').join('');$('#s_msg').textContent=(j.data||[]).length+' models loaded. Tap the Model field to pick.'}catch(e){$('#s_msg').textContent='Could not load models: '+e.message}};
$('#s_save').onclick=()=>{['url','model','key','tts','prov'].forEach(k=>cfg[k]=$('#s_'+k).value.trim());save();$('#s_msg').textContent='Saved.'};
$('#s_clear').onclick=()=>{hist=[];$('#log').innerHTML='';save();greet()};
function greet(){add('a','At your service, Hamza. How can I help?')}
hist.forEach(m=>add(m.role,m.content));if(!hist.length)greet();renderMem();if(lastSite)$('#pv').srcdoc=lastSite;
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
