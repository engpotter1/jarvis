/* JARVIS natural voice: Gemini TTS replies + Gemini Live hands-free talk mode. Audio goes only to the primary Gemini provider. */
(()=>{
const $=s=>document.querySelector(s),LS=localStorage;
const AR=()=>(LS.j_lang||'en')=='ar';
const VOICES=[['Achird','Friendly'],['Charon','Informative'],['Puck','Upbeat'],['Orus','Firm'],['Zubenelgenubi','Casual'],['Sadaltager','Knowledgeable'],['Fenrir','Excitable'],['Iapetus','Clear'],['Algieba','Smooth'],['Umbriel','Easy-going'],['Kore','Firm (f)'],['Zephyr','Bright (f)'],['Aoede','Breezy (f)'],['Sulafat','Warm (f)'],['Leda','Youthful (f)'],['Callirrhoe','Easy-going (f)']];
window.SPLANG=()=>localStorage.j_speech||'ar';
window.SPCODE=()=>({ar:'ar-EG',en:'en-US'})[window.SPLANG()]||'';
window.SPPIN=()=>{const l=window.SPLANG();return l=='ar'?'LANGUAGE RULE: The user speaks Egyptian Arabic, sometimes mixed with English words. Always reply in casual Egyptian Arabic unless he clearly speaks English. Never reply in any other language (never Spanish, French, etc). If the audio is unclear, assume Egyptian Arabic and ask him to repeat in Egyptian Arabic.':l=='en'?'LANGUAGE RULE: Always reply in English. Never reply in any other language.':'LANGUAGE RULE: Reply in the language he speaks, but only Arabic (Egyptian dialect) or English. Never Spanish or any other language. If unclear, assume Egyptian Arabic.'};
const STYLE='Speak casual Egyptian Arabic (Cairo street dialect, not formal Arabic), like a relaxed close friend chatting. Natural conversational pace, warm, a little playful, short natural pauses. Pronounce ق as a glottal stop and ج as hard g the Egyptian way.';
let V;try{V=JSON.parse(LS.j_voice||'{}')}catch{V={}}V=Object.assign({engine:'gemini',voice:'Achird',model:'gemini-3.8-flash-lite-tts'},V);if(!V.fast2){V.fast2=1;V.model='gemini-3.8-flash-lite-tts'}
const saveV=()=>LS.j_voice=JSON.stringify(V);
const T_=(a,e)=>AR()?a:e;
/* key: only the primary provider, only if it is Gemini */
function gemKey(){try{const pid=cfg.primary||(typeof firstUsable=='function'?firstUsable():'');if(pid!=='gemini'&&pid!=='gemini-lite')return '';const g=cfg.chain.find(c=>c.id==='gemini');return g&&g.key||''}catch{return ''}}
/* audio context */
let AC=null;const ctx=()=>{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume();return AC};
['pointerdown','keydown','touchstart'].forEach(e=>document.addEventListener(e,()=>{try{ctx()}catch{}},{once:false,passive:true}));
/* text cleaning for speech */
function clean(t){return t.replace(/```[\s\S]*?```/g,' ').replace(/\n?via .*$/gm,'').replace(/https?:\/\/\S+/g,' ').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,'').replace(/[*_#>`~|]/g,'').replace(/^\s*[-•]\s+/gm,'').replace(/\n+/g,'. ').replace(/\s+/g,' ').trim()}
function chunks(t){const sn=t.split(/(?<=[.!?؟…])\s+/);if(sn.length<2)return chunks0(t);const first=sn[0].length>160?null:sn[0];if(!first)return chunks0(t);return [first,...chunks0(sn.slice(1).join(' '))].slice(0,12)}
function chunks0(t){const s=t.split(/(?<=[.!?؟،…])\s+/),out=[];let cur='';s.forEach(x=>{if((cur+' '+x).length>200&&cur){out.push(cur);cur=x}else cur=(cur?cur+' ':'')+x});if(cur)out.push(cur);return out.slice(0,12)}
/* decode */
const b64u8=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
function findAudio(o,acc=[]){if(!o||typeof o!='object')return acc;const d=o.data||(o.inlineData&&o.inlineData.data)||(o.inline_data&&o.inline_data.data);const m=o.mime_type||o.mimeType||(o.inlineData&&o.inlineData.mimeType)||(o.inline_data&&o.inline_data.mime_type)||'';if(typeof d=='string'&&d.length>400&&(/audio|wav|l16|pcm/i.test(m)||!m))acc.push({d,m});for(const k in o)if(typeof o[k]=='object')findAudio(o[k],acc);return acc}
async function toBuffer(a){const u=b64u8(a.d);const c=ctx();if(u[0]==0x52&&u[1]==0x49&&u[2]==0x46)return await c.decodeAudioData(u.buffer.slice(0));
 const rate=+((a.m.match(/rate=(\d+)/)||[])[1]||24000);const n=Math.floor(u.length/2),b=c.createBuffer(1,n,rate),ch=b.getChannelData(0),dv=new DataView(u.buffer);for(let i=0;i<n;i++)ch[i]=dv.getInt16(i*2,true)/32768;return b}
/* Gemini TTS: Interactions API (3.8 models) first, then generateContent TTS models */
window.__ttsLast={};
async function post(url,key,body,ms=40000){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(url,{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(body)});if(!r.ok)throw Error(r.status+' '+(await r.text()).slice(0,140));return await r.json()}finally{clearTimeout(t)}}
const CACHE=new Map();
async function geminiTTS(text,key,opt={}){const voice=opt.voice||V.voice,errs=[];const ck=window.SPLANG()+'|'+voice+'|'+V.model+'|'+text;if(CACHE.has(ck))return CACHE.get(ck);const out=await geminiTTS0(text,key,opt,voice,errs);CACHE.set(ck,out);if(CACHE.size>24)CACHE.delete(CACHE.keys().next().value);return out}
async function geminiTTS0(text,key,opt,voice,errs){const order=(sessionStorage.j_tts_ok||'int').split(',');
 const tries={
  int:async()=>{for(const m of [V.model,V.model.includes('lite')?'gemini-3.8-flash-tts':'gemini-3.8-flash-lite-tts']){try{const j=await post('https://generativelanguage.googleapis.com/v1beta/interactions',key,{model:m,input:[{type:'user_input',content:[{type:'text',text,annotations:[{type:'speech_metadata',style:(window.SPLANG()=='en'?'Speak natural English like a relaxed friend.':STYLE)}]}]}],response_format:{type:'audio'},generation_config:{speech_config:[{voice}]}});const a=findAudio(j)[0];if(a)return {buf:await toBuffer(a),eng:'interactions/'+m}}catch(e){errs.push(m+': '+e.message)}}throw Error('x')},
  gen:async()=>{for(const m of ['gemini-3.1-flash-tts-preview','gemini-2.5-flash-preview-tts']){try{const j=await post('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent',key,{contents:[{parts:[{text:(window.SPLANG()=='en'?'Speak natural English like a relaxed friend.':STYLE)+'\n\n'+text}]}],generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:voice}}}}});const a=findAudio(j)[0];if(a)return {buf:await toBuffer(a),eng:'generateContent/'+m}}catch(e){errs.push(m+': '+e.message)}}throw Error('x')}};
 for(const k of [...new Set([...order,'int','gen'])]){try{const r=await tries[k]();sessionStorage.j_tts_ok=k;window.__ttsLast={ok:true,eng:r.eng};return r.buf}catch{}}
 window.__ttsLast={ok:false,err:errs.join(' | ')};throw Error(errs[errs.length-1]||'tts failed')}
