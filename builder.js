/* JARVIS Builder v2: file tree, code editor, live preview, multi-file AI, zip */
(()=>{
const $=s=>document.querySelector(s),sec=$('#build');if(!sec)return;
const AR=()=>(localStorage.j_lang||'en')=='ar';
const L=k=>({files:AR()?'الملفات':'Files',code:AR()?'الكود':'Code',prev:AR()?'المعاينة':'Preview',nf:AR()?'+ ملف':'+ File',nd:AR()?'+ مجلد':'+ Folder',zip:AR()?'تحميل zip':'Download zip',html:AR()?'تحميل .html':'Download .html',del:AR()?'حذف':'Delete',path:AR()?'اسم الملف':'File path',empty:AR()?'مفيش ملفات. اوصف الموقع واضغط Build.':'No files yet. Describe a site and press Build.',saved:AR()?'اتحفظ':'Saved',ph:AR()?'اوصف الموقع أو التعديل…':'Describe the site or the change…',build:AR()?'ابنِ':'Build',nokey:AR()?'محتاج مفتاح Gemini من الإعدادات الأول.':'Add a Gemini key in Settings first.',fail:AR()?'فشل البناء: ':'Build failed: ',got:AR()?'تم تحديث ':'Updated ',nfiles:AR()?' ملف':' file(s)',nopick:AR()?'مفيش ملف مفتوح':'No file open',exists:AR()?'الاسم موجود بالفعل':'That name already exists',bad:AR()?'اسم غير صالح':'Invalid name'})[k];
/* state */
const LS=localStorage;let P;try{P=JSON.parse(LS.j_proj||'null')}catch{}
if(!P||!P.files)P={files:{},active:''};
if(!Object.keys(P.files).length&&typeof lastSite=='string'&&lastSite)P.files['index.html']=lastSite;
if(!P.active||!(P.active in P.files))P.active=Object.keys(P.files).sort()[0]||'';
let prevPath='',collapsed=new Set(),pane='prev',bundleCache='';
const persist=()=>{LS.j_proj=JSON.stringify(P)};
/* ui */
const bgRow=sec.querySelector('#bp').parentElement,dlRow=sec.querySelector('#bdl').parentElement,pv=sec.querySelector('#pv');
bgRow.id='b_top';sec.querySelector('#bp').rows=2;
const wrap=document.createElement('div');wrap.id='bw';
wrap.innerHTML=`<div id="bseg"><button data-p="files"></button><button data-p="code"></button><button data-p="prev" class="on"></button></div>
<div id="bmain"><aside id="bt" data-pane="files"><div class="bh"><button id="bnf"></button><button id="bnd"></button></div><div id="btree"></div></aside>
<div id="be" data-pane="code"><div class="bh"><input id="bpath" spellcheck="false" dir="ltr"><button id="bdel" title="Delete">🗑</button><span id="bst"></span></div><div id="bedw"><pre id="bgut" aria-hidden="true"></pre><textarea id="bta" spellcheck="false" wrap="off" dir="ltr" autocapitalize="off" autocomplete="off"></textarea></div></div>
<div id="bpv" data-pane="prev"></div></div><div id="bmsg"></div>`;
bgRow.after(wrap);wrap.querySelector('#bpv').append(pv);
dlRow.insertBefore(Object.assign(document.createElement('button'),{id:'bzip'}),dlRow.firstChild);
const st=document.createElement('style');st.textContent=`
#build{padding:8px}#b_top{align-items:flex-end}#b_top textarea{flex:1;min-height:0}
#bw{display:flex;flex-direction:column;flex:1;min-height:260px;gap:6px}#bseg{display:flex;gap:6px}#bseg button{flex:1;padding:7px}#bseg button.on{background:rgba(40,110,170,.55);color:#fff}
#bmain{flex:1;min-height:0;display:flex;position:relative;gap:8px}#bmain>*{display:none;min-width:0;min-height:0}#bmain>[data-pane].on{display:flex}
#bt{flex-direction:column;width:100%;background:rgba(2,8,14,.8);border:1px solid rgba(95,212,255,.2);border-radius:12px;overflow:hidden}
.bh{display:flex;gap:6px;align-items:center;padding:6px;border-bottom:1px solid rgba(95,212,255,.15)}.bh button{padding:5px 9px;font-size:12px}
#btree{overflow:auto;padding:4px 0;font:13px ui-monospace,Menlo,Consolas,monospace;flex:1}
.tr{display:flex;align-items:center;gap:6px;padding:5px 10px;cursor:pointer;white-space:nowrap;color:#b9dcf0}.tr:hover{background:rgba(95,212,255,.1)}.tr.act{background:rgba(60,140,220,.3);color:#fff}.tr i{font-style:normal;opacity:.7;width:14px}
#be{flex-direction:column;width:100%;background:#050b12;border:1px solid rgba(95,212,255,.2);border-radius:12px;overflow:hidden}
#bpath{flex:1;min-width:0;padding:5px 8px;font:13px ui-monospace,Menlo,Consolas,monospace;background:#02070c;color:#cfe8f8;border:1px solid rgba(95,212,255,.2);border-radius:8px}#bst{font-size:11px;opacity:.6;min-width:44px;text-align:end}
#bedw{position:relative;flex:1;min-height:0;display:flex;overflow:hidden}
#bgut{margin:0;padding:10px 6px;text-align:right;color:#4d7894;font:13px/1.55 ui-monospace,Menlo,Consolas,monospace;background:#03080d;overflow:hidden;min-width:34px;user-select:none;border-right:1px solid rgba(95,212,255,.12);white-space:pre}
#bta{flex:1;min-width:0;resize:none;border:0;outline:0;padding:10px;background:transparent;color:#d6ecff;font:13px/1.55 ui-monospace,Menlo,Consolas,monospace;tab-size:2;white-space:pre;overflow:auto;border-radius:0}
#bpv{width:100%;border-radius:12px;overflow:hidden;background:#fff;border:1px solid rgba(95,212,255,.2)}#bpv iframe{width:100%;height:100%;border:0;background:#fff;flex:1}
#bmsg{font-size:12px;opacity:.8;min-height:16px}
@media(min-width:900px){#bseg{display:none}#bmain>*{display:flex!important}#bt{width:210px;flex:none}#be{flex:1.1}#bpv{flex:1}#bw{min-height:420px}}
`;document.head.append(st);
const $$=s=>wrap.querySelector(s);
function setLabels(){wrap.querySelectorAll('#bseg button').forEach(b=>b.textContent=L(b.dataset.p=='prev'?'prev':b.dataset.p));$$('#bnf').textContent=L('nf');$$('#bnd').textContent=L('nd');$('#bzip').textContent=L('zip');$('#bdl').textContent=L('html');$('#bp').placeholder=L('ph');$('#bgo').textContent=L('build')}
function showPane(p){pane=p;wrap.querySelectorAll('#bseg button').forEach(b=>b.classList.toggle('on',b.dataset.p==p));wrap.querySelectorAll('#bmain>[data-pane]').forEach(e=>e.classList.toggle('on',e.dataset.pane==p))}
wrap.querySelectorAll('#bseg button').forEach(b=>b.onclick=()=>showPane(b.dataset.p));
/* helpers */
const clean=p=>p.trim().replace(/\\/g,'/').replace(/^\/+/,'').replace(/\/{2,}/g,'/');
const okPath=p=>p&&!p.split('/').some(s=>!s||s=='.'||s=='..')&&!/[\u0000-\u001f<>:"|?*]/.test(p)&&p.length<160;
function msg(t){$$('#bmsg').textContent=t||''}
/* tree */
function renderTree(){const t=$$('#btree');t.innerHTML='';const paths=Object.keys(P.files).sort((a,b)=>a.localeCompare(b));
 if(!paths.length){t.innerHTML='<div class="tr" style="opacity:.6;white-space:normal">'+L('empty')+'</div>';return}
 const root={d:{},f:null};paths.forEach(p=>{let n=root;const parts=p.split('/');parts.forEach((s,i)=>{n.d[s]=n.d[s]||{d:{},f:null,p:parts.slice(0,i+1).join('/')};n=n.d[s]});n.f=p});
 const walk=(n,depth)=>{Object.keys(n.d).sort((a,b)=>{const A=n.d[a].f===null,B=n.d[b].f===null;return A==B?a.localeCompare(b):A?-1:1}).forEach(k=>{const c=n.d[k];
  if(c.f!==null&&k=='.keep')return;const r=document.createElement('div');r.className='tr'+(c.f===P.active?' act':'');r.style.paddingInlineStart=(10+depth*14)+'px';
  if(c.f===null){const open=!collapsed.has(c.p);r.innerHTML=`<i>${open?'▾':'▸'}</i><span>📁 ${esc(k)}</span>`;r.onclick=()=>{open?collapsed.add(c.p):collapsed.delete(c.p);renderTree()};t.append(r);if(open)walk(c,depth+1)}
  else{r.innerHTML=`<i></i><span>${icon(k)} ${esc(k)}</span>`;r.onclick=()=>{openFile(c.f);if(innerWidth<900)showPane('code')};t.append(r)}})};
 walk(root,0)}
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const icon=n=>/\.html?$/i.test(n)?'🌐':/\.css$/i.test(n)?'🎨':/\.js$/i.test(n)?'⚡':/\.json$/i.test(n)?'{}':/\.(svg|png|jpg)$/i.test(n)?'🖼':'📄';
/* editor */
function gutter(){const n=($$('#bta').value.match(/\n/g)||[]).length+1;let s='';for(let i=1;i<=n;i++)s+=i+'\n';$$("#bgut").textContent=s}
function openFile(p){P.active=p;persist();const has=p in P.files;$$('#bpath').value=has?p:'';$$('#bta').value=has?P.files[p]:'';$$('#bta').disabled=!has;$$('#bpath').disabled=!has;gutter();renderTree()}
$$('#bta').addEventListener('input',()=>{if(!(P.active in P.files))return;P.files[P.active]=$$('#bta').value;gutter();persist();$$('#bst').textContent='…';sched()});
$$('#bta').addEventListener('scroll',()=>{$$("#bgut").scrollTop=$$('#bta').scrollTop});
$$('#bta').addEventListener('keydown',e=>{if(e.key=='Tab'){e.preventDefault();const t=e.target,s=t.selectionStart;t.setRangeText('  ',s,t.selectionEnd,'end');t.dispatchEvent(new Event('input'))}});
$$('#bpath').addEventListener('keydown',e=>{if(e.key!='Enter')return;e.preventDefault();const np=clean($$('#bpath').value);if(np==P.active)return;if(!okPath(np)){msg(L('bad'));return}if(np in P.files){msg(L('exists'));return}P.files[np]=P.files[P.active];delete P.files[P.active];P.active=np;persist();msg('');openFile(np);sched()});
$$('#bdel').onclick=()=>{if(!(P.active in P.files))return;delete P.files[P.active];P.active=Object.keys(P.files).sort()[0]||'';persist();openFile(P.active);sched()};
function newItem(folder){const t=$$('#btree');const row=document.createElement('div');row.className='tr';const i=document.createElement('input');i.id='bnew';i.dir='ltr';i.placeholder=folder?'folder/name':'dir/file.js';i.style.cssText='flex:1;min-width:0;padding:4px 6px;font:13px monospace;background:#02070c;color:#cfe8f8;border:1px solid rgba(95,212,255,.4);border-radius:6px';row.append(i);t.prepend(row);i.focus();
 const fin=ok=>{if(ok){let p=clean(i.value);if(folder)p=p.replace(/\/$/,'')+'/.keep';if(!okPath(p)){msg(L('bad'));renderTree();return}if(p in P.files){msg(L('exists'));renderTree();return}P.files[p]=folder?'':(/\.html?$/i.test(p)?'<!doctype html>\n<html><body>\n\n</body></html>\n':'');msg('');persist();if(!folder)openFile(p);else renderTree();sched();if(!folder&&innerWidth<900)showPane('code')}else renderTree()};
 i.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();fin(true)}if(e.key=='Escape')fin(false)};i.onblur=()=>setTimeout(()=>{if(document.getElementById('bnew'))fin(!!i.value.trim())},120)}
$$('#bnf').onclick=()=>newItem(false);$$('#bnd').onclick=()=>newItem(true);
/* preview */
const entry=()=>P.files['index.html']!=null?'index.html':Object.keys(P.files).filter(p=>/\.html?$/i.test(p)).sort()[0]||'';
const norm=(base,ref)=>{ref=ref.split('#')[0].split('?')[0];if(/^\//.test(ref))return clean(ref);const parts=base.split('/').slice(0,-1);ref.split('/').forEach(s=>{if(s=='..')parts.pop();else if(s&&s!='.')parts.push(s)});return parts.join('/')};
function bundle(path){const f=path||prevPath||entry();if(!f||!(f in P.files))return '';let h=P.files[f];
 h=h.replace(/<link\b[^>]*>/gi,m=>{const hr=(m.match(/href=["']([^"']+)["']/i)||[])[1];if(!hr||!/stylesheet/i.test(m)||/^(https?:)?\/\//.test(hr))return m;const p=norm(f,hr);return p in P.files?'<style>\n'+P.files[p]+'\n</style>':m});
 h=h.replace(/<script\b([^>]*?)\bsrc=["']([^"']+)["']([^>]*)>\s*<\/script>/gi,(m,a,s,b)=>{if(/^(https?:)?\/\//.test(s))return m;const p=norm(f,s);return p in P.files?'<script'+a+b+'>\n'+P.files[p].replace(/<\/script/gi,'<\\/script')+'\n<\/script>':m});
 const nav='<script>document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;var h=a.getAttribute("href");if(/^(https?:|mailto:|tel:|#|javascript:)/.test(h))return;e.preventDefault();parent.postMessage({jnav:h},"*")});<\/script>';
 return /<\/body>/i.test(h)?h.replace(/<\/body>/i,nav+'</body>'):h+nav}
let tm;function sched(){clearTimeout(tm);tm=setTimeout(render,450)}
function render(){const f=entry();if(prevPath&&!(prevPath in P.files))prevPath='';const b=bundle();bundleCache=b;lastSite=P.files[f]!=null?bundle(f).replace(/<script>document\.addEventListener\("click"[\s\S]*?<\/script>/,''):'';try{LS.j_site=JSON.stringify(lastSite)}catch{}pv.srcdoc=b||'<body style="font-family:sans-serif;color:#888;background:#fff;padding:20px">'+L('empty')+'</body>';$$('#bst').textContent=L('saved');setTimeout(()=>{if($$('#bst').textContent==L('saved'))$$('#bst').textContent=''},1500)}
addEventListener('message',e=>{if(e.source!==pv.contentWindow||!e.data||typeof e.data.jnav!='string')return;const base=prevPath||entry();const p=norm(base,e.data.jnav);if(p in P.files){prevPath=p;render()}});
/* zip */
const crcT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=u=>{let c=~0;for(let i=0;i<u.length;i++)c=crcT[(c^u[i])&255]^(c>>>8);return(~c)>>>0};
function makeZip(files){const enc=new TextEncoder(),parts=[],cd=[];let off=0;const d=new Date(),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate(),tm2=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1);
 Object.keys(files).forEach(p=>{const n=enc.encode(p),b=enc.encode(files[p]),c=crc(b);const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,tm2,true);h.setUint16(12,dt,true);h.setUint32(14,c,true);h.setUint32(18,b.length,true);h.setUint32(22,b.length,true);h.setUint16(26,n.length,true);h.setUint16(28,0,true);
  parts.push(new Uint8Array(h.buffer),n,b);const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x0800,true);e.setUint16(10,0,true);e.setUint16(12,tm2,true);e.setUint16(14,dt,true);e.setUint32(16,c,true);e.setUint32(20,b.length,true);e.setUint32(24,b.length,true);e.setUint16(28,n.length,true);e.setUint32(42,off,true);cd.push(new Uint8Array(e.buffer),n);off+=30+n.length+b.length});
 const cs=cd.reduce((a,x)=>a+x.length,0),en=new DataView(new ArrayBuffer(22));const k=Object.keys(files).length;en.setUint32(0,0x06054b50,true);en.setUint16(8,k,true);en.setUint16(10,k,true);en.setUint32(12,cs,true);en.setUint32(16,off,true);
 return new Blob([...parts,...cd,new Uint8Array(en.buffer)],{type:'application/zip'})}
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
$('#bzip').onclick=()=>{if(!Object.keys(P.files).length)return msg(L('empty'));dl(makeZip(P.files),'jarvis-site.zip')};
$('#bdl').onclick=()=>{const b=bundle(entry());if(!b)return msg(L('empty'));dl(new Blob([b.replace(/<script>document\.addEventListener\("click"[\s\S]*?<\/script>/,'')],{type:'text/html'}),'site.html')};
/* AI build (multi-file) */
function parseFiles(t){const out={};let m;const re=/```[ \t]*file:[ \t]*([^\n`]+)\n([\s\S]*?)\n```/g;while((m=re.exec(t))){const p=clean(m[1]);if(okPath(p))out[p]=m[2]}
 if(!Object.keys(out).length){const h=t.match(/```html\n([\s\S]*?)```/);if(h)out['index.html']=h[1].replace(/\n$/,'')}return out}
$('#bgo').onclick=async()=>{const p=$('#bp').value.trim();if(!p)return;const btn=$('#bgo');btn.textContent='Building…';msg('');
 const have=Object.keys(P.files).filter(k=>!k.endsWith('/.keep'));let ctx='';
 if(have.length){let tot=0;ctx='\n\nCurrent project files:\n';have.forEach(k=>{const c=P.files[k];if(tot+c.length<28000){tot+=c.length;ctx+='```file:'+k+'\n'+c+'\n```\n'}else ctx+='(file '+k+' omitted for size)\n'})}
 try{const out=await ask([{role:'system',content:'You are a senior web developer and designer. Build or modify a small static website made of several files (index.html, css/style.css, js/app.js, extra pages as needed; plain HTML/CSS/JS, no build step, no external dependencies, responsive, modern, animated). Reply with ONLY fenced blocks. Each block starts with a line ```file:PATH (for example ```file:css/style.css), then the full file content, then a line ```. When editing an existing project, output the full new content of every file you change or add and omit unchanged files. Link files with relative paths (for example <link rel="stylesheet" href="css/style.css">).'},{role:'user',content:p+ctx}],120000);
  const f=parseFiles(out);const n=Object.keys(f).length;if(!n)throw Error('no files in reply');Object.assign(P.files,f);const ks=Object.keys(f);P.active=ks.includes('index.html')?'index.html':ks[0];prevPath='';persist();openFile(P.active);render();msg(L('got')+n+L('nfiles'));showPane('prev')}
 catch(e){if(e.code==='nokey'){msg(L('nokey'))}else msg(L('fail')+e.message)}btn.textContent=L('build')};
/* chat-built sites feed the project */
const _post=window.post;if(typeof _post=='function')window.post=function(t){const before=lastSite;const r=_post(t);if(lastSite&&lastSite!==before){P.files['index.html']=lastSite;P.active='index.html';prevPath='';persist();openFile('index.html');render()}return r};
/* language/tab hooks */
document.querySelector('#langbtn')&&document.querySelector('#langbtn').addEventListener('click',()=>setTimeout(setLabels,60));
setLabels();showPane('prev');openFile(P.active);render();
function applyFiles(f,replace){if(replace)P.files={};Object.assign(P.files,f);const ks=Object.keys(f);P.active=ks.includes('index.html')?'index.html':(ks[0]||P.active);prevPath='';persist();openFile(P.active);render()}
window.__builder={P:()=>P,makeZip,parseFiles,bundle,render,applyFiles,entry,showPane,msg,setP:o=>{P=o;if(!P.files)P={files:{},active:''};persist();openFile(P.active);render()}};
})();
