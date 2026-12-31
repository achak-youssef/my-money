/* ===== store: people, durable saving, optional sync =====
   Every record is saved on this device first. If a person's log is linked to a Claude account,
   the same records are also synced there. Nothing here needs Claude, a server or a network.

   lf2.people                 {list:[{id,name,acct,main}], cur, ask}
   lf2.<person>.doc.<id>      {v:value, b:last synced value, dirty:1}   id = settings | lib | d-YYYY-MM-DD
   lf2.<person>.<pref>        draft, chat, ring, eb, erange, rest, bak
   The older keys (lf.state, lf.draft3, lf.chat ...) are only ever read, never changed. */
const clone=o=>o==null?o:JSON.parse(JSON.stringify(o));
const isObj=o=>o!=null&&typeof o==='object'&&!Array.isArray(o);
function eq(a,b){
  if(a===b)return true;if(a==null||b==null)return a==null&&b==null;
  if(Array.isArray(a))return Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>eq(x,b[i]));
  if(isObj(a)&&isObj(b)){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(!eq(a[k],b[k]))return false;return true}
  return false;
}
/* three-way merge: apply what changed between base and local onto remote */
const itemKey=x=>isObj(x)?(x.id||x.ph||x.date||x.name||null):'v:'+x;
function merge3(b,l,r,key){
  if(eq(l,b))return clone(r);if(eq(r,b)||eq(l,r))return clone(l);
  if(key==='water')return Math.max(0,(+r||0)+(+l||0)-(+b||0));
  if(Array.isArray(l)&&Array.isArray(r)){
    const ba=Array.isArray(b)?b:[],idx=a=>{const m=new Map();for(const x of a){const k=itemKey(x);if(k==null||m.has(k))return null;m.set(k,x)}return m};
    const L=idx(l),R=idx(r),B=idx(ba);if(!L||!R||!B)return clone(l);
    const out=[];
    for(const [k,x] of L){if(R.has(k))out.push(merge3(B.get(k),x,R.get(k)));else if(!B.has(k)||!eq(x,B.get(k)))out.push(clone(x))}
    for(const [k,x] of R)if(!L.has(k)&&!B.has(k))out.push(clone(x));
    return out;
  }
  if(isObj(l)&&isObj(r)){const o={},ba=isObj(b)?b:{};for(const k of new Set([...Object.keys(r),...Object.keys(l)])){const v=merge3(ba[k],l[k],r[k],k);if(v!==undefined)o[k]=v}return o}
  return clone(l);
}

const DOCID=/^(settings|lib|now|d-\d{4}-\d{2}-\d{2})$/;
const KEY=(pid,k)=>`lf2.${pid}.${k}`;
let PEOPLE=LS.get('lf2.people')||{list:[],cur:null,ask:false};
let ME=null,EP=0,REC={},CL=null,unsub=null,denied=false,saveFail=false,GATE=null,offlineNote=false,DL=null;
let aborter=typeof AbortController==='function'?new AbortController():null;
const savePeople=()=>LS.set('lf2.people',PEOPLE);
/* Things in progress (open workout, the exercise being typed, chat, screen choices) are one record, "now".
   It is saved and synced like every other record. Inside Claude, iPhone erases this device's copy when the
   app closes, so there a change only counts as saved once the account has it. */
const NOWKEYS=['draft','chat','ring','eb','erange','rest','lastBackup','open'];
let NOW={};
const pget=k=>!ME?null:NOWKEYS.includes(k)?clone(NOW[k])??null:LS.get(KEY(ME.id,k));
function pset(k,v){if(!ME)return false;if(!NOWKEYS.includes(k))return LS.set(KEY(ME.id,k),v);
  if(v==null)delete NOW[k];else NOW[k]=clone(v);persist('now');return!!(REC.now&&(REC.now.kept||canPush()))}
const needCloud=()=>!ALONE&&!!(ME&&ME.acct)&&!denied;
/* a promise that never settles once the person has changed, so late answers can't reach the wrong log */
const forMe=p=>{const ep=EP;return new Promise((res,rej)=>p.then(v=>{if(ep===EP)res(v)},e=>{if(ep===EP)rej(e)}))};

