(()=>{
if(matchMedia('(display-mode:standalone)').matches||navigator.standalone)return;
const ar=document.documentElement.lang=='ar'||document.documentElement.dir=='rtl';
const b=document.createElement('button');b.id='instbtn';b.hidden=true;document.body.appendChild(b);
let ev=null;const ios=/iphone|ipad/i.test(navigator.userAgent);
const T=()=>document.documentElement.dir=='rtl';
function lab(){b.textContent=T()?'⬇ ثبّت جارفيس كتطبيق':'⬇ Install Jarvis as an app'}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;lab();if(!localStorage.j_inst_no)b.hidden=false});
b.onclick=async()=>{if(ev){ev.prompt();try{await ev.userChoice}catch{}ev=null;b.hidden=true}else alert(T()?'من قائمة المتصفح اختار "Add to Home screen" أو "Install app"':'Open the browser menu and choose "Install app" / "Add to Home screen"')};
addEventListener('appinstalled',()=>{b.hidden=true});
if(ios){lab();b.textContent=T()?'⬇ ثبّت: شارك ثم Add to Home Screen':'⬇ Install: Share, then Add to Home Screen';b.hidden=false}
setTimeout(()=>{b.style.opacity=.9},0);
b.addEventListener('contextmenu',e=>e.preventDefault());
new MutationObserver(()=>{if(!ios)lab()}).observe(document.documentElement,{attributes:true,attributeFilter:['dir']});
b.ondblclick=()=>{localStorage.j_inst_no=1;b.hidden=true};
})();
