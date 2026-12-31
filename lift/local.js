/* ===== local: running as its own app, without Claude =====
   Photos and a second copy of every record live in this phone's database (IndexedDB).
   Photo recognition and the coach can use the owner's own free Google Gemini key. */
const ALONE=!(window.claude&&window.claude.use);
const AIN=ALONE?'Gemini':'Claude';
const PH={};                                          // photo id -> address to show it
let idbP=null;
function idb(){return idbP=idbP||new Promise(res=>{try{const r=indexedDB.open('lift-fuel',1);
  r.onupgradeneeded=()=>{r.result.createObjectStore('kv');r.result.createObjectStore('photos')};r.onsuccess=()=>res(r.result);r.onerror=r.onblocked=()=>res(null)}catch(e){res(null)}})}
async function idbDo(store,write,fn){const db=await idb();if(!db)return null;return new Promise((res,rej)=>{let q;try{const t=db.transaction(store,write?'readwrite':'readonly');q=fn(t.objectStore(store));t.oncomplete=()=>res(q&&q.result);t.onerror=t.onabort=()=>rej(t.error)}catch(e){rej(e)}})}
if(ALONE){const set=LS.set;LS.set=(k,v)=>{const ok=set(k,v);if(ok&&k.startsWith('lf2.'))idbDo('kv',1,s=>v==null?s.delete(k):s.put(JSON.stringify(v),k)).catch(()=>{});return ok}}
/* before anything is shown: bring records back from the second copy if the first is gone, and load photos */
async function bootLocal(){
  if(!ALONE)return;
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){}
  try{
    if(!localStorage.getItem('lf2.people')){const ks=await idbDo('kv',0,s=>s.getAllKeys())||[],vs=await idbDo('kv',0,s=>s.getAll())||[];ks.forEach((k,i)=>{try{localStorage.setItem(k,vs[i])}catch(e){}})}
    const ks=await idbDo('photos',0,s=>s.getAllKeys())||[],vs=await idbDo('photos',0,s=>s.getAll())||[];ks.forEach((k,i)=>{PH[k]=URL.createObjectURL(new Blob([vs[i].b],{type:vs[i].t}))});
  }catch(e){}
}
async function putPhoto(id,blob){const b=await blob.arrayBuffer();await idbDo('photos',1,s=>s.put({b,t:blob.type||'image/jpeg'},id));PH[id]=URL.createObjectURL(blob)}
const localPhotos={upload:async blob=>{const id='p'+uid();await putPhoto(id,blob);return{id,url:null}}};
const toData=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(blob)});
async function photosIn(o){const ids=[...new Set(JSON.stringify(o).match(/"ph":"p[a-z0-9]+"/g)||[])].map(x=>x.slice(6,-1)),out={};
  for(const id of ids){const v=await idbDo('photos',0,s=>s.get(id)).catch(()=>null);if(v)out[id]=await toData(new Blob([v.b],{type:v.t}))}return out}