/* ----- memory <-> records ----- */
const wholeWater=v=>{v=Math.round(+v);return v>=1?Math.min(20,v):8};
const loadSet=v=>{S.goals={...DEF,...(v.goals||{})};S.goals.water=wholeWater(S.goals.water);S.prof=v.prof||{};S.prog=v.prog||null};
const LIBKEYS=['routines','custom','favs','foods','recipes','gyms','habits'];
const loadLib=v=>{for(const k of LIBKEYS)S[k]=v[k]||[];S.ex=v.ex||{};S.cook=isObj(v.cook)?v.cook:{};S.curGym=v.curGym||null;S.tprog=v.tprog||null;
  if(!S.gyms.length){S.gyms=[{id:'g1',name:'My gym',eq:['barbell','dumbbell','cable','machine','smith','pullup','bench'],seed:1}];S.curGym='g1'}};
function hydrate(){
  loadSet(clone((REC.settings||{}).v)||{});loadLib(clone((REC.lib||{}).v)||{});
  S.days={};for(const id in REC)if(id.startsWith('d-')&&REC[id].v)S.days[id.slice(2)]=clone(REC[id].v);
  for(const k in S.days){const w=S.days[k].water;if(w!=null)S.days[k].water=clamp(Math.round(+w)||0,0,40)}
  NOW=clone((REC.now||{}).v)||{};VER++;
}
function bodyOf(id){
  if(id==='now')return NOW;
  if(id==='settings')return{goals:S.goals,prof:S.prof,prog:S.prog};
  if(id==='lib'){const o={cook:S.cook||{},ex:S.ex,tprog:S.tprog,curGym:S.curGym};for(const k of LIBKEYS)o[k]=S[k];o.gyms=S.gyms.filter(g=>!g.seed);if(!o.gyms.some(g=>g.id===o.curGym))o.curGym=null;return o}
  const k=id.slice(2),d=S.days[k]||{};
  if(k===today()&&Object.keys(d).length){const t=dayTargets(k);d.tg={kcal:t.kcal,p:t.p,c:t.c,f:t.f}}
  return d;
}
const writeRec=id=>{const r=REC[id],o={v:r.v};if(r.dirty){o.dirty=1;o.b=r.b??null}return r.kept=LS.set(KEY(ME.id,'doc.'+id),o)};
function readRecs(pid){const out={},pre=KEY(pid,'doc.');
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(pre)&&DOCID.test(k.slice(pre.length))){const r=LS.get(k);if(r&&isObj(r.v))out[k.slice(pre.length)]={...r,kept:true}}}}catch(e){}
  return out}

/* ----- saving: resolves true only once the change is stored on this device or confirmed by sync ----- */
function persist(id){
  if(!ME)return Promise.resolve(false);
  VER++;
  const r=REC[id]||(REC[id]={v:null}),v=clone(bodyOf(id))||{};VER++;
  if(!r.dirty){if(eq(r.v,v)&&(r.kept||needCloud()))return Promise.resolve(true);r.b=r.v;r.dirty=1}
  r.v=v;
  const local=writeRec(id),sent=canPush()?push(id):null;
  if(needCloud()){setSync();return(sent||Promise.resolve(false)).then(ok=>{setSync();return ok})}
  if(local){saveFail=false;setSync();return Promise.resolve(true)}
  return(sent||Promise.resolve(false)).then(ok=>{saveFail=!ok;setSync();if(!ok)toast('Not saved: this phone’s storage refused the change. Keep the app open; it will retry.');return ok});
}
const canPush=()=>!!(col&&live&&!denied);
const Q={};
function push(id){
  const ep=EP,key=ep+id;
  return Q[key]=(Q[key]||Promise.resolve()).then(async()=>{
    if(ep!==EP||!canPush())return false;
    const r=REC[id];if(!r||!r.dirty)return true;
    const sent=clone(r.v);r.fly=1;
    try{await col.doc(id).set(sent)}
    catch(e){if(ep!==EP)return false;r.fly=0;pushFail=true;const c=e&&e.code;
      if(['invalid_argument','not_granted','revoked','capability_disabled','capability_removed'].includes(c)){denied=true}
      else if(c==='quota_exceeded')toast('Sync storage is full. Your log is still saved on this device.');
      if(r.snap){const s=r.snap;r.snap=null;takeRemote(id,s)}
      setSync();retrySoon();return false}
    if(ep!==EP)return true;
    r.fly=0;pushFail=false;r.snap=null;r.b=sent;if(eq(r.v,sent)){r.dirty=0;r.b=null}
    writeRec(id);saveFail=Object.values(REC).some(x=>x.dirty&&!x.kept);setSync();return true;
  });
}
let retryT,pushFail=false;
function retrySoon(){clearTimeout(retryT);retryT=setTimeout(retryAll,4000)}
async function retryAll(){
  if(!ME)return;const ep=EP;
  for(const id in REC){const r=REC[id];if(r.dirty&&!r.kept)writeRec(id);if(r.dirty&&canPush())await push(id);if(ep!==EP)return}
  saveFail=Object.values(REC).some(x=>x.dirty&&!x.kept);setSync();
  if(typeof settleFinished==='function')settleFinished();
}
addEventListener('online',()=>retryAll());

