/* JARVIS voice: WhatsApp-style hold-to-record, STT (Gemini audio via primary, else browser STT), voice replies */
(()=>{
const $=s=>document.querySelector(s),mic=$('#mic'),form=$('#f'),inp=$('#in');
const AR=()=>(localStorage.j_lang||'en')=='ar';
const S=k=>({hold:AR()?'اضغط مطوّلًا عشان تسجّل':'Hold to record',cancel:AR()?'اسحب لليسار للإلغاء':'Slide left to cancel',lock:AR()?'اسحب لفوق للتثبيت':'Slide up to lock',stt:AR()?'بسمع كلامك…':'Transcribing…',nomic:AR()?'مفيش إذن للمايك. فعّله من إعدادات المتصفح.':'Microphone permission is off. Enable it in browser settings.',nosr:AR()?'المتصفح ده مش بيدعم الصوت. جرّب Chrome.':'This browser has no voice input. Try Chrome.',fail:AR()?'ماقدرتش أفهم التسجيل. جرّب تاني.':"Couldn't transcribe that. Try again.",nokey:AR()?'التفريغ الصوتي محتاج مفتاح Gemini في الإعدادات.':'Voice transcription needs a Gemini key in Settings.',send:AR()?'إرسال':'Send',del:AR()?'حذف':'Delete',empty:AR()?'ماسمعتش حاجة.':'Heard nothing.'})[k];
/* UI */
const bar=document.createElement('div');bar.id='rec';bar.hidden=true;
bar.innerHTML='<span class="rdot"></span><b id="rt">0:00</b><span id="rh"></span><button type="button" id="rdel" hidden></button><button type="button" id="rsend" hidden></button><span id="rlock">🔒</span>';
form.style.position='relative';form.append(bar);
const toast=document.createElement('div');toast.id='vtoast';toast.hidden=true;form.append(toast);
function say(t){toast.textContent=t;toast.hidden=false;clearTimeout(say.t);say.t=setTimeout(()=>toast.hidden=true,2600)}
const st=document.createElement('style');st.textContent=`#rec{position:absolute;inset:0;display:flex;align-items:center;gap:10px;padding:0 12px;background:#030a12;border:1px solid rgba(255,90,90,.5);border-radius:14px;z-index:6;animation:tin .2s}
#rec[hidden],#vtoast[hidden]{display:none}.rdot{width:10px;height:10px;border-radius:50%;background:#ff4d4d;box-shadow:0 0 12px #ff4d4d;animation:p 1s infinite}
#rec b{font-variant-numeric:tabular-nums;color:#ffd7d7;min-width:38px}#rh{flex:1;font-size:12px;opacity:.7;text-align:center}
#rlock{position:absolute;right:6px;top:-46px;width:34px;height:34px;border-radius:50%;background:rgba(10,30,46,.95);border:1px solid rgba(95,212,255,.4);display:grid;place-items:center;font-size:15px;opacity:.7;transition:transform .15s,opacity .15s}
#rec.lk #rlock{opacity:1;transform:scale(1.2)}#rec.cn{border-color:#ff4d4d;background:#200606}
#mic.hot{background:#c33;color:#fff;transform:scale(1.35);box-shadow:0 0 22px rgba(255,80,80,.7);touch-action:none}
#vtoast{position:absolute;left:8px;right:8px;top:-40px;padding:8px 12px;border-radius:12px;background:rgba(10,30,46,.97);border:1px solid rgba(95,212,255,.3);font-size:12px;text-align:center;z-index:7}
.sp-btn{display:block;margin-top:6px;padding:3px 8px;font-size:11px;opacity:.7}[dir=rtl] #rlock{right:auto;left:6px}`;document.head.append(st);
mic.onclick=null;mic.style.touchAction='none';mic.title='';
/* recording state */
let rec=null;
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function useGemini(){const p=cfg.chain.find(c=>c.id===(cfg.primary||(typeof firstUsable=='function'?firstUsable():'')));if(!p)return null;const g=p.id=='gemini'||p.id=='gemini-lite'?cfg.chain.find(c=>c.id=='gemini'):null;return g&&g.key?g:null}
function cleanup(){if(!rec)return;clearInterval(rec.tm);try{rec.mr&&rec.mr.state!='inactive'&&rec.mr.stop()}catch{}try{rec.sr&&rec.sr.abort()}catch{}rec.stream&&rec.stream.getTracks().forEach(t=>t.stop());bar.hidden=true;bar.classList.remove('lk','cn');$('#rdel').hidden=$('#rsend').hidden=true;mic.classList.remove('hot');rec=null}
async function start(){
 if(rec)return;const r=rec={t0:Date.now(),locked:false,cancel:false,done:false,gem:useGemini()};
 bar.hidden=false;$('#rh').textContent='…';$('#rt').textContent='0:00';mic.classList.add('hot');
 r.tm=setInterval(()=>{$('#rt').textContent=fmt((Date.now()-r.t0)/1000)},250);
 if(window.island)island('think',S('stt').replace('…','')+' 🎙');
 if(r.gem){
  try{r.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch{cleanup();say(S('nomic'));return}
  if(rec!==r){r.stream.getTracks().forEach(t=>t.stop());return}
  r.chunks=[];const mt=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m));r.mr=mt?new MediaRecorder(r.stream,{mimeType:mt}):new MediaRecorder(r.stream);r.mr.ondataavailable=e=>e.data.size&&r.chunks.push(e.data);
  r.mr.onstop=()=>{if(r.cancel||!r.done)return;finishGemini(r)};r.mr.start(250);r.t0=Date.now();$('#rh').textContent=S('cancel')
 }else{
  if(!SR_){cleanup();say(S('nosr'));return}
  const sr=new SR_();r.sr=sr;sr.lang=(window.SPCODE&&window.SPCODE())||(AR()||/[\u0600-\u06ff]/.test(inp.value)?'ar-EG':'en-US');sr.interimResults=true;sr.continuous=true;r.text='';r.interim='';
  sr.onresult=e=>{let it='';for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal){r.text+=e.results[i][0].transcript+' ';}else it+=e.results[i][0].transcript}r.interim=it};
  sr.onerror=e=>{if(e.error=='not-allowed'||e.error=='service-not-allowed'){r.cancel=true;cleanup();if(window.island)island('idle',T('idle'));say(S('nomic'))}else if(e.error!='no-speech'&&e.error!='aborted'){r.cancel=true;cleanup();if(window.island)island('err',S('fail'));say(S('fail'))}};
  sr.onend=()=>{if(rec!==r||r.cancel)return;if(!r.done){r.text+=(r.interim||'')+' ';r.interim='';try{sr.start()}catch{try{const n=new SR_();n.lang=sr.lang;n.interimResults=true;n.continuous=true;n.onresult=sr.onresult;n.onerror=sr.onerror;n.onend=sr.onend;r.sr=n;n.start()}catch{}}return}const t=(r.text+' '+(r.interim||'')).trim();cleanup();deliver(t)};
  try{sr.start()}catch{cleanup();say(S('nosr'))}
 }
}
const SR_=window.SpeechRecognition||window.webkitSpeechRecognition;
function stop(send){const r=rec;if(!r)return;if(!send){r.cancel=true;cleanup();if(window.island)island('idle',T('idle'));return}
 if(Date.now()-r.t0<500&&!r.locked){lock();return}
 r.done=true;clearInterval(r.tm);
 if(r.gem){if(r.mr&&r.mr.state!='inactive'){setTimeout(()=>{try{r.mr.requestData()}catch{}try{r.mr.stop()}catch{cleanup()}},400)}else{cleanup();}}else{try{r.sr.stop()}catch{cleanup()}setTimeout(()=>{if(rec===r&&!r.cancel){const t=(r.text+' '+(r.interim||'')).trim();cleanup();deliver(t)}},2500)}
 bar.hidden=true;mic.classList.remove('hot')}
