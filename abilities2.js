/* Jarvis abilities v2: projects memory, project download/share, reminders, file attach (ask about this file), tab commands. All local. */
(()=>{
const $=s=>document.querySelector(s),ar=()=>(localStorage.j_lang||'en')=='ar',T=(a,e)=>ar()?a:e;
const LS=localStorage;
const norm=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
function bubble(html){const w=window.add('a','');if(typeof html=='string')w.textContent=html;return w}
function btn(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='margin:6px 6px 0 0;padding:6px 12px';b.onclick=fn;return b}
function dlBlob(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
/* ---------- projects store ---------- */
const MAXP=8,MAXB=1500000;
const loadP=()=>{try{const a=JSON.parse(LS.j_projects||'[]');return Array.isArray(a)?a:[]}catch{return[]}};
function saveP(a){while(a.length>1&&JSON.stringify(a).length>MAXB)a.pop();while(a.length>MAXP)a.pop();try{LS.j_projects=JSON.stringify(a);return true}catch{return false}}
function curFiles(){const B=window.__builder;if(!B)return null;const f=B.P().files;const k=Object.keys(f).filter(x=>!x.endsWith('/.keep'));return k.length?f:null}
function snapshot(name){const f=curFiles();if(!f)return null;const a=loadP();const id='p'+Date.now();const nm=(name||'Project').replace(/\s+/g,' ').slice(0,48);const e={id,name:nm,ts:Date.now(),files:JSON.parse(JSON.stringify(f))};a.unshift(e);saveP(a);renderProjects();return e}
addEventListener('jbuilt',e=>{const d=e.detail||{};snapshot(d.prompt||'Project')});
function zipOf(files){return window.__builder.makeZip(files)}
const fmt=ts=>new Date(ts).toLocaleString(ar()?'ar-EG':'en-GB',{dateStyle:'medium',timeStyle:'short'});
function openProject(p){window.__builder.setP({files:JSON.parse(JSON.stringify(p.files)),active:''});const t=document.querySelector('[data-tab=build]');t&&t.click()}
function shareZip(files,name){const blob=zipOf(files);const file=new File([blob],name,{type:'application/zip'});if(navigator.canShare&&navigator.canShare({files:[file]}))return navigator.share({files:[file],title:name}).catch(()=>{});dlBlob(blob,name);return Promise.resolve('dl')}
const slug=n=>(n||'project').toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g,'-').replace(/^-|-$/g,'').slice(0,30)||'project';
/* memory-tab list */
const mem=$('#mem');let plist=null;
if(mem){const h=document.createElement('h4');h.id='proj_h';h.style.margin='14px 0 6px';plist=document.createElement('div');plist.id='projl';const row=mem.querySelector('#mx')&&mem.querySelector('#mx').parentElement;mem.insertBefore(h,row||null);mem.insertBefore(plist,row||null)}
function renderProjects(){if(!plist)return;$('#proj_h').textContent=T('مشاريعي (على الجهاز ده بس)','My projects (this device only)');const a=loadP();plist.textContent='';if(!a.length){const p=document.createElement('p');p.className='hint';p.textContent=T('لسه مفيش مشاريع. أي حاجة تبنيها في البيلدر بتتحفظ هنا.','No projects yet. Anything you build in Builder is saved here.');plist.append(p);return}
 a.forEach(p=>{const d=document.createElement('div');d.className='row';d.style.alignItems='center';const s=document.createElement('span');s.style.cssText='flex:1;min-width:0;font-size:13px';s.textContent=p.name+' · '+fmt(p.ts)+' · '+Object.keys(p.files).length+T(' ملف',' files');d.append(s,btn(T('افتح','Open'),()=>openProject(p)),btn('ZIP',()=>dlBlob(zipOf(p.files),slug(p.name)+'.zip')),btn('✕',()=>{const b=loadP().filter(x=>x.id!=p.id);saveP(b);renderProjects()}));plist.append(d)})}
/* ---------- reminders ---------- */
const loadR=()=>{try{const a=JSON.parse(LS.j_rem||'[]');return Array.isArray(a)?a:[]}catch{return[]}};const saveR=a=>{try{LS.j_rem=JSON.stringify(a)}catch{}};
const timers={};
async function notify(title,body){try{if(window.Notification&&Notification.permission=='granted'){const reg=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(reg&&reg.showNotification){await reg.showNotification(title,{body,icon:'icon.svg',tag:'jarvis-rem'});return true}new Notification(title,{body});return true}}catch{}return false}
function fire(r,late){saveR(loadR().filter(x=>x.id!=r.id));delete timers[r.id];const w=bubble();w.textContent=(late?T('تذكير فاتك: ','Missed reminder: '):T('تذكير: ','Reminder: '))+r.text;notify('Jarvis',r.text);try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch{}}
function arm(r){const ms=r.due-Date.now();if(ms<=0){fire(r,ms<-60000);return}if(ms>2147000000)return;timers[r.id]=setTimeout(()=>fire(r,false),ms)}
loadR().forEach(r=>setTimeout(()=>arm(r),1500));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadR().forEach(r=>{if(r.due<=Date.now()&&timers[r.id]!==0){clearTimeout(timers[r.id]);fire(r,Date.now()-r.due>60000)}})});
const UNIT={ثاني:1,ثواني:1,ثانية:1,sec:1,second:1,seconds:1,s:1,دقيق:60,دقايق:60,دقيقة:60,دقيقه:60,min:60,mins:60,minute:60,minutes:60,ساع:3600,ساعة:3600,ساعه:3600,ساعات:3600,ساعتين:7200,hour:3600,hours:3600,h:3600,hr:3600,hrs:3600};
function parseRem(t){t=norm(t);let m=t.match(/(?:after|in|بعد)\s*(\d+(?:\.\d+)?|نص|ساعتين|دقيقتين)?\s*([a-zA-Z\u0600-\u06ff]+)/i);if(!m)return null;let n=m[1],u=m[2].toLowerCase();if(n=='نص'){n=.5}else if(n=='ساعتين'){n=2;u='ساعة'}else if(n=='دقيقتين'){n=2;u='دقيقة'}else if(n==null){if(u=='ساعتين'){n=2;u='ساعة'}else if(u=='دقيقتين'){n=2;u='دقيقة'}else if(/^(ساعة|ساعه|hour|دقيقة|دقيقه|minute)$/.test(u))n=1;else return null}else n=+n;
 let sec=UNIT[u]||UNIT[u.replace(/^ال/,'')]||(Object.keys(UNIT).find(k=>u.startsWith(k))?UNIT[Object.keys(UNIT).find(k=>u.startsWith(k))]:0);if(!sec||!n)return null;
 const STOP=new Set(['فكرني','ذكرني','فكرنى','remind','me','to','that','اني','إني','أني','عشان','ان','إن','please','لو','سمحت']);let what=t.replace(m[0],' ').split(/\s+/).filter(w=>w&&!STOP.has(w.toLowerCase())).join(' ').trim();if(!what)what=T('تذكير','Reminder');return{due:Date.now()+n*sec*1000,text:what,secs:n*sec}}