/* ----- optional sync ----- */
function takeRemote(id,rv){
  const r=REC[id];
  if(!r){REC[id]={v:rv};writeRec(id);return true}
  if(r.fly){r.snap=rv;return false}
  if(!r.dirty){if(eq(r.v,rv))return false;r.v=rv;writeRec(id);return true}
  const m=merge3(r.b,r.v,rv),ch=!eq(m,r.v);r.v=m;r.b=rv;if(eq(m,rv)){r.dirty=0;r.b=null}writeRec(id);return ch;
}
function onSnap(snap){
  if(snap.metadata.fromCache)return;                 // never treat an unconfirmed view as the truth
  const mode0=mode;let ch=mode!=='ready';const seen=new Set();
  for(const d of snap.docs){if(!DOCID.test(d.id))continue;seen.add(d.id);if(d.metadata&&d.metadata.hasPendingWrites)continue;ch=takeRemote(d.id,clone(d.data()||{}))||ch}
  if(!live)for(const id in REC)if(!seen.has(id)&&!REC[id].dirty){REC[id].dirty=1;REC[id].b=null}
  live=true;offlineNote=false;mode='ready';
  if(ch){const first=mode0!=='ready';hydrate();syncNow(first);if(typeof settleFinished==='function')settleFinished();refresh()}
  for(const id in REC)if(REC[id].dirty&&!REC[id].fly)push(id);
  setSync();
}
function attach(){
  if(!CL||!ME||ME.acct!==CL.uid||unsub)return;
  const ep=EP;col=ME.main?CL.root:CL.db.collection('data/users/'+CL.uid+'/lists/'+ME.id);
  unsub=col.onSnapshot(s=>{if(ep===EP)onSnap(s)},e=>{if(ep!==EP)return;live=false;col=null;unsub=null;openOffline();setSync()});
  setTimeout(()=>{if(ep===EP&&!live)openOffline()},10000);
}
function openOffline(){if(ME&&mode!=='ready'){mode='ready';offlineNote=true;hydrate();syncNow(true);refresh()}setSync()}
function syncText(){
  if(!ME)return'';if(saveFail)return'Not saved';if(ALONE)return'Saved on this phone';
  if(!ME.acct||denied||(CL&&CL.uid!==ME.acct))return'On this device';
  const n=Object.values(REC).filter(r=>r.dirty).length;
  return live&&!pushFail?(n?'Saving…':'Synced'):n?'Not saved yet, stay open':'Connecting…';
}
function setSync(){const el=$('#syncTxt');if(el){el.textContent=ME?ME.name+' · '+syncText():'';el.classList.toggle('bad',saveFail)}}