/* playback */
let playTok=0,cur=null;
function stopAll(){playTok++;try{cur&&cur.stop()}catch{}cur=null;if(window.speechSynthesis)speechSynthesis.cancel();document.body.classList.remove('speaking')}
function playBuf(buf,tok){return new Promise(res=>{if(tok!==playTok)return res();const c=ctx(),s=c.createBufferSource();s.buffer=buf;s.connect(c.destination);cur=s;s.onended=()=>res();s.start()})}
function toast(t){const e=$('#vtoast');if(!e)return;e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,3500)}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let warmed=0;function warm(){if(warmed||!gemKey())return;warmed=1;try{fetch('https://generativelanguage.googleapis.com/',{mode:'no-cors',cache:'no-store'}).catch(()=>{})}catch{}}
['pointerdown','touchstart'].forEach(e=>document.addEventListener(e,warm,{passive:true}));
async function say(raw,opt={}){stopAll();const tok=playTok,text=clean(raw);if(!text)return;const key=gemKey();const t0=performance.now();window.__ttsMs={};
 if(V.engine=='gemini'&&key){const parts=chunks(text);const jobs=parts.map((p,i)=>i<3?geminiTTS(p,key,opt):null);jobs.forEach(j=>j&&j.catch(()=>{}));document.body.classList.add('speaking');toast(T_('بحمّل الصوت…','Loading voice…'));
  try{let started=false;for(let i=0;i<parts.length;i++){if(tok!==playTok)return;if(!jobs[i]){jobs[i]=geminiTTS(parts[i],key,opt);jobs[i].catch(()=>{})}if(parts[i+3]&&jobs[i+3]===null){jobs[i+3]=geminiTTS(parts[i+3],key,opt);jobs[i+3].catch(()=>{})}
    let b;if(i==0&&V.fast!==0){const r=await Promise.race([jobs[0].then(x=>({x})),wait(1500).then(()=>null)]);if(tok!==playTok)return;
      if(r)b=r.x;else{window.__ttsMs.slow=true;const bs=window.__browserSpeak?window.__browserSpeak(parts[0]):null;if(bs)await bs;if(tok!==playTok)return;started=true;window.__ttsMs.firstMs=Math.round(performance.now()-t0);window.__ttsMs.via='browser-first-chunk';continue}}
    else b=await jobs[i];
    if(tok!==playTok)return;if(!started){started=true;window.__ttsMs.firstMs=Math.round(performance.now()-t0);window.__ttsMs.via='gemini';const e=$('#vtoast');if(e)e.hidden=true}
    await playBuf(b,tok)}
   document.body.classList.remove('speaking');window.__ttsMs.totalMs=Math.round(performance.now()-t0);return}
  catch(e){document.body.classList.remove('speaking');if(tok!==playTok)return;toast(T_('الصوت الطبيعي مش شغال دلوقتي، هستخدم صوت المتصفح.','Natural voice failed, using the browser voice.'))}}
 window.__ttsMs.via='browser';(window.__browserSpeak||(()=>{}))(text)}