async function addRem(text){const p=parseRem(text);const w=bubble();
 if(!p){w.textContent=T('مفهمتش الوقت. قولي مثلاً: فكرني بعد 10 دقايق أكلم أحمد.','I could not read the time. Try: remind me in 10 minutes to call Ahmed.');return}
 const r={id:'r'+Date.now(),due:p.due,text:p.text};const a=loadR();a.push(r);saveR(a);arm(r);
 let perm=window.Notification?Notification.permission:'unsupported';if(perm=='default'){try{perm=await Notification.requestPermission()}catch{}}
 const when=new Date(p.due).toLocaleTimeString(ar()?'ar-EG':'en-GB',{hour:'2-digit',minute:'2-digit'});
 w.textContent=T('تمام، هفكرك الساعة '+when+': '+p.text+'. ','OK, I will remind you at '+when+': '+p.text+'. ')+(perm=='granted'?T('التنبيه شغال، بس بيضمن يشتغل والتطبيق مفتوح أو الموبايل صاحي. لو التطبيق اتقفل خالص ممكن يفوتك، وساعتها هقولك أول ما تفتحه.','Notifications are on. It is reliable while the app is open or the phone keeps it alive. If the app is fully closed it can be missed, and I will tell you the moment you reopen it.'):T('إذن الإشعارات مش متاح، فالتذكير هيظهر جوه التطبيق بس ولو مفتوح.','Notification permission is off, so the reminder shows only inside the app while it is open.'))}