/* ----- people ----- */
function openPerson(p){
  if(ME)keepOpen();reopening=true;
  EP++;if(aborter){aborter.abort();aborter=new AbortController()}
  if(unsub)try{unsub()}catch(e){}
  unsub=null;col=null;live=false;denied=false;saveFail=false;offlineNote=false;fileCb=null;pending=false;
  if(sheetOpen())closeSheet();reopening=false;ME=p;GATE=null;
  REC=readRecs(p.id);const none=!Object.keys(REC).length;
  if(!REC.now){const o={};for(const k of NOWKEYS){const v=LS.get(KEY(p.id,k));if(v!=null)o[k]=v}if(Object.keys(o).length){REC.now={v:o,b:null,dirty:1};writeRec('now')}}   // kept separately before v5
  hydrate();day=today();
  mode=p.acct&&none&&!ALONE?'loading':'ready';
  loadPerson();                                       // draft, chat and preferences live with their own screens
  tab=draft?'train':'dash';
  PEOPLE.cur=p.id;savePeople();
  if(mode==='loading'&&CLOUD.done&&(!CL||CL.uid!==p.acct))openOffline();
  attach();settleFinished();render();if(mode==='ready')reopen();
}
const CLOUD={done:false};
async function connect(){
  let state='none';
  if(window.claude&&window.claude.use){
    const res=await within(Promise.all([use('db'),use('user')]),12000);
    const [db,user]=res||[];let uidv=null;if(db&&user)try{uidv=await user.id()}catch(e){}
    if(db&&uidv){
      const root=db.collection('data/users/'+uidv);let pd;
      try{pd=await within(root.doc('people').get(),10000)}catch(e){pd=undefined}
      if(pd&&(pd.exists||!pd.metadata.fromCache)){
        CL={uid:uidv,db,root,list:clone(pd.exists?pd.data().list:[])||[]};state='ok';
        for(const c of CL.list){const l=PEOPLE.list.find(x=>x.id===c.id);if(l)Object.assign(l,{name:c.name,main:!!c.main,acct:uidv});else PEOPLE.list.push({id:c.id,name:c.name,main:!!c.main,acct:uidv})}
        savePeople();
        if(!CL.list.some(c=>c.main))try{const q=await within(root.get(),10000);if(q)CL.old=countDocs(Object.fromEntries(q.docs.filter(d=>DOCID.test(d.id)).map(d=>[d.id,d.data()])))}catch(e){}
        use('assets').then(a=>{AS=a||null;refresh()});
      }else state='unreachable';
    }else state='unreachable';
    use('downloads').then(d=>{DL=d||null});
  }
  if(ALONE)AS=localPhotos;
  CLOUD.done=true;CLOUD.state=state;
  if(ME){if(CL&&ME.acct===CL.uid)attach();else openOffline();refresh();return}
  chooseGate();
}
/* the screen shown before any log is opened */
function chooseGate(){
  if(PEOPLE.list.length===1&&!PEOPLE.ask){openPerson(PEOPLE.list[0]);return}
  if(PEOPLE.list.length)GATE='who';
  else GATE=CLOUD.state==='unreachable'?'unreachable':'new';
  render();
}
const oldLocal=()=>{if(LS.get('lf2.claimed'))return null;const s=LS.get('lf.state');return s&&isObj(s)&&(Object.keys(s.days||{}).length||s.prog)?s:null};
function legacyDocs(s){const docs={settings:{goals:s.goals,prof:s.prof,prog:s.prog},lib:{}};
  for(const k of [...LIBKEYS,'ex','curGym','tprog'])if(s[k]!==undefined)docs.lib[k]=s[k];
  for(const k in s.days||{})if(DOCID.test('d-'+k))docs['d-'+k]=s.days[k];return clone(docs)}
const countDocs=docs=>{const c={days:0,meals:0,workouts:0,weights:0,records:Object.keys(docs).filter(k=>k!=='now').length};
  for(const id in docs)if(id.startsWith('d-')){const d=docs[id]||{};c.days++;c.meals+=(d.meals||[]).length;c.workouts+=(d.workouts||[]).length;if(d.weight!=null)c.weights++}return c};