window.__tts={say,ms:()=>window.__ttsMs,stop:stopAll,gemKey,geminiTTS,V:()=>V,clean,chunks};
/* Settings block */
const set=$('#set'),saveRow=$('#s_save')&&$('#s_save').parentElement;
if(set&&saveRow){const box=document.createElement('div');box.id='vbox';box.innerHTML=`<h4 id="vh"></h4><p class="hint" id="vp"></p>
<label><span id="vl1"></span><select id="v_eng"><option value="gemini">Gemini (natural)</option><option value="browser">Browser (robotic)</option></select></label>
<label><span id="vl2"></span><select id="v_voice">${VOICES.map(v=>`<option value="${v[0]}">${v[0]} · ${v[1]}</option>`).join('')}</select></label>
<label><span id="vl3"></span><select id="v_model"><option value="gemini-3.8-flash-tts">Best (3.8 Flash TTS)</option><option value="gemini-3.8-flash-lite-tts">Fast (3.8 Flash-Lite TTS)</option></select></label>
<div class="row"><button type="button" id="v_test"></button><button type="button" id="v_all"></button></div><p class="hint" id="v_st"></p>`;set.insertBefore(box,saveRow);
 const lab=()=>{$('#vh').textContent=T_('الصوت','Voice');$('#vp').textContent=T_('الصوت الطبيعي بيبعت النص للمزوّد الأساسي Gemini بس، ومحتاج مفتاح Gemini.','Natural voice sends the reply text only to your primary Gemini provider and needs a Gemini key.');$('#vl1').textContent=T_('المحرك','Engine')+' ';$('#vl2').textContent=T_('الصوت','Voice')+' ';$('#vl3').textContent=T_('الجودة','Quality')+' ';$('#v_test').textContent=T_('جرّب الصوت','Test voice');$('#v_all').textContent=T_('جرّب كل الأصوات','Try all voices')};lab();
 $('#v_eng').value=V.engine;$('#v_voice').value=V.voice;$('#v_model').value=V.model;
 const upd=()=>{V.engine=$('#v_eng').value;V.voice=$('#v_voice').value;V.model=$('#v_model').value;saveV()};['v_eng','v_voice','v_model'].forEach(i=>$('#'+i).addEventListener('change',upd));
 const sample=T_('إزيك يا صاحبي؟ أنا جارفيس. عامل إيه النهارده، وإيه الأخبار؟','Hey, it is Jarvis. How is it going today?');
 $('#v_test').onclick=async()=>{upd();const k=gemKey();if(V.engine=='gemini'&&!k){$('#v_st').textContent=T_('محتاج مفتاح Gemini كمزوّد أساسي.','Needs a Gemini key as the primary provider.');return}$('#v_st').textContent='…';await say(sample);const l=window.__ttsLast;$('#v_st').textContent=V.engine!='gemini'?'Browser voice':l.ok?'✓ '+l.eng:'✗ '+(l.err||'failed')};
 $('#v_all').onclick=async()=>{upd();const k=gemKey();if(!k){$('#v_st').textContent=T_('محتاج مفتاح Gemini كمزوّد أساسي.','Needs a Gemini key as the primary provider.');return}const keep=V.voice;for(const v of VOICES.slice(0,10)){$('#v_st').textContent='▶ '+v[0]+' ('+v[1]+')';try{stopAll();const b=await geminiTTS(sample,k,{voice:v[0]});await playBuf(b,++playTok)}catch(e){$('#v_st').textContent='✗ '+e.message;break}}$('#v_st').textContent=T_('اختار اللي عجبك من القايمة.','Pick the one you like from the list.')};
 document.querySelector('#langbtn')&&document.querySelector('#langbtn').addEventListener('click',()=>setTimeout(lab,60))}
