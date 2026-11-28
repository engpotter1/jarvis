/* Style learning (opt-in, on-device): remembers how Hamza writes so Jarvis can mirror his dialect and tone. */
(()=>{
const $=s=>document.querySelector(s),LS=localStorage,ar=()=>(LS.j_lang||'en')=='ar',T_=(a,e)=>ar()?a:e;
let S={on:false,samples:[],words:{}};try{S=Object.assign(S,JSON.parse(LS.j_style||'{}'))}catch{}
const save=()=>LS.j_style=JSON.stringify(S);
const STOP=new Set('في من على إلى الى عن ده دي دا ان أن انا أنا انت إنت هو هي مش ما لا يا و او أو the a an to of and is it in on for i you me my that this with'.split(' '));
const norm=w=>w.replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[^\p{L}\p{N}']/gu,'');
function learn(t){if(!S.on)return;t=(t||'').trim();if(t.length<4||t.length>400||/```|https?:\/\//.test(t))return;
 S.samples.push(t);if(S.samples.length>30)S.samples.shift();
 const ws=t.split(/\s+/).map(norm).filter(w=>w.length>1&&!STOP.has(w.toLowerCase()));for(const w of ws)S.words[w]=(S.words[w]||0)+1;
 const ks=Object.keys(S.words);if(ks.length>300){ks.sort((a,b)=>S.words[a]-S.words[b]).slice(0,100).forEach(k=>delete S.words[k])}save()}
const top=()=>Object.entries(S.words).filter(e=>e[1]>=2).sort((a,b)=>b[1]-a[1]).slice(0,25).map(e=>e[0]);
window.__styleHint=()=>{if(!S.on||S.samples.length<3)return '';const hasAr=S.samples.some(x=>/[\u0600-\u06ff]/.test(x));const avg=Math.round(S.samples.reduce((a,x)=>a+x.length,0)/S.samples.length);
 return `\nHamza's own writing style (learned on this device, opt-in). Mirror his dialect, vocabulary and tone naturally, never copy sentences, and keep your reply length near his (his average message is about ${avg} characters).${hasAr?' He mixes Egyptian Arabic and sometimes English words.':''}\nWords/phrases he often uses: ${top().join(' ، ')||'(still learning)'}\nSome of his recent messages:\n${S.samples.slice(-8).map(x=>'- '+x).join('\n')}`};
window.__style={state:()=>S,learn,top};
const f=$('#f'),inp=$('#in');if(f)f.addEventListener('submit',()=>learn(inp.value),true);
const set=$('#set'),saveRow=$('#s_save')&&$('#s_save').parentElement;
if(set&&saveRow){const box=document.createElement('div');box.id='sbox';box.style.cssText='border:1px solid rgba(95,212,255,.25);border-radius:14px;padding:12px;margin:12px 0';
 box.innerHTML=`<h4 id="sh" style="margin:0 0 6px"></h4><p class="hint" id="sp"></p><label><input type="checkbox" id="s_on"> <span id="so"></span></label><p class="hint" id="s_list"></p><button type="button" id="s_clr"></button>`;set.insertBefore(box,saveRow);
 const lab=()=>{$('#sh').textContent=T_('اتعلّم أسلوبي (اختياري)','Learn my style (optional)');$('#sp').textContent=T_('بيحفظ على الجهاز بس: كلمات وجمل بتكتبها عشان جارفيس يقلّد لهجتك وأسلوبك. بيتبعت للمزوّد الأساسي زي باقي المحادثة، ومفيش حاجة بتتبعت لأي حد تاني. تقدر تمسحه في أي وقت.','Stored on this device only: words and phrases you type, so Jarvis can mirror your dialect and tone. It is sent to your primary provider as part of the prompt, like the rest of the chat, and nowhere else. Clear it any time.');$('#so').textContent=T_('فعّل التعلّم','Enable style learning');$('#s_clr').textContent=T_('امسح اللي اتعلمه','Clear learned style');show()};
 const show=()=>{$('#s_list').textContent=S.on?T_('اتعلّم لحد دلوقتي: ','Learned so far: ')+S.samples.length+T_(' رسالة · أكتر كلمات: ',' messages · top words: ')+(top().slice(0,12).join('، ')||'—'):''};
 $('#s_on').checked=!!S.on;$('#s_on').onchange=()=>{S.on=$('#s_on').checked;save();show()};$('#s_clr').onclick=()=>{S.samples=[];S.words={};save();show()};lab();
 document.querySelector('#langbtn')&&document.querySelector('#langbtn').addEventListener('click',()=>setTimeout(lab,60))}
})();