const countText=c=>`${c.days} day${c.days===1?'':'s'}, ${c.meals} meal${c.meals===1?'':'s'}, ${c.workouts} workout${c.workouts===1?'':'s'}, ${c.weights} weigh-in${c.weights===1?'':'s'}`;
async function saveCloudPeople(){if(!CL)return;CL.list=PEOPLE.list.filter(p=>p.acct===CL.uid).map(p=>({id:p.id,name:p.name,main:!!p.main}));
  try{await CL.root.doc('people').set({list:CL.list})}catch(e){}}
/* claim: take ownership of the log that existed before people had names */
async function addPerson(name,claim){
  const p={id:uid(),name:name.slice(0,30),acct:CL?CL.uid:null,main:false};
  let want=null;
  if(claim){
    const old=oldLocal();
    if(CL&&CL.old&&CL.old.records){
      let q;try{q=await within(CL.root.get(),10000)}catch(e){}
      if(!q||q.metadata.fromCache){toast('Couldn’t read the old log. Nothing was changed; try again.');return}
      const docs=Object.fromEntries(q.docs.filter(d=>DOCID.test(d.id)).map(d=>[d.id,clone(d.data())]));
      want=countDocs(docs);p.main=true;CL.old=null;                         // stays exactly where it is
      LS.set(KEY(p.id,'bak'),{app:'lift-and-fuel',format:1,exported:new Date().toISOString(),person:{name:p.name},docs});
      for(const id in docs)LS.set(KEY(p.id,'doc.'+id),{v:docs[id]});
    }else if(old){
      const docs=legacyDocs(old);want=countDocs(docs);
      LS.set(KEY(p.id,'bak'),{app:'lift-and-fuel',format:1,exported:new Date().toISOString(),person:{name:p.name},docs});
      for(const id in docs)if(!LS.set(KEY(p.id,'doc.'+id),{v:docs[id],b:null,dirty:1})){toast('Not enough storage to move the old log. It is untouched.');wipe(p.id);return}
    }
    const got=countDocs(Object.fromEntries(Object.entries(readRecs(p.id)).map(([k,r])=>[k,r.v])));
    if(want&&!p.main&&!eq(want,got)){toast('The copy didn’t match the old log, so it was undone.');wipe(p.id);return}
    const d3=LS.get('lf.draft3')||LS.get('lf.draft2');if(d3&&d3.ex)LS.set(KEY(p.id,'draft'),{...d3,ex:d3.ex.map(e=>({...e,sets:(e.sets||[]).map(s=>({...s,w:+s.w||0,r:+s.r||0,t:s.t||'N'}))}))});
    for(const [a,b] of [['lf.chat','chat'],['lf.ring','ring'],['lf.eb','eb'],['lf.erange','erange'],['lf.rest','rest']]){const v=LS.get(a);if(v!=null)LS.set(KEY(p.id,b),v)}
    if(!(p.main&&old))LS.set('lf2.claimed',p.id);
  }
  if(PEOPLE.list.length)PEOPLE.ask=true;
  PEOPLE.list.push(p);savePeople();await saveCloudPeople();openPerson(p);
  toast(want?`${p.name}’s log is ready: ${countText(want)}`:`Welcome, ${p.name}`);
}
const wipe=pid=>{try{for(const k of Object.keys(localStorage))if(k.startsWith(KEY(pid,'')))LS.set(k,null)}catch(e){}};
/* start syncing a log that has only lived on this device */
async function linkSync(){
  if(!CL||!ME||ME.acct===CL.uid)return;
  ME.acct=CL.uid;ME.main=false;for(const id in REC){REC[id].dirty=1;REC[id].b=null;writeRec(id)}
  savePeople();await saveCloudPeople();attach();setSync();closeSheet();render();toast('Sync turned on for '+ME.name);
}