/* ----- optional Google Gemini, with the owner's own free key ----- */
/* quick models first: on the free plan the bigger ones are often overloaded and can hang for minutes */
const GEM=['gemini-3.5-flash-lite','gemini-3.1-flash-lite','gemini-2.5-flash-lite','gemini-3.6-flash','gemini-3.8-flash'];
let GEMWAIT=20000,GEMALL=60000;
const GEMURL='https://generativelanguage.googleapis.com/v1beta/models';
/* a request that always ends: {status, body} or {slow:true} when time runs out */
async function timed(url,opts,ms,outer){
  const c=new AbortController(),stop=()=>c.abort();let slow=false;const t=setTimeout(()=>{slow=true;c.abort()},ms);
  if(outer){if(outer.aborted)c.abort();outer.addEventListener('abort',stop)}
  try{const r=await fetch(url,{...opts,signal:c.signal});return{ok:r.ok,status:r.status,body:JSON.parse(await r.text()||'{}')}}
  catch(e){if(slow)return{slow:true};if(e instanceof SyntaxError)return{ok:false,status:502,body:{}};
    throw{message:navigator.onLine===false?'You’re offline. Log it by hand; everything still saves.':'Couldn’t reach Google. Log it by hand for now.'}}
  finally{clearTimeout(t);if(outer)outer.removeEventListener('abort',stop)}
}
const badKey=r=>r.status===401||r.status===403||(r.status===400&&/key/i.test(String(((r.body||{}).error||{}).message||'')));
/* checks the key without asking a model anything, so it answers in about a second */
async function checkKey(key){
  const r=await timed(GEMURL+'?pageSize=1',{headers:{'x-goog-api-key':key}},15000);
  if(r.slow)throw{message:'Google didn’t answer in 15 seconds. Check your connection and try again.'};
  if(badKey(r))throw{message:'Google refused this key. Copy it again, whole, and paste it here.'};
  if(!r.ok&&r.status!==429)throw{message:'Google couldn’t check the key ('+r.status+'). Try again in a minute.'};
}
const AIKEY='lf2.aikey';
async function gem(key,input,o={}){
  const msgs=Array.isArray(input)?input:[{role:'user',content:input}],contents=msgs.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.content}]}));
  for(const b of o.images||[])contents[contents.length-1].parts.unshift({inlineData:{mimeType:b.type||'image/jpeg',data:(await toData(b)).split(',')[1]}});
  let err={message:'Google’s free service is busy right now. Try again, or log it by hand.'};const t0=Date.now();
  for(const m of GEM){
    const left=GEMALL-(Date.now()-t0);if(left<1000)break;
    const r=await timed(`${GEMURL}/${m}:generateContent`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents,...(o.json?{generationConfig:{responseMimeType:'application/json'}}:{})})},Math.min(GEMWAIT,left),o.signal);
    if(r.slow)continue;
    if(r.ok){const t=((r.body.candidates||[])[0]||{}).content,text=((t&&t.parts)||[]).filter(p=>!p.thought).map(p=>p.text||'').join('').trim();if(text)return text;continue}
    if(badKey(r))throw{code:'key',message:'Google refused the key. Check it in More, then Photo recognition.'};
    if(r.status===429)err={code:'rate_limited'};
    if(r.status===400)throw{message:'Google couldn’t read that. Try another photo, or log it by hand.'};
  }
  throw err;
}
function gemini(key){return Object.assign(async(input,o={})=>{const text=await gem(key,input,o);if(o.onText)o.onText({text});return{text}},
  {limits:async()=>({images:true,webSearch:false}),json:async(p,o={})=>{const t=await gem(key,p,{...o,json:true}),a=t.search(/[[{]/),z=Math.max(t.lastIndexOf('}'),t.lastIndexOf(']'));try{return JSON.parse(t.slice(a,z+1))}catch(e){throw{message:'The answer came back garbled. Try again.'}}}})}
function aiSheet(){const on=!!LS.get(AIKEY);return`${shead('Photo recognition')}
  <p style="margin-top:0">${on?'On. Meal photos, machine photos, food search and the coach use your free Google key.':'Turn on meal photos, machine recognition, food search and the coach with a free Google key. Logging by hand works without it.'}</p>
  ${on?'':`<ol style="padding-left:20px;margin:0 0 12px"><li>Open <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> and sign in with Google.</li><li>Tap <b>Create API key</b> and copy it.</li><li>Paste it here.</li></ol><label for="aiKey">Google key</label><input id="aiKey" type="password" autocomplete="off" autocapitalize="off" spellcheck="false">`}
  <div class="note">Costs nothing while billing stays off for that Google project, so don’t turn billing on. On the free plan Google may use what you send, photos included, to improve its products. The key stays on this phone and isn’t in backups.</div>
  <div class="act">${on?'<button class="btn flat danger" data-act="aiOff">Remove key</button><button class="pri" data-act="close">Done</button>':'<button class="btn flat" data-act="close">Not now</button><button class="pri" data-act="aiOn">Turn on</button>'}</div>`}
ACT.aiSetup=()=>sheet(aiSheet);
ACT.aiOn=async b=>{const k=($('#aiKey').value||'').trim();if(k.length<20||/\s/.test(k)){toast('Paste the whole key');return}b.disabled=true;b.textContent='Checking…';
  try{await checkKey(k);LS.set(AIKEY,k);await initAI();closeSheet();render();toast('Photo recognition is on')}catch(e){b.disabled=false;b.textContent='Turn on';toast(aiErr(e))}};
ACT.aiOff=b=>twoTap(b,'Tap again',async()=>{LS.set(AIKEY,null);SM=null;canPhoto=canSearch=false;await initAI();closeSheet();render()});
