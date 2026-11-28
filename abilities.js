/* In-app abilities Jarvis can honestly use. Everything is local to this device. */
(()=>{
const $=s=>document.querySelector(s),ar=()=>(localStorage.j_lang||'en')=='ar',T_=(a,e)=>ar()?a:e;
const FILES=['index.html','app.css','app.js','fx.js','voice.js','live.js','builder.js','builder3.js','abilities2.js','convert.js','offline.js','style.js','install.js','abilities.js','sw.js','manifest.json','icon.svg'];
async function sourceZip(){const z=window.__conv&&window.__conv.zipBin;if(!z)throw Error('zip tool not loaded');const out=[];
 for(const f of FILES){const r=await fetch(f,{cache:'reload'});if(!r.ok)continue;out.push({name:'jarvis/'+f,data:new Uint8Array(await r.arrayBuffer())})}
 out.push({name:'jarvis/README.txt',data:'Jarvis source (static PWA). Open index.html through any static web server. No API keys or personal data are included: keys and chats live only in the browser that runs it.\nLive site: '+location.origin+location.pathname+'\n'});
 return z(out)}
async function downloadSource(){const b=await sourceZip();const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='jarvis-source.zip';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);return b.size}
const RE=/(ابع[تث]لي|ابعت|نزل[يى]|هات[لي]*|ادين[يى]|send me|give me|download|share).*(الملف|ملف|الكود|كود|سورس|source|file|code|zip)|(ملف|كود|سورس)\s*(جارفيس|التصميم|المتصمم|اللي متصمم|اللي اتصمم)|(متصمم|اتصمم|designed)\s*(بيه|عليه|منه)/i;
const OWN=/(جارفيس|jarvis|متصمم|اتصمم|designed|source|سورس|الكود بتاعك|ملفاتك|your (own )?(code|file|source))/i;
window.__intent=text=>{const t=String(text||'');if(!(RE.test(t)&&OWN.test(t)))return false;
 const w=window.add('a','');w.textContent=T_('جاري تجهيز ملفات جارفيس…','Preparing Jarvis source files…');
 downloadSource().then(n=>{w.textContent=T_('جهّزت ملف ZIP فيه ملفات جارفيس نفسه (الكود بتاعي)، حجمه '+Math.round(n/1024)+' كيلوبايت، ونزل على جهازك. مفيش فيه مفاتيح ولا شات ولا بياناتك.','I packed my own source files into a ZIP ('+Math.round(n/1024)+' KB) and started the download. It has no keys, chats or personal data.')}).catch(e=>{w.textContent=T_('معرفتش أجهّز الملف: ','Could not build the zip: ')+e.message});return true};
const set=$('#set'),saveRow=$('#s_save')&&$('#s_save').parentElement;
if(set&&saveRow){const b=document.createElement('button');b.type='button';b.id='s_src';b.style.margin='8px 0';const lab=()=>b.textContent=T_('⬇ نزّل كود جارفيس (ZIP)','⬇ Download Jarvis source (ZIP)');lab();
 b.onclick=async()=>{b.disabled=true;try{await downloadSource()}catch(e){alert(e.message)}b.disabled=false};set.insertBefore(b,saveRow);document.querySelector('#langbtn')&&document.querySelector('#langbtn').addEventListener('click',()=>setTimeout(lab,60))}
window.__abil={sourceZip,downloadSource,FILES};
})();