/* ----- people screens ----- */
const oldCount=()=>CL&&CL.old&&CL.old.records?CL.old:oldLocal()?countDocs(legacyDocs(oldLocal())):null;
ACT.useTab=()=>{LS.set('lf2.tabok',1);GATE=null;boot({})};
function gateView(){
  if(GATE==='install')return`<h1>Add it to your Home Screen</h1><p>The app keeps its log inside its own icon, so start from there.</p><ol style="padding-left:20px;line-height:1.9"><li>Tap Safari’s <b>Share</b> button.</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Close Safari and open <b>Lift &amp; Fuel</b> from the new icon.</li></ol><button class="btn" style="width:100%;margin-top:14px" data-act="useTab">Use it in Safari instead</button>`;
  if(GATE==='who')return`<h1>Who’s logging?</h1><div class="list">${PEOPLE.list.map(p=>`<button class="li nt" data-act="pickPerson" data-id="${esc(p.id)}"><span class="t">${esc(p.name)}</span><span class="k small mute">›</span><span class="s">Separate food, training, coach and backups</span></button>`).join('')}</div><button class="btn" style="width:100%;margin-top:14px" data-act="gateNew">Add a person</button>`;
  if(GATE==='unreachable')return`<h1>Can’t reach your log yet</h1><p>If you’ve used this app before, your log is safe in your Claude account. Check your connection and try again.</p><button class="pri big-btn" data-act="gateRetry">Try again</button><button class="btn" style="width:100%;margin-top:12px" data-act="gateNew">Start a log on this device only</button>`;
  const c=oldCount();
  return`<h1>${c?'Whose log is this?':'What’s your name?'}</h1>
  ${c?`<p>This app now keeps a separate log for each person. The existing one has <b>${esc(countText(c))}</b>. Enter its owner’s name; nothing in it will change.</p>`:'<p>Each person gets their own food, training, coach and backups.</p>'}
  ${ALONE&&!c?'<button class="btn" style="width:100%;margin-bottom:14px" data-act="gateRestore">I have a backup file</button>':''}
  <form id="gateForm"><label for="gateName">Name</label><input id="gateName" maxlength="30" autocomplete="given-name"><div class="act">${c?'<button type="button" class="btn" data-act="gateFresh">Not mine, start new</button>':''}<button class="pri">${c?'This is my log':'Start my log'}</button></div></form>`;
}
const gateName=()=>{const n=($('#gateName')?.value||'').trim();if(!n){toast('Enter a name');return null}if(PEOPLE.list.some(p=>p.name.toLowerCase()===n.toLowerCase())){toast('That name is already used');return null}return n};
SUBMITS.gateForm=()=>{const n=gateName();if(n)addPerson(n,!!oldCount())};
ACT.gateFresh=()=>{const n=gateName();if(n)addPerson(n,false)};
ACT.gateNew=()=>{GATE='new';render()};
ACT.gateRetry=()=>{GATE=null;render();CLOUD.done=false;connect()};
ACT.pickPerson=b=>{const p=PEOPLE.list.find(x=>x.id===b.dataset.id);if(p&&p!==ME){if(ME)saveDraft();openPerson(p)}else closeSheet()};
ACT.people=()=>{if(ME)sheet(peopleSheet)};
function peopleSheet(){return`${shead('People')}
  <div class="list">${PEOPLE.list.map(p=>`<button class="li nt" data-act="pickPerson" data-id="${esc(p.id)}"><span class="t">${p===ME?'✓ ':''}${esc(p.name)}</span><span class="k small mute">${p===ME?'open now':'switch'}</span><span class="s">${p===ME?esc(syncText()):p.acct?'Synced to a Claude account':'On this device'}</span></button>`).join('')}</div>
  <div class="grid2" style="margin-top:12px"><button class="btn flat" data-act="personNew">Add a person</button><button class="btn flat" data-act="personName">Rename ${esc(ME.name)}</button></div>
  ${oldCount()?`<button class="btn flat" style="width:100%;margin-top:10px" data-act="claimOld">Claim the earlier log (${esc(countText(oldCount()))})</button>`:''}
  ${PEOPLE.list.length>1?`<label class="check"><input type="checkbox" id="askWho" ${PEOPLE.ask?'checked':''}> Ask who’s logging each time the app opens</label>`:''}
  ${CL&&ME.acct!==CL.uid?'<button class="btn flat" style="width:100%" data-act="linkSync">Also sync this log to my Claude account</button>':''}
  ${ME&&denied?'<div class="note">This Claude account can open the app but can’t save to it, so this log stays on this device. Export a backup now and then.</div>':''}
  <div class="note">Logs are kept apart, but names are not passwords: anyone who can open this app on this device can switch between them.</div>`}