/* ---------- attach file / ask about this file ---------- */
let att=null,pendImg=null;
const form=$('#f'),micb=$('#mic');
if(form&&micb){const ab=document.createElement('button');ab.type='button';ab.id='att';ab.title='Attach';ab.textContent='📎';const fi=document.createElement('input');fi.type='file';fi.id='attf';fi.hidden=true;fi.accept='.txt,.md,.csv,.json,.html,.css,.js,.py,.xml,.log,.yml,.yaml,.pdf,.docx,image/*';form.insertBefore(ab,micb);form.append(fi);
 const chip=document.createElement('div');chip.id='attchip';chip.style.cssText='display:none;padding:4px 10px;font-size:12px;opacity:.85';form.before(chip);
 const showChip=()=>{if(!att){chip.style.display='none';return}chip.style.display='block';chip.textContent='📎 '+att.name+(att.note?' ('+att.note+')':'')+'  ';const x=document.createElement('button');x.type='button';x.textContent='✕';x.style.cssText='padding:1px 8px';x.onclick=()=>{att=null;showChip()};chip.append(x)};
 ab.onclick=()=>fi.click();
 fi.onchange=async()=>{const f=fi.files[0];fi.value='';if(!f)return;chip.style.display='block';chip.textContent=T('بقرا الملف…','Reading file…');try{att=await readAtt(f)}catch(e){att=null;const w=bubble();w.textContent=T('معرفتش أقرا الملف: ','Could not read the file: ')+e.message}showChip();if(att)$('#in').focus()}}
