/* Offline mode: opt-in on-device model (WebLLM). Nothing is downloaded until the user taps. */
(()=>{
const $=s=>document.querySelector(s),ar=()=>(localStorage.j_lang||'en')=='ar',T_=(a,e)=>ar()?a:e;
const MODELS=[['SmolLM2-360M-Instruct-q4f16_1-MLC','Light · ~0.2 GB','~200 MB'],['Qwen2.5-0.5B-Instruct-q4f16_1-MLC','Balanced · ~0.35 GB','~350 MB'],['Qwen2.5-1.5B-Instruct-q4f16_1-MLC','Better · ~1 GB (needs a strong phone)','~1 GB']];
const LIB=()=>window.__webllmURL||'https://esm.run/@mlc-ai/web-llm@0.2.79';
let O={};try{O=JSON.parse(localStorage.j_off||'{}')}catch{}
const saveO=()=>localStorage.j_off=JSON.stringify(O);
let engine=null,loading=false;
const PERSONA=()=>(window.PERSONA_AR&&ar()?window.PERSONA_AR:'You are Jarvis, a short, direct, friendly personal assistant. Answer briefly.')+'\nYou are the small OFFLINE on-device model: keep answers short and simple, say so if unsure.';
async function support(){const r={webgpu:!!navigator.gpu,ram:navigator.deviceMemory||null,cores:navigator.hardwareConcurrency||null,adapter:false};
 if(navigator.gpu){try{r.adapter=!!(await navigator.gpu.requestAdapter())}catch{}}
 try{const e=await navigator.storage.estimate();r.free=Math.round((e.quota-e.usage)/1048576)}catch{}return r}
async function load(onp){if(engine)return engine;if(loading)throw Error('already loading');loading=true;
 try{const lib=await import(LIB());const id=O.model||MODELS[1][0];
  engine=await lib.CreateMLCEngine(id,{initProgressCallback:p=>onp&&onp(p)});O.ready=id;saveO();return engine}
 finally{loading=false}}
async function localAsk(messages){const e=await load();const m=[{role:'system',content:PERSONA()},...messages.filter(x=>x.role!='system')];
 const r=await e.chat.completions.create({messages:m,max_tokens:400,temperature:.6});return r.choices[0].message.content}
window.__offline={should:()=>!!(O.enabled&&O.ready&&!navigator.onLine),ask:async m=>{const t=await localAsk(m);window.__lastVia='offline';setBadge(true);return t},state:()=>({...O,loaded:!!engine}),support};
function setBadge(on){let b=$('#offb');if(!b){b=document.createElement('div');b.id='offb';document.body.appendChild(b)}b.hidden=!on;b.textContent=T_('أوفلاين · نموذج محلي، إجابات أضعف','Offline · on-device model, weaker answers')}
function netBadge(){const off=!navigator.onLine;let b=$('#offb');if(off&&!(O.enabled&&O.ready)){setBadge(true);$('#offb').textContent=T_('مفيش نت · الشات والذاكرة محفوظين، الردود محتاجة نت (فعّل وضع الأوفلاين في الإعدادات)','No internet · chats and memory are saved; replies need internet (enable Offline mode in Settings)')}else if(off){setBadge(true)}else if(b)b.hidden=true}
addEventListener('online',netBadge);addEventListener('offline',netBadge);
const style=document.createElement('style');style.textContent='#offb{position:fixed;z-index:25;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 52px);max-width:92vw;padding:6px 14px;border-radius:999px;background:rgba(40,28,6,.92);border:1px solid rgba(255,190,80,.5);color:#ffd9a0;font-size:12px;text-align:center}#offb[hidden]{display:none}#obox{border:1px solid rgba(95,212,255,.25);border-radius:14px;padding:12px;margin:12px 0}#obox select,#obox button{margin:4px 0}#oprog{height:6px;border-radius:4px;background:rgba(95,212,255,.15);overflow:hidden;margin:6px 0}#oprog i{display:block;height:100%;width:0;background:#5fd4ff;transition:width .3s}';document.head.appendChild(style);
const set=$('#set'),saveRow=$('#s_save')&&$('#s_save').parentElement;
if(set&&saveRow){const box=document.createElement('div');box.id='obox';
 box.innerHTML=`<h4 id="oh"></h4><p class="hint" id="op"></p><label><span id="ol"></span><select id="o_model">${MODELS.map(m=>`<option value="${m[0]}">${m[1]}</option>`).join('')}</select></label>
<div><button type="button" id="o_test"></button> <button type="button" id="o_dl"></button> <button type="button" id="o_del"></button></div><div id="oprog" hidden><i></i></div><p class="hint" id="o_st"></p>
<label><input type="checkbox" id="o_on"> <span id="oe"></span></label>`;set.insertBefore(box,saveRow);
 const lab=()=>{$('#oh').textContent=T_('وضع الأوفلاين (اختياري)','Offline mode (optional)');$('#op').textContent=T_('بينزّل نموذج صغير على موبايلك مرة واحدة (يفضّل واي فاي) ويشتغل من غير نت. الإجابات أضعف من Gemini، والعربي ضعيف في النماذج الصغيرة. مفيش حاجة بتتبعت لأي حد وقت التشغيل. التحميل بيتم من مكتبة WebLLM (esm.run) وأوزان النموذج من Hugging Face، وبيبدأ بس لما تدوس.','Downloads a small model to this phone once (Wi-Fi recommended) and runs with no internet. Answers are weaker than Gemini and small models are weak in Arabic. Nothing you type leaves the phone when it runs. The download comes from the WebLLM library (esm.run) and model weights from Hugging Face, and starts only when you tap.');
  $('#ol').textContent=T_('النموذج','Model');$('#o_test').textContent=T_('اختبر موبايلي','Test my phone');$('#o_dl').textContent=T_('نزّل','Download');$('#o_del').textContent=T_('امسح النموذج','Delete model');$('#oe').textContent=T_('استخدمه تلقائيًا لما النت يقطع','Use automatically when offline')};lab();
 $('#o_model').value=O.model||MODELS[1][0];$('#o_on').checked=!!O.enabled;
 $('#o_model').onchange=()=>{O.model=$('#o_model').value;saveO()};
 $('#o_on').onchange=()=>{O.enabled=$('#o_on').checked;saveO();if(O.enabled&&!O.ready)$('#o_st').textContent=T_('نزّل النموذج الأول.','Download the model first.')};
 $('#o_test').onclick=async()=>{const s=await support();$('#o_st').textContent=`WebGPU: ${s.webgpu&&s.adapter?'yes':'NO'} · RAM: ${s.ram?s.ram+' GB (approx)':'?'} · cores: ${s.cores||'?'} · free storage: ${s.free?s.free+' MB':'?'}`+(s.webgpu&&s.adapter?'':T_(' · موبايلك مش هيشغّل النموذج (محتاج WebGPU).',' · this phone cannot run the model (needs WebGPU).'))};
 $('#o_dl').onclick=async()=>{const s=await support();if(!(s.webgpu&&s.adapter)){$('#o_st').textContent=T_('مفيش WebGPU على الجهاز ده، مش هينفع.','No WebGPU on this device, cannot run.');return}
  const m=MODELS.find(x=>x[0]==$('#o_model').value);if(!confirm(T_('هتنزّل ','Download ')+m[2]+T_(' دلوقتي. متأكد؟ يفضّل واي فاي.',' now? Wi-Fi recommended.')))return;
  O.model=m[0];saveO();try{navigator.storage.persist&&navigator.storage.persist()}catch{}
  $('#oprog').hidden=false;$('#o_dl').disabled=true;engine=null;
  try{await load(p=>{$('#oprog i').style.width=Math.round((p.progress||0)*100)+'%';$('#o_st').textContent=(p.text||'').slice(0,90)});$('#o_st').textContent=T_('جاهز. شغّل "استخدمه تلقائيًا" لو عايز.','Ready. Tick "use automatically when offline".');}
  catch(e){$('#o_st').textContent=T_('فشل التحميل: ','Download failed: ')+e.message}finally{$('#o_dl').disabled=false}};
 $('#o_del').onclick=async()=>{if(!confirm(T_('تمسح النموذج المحمّل؟','Delete the downloaded model?')))return;try{for(const k of await caches.keys())if(/webllm/i.test(k))await caches.delete(k)}catch{}engine=null;delete O.ready;O.enabled=false;saveO();$('#o_on').checked=false;$('#o_st').textContent=T_('اتمسح.','Deleted.')};
 document.querySelector('#langbtn')&&document.querySelector('#langbtn').addEventListener('click',()=>setTimeout(lab,60))}
netBadge();
})();