ACT.linkSync=linkSync;
const nameSheet=(title,val,act)=>()=>`${shead(title)}<label for="gateName">Name</label><input id="gateName" maxlength="30" value="${esc(val)}"><div class="act"><button class="pri" data-act="${act}">Save</button></div>`;
ACT.personNew=()=>pushSheet(nameSheet('Add a person','','personAdd'));
ACT.claimOld=()=>pushSheet(nameSheet('Whose log is it?','','personClaim'));
ACT.personClaim=()=>{const n=gateName();if(n){saveDraft();addPerson(n,true)}};
ACT.personAdd=()=>{const n=gateName();if(n){saveDraft();addPerson(n,false)}};
ACT.personName=()=>pushSheet(nameSheet('Rename',ME.name,'personRename'));
ACT.personRename=()=>{const n=($('#gateName').value||'').trim();if(!n)return;ME.name=n.slice(0,30);savePeople();saveCloudPeople();popSheet();render()};
INPUTS.push(e=>{if(e.target.id!=='askWho')return false;PEOPLE.ask=e.target.checked;savePeople();return true});

/* ----- never lose what's on screen ----- */
/* a newer copy of the in-progress record arrived: show it, without touching what's being typed */
function syncNow(first){
  if(finishing)return;draft=pget('draft');if(!chatBusy)chat=pget('chat')||[];loadPrefs();
  if(first){if(draft)tab='train';setTimeout(reopen,0)}
}
let lastOpen='null';
const val=id=>{const e=$('#'+id);return e?e.value:undefined};
function openState(){
  if(X){const {blob,url,up,last,tgt,tok,...o}=X;for(const [k,id] of [['n','xName'],['kg','xKg'],['reps','xReps'],['repsL','xRepsL'],['note','xNote'],['txt','xTxt']]){const v=val(id);if(v!==undefined)o[k]=v}
    return o.sets.length||o.n||o.ph?{k:'x',o}:null}
  if(M&&M.items&&M.items.length){const {blob,url,leave,...o}=M;if(val('mName')!==undefined)o.name=val('mName');return{k:'m',o}}
  return null;
}
/* runs every second and whenever the app is about to be hidden or closed */
function keepOpen(){
  if(!ME||mode!=='ready'||reopening)return;const s=openState(),j=JSON.stringify(s);if(j===lastOpen)return;lastOpen=j;pset('open',s);
}
let reopening=false;
function reopen(){
  const s=pget('open');lastOpen=JSON.stringify(s);if(!s||!s.o||sheetOpen())return;reopening=true;
  try{
    if(s.k==='x'&&(s.o.i==null||(draft&&draft.ex[s.o.i]))){
      const o=s.o;X={p:[],s:[],...o,sets:o.sets||[],state:'done',named:!!o.n,edit:null,auto:false};prefill();tab='train';render();sheet(logger);if(o.txt)$('#xTxt').value=o.txt;
      if(!o.n&&o.ph){const x=X;x.state='id';drawSheet(true);fetch(imgSrc(o)).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{if(X===x){x.blob=b;identify()}}).catch(()=>{if(X===x&&!x.n){x.state='err';x.err='Type the exercise name, or pick it from the list.';drawSheet(true)}})}
      toast('Picked up where you left off');
    }else if(s.k==='m'){M={...s.o};tab='food';render();sheet(mealReview);toast('Picked up where you left off')}
  }finally{reopening=false}
}
setInterval(keepOpen,1000);
closeHooks.push(()=>{if(ME&&NOW.open&&!reopening){lastOpen='null';pset('open',null)}});
addEventListener('pagehide',keepOpen);document.addEventListener('visibilitychange',()=>{if(document.hidden)keepOpen()});
