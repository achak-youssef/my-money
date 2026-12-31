/* ===== core: utils, state, storage, Claude, images, sheets ===== */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const r0=n=>Math.round(+n||0), r1=n=>Math.round((+n||0)*10)/10;
const fmt=n=>r0(n).toLocaleString();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pad=n=>String(n).padStart(2,'0');
const dk=t=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const parseDk=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(k,n)=>{const d=parseDk(k);d.setDate(d.getDate()+n);return dk(d)};
const diffDays=(a,b)=>Math.round((parseDk(a)-parseDk(b))/864e5);
const today=()=>dk(Date.now());
const monday=k=>{const d=parseDk(k);d.setDate(d.getDate()-((d.getDay()+6)%7));return dk(d)};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const fmtDay=k=>k===today()?'Today':k===addDays(today(),-1)?'Yesterday':parseDk(k).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'});
const fmtLong=k=>parseDk(k).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'});
const fmtHM=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
const fmtTime=t=>fmtHM(t);
const dur=ms=>{const m=Math.max(0,Math.round(ms/60000));return m<60?m+' min':Math.floor(m/60)+' h '+pad(m%60)};
const WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const use=n=>{try{return window.claude&&window.claude.use?Promise.resolve(window.claude.use(n)).catch(()=>null):Promise.resolve(null)}catch(e){return Promise.resolve(null)}};
const within=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(undefined),ms))]);
const imgSrc=o=>{if(ALONE)return o&&o.ph&&PH[o.ph]||'';const u=o&&(o.pu||(o.ph?'/_blob/'+o.ph:''));return u&&(/^https:\/\//.test(u)||u.startsWith('/_blob/'))?u:''};
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;

/* ===== state ===== */
const DEF={kcal:2400,p:160,c:250,f:75,water:8};
const S={days:{},goals:{...DEF},prof:{},prog:null,routines:[],custom:[],ex:{},favs:[],foods:[],recipes:[],gyms:[],curGym:null,tprog:null,habits:[]};
let mode='loading',col=null,live=false,tab='dash',day=today(),pending=false,VER=0;
let SM=null,AS=null,canPhoto=false,canSearch=false,ai='checking';
const ACT={},VIEW={},INPUTS=[],SUBMITS={};
const dayDoc=k=>{const d=S.days[k]||(S.days[k]={});d.meals=d.meals||[];d.workouts=d.workouts||[];return d};
const getDay=k=>{const d=S.days[k]||{};return{meals:d.meals||[],workouts:d.workouts||[],weight:d.weight??null,water:d.water||0,steps:d.steps??null,habits:d.habits||{},metrics:d.metrics||{},photos:d.photos||[]}};

async function initAI(){
  const key=ALONE&&LS.get(AIKEY);
  SM=ALONE?(key?gemini(key):null):(await within(use('sample'),15000))||null;
  if(SM){ai='ok';try{const l=await SM.limits();canPhoto=!!(l&&l.images);canSearch=!!(l&&l.webSearch)}catch(e){}}else ai='off';
  refresh();
}
const ready=()=>{if(!ME||mode==='loading'){toast('Still loading your log…');return false}return true};
function aiErr(e){const c=e&&e.code;return c==='not_granted'?'Claude access was declined for this page. Allow it from the page’s permissions to use it.':c==='rate_limited'?'You’ve hit a usage limit for now. Try again a bit later.':(e&&e.message)||'Something went wrong.'}
async function aiJSON(prompt,opts={}){
  if(!SM)throw{message:ALONE?'Type the name, or turn on photo recognition in More.':'This needs the page open in Claude while you’re signed in.'};
  const o={cache:false,...opts};if(aborter)o.signal=aborter.signal;
  if(o.webSearch&&!canSearch)delete o.webSearch;
  return await forMe(SM.json(prompt,o));
}

/* ===== images ===== */
function shrink(file,max=1280,q=.85){
  return new Promise(res=>{
    const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{const s=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*s);c.height=Math.round(img.naturalHeight*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);c.toBlob(b=>{URL.revokeObjectURL(url);res(b||file)},'image/jpeg',q)};
    img.onerror=()=>{URL.revokeObjectURL(url);res(file)};img.src=url;
  });
}
async function upThumb(blob,max=420){if(!AS||!blob)return null;try{const t=await forMe(shrink(blob,max,.8));const r=await forMe(AS.upload(t));return{ph:r.id,pu:r.url}}catch(e){return null}}
let fileCb=null;
function pickPhoto(src,cb){fileCb=cb;$(src==='cam'?'#fileCam':'#fileLib').click()}
async function onFile(e){const f=e.target.files&&e.target.files[0];e.target.value='';if(!f||!fileCb)return;const cb=fileCb;fileCb=null;cb(await forMe(shrink(f)))}
$('#fileCam').addEventListener('change',onFile);$('#fileLib').addEventListener('change',onFile);

/* ===== UI helpers ===== */
let toastT;
function toast(t,undo){const el=$('#toast');el.textContent=t;el.classList.toggle('top',sheetOpen());if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=()=>{el.hidden=true;undo()};el.append(b)}el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>el.hidden=true,undo?5000:2200)}
// sheet stack: each entry is a render function returning HTML
const SH=[];
function sheet(fn){SH.length=0;SH.push(fn);drawSheet()}
function pushSheet(fn){SH.push(fn);drawSheet()}
function popSheet(){SH.pop();if(SH.length)drawSheet();else closeSheet()}
function drawSheet(keepFocus){
  const fn=SH[SH.length-1];if(!fn)return;
  const p=$('#panel'),a=document.activeElement,fid=keepFocus&&a&&a.id&&p.contains(a)?a.id:null,fv=fid?a.value:null,st=p.scrollTop,was=sheetOpen();
  p.innerHTML='<div class="grab"></div>'+fn();$('#sheet').hidden=false;if(!was)sheetIn();
  p.scrollTop=keepFocus?st:0;
  if(typeof tick==='function')tick();
  if(fid){const el=document.getElementById(fid);if(el){el.value=fv;el.focus({preventScroll:true})}}
}
const closeHooks=[];
function closeSheet(){if(sheetOpen())sheetOut();$('#sheet').hidden=true;$('#panel').innerHTML='';SH.length=0;for(const h of closeHooks)try{h()}catch(e){}if(pending)refresh()}
const sheetOpen=()=>!$('#sheet').hidden;
const back=(label='Back')=>SH.length>1?`<button class="ghost" data-act="pop">‹ ${esc(label)}</button>`:'';
const shead=(title,extra='')=>`<div class="shead">${SH.length>1?'<button class="icon-btn" data-act="pop" aria-label="Back">‹</button>':''}<h3>${esc(title)}</h3>${extra}<button class="icon-btn" data-act="close" aria-label="Close">✕</button></div>`;
function refresh(){const a=document.activeElement;if(a&&$('#view').contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)){pending=true;return}pending=false;render()}
document.addEventListener('focusout',()=>setTimeout(()=>{if(pending)refresh()},60));
const twoTap=(btn,label,fn)=>{if(btn.dataset.armed){fn();return}btn.dataset.armed=1;const o=btn.textContent;btn.textContent=label;setTimeout(()=>{if(btn.isConnected){delete btn.dataset.armed;btn.textContent=o}},3000)};
const seg=(act,opts,cur,cls='')=>`<div class="seg ${cls}">${opts.map(([v,l])=>`<button type="button" class="${String(v)===String(cur)?'on':''}" data-act="${act}" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>`;
const macroDots=t=>`<span class="dots"><i style="background:var(--p)"></i>${r0(t.p)}P<i style="background:var(--c)"></i>${r0(t.c)}C<i style="background:var(--f)"></i>${r0(t.f)}F</span>`;
const ICON={
 cam:'<svg class="i" viewBox="0 0 24 24"><path d="M3 8h3l2-3h8l2 3h3v12H3z"/><circle cx="12" cy="13.5" r="4"/></svg>',
 img:'<svg class="i" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
 label:'<svg class="i" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
 bar:'<svg class="i" viewBox="0 0 24 24"><path d="M4 5v14M7 5v14M10 5v14M14 5v14M17 5v14M20 5v14"/></svg>',
 pen:'<svg class="i" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
 plus:'<svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
 search:'<svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
 db:'<svg class="i" viewBox="0 0 24 24"><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/></svg>',
 list:'<svg class="i" viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/></svg>',
 book:'<svg class="i" viewBox="0 0 24 24"><path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 8h6M8 12h6"/></svg>',
 scale:'<svg class="i" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="4"/><path d="M8 9a4 4 0 0 1 8 0z"/></svg>',
 flame:'<svg class="i" viewBox="0 0 24 24"><path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/></svg>',
 copy:'<svg class="i" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
 swap:'<svg class="i" viewBox="0 0 24 24"><path d="M7 4l-3 3 3 3M4 7h13M17 20l3-3-3-3M20 17H7"/></svg>',
 chat:'<svg class="i" viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z"/></svg>',
 sun:'<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg>',
 rise:'<svg class="i" viewBox="0 0 24 24"><path d="M7 16a5 5 0 0 1 10 0M3 16h1M20 16h1M12 6v3M5.6 9.6L7 11M18.4 9.6L17 11M3 20h18"/></svg>',
 moon:'<svg class="i" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/></svg>',
 apple:'<svg class="i" viewBox="0 0 24 24"><path d="M12 8c-2-2-7-1.500-7 4.500 0 4.500 3 8.500 5 8.500 1 0 1.300-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8.500 0-6-5-6.500-7-4.500zM12 8c0-2 1-4 3-5"/></svg>',
 people:'<svg class="i" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.500"/><path d="M3 20c0-3.500 2.700-6 6-6s6 2.500 6 6M16 5a3.500 3.500 0 0 1 0 6.500M17.500 14.300c2.100.7 3.500 2.800 3.500 5.700"/></svg>',
 save:'<svg class="i" viewBox="0 0 24 24"><path d="M12 3v11M8 10l4 4 4-4M4 17v3h16v-3"/></svg>',
 check:'<svg class="i" viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>',
 target:'<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>',
 gear:'<svg class="i" viewBox="0 0 24 24"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg>',
 pin:'<svg class="i" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>'
};
const thumb=(o,fallback)=>{const u=imgSrc(o);return u?`<img class="th" src="${esc(u)}" alt="">`:`<span class="th">${fallback||ICON.db}</span>`};
function spark(vals,{w=160,h=46,stroke='var(--blue)',fill=true}={}){
  const v=vals.filter(x=>x!=null&&isFinite(x));if(v.length<2)return'';
  const lo=Math.min(...v),hi=Math.max(...v),rg=(hi-lo)||1,X=i=>i/(v.length-1)*w,Y=x=>h-4-(x-lo)/rg*(h-8);
  const pts=v.map((x,i)=>X(i)+','+Y(x)).join(' ');
  return`<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${fill?`<polygon points="0,${h} ${pts} ${w},${h}" fill="${stroke}" opacity=".12"/>`:''}<polyline points="${pts}" fill="none" stroke="${stroke}" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}

const gearBtn=`<button class="icon-btn" data-act="goMore" aria-label="More and settings">${ICON.gear}</button>`;
const topBar=(label,right='')=>`<div class="top"><span class="date">${esc(label)}</span>${syncBtn()}${right}${gearBtn}</div>`;
const todayPill=()=>day!==today()?'<button class="pill blue" style="min-height:36px;margin-bottom:10px" data-act="toToday">Back to today</button>':'';
const syncBtn=()=>`<button class="sync${saveFail?' bad':''}" id="syncTxt" data-act="people">${ME?esc(syncLine()):''}</button>`;
/* on its own the app saves instantly, so it only speaks up when something is wrong */
const syncLine=()=>ALONE&&!saveFail?ME.name:ME.name+' · '+syncText();