const CAP=14000;
async function loadPdfJs(){if(window.pdfjsLib)return window.pdfjsLib;await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';s.onload=res;s.onerror=()=>rej(Error(T('محتاج نت أول مرة عشان أقرا PDF','needs internet the first time to read PDFs')));document.head.append(s)});window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';return window.pdfjsLib}
async function readAtt(f){const n=f.name,ext=(n.split('.').pop()||'').toLowerCase();if(f.size>15e6)throw Error(T('الملف أكبر من 15MB','file is larger than 15 MB'));
 if(f.type.startsWith('image/')){const url=await imgData(f);return{name:n,kind:'image',data:url,note:T('صورة','image')}}
 let text='';if(ext=='pdf'){const lib=await loadPdfJs();const pdf=await lib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;for(let i=1;i<=pdf.numPages&&text.length<CAP;i++){const pg=await pdf.getPage(i);const c=await pg.getTextContent();text+='\n[page '+i+']\n'+c.items.map(x=>x.str).join(' ')}if(text.replace(/\[page \d+\]|\s/g,'').length<20)throw Error(T('الـ PDF ده صور من غير نص (مسح ضوئي). معنديش OCR.','this PDF has no text layer (scanned). I have no OCR.'))}
 else if(ext=='docx'){if(!window.__conv)throw Error('unzip tool missing');const fs=await window.__conv.unzip(await f.arrayBuffer());const d=fs.find(x=>x.name=='word/document.xml');if(!d||!d.data)throw Error('not a valid docx');text=new TextDecoder().decode(d.data).replace(/<\/w:p>/g,'\n').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>')}
 else if(ext=='xlsx'||ext=='doc'||ext=='xls'||ext=='pptx')throw Error(T('الصيغة دي مش مدعومة هنا. حوّلها لـ CSV من تبويب Convert.','not supported here. Convert it to CSV in the Convert tab first.'));
 else{if(/^(zip|exe|apk|mp4|mp3|bin)$/.test(ext))throw Error(T('نوع الملف مش مدعوم','unsupported file type'));text=await f.text();if(/\u0000/.test(text.slice(0,2000)))throw Error(T('ملف باينري مش نصي','binary file, not text'))}
 const trunc=text.length>CAP;text=text.slice(0,CAP);return{name:n,kind:'text',data:text,note:(trunc?T('أول ','first ')+CAP+T(' حرف',' chars'):text.length+T(' حرف',' chars'))}}
async function imgData(f){const u=URL.createObjectURL(f);try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(Error('bad image'));i.src=u});const s=Math.min(1,1280/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}finally{URL.revokeObjectURL(u)}}
function primaryIsGemini(){try{const p=cfg.chain.find(c=>c.id===(cfg.primary||''))||cfg.chain.find(c=>c.on);return !!p&&/generativelanguage\.googleapis\.com/.test(p.url||'')}catch{return false}}
const _ask=window.ask;if(typeof _ask=='function')window.ask=function(m,ms){if(pendImg){const url=pendImg;pendImg=null;m=m.map(x=>x);for(let i=m.length-1;i>=0;i--)if(m[i].role=='user'){m[i]={role:'user',content:[{type:'text',text:String(m[i].content)},{type:'image_url',image_url:{url}}]};break}}return _ask.call(this,m,ms)};
/* ---------- honest capability statement for the model ---------- */
const _sys=window.sys;if(typeof _sys=='function')window.sys=function(){return _sys()+'\n\nWHAT THIS APP CAN REALLY DO (the app performs these, you only trigger them by telling him the phrase): open tabs (say "افتح البيلدر"), list/download/share built projects ("نزل المشروع", "مشاريعي"), set reminders ("فكرني بعد 10 دقايق ..."), read an attached file when he uses the 📎 button, download Jarvis own source ZIP. YOU CANNOT: send email/WhatsApp/SMS, read files on his phone unless he attaches them, browse the web, call people, access his accounts, run code outside the Builder sandbox, or remember anything outside the Memory list. If he asks for something not listed, say plainly that you cannot do it. Never say you did something unless the app confirmed it in the chat.'};
/* ---------- chat intents ---------- */
const TABS=[[/(بيلدر|بيلدار|builder|بناء|الموقع الجديد)/i,'build'],[/(كونفرت|convert|تحويل)/i,'conv'],[/(اعدادات|إعدادات|الاعدادات|settings|سيتنج)/i,'set'],[/(ذاكر|ميموري|memory|مشاريع)/i,'mem'],[/(شات|chat|محادثة)/i,'chat']];
function intent(t){const x=norm(t);
 let m=x.match(/(?:افتح|فتح|روح(?: على| ل)?|open|go to|show)\s+(?:ال)?(?:تبويب\s+|tab\s+)?(.{2,24})/i);
 if(m&&/^(?:\S+\s?){1,3}$/.test(m[1].trim())){for(const [re,tab] of TABS)if(re.test(m[1])){const b=document.querySelector('[data-tab='+tab+']');if(b){b.click();bubble().textContent=T('فتحتلك '+tab,'Opened '+tab);return true}}}
 if(/(فكرني|ذكرني|remind me)/i.test(x)){addRem(x);return true}
 if(/(احفظ|سيف|save)\b.*(المشروع|مشروع|project)/i.test(x)){const e=snapshot('Saved '+new Date().toLocaleDateString());const w=bubble();w.textContent=e?T('حفظت المشروع الحالي في قائمة مشاريعي (تبويب Memory). هو محفوظ على الجهاز ده بس.','Saved the current project to My projects (Memory tab). It lives on this device only.'):T('مفيش مشروع حالي أحفظه. ابنِ حاجة في البيلدر الأول.','There is no current project to save. Build something in Builder first.');return true}
 if(/(مشاريعي|المشاريع|projects|my projects)/i.test(x)&&!/(نزل|حمل|download|ابعت|send)/i.test(x)){const a=loadP();const w=bubble();if(!a.length){w.textContent=T('لسه مفيش مشاريع محفوظة. أي حاجة تبنيها في البيلدر بتتحفظ تلقائي.','No saved projects yet. Anything you build in Builder is saved automatically.');return true}w.textContent=T('مشاريعك:','Your projects:')+'\n'+a.map((p,i)=>(i+1)+'. '+p.name+' ('+fmt(p.ts)+')').join('\n');const row=document.createElement('div');a.slice(0,4).forEach(p=>row.append(btn(T('افتح ','Open ')+p.name.slice(0,14),()=>openProject(p))));w.append(row);return true}
 if(/(نزل|نزّل|حمل|حمّل|ابعت|ابعتلي|هات|download|send|share|شارك)[^.]*(المشروع|الموقع|التصميم|مشروع|project|site|website|app|الصفحة)|(المشروع|الموقع)\s*(ده|دا)?\s*(zip|ملف)/i.test(x)){
  const f=curFiles();const w=bubble();if(!f){w.textContent=T('مفيش مشروع ابنيه حالياً. ابنِ حاجة في البيلدر الأول وبعدين اطلبها.','There is no project yet. Build something in Builder first, then ask again.');return true}
  const name=slug((window.__builder3&&window.__builder3.H().filter(h=>h.r=='u').pop()||{t:'project'}).t)+'.zip';const n=Object.keys(f).length;
  w.textContent=T('جهّزت آخر مشروع ('+n+' ملف) كـ ZIP. أنا مقدرش أبعته على واتساب أو إيميل بنفسي، بس تقدر تنزله أو تشاركه من قايمة المشاركة بتاعة موبايلك:','I packed the last project ('+n+' file(s)) as a ZIP. I cannot send it through WhatsApp or email myself, but you can download it or share it from your phone share sheet:');
  w.append(document.createElement('br'),btn(T('⬇ تنزيل','⬇ Download'),()=>dlBlob(zipOf(f),name)),btn(T('↗ مشاركة','↗ Share'),()=>shareZip(f,name)));return true}
 if(/(تقدر تعمل|بتعمل ايه|بتعمل إيه|what can you do|your abilities|قدراتك|ايه اللي تقدر)/i.test(x)){bubble().textContent=T('اللي أقدر أعمله فعلاً جوه التطبيق: أحادثك صوت وكتابة، أبني مواقع في البيلدر وأفحصها وأصلحها، أحفظ مشاريعك وأنزلها ZIP أو أشاركها، أفتح التبويبات، أحط تذكيرات (أضمنها والتطبيق مفتوح)، أقرا ملف ترفقه (نص، PDF، DOCX، وصورة لو Gemini هو الأساسي)، أحوّل ملفات من تبويب Convert، وأنزلك كود جارفيس. ومقدرش: أبعت رسايل أو إيميلات، أدخل على ملفات موبايلك من نفسي، أتصفح النت، أو أكلم حد.','What I can really do inside the app: talk with voice and text, build sites in Builder and check/repair them, save your projects and give them as ZIP or share them, open tabs, set reminders (reliable while the app is open), read a file you attach (text, PDF, DOCX, and images when Gemini is the primary), convert files in the Convert tab, and give you my own source code. I cannot: send messages or emails, reach files on your phone by myself, browse the web, or call anyone.');return true}
 return false}