async function toWav(blob){const ab=await blob.arrayBuffer();const ac=new (window.AudioContext||window.webkitAudioContext)();const buf=await ac.decodeAudioData(ab);ac.close&&ac.close();
 const n=Math.ceil(buf.duration*16000);const oc=new OfflineAudioContext(1,n,16000);const src=oc.createBufferSource();src.buffer=buf;src.connect(oc.destination);src.start();const out=(await oc.startRendering()).getChannelData(0);
 const w=new DataView(new ArrayBuffer(44+out.length*2));const ws=(o,s)=>[...s].forEach((c,i)=>w.setUint8(o+i,c.charCodeAt(0)));
 ws(0,'RIFF');w.setUint32(4,36+out.length*2,true);ws(8,'WAVEfmt ');w.setUint32(16,16,true);w.setUint16(20,1,true);w.setUint16(22,1,true);w.setUint32(24,16000,true);w.setUint32(28,32000,true);w.setUint16(32,2,true);w.setUint16(34,16,true);ws(36,'data');w.setUint32(40,out.length*2,true);
 for(let i=0;i<out.length;i++)w.setInt16(44+i*2,Math.max(-1,Math.min(1,out[i]))*32767,true);
 let s='';const u=new Uint8Array(w.buffer);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}
async function gemText(key,b64){
 for(const m of ['gemini-flash-latest','gemini-flash-lite-latest']){
  try{const c=new AbortController(),t=setTimeout(()=>c.abort(),30000);
   const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent',{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:'Transcribe this ENTIRE voice message word for word, from the first word to the last. Do not summarize, do not skip or shorten anything, include every sentence. The speaker usually speaks Egyptian Arabic (may mix English words). '+(window.SPLANG&&window.SPLANG()=='en'?'The speaker speaks English. ':'The language is Egyptian Arabic (possibly with English words), never Spanish or other languages. ')+'Return only the transcript text in the original language and script, nothing else. If there is no speech, return an empty string.'},{inline_data:{mime_type:'audio/wav',data:b64}}]}]})});clearTimeout(t);
   if(!r.ok)continue;const j=await r.json();const tx=(j.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('').trim();if(tx)return tx}catch{}}
 return ''}
async function finishGemini(r){
 const key=r.gem.key,chunks=r.chunks,type=r.mr.mimeType||'audio/webm';cleanup();
 if(window.island)island('think',S('stt'));
 try{const b64=await toWav(new Blob(chunks,{type}));let t=await gemText(key,b64);if(!t){await new Promise(z=>setTimeout(z,700));t=await gemText(key,b64)}deliver(t)}catch{if(window.island)island('err',S('fail'));say(S('fail'))}}
function deliver(t){t=(t||'').trim();if(window.island)island('idle',T('idle'));if(!t){say(S('empty'));return}window.__v=1;try{say((AR()?'سمعت: ':'Heard: ')+(t.length>80?t.slice(0,80)+'…':t))}catch{}inp.value=t;form.requestSubmit()}
window.__rec={start:async()=>{await start();if(rec)lock()},stop:s=>stop(s)};
/* gestures */
let sx=0,sy=0,down=false;
mic.addEventListener('pointerdown',e=>{e.preventDefault();down=true;sx=e.clientX;sy=e.clientY;try{mic.setPointerCapture(e.pointerId)}catch{}start()});
mic.addEventListener('pointermove',e=>{if(!down||!rec||rec.locked)return;const dx=e.clientX-sx,dy=e.clientY-sy;const rtl=document.documentElement.dir=='rtl';const back=rtl?dx:-dx;
 bar.classList.toggle('cn',back>50);if(back>90){down=false;stop(false);return}
 if(dy<-70){down=false;lock()}});
function lock(){if(!rec)return;rec.locked=true;bar.hidden=false;bar.classList.add('lk');$('#rh').textContent='';const d=$('#rdel'),s=$('#rsend');d.hidden=s.hidden=false;d.textContent='🗑 '+S('del');s.textContent='➤ '+S('send');d.onclick=()=>stop(false);s.onclick=()=>stop(true)}
const up=e=>{if(!down)return;down=false;if(rec&&!rec.locked)stop(true)};
mic.addEventListener('pointerup',up);mic.addEventListener('pointercancel',()=>{if(down){down=false;if(rec&&!rec.locked)lock()}});
mic.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&rec)stop(false)});
/* voice replies */
let voices=[];const lv=()=>{voices=speechSynthesis.getVoices()};if(window.speechSynthesis){lv();speechSynthesis.onvoiceschanged=lv}
function doSpeak(t){if(!window.speechSynthesis)return Promise.resolve();speechSynthesis.cancel();const clean=t.replace(/```[\s\S]*?```/g,' code ').replace(/\n?via .*$/,'');const u=new SpeechSynthesisUtterance(clean);const ar=/[\u0600-\u06ff]/.test(clean);u.lang=ar?'ar-EG':'en-GB';
 const v=ar?(voices.find(v=>v.lang=='ar-EG')||voices.find(v=>/^ar/i.test(v.lang))):voices.find(v=>v.lang=='en-GB'||/^en/i.test(v.lang));if(v)u.voice=v;return new Promise(res=>{u.onend=u.onerror=()=>res();setTimeout(res,25000);speechSynthesis.speak(u)})}
window.__browserSpeak=doSpeak;const sayIt=t=>window.__tts?window.__tts.say(t):doSpeak(t);
window.speak=function(t){const on=cfg.tts=='1'||window.__v;window.__v=0;if(!on)return;sayIt(t)};
const log=$('#log');
function deco(){log.querySelectorAll('.m.a:not([data-sp])').forEach(m=>{if(m.dataset.nk)return;if(m.textContent.trim()==='…')return;m.dataset.sp='1';const b=document.createElement('button');b.className='sp-btn';b.textContent='🔊 '+(AR()?'اسمع':'Listen');b.onclick=()=>{const src=(m.firstChild.textContent||'').trim();if(document.body.classList.contains('speaking')||(window.speechSynthesis&&speechSynthesis.speaking)){window.__tts?__tts.stop():speechSynthesis.cancel();return}sayIt(src)};m.append(b)})}
new MutationObserver(deco).observe(log,{childList:true,subtree:true,characterData:true});deco();
window.__voice={start,stop,toWav,gemText};
})();