/* Talk mode (Gemini Live) */
const LIVE_URL='wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=';
let S=null;
const st=document.createElement('style');st.textContent=`#talk{position:fixed;inset:0;z-index:60;background:radial-gradient(circle at 50% 38%,#08233a 0,#02070d 62%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;animation:tin .3s}#talk[hidden]{display:none}
#torb{width:min(52vw,220px);height:min(52vw,220px);border-radius:50%;background:radial-gradient(circle at 35% 30%,#bff0ff,#2a8fd8 55%,#0a2f55);box-shadow:0 0 60px rgba(60,170,255,.55);transition:transform .08s linear,box-shadow .2s}
#talk.sp #torb{box-shadow:0 0 90px rgba(120,220,255,.9)}#talk.mt #torb{filter:grayscale(.9);opacity:.6}
#tstat{font-size:15px;letter-spacing:.08em;color:#9fd8f5}#tcap{max-width:560px;min-height:48px;text-align:center;line-height:1.6;color:#e6f6ff;font-size:17px;direction:auto}#tcap small{display:block;opacity:.55;font-size:13px;margin-bottom:4px}
#tbtn{display:flex;gap:12px}#tbtn button{padding:12px 22px;border-radius:999px;font-size:15px}#tend{background:#a22;color:#fff;border-color:#e66}
#tdiag{font:11px/1.4 monospace;color:#6aa;opacity:.8;max-width:92vw;text-align:center;word-break:break-all;margin-top:10px;direction:ltr}#talk.ptt #torb{filter:hue-rotate(40deg)}#talkb{padding:9px 11px}body.speaking #mic{box-shadow:0 0 14px rgba(95,212,255,.6)}`;document.head.append(st);
const ov=document.createElement('div');ov.id='talk';ov.hidden=true;ov.innerHTML='<div id="torb"></div><div id="tstat"></div><div id="tcap"></div><div id="tdiag"></div><div id="tbtn"><button id="tmute"></button><button id="tend"></button></div>';document.body.append(ov);
const form=$('#f'),mic=$('#mic');if(form&&mic){const tb=document.createElement('button');tb.type='button';tb.id='talkb';tb.textContent='🎧';tb.title='Talk';form.insertBefore(tb,mic);tb.onclick=openTalk}
const tstat=t=>$('#tstat').textContent=t,tcap=(a,b)=>$('#tcap').innerHTML=(a?'<small>'+esc2(a)+'</small>':'')+esc2(b||'');
const esc2=s=>(s||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
function liveInstr(){const base=window.SPPIN()+'\n'+(window.PERSONA_AR||'')+'\nYou are now speaking out loud in a live voice conversation. Speak like a relaxed friend: short turns, natural spoken Egyptian Arabic, informal fillers are fine, no lists, no markdown, no reading out symbols. Keep answers to one or two sentences unless he asks for more. If he interrupts, stop and listen.';const facts=(typeof mem!='undefined'&&mem.length)?'\nKnown facts about Hamza:\n'+mem.map(m=>'- '+m).join('\n'):'';const recent=(typeof hist!='undefined'?hist.slice(-6).map(m=>(m.role=='user'?'Hamza: ':'Jarvis: ')+String(m.content).slice(0,300)).join('\n'):'');return base+facts+(recent?'\nRecent chat (context only):\n'+recent:'')}
function down(f,from,to){if(from==to)return f;const r=from/to,n=Math.floor(f.length/r),o=new Int16Array(n);for(let i=0;i<n;i++){let s=0,c=0;for(let j=Math.floor(i*r);j<Math.floor((i+1)*r)&&j<f.length;j++){s+=f[j];c++}const v=Math.max(-1,Math.min(1,c?s/c:0));o[i]=v<0?v*32768:v*32767}return o}
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s)};
async function openTalk(){stopAll();const key=gemKey();
 if(!key){const w=add('a','');w.dataset.g='1';w.textContent=T_('وضع الكلام محتاج مفتاح Gemini كمزوّد أساسي. افتح الإعدادات وحط المفتاح.','Talk mode needs a Gemini key as the primary provider. Open Settings and add it.');return}
 if(!navigator.mediaDevices||!window.WebSocket){toast(T_('المتصفح ده مش بيدعم وضع الكلام.','This browser does not support talk mode.'));return}
 ov.hidden=false;ov.className='';$('#tmute').textContent=T_('كتم','Mute');$('#tend').textContent=T_('إنهاء','End');tstat(T_('بتوصّل…','Connecting…'));tcap('','');
 const AC0=window.AudioContext||window.webkitAudioContext;let preOut=null,preIn=null;try{preOut=new AC0({sampleRate:24000});preIn=new AC0();preOut.resume();preIn.resume()}catch{}
 const s=S={diag:{},ws:null,stream:null,ac:null,out:null,srcs:new Set(),next:0,muted:false,ended:false,uText:'',aText:'',ready:false,sent:0,got:0,level:0};
 try{s.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch{try{preOut&&preOut.close();preIn&&preIn.close()}catch{}closeTalk();toast(T_('مفيش إذن للمايك.','Microphone permission is off.'));return}
 if(window.island)island('think',T_('وضع الكلام','Talk mode'));
 const MODELS=['gemini-3.8-live','gemini-3.1-flash-live-preview','gemini-2.5-flash-native-audio-preview-12-2025'];s.mi=0;
 const connect=()=>{const ws=s.ws=new WebSocket(LIVE_URL+encodeURIComponent(key));s.model=MODELS[s.mi];
 ws.onopen=()=>ws.send(JSON.stringify({setup:{model:'models/'+MODELS[s.mi],generationConfig:{responseModalities:['AUDIO'],speechConfig:Object.assign({voiceConfig:{prebuiltVoiceConfig:{voiceName:V.voice}}},(window.SPCODE()&&!s.nolang)?{languageCode:window.SPCODE()}:{})},systemInstruction:{parts:[{text:liveInstr()}]},inputAudioTranscription:{},outputAudioTranscription:{}}}));
 ws.onmessage=async e=>{s.msgs=(s.msgs||0)+1;let t=e.data;if(t instanceof Blob)t=await t.text();let m;try{m=JSON.parse(t)}catch{return}onMsg(s,m)};
 ws.onerror=()=>{if(!s.ended&&!s.ready&&s.mi<MODELS.length-1)return;if(!s.ended)fail(s,T_('فشل الاتصال بـ Gemini Live.','Could not reach Gemini Live.'),true)};
 ws.onclose=ev=>{s.closeInfo=ev.code+(ev.reason?' '+ev.reason.slice(0,120):'');if(s.ws!==ws)return;diag(s);if(s.ended)return;if(!s.ready&&!s.nolang&&window.SPCODE()&&/language|speech|unknown name|invalid/i.test(ev.reason||'')){s.nolang=true;tstat('retry without languageCode');connect();return}if(!s.ready&&s.mi<MODELS.length-1){s.mi++;tstat(T_('بجرّب نموذج تاني…','Trying another model…'));connect();return}fail(s,s.ready?T_('الجلسة اتقفلت.','Session closed.'):T_('الاتصال اترفض: ','Connection refused: ')+(ev.reason||ev.code),true)}};
 connect();
 const ws0=()=>s.ws;
 s.out=preOut||new AC0({sampleRate:24000});s.ac=preIn||new AC0();try{await s.out.resume();await s.ac.resume()}catch{}const src=s.ac.createMediaStreamSource(s.stream);
 const feed=f=>{if(!s.ready||s.muted||s.ws.readyState!=1)return;let sum=0;for(let i=0;i<f.length;i++)sum+=f[i]*f[i];s.level=Math.sqrt(sum/f.length);const pcm=down(f,s.ac.sampleRate,16000);s.buf=(s.buf||[]);s.buf.push(pcm);s.bl=(s.bl||0)+pcm.length;if(s.bl>=1600){const all=new Int16Array(s.bl);let o=0;s.buf.forEach(b=>{all.set(b,o);o+=b.length});s.buf=[];s.bl=0;s.ws.send(JSON.stringify({realtimeInput:{audio:{data:b64(new Uint8Array(all.buffer)),mimeType:'audio/pcm;rate=16000'}}}));s.sent++}};
 try{const code='class P extends AudioWorkletProcessor{process(i){const c=i[0][0];if(c)this.port.postMessage(c.slice(0));return true}}registerProcessor("jp",P)';await s.ac.audioWorklet.addModule(URL.createObjectURL(new Blob([code],{type:'text/javascript'})));const n=new AudioWorkletNode(s.ac,'jp');n.port.onmessage=e=>feed(e.data);src.connect(n);const z=s.ac.createGain();z.gain.value=0;n.connect(z);z.connect(s.ac.destination);s.node=n}
 catch{const sp=s.ac.createScriptProcessor(4096,1,1);sp.onaudioprocess=e=>feed(new Float32Array(e.inputBuffer.getChannelData(0)));src.connect(sp);sp.connect(s.ac.destination);s.node=sp}
 s.t0=Date.now();s.msgs=0;s.speech=0;s.vis=setInterval(()=>{diag(s);if(s.level>.015)s.speech+=60;if(!s.ended&&s.ready&&s.speech>1500&&!s.msgs2&&Date.now()-s.t0>9000)fail(s,T_('جارفيس مرددش على صوتك.','Live did not respond to your voice.'),true);const l=Math.min(1,Math.max(s.level,s.outLevel||0)*6);$('#torb').style.transform='scale('+(1+l*.25)+')';s.outLevel=(s.outLevel||0)*.8},60)}
function onMsg(s,m){if(m.serverContent||m.toolCall)s.msgs2=(s.msgs2||0)+1;s.last=Object.keys(m)[0]+(m.serverContent?':'+Object.keys(m.serverContent).join('+'):'');if(m.error||m.goAway)s.err=JSON.stringify(m.error||m.goAway).slice(0,160);if(m.setupComplete){s.ready=true;tstat(T_('سامعك… اتكلم','Listening… go ahead'));return}
 if(m.goAway){tstat(T_('الجلسة هتخلص دلوقتي.','Session is about to end.'));return}
 const c=m.serverContent;if(!c)return;
 if(c.interrupted){flush(s);ov.classList.remove('sp');tstat(T_('سامعك…','Listening…'))}
 if(c.inputTranscription&&c.inputTranscription.text){s.uText+=c.inputTranscription.text;tcap(T_('إنت','You'),s.uText)}
 if(c.outputTranscription&&c.outputTranscription.text){s.aText+=c.outputTranscription.text;tcap('Jarvis',s.aText)}
 if(c.modelTurn&&c.modelTurn.parts)c.modelTurn.parts.forEach(p=>{if(p.inlineData&&p.inlineData.data){s.got++;enq(s,p.inlineData.data);ov.classList.add('sp');tstat(T_('بيرد…','Speaking…'))}});
 if(c.turnComplete){const u=s.uText.trim(),a=s.aText.trim();s.uText='';s.aText='';if(u){add('user',u);hist.push({role:'user',content:u})}if(a){add('a',a).dataset.g='1';hist.push({role:'assistant',content:a})}if(u||a)save();const wait=Math.max(0,(s.next-s.out.currentTime)*1000);setTimeout(()=>{if(!s.ended){ov.classList.remove('sp');tstat(T_('سامعك…','Listening…'))}},wait)}}
function enq(s,b){const u=b64u8(b),n=Math.floor(u.length/2),buf=s.out.createBuffer(1,n,24000),ch=buf.getChannelData(0),dv=new DataView(u.buffer);let sum=0;for(let i=0;i<n;i++){const v=dv.getInt16(i*2,true)/32768;ch[i]=v;sum+=v*v}s.outLevel=Math.sqrt(sum/n);const src=s.out.createBufferSource();src.buffer=buf;src.connect(s.out.destination);const t=Math.max(s.out.currentTime+.04,s.next);src.start(t);s.next=t+buf.duration;s.srcs.add(src);src.onended=()=>s.srcs.delete(src)}
function flush(s){s.srcs.forEach(x=>{try{x.stop()}catch{}});s.srcs.clear();s.next=0}
function diag(s){const d=$('#tdiag');if(!d)return;d.textContent=`ws=${s.ws?['connecting','open','closing','closed'][s.ws.readyState]:'-'} · mic=${s.ac?s.ac.state:'-'}@${s.ac?s.ac.sampleRate:'-'} · lvl=${(s.level||0).toFixed(3)} · sent=${s.sent||0} · recv=${s.msgs||0} · last=${s.last||'-'}${s.closeInfo?' · close='+s.closeInfo:''}${s.err?' · '+s.err:''}`}
function fail(s,msg,toPtt){s.failInfo=(msg||'')+(s.closeInfo?' ['+s.closeInfo+']':'');diag(s);tstat(msg);if(window.island)island('err',msg);s.ended=true;cleanTalk(s);window.__talkLastDiag=$('#tdiag').textContent;
 setTimeout(()=>{if(S===s){const d=$('#tdiag').textContent;closeTalk();pttOpen(msg+' ('+d+')')}},toPtt?600:2500)}
function cleanTalk(s){if(s.cleaned)return;s.cleaned=true;clearInterval(s.vis);try{s.ws&&s.ws.readyState<2&&s.ws.close()}catch{}try{s.stream&&s.stream.getTracks().forEach(t=>t.stop())}catch{}try{s.node&&s.node.disconnect()}catch{}try{s.ac&&s.ac.state!='closed'&&s.ac.close().catch(()=>{})}catch{}try{flush(s);s.out&&s.out.state!='closed'&&s.out.close().catch(()=>{})}catch{}}
function closeTalk(){const s=S;S=null;if(s){s.ended=true;cleanTalk(s)}ov.hidden=true;ov.className='';if(window.island)island('idle',T('idle'))}
$('#tend').onclick=()=>{if(P){pttClose();return}closeTalk()};
let P=null;
function pttOpen(why){if(P)return;P={rec:false};ov.hidden=false;ov.className='ptt';$('#tmute').textContent=T_('اضغط وكلّم','Tap to talk');$('#tmute').onclick=pttTap;$('#tend').textContent=T_('إنهاء','End');tstat(T_('وضع الضغط-والكلام (Live مش شغال)','Push-to-talk mode (Live is not working)'));tcap('',why||'');$('#tdiag').textContent=window.__talkLastDiag||'';window.__pttSpeak=true;window.__pttDone=out=>{if(!P)return;tstat(T_('بيرد…','Speaking…'));tcap('Jarvis',out);Promise.resolve(say(out)).then(()=>{if(P){P.rec=false;tstat(T_('اضغط وكلّم','Tap to talk'));$('#tmute').textContent=T_('اضغط وكلّم','Tap to talk')}})}}
function pttTap(){if(!P||!window.__rec)return;if(!P.rec){stopAll();P.rec=true;window.__rec.start();$('#tmute').textContent=T_('اضغط للإرسال','Tap to send');tstat(T_('بسمعك…','Listening…'))}else{P.rec=false;window.__rec.stop(true);$('#tmute').textContent=T_('بفكّر…','Thinking…');tstat(T_('بفكّر…','Thinking…'))}}
function pttClose(){try{window.__rec&&window.__rec.stop(false)}catch{}P=null;window.__pttSpeak=false;window.__pttDone=null;stopAll();ov.hidden=true;ov.className='';$('#tmute').onclick=muteClick;if(window.island)island('idle',T('idle'))}
const muteClick=$('#tmute').onclick=()=>{if(!S)return;S.muted=!S.muted;ov.classList.toggle('mt',S.muted);$('#tmute').textContent=S.muted?T_('إلغاء الكتم','Unmute'):T_('كتم','Mute');if(S.muted&&S.ws.readyState==1)S.ws.send(JSON.stringify({realtimeInput:{audioStreamEnd:true}}));tstat(S.muted?T_('مكتوم','Muted'):T_('سامعك…','Listening…'))};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S)closeTalk()});
window.__talk={ptt:pttOpen,diag:()=>S&&$('#tdiag').textContent,open:openTalk,close:closeTalk,state:()=>S&&{ready:S.ready,sent:S.sent,got:S.got,muted:S.muted,ended:S.ended}};
})();

(function(){const e=document.getElementById('s_speech');if(!e)return;e.value=localStorage.j_speech||'ar';e.onchange=()=>{localStorage.j_speech=e.value;if(window.toast)toast(e.value=='ar'?'Egyptian Arabic':e.value=='en'?'English':'Auto')}})();