const old=window.__intent;
window.__intent=text=>{const t=String(text||'');
 if(att){const a=att;att=null;const chip=$('#attchip');chip&&(chip.style.display='none');const last=$('#log').querySelector('.m.u:last-child');if(last){const s=document.createElement('small');s.style.cssText='display:block;opacity:.6;margin-top:3px';s.textContent='📎 '+a.name;last.append(s)}
  if(a.kind=='text'){const h=hist[hist.length-1];if(h&&h.role=='user')h.content=t+'\n\n[Attached file: '+a.name+(a.note?' ('+a.note+')':'')+']\n'+a.data;return false}
  if(a.kind=='image'){if(!primaryIsGemini()){const w=bubble();w.textContent=T('قراءة الصور محتاجة Gemini كمزوّد أساسي. الحالي مش بيدعمها.','Reading images needs Gemini as the primary provider. The current one does not support it.');return true}pendImg=a.data;const h=hist[hist.length-1];if(h&&h.role=='user')h.content=t+'\n[Image attached: '+a.name+']';return false}}
 if(old&&old(t))return true;try{return intent(t)}catch(e){return false}};
renderProjects();document.querySelector('#langbtn')&&document.querySelector('#langbtn').addEventListener('click',()=>setTimeout(renderProjects,80));
window.__abil2={snapshot,loadP,parseRem,readAtt,intent,loadR};
})();
