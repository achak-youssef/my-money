/* ===== backup: one versioned file per person, checked before anything is written ===== */
const PREFS=['ring','eb','erange','rest'];
function makeBackup(){
  const docs={};for(const id in REC)if(id!=='now')docs[id]=clone(REC[id].v);
  const prefs={};for(const k of PREFS){const v=pget(k);if(v!=null)prefs[k]=v}
  return{app:'lift-and-fuel',format:1,exported:new Date().toISOString(),person:{name:ME.name},photos:'referenced, not included',counts:countDocs(docs),docs,draft:clone(draft),chat:clone(chat),prefs};
}
function checkBackup(o){
  const bad=m=>{throw{message:'This backup can’t be used: '+m+'. Nothing was changed.'}};
  const n=v=>v==null||(typeof v==='number'&&isFinite(v)),arr=(v,m)=>{if(v!=null&&!Array.isArray(v))bad(m)};
  if(!isObj(o)||o.app!=='lift-and-fuel')bad('it isn’t a Lift and Fuel file');
  if(o.format!==1)bad('it was made by a different version');
  if(!isObj(o.docs)||!Object.keys(o.docs).length)bad('it has no records');
  const workout=(w,where)=>{if(!isObj(w)||!w.id||!n(w.start)||w.start==null||!Array.isArray(w.ex))bad('a workout is damaged in '+where);
    for(const e of w.ex)if(!isObj(e)||typeof e.n!=='string'||!Array.isArray(e.sets)||e.sets.some(s=>!isObj(s)||!n(s.w)||!n(s.r)))bad('an exercise is damaged in '+where)};
  for(const id in o.docs){const d=o.docs[id];
    if(id==='now'||!DOCID.test(id)||!isObj(d))bad('it has an unknown record');
    if(id==='settings'){if(d.goals!=null&&(!isObj(d.goals)||Object.values(d.goals).some(v=>!n(v))))bad('the goals are damaged');
      if(d.prof!=null&&!isObj(d.prof))bad('the profile is damaged');if(d.prog!=null&&(!isObj(d.prog)||!isObj(d.prog.start)||!n(d.prog.kcal)))bad('the nutrition program is damaged')}
    else if(id==='lib'){for(const k of LIBKEYS)arr(d[k],k+' are damaged');if(d.ex!=null&&!isObj(d.ex))bad('the exercises are damaged');if(d.cook!=null&&(!isObj(d.cook)||['no','av'].some(k=>d.cook[k]!=null&&!Array.isArray(d.cook[k]))))bad('the recipe choices are damaged');if(d.tprog!=null&&(!isObj(d.tprog)||!Array.isArray(d.tprog.days)||!d.tprog.days.length))bad('the training program is damaged')}
    else{arr(d.meals,'meals are damaged in '+id);arr(d.workouts,'workouts are damaged in '+id);arr(d.photos,'photos are damaged in '+id);
      if(!n(d.weight)||!n(d.water)||!n(d.steps))bad('a number is damaged in '+id);
      for(const m of d.meals||[]){if(!isObj(m)||!m.id||typeof m.name!=='string'||!n(m.t)||m.t==null)bad('a meal is damaged in '+id);arr(m.items,'a meal is damaged in '+id);
        for(const i of [...(m.items||[]),...(m.tot?[m.tot]:[])])if(!isObj(i)||['kcal','p','c','f','g'].some(k=>!n(i[k])))bad('a food is damaged in '+id)}
      for(const w of d.workouts||[])workout(w,id)}}
  if(o.draft!=null)workout(o.draft,'the unfinished workout');
  if(o.chat!=null&&(!Array.isArray(o.chat)||o.chat.some(m=>!isObj(m)||typeof m.text!=='string')))bad('the coach chat is damaged');
  if(o.photoData!=null&&(!isObj(o.photoData)||Object.entries(o.photoData).some(([k,v])=>!/^p[a-z0-9]+$/.test(k)||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v))))bad('its photos are damaged');
  if(o.counts&&!eq(o.counts,countDocs(o.docs)))bad('its contents don’t match its own totals');
  return o;
}
/* replace: the log becomes the backup. add: only what's missing is added; what's here wins. */
async function applyBackup(o,replace,noSafety){
  checkBackup(o);
  if(!noSafety&&!LS.set(KEY(ME.id,'bak'),makeBackup()))throw{message:'There isn’t enough space for a safety copy, so nothing was changed. Export a backup first, then free some storage.'};
  if(ALONE&&o.photoData)for(const id in o.photoData)if(!PH[id])await putPhoto(id,await(await fetch(o.photoData[id])).blob()).catch(()=>{});
  const ep=EP,ids=new Set([...Object.keys(o.docs),...(replace?Object.keys(REC).filter(k=>k!=='now'):[])]),want={},jobs=[];
  for(const id of ids){const v=replace?clone(o.docs[id]||{}):merge3({},(REC[id]||{}).v||{},o.docs[id]);if(!replace&&((REC[id]||{}).v||{}).water!=null)v.water=REC[id].v.water;want[id]=v;
    if(id==='settings')loadSet(clone(v));else if(id==='lib')loadLib(clone(v));else S.days[id.slice(2)]=clone(v)}
  VER++;for(const id of ids)jobs.push(persist(id));
  const ok=(await Promise.all(jobs)).every(Boolean);if(ep!==EP)return null;
  if(replace||!draft){draft=o.draft?clone(o.draft):replace?null:draft;saveDraft()}
  if(replace){chat=clone(o.chat)||[];pset('chat',chat);for(const k of PREFS)pset(k,(o.prefs||{})[k]??null);loadPrefs()}
  hydrate();render();
  if(!ok)throw{message:'Some records couldn’t be saved on this device. Your earlier log is kept as the safety copy.'};
  return countDocs(Object.fromEntries(Object.entries(REC).filter(([,r])=>Object.keys(r.v||{}).length).map(([k,r])=>[k,r.v])));
}
const backupName=()=>`lift-and-fuel-${ME.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-')}-${today()}.json`;
ACT.exportFile=async()=>{
  if(!ready())return;const bk=makeBackup();if(ALONE){bk.photoData=await photosIn(bk);bk.photos='included'}const txt=JSON.stringify(bk);
  if(ALONE&&navigator.canShare){const f=new File([txt],backupName(),{type:'application/json'});if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});pset('lastBackup',Date.now());toast('Backup saved')}catch(e){if(e.name!=='AbortError')toast('The file wasn’t saved. You can copy the backup instead.')}return}}
  if(DL){try{await DL.save({filename:backupName(),data:txt});pset('lastBackup',Date.now());toast('Backup saved')}catch(e){toast('The file wasn’t saved. You can copy the backup instead.')}return}
  if(window.claude&&window.claude.use){ACT.exportCopy();return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=backupName();a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);pset('lastBackup',Date.now());toast('Backup saved');
};
ACT.exportCopy=async()=>{if(!ready())return;try{await navigator.clipboard.writeText(JSON.stringify(makeBackup()));pset('lastBackup',Date.now());toast('Backup copied. Paste it into Notes or a file')}catch(e){toast('Copying was blocked here')}};
let RS=null;
function backupSheet(){const c=countDocs(Object.fromEntries(Object.entries(REC).map(([k,r])=>[k,r.v]))),last=pget('lastBackup'),bak=pget('bak');
  return`${shead('Backup')}
  <div class="card"><b>${esc(ME.name)}’s log</b><div class="small mute">${esc(countText(c))}. ${last?'Last backup '+esc(fmtDay(dk(last)))+'.':'No backup made yet.'}</div>
   <div class="grid2" style="margin-top:12px"><button class="pri" data-act="exportFile">Save a file</button><button class="btn flat" data-act="exportCopy">Copy as text</button></div>
   <div class="small mute" style="margin-top:10px">Includes meals, workouts, goals, favourites, gyms, programs, the unfinished workout and coach chat. ${ALONE?'Saving a file includes your photos; copying as text doesn’t.':'Photos stay in your Claude account and won’t show elsewhere.'}</div></div>
  <h2>Restore</h2><div class="card"><button class="btn flat" style="width:100%" data-act="pickBackup">Choose a backup file</button><label for="bkTxt" style="margin-top:12px">Or paste a copied backup</label><textarea id="bkTxt" style="min-height:64px" placeholder='{"app":"lift-and-fuel"…'></textarea><button class="btn flat" style="width:100%;margin-top:8px" data-act="pasteBackup">Check pasted backup</button></div>
  ${bak?`<h2>Safety copy</h2><div class="card"><div class="small mute">Taken ${esc(fmtDay(dk(Date.parse(bak.exported))))} at ${esc(fmtTime(Date.parse(bak.exported)))}, before the last big change: ${esc(countText(countDocs(bak.docs)))}.</div><button class="btn flat" style="width:100%;margin-top:10px" data-act="useSafety">Review and restore it</button></div>`:''}`}
ACT.backup=()=>{if(ready())sheet(backupSheet)};
function reviewBackup(txt){let o;try{o=typeof txt==='string'?JSON.parse(txt):txt}catch(e){toast('That isn’t a readable backup. Nothing was changed.');return}
  try{checkBackup(o)}catch(e){toast(e.message);return}
  RS=o;pushSheet(restoreSheet)}
function restoreSheet(){const a=countDocs(Object.fromEntries(Object.entries(REC).map(([k,r])=>[k,r.v]))),b=countDocs(RS.docs),nm=(RS.person||{}).name||'';
  const row=(l,k)=>`<div class="row" style="justify-content:space-between;padding:7px 0;border-top:1px solid var(--line)"><span class="grow">${l}</span><span class="num" style="width:70px;text-align:right">${a[k]}</span><span class="num" style="width:80px;text-align:right">${b[k]}</span></div>`;
  return`${shead('Check before restoring')}
  ${nm&&nm!==ME.name?`<div class="note" style="color:var(--ink);margin-top:0"><b>This is ${esc(nm)}’s backup, and ${esc(ME.name)}’s log is open.</b> Restoring puts it in ${esc(ME.name)}’s log.</div>`:''}
  <div class="card" style="margin-top:10px"><div class="row small mute" style="justify-content:space-between"><span class="grow">Backup from ${esc(RS.exported?fmtDay(dk(Date.parse(RS.exported))):'unknown date')}</span><span style="width:70px;text-align:right">Now</span><span style="width:80px;text-align:right">Backup</span></div>${row('Days','days')}${row('Meals','meals')}${row('Workouts','workouts')}${row('Weigh-ins','weights')}</div>
  <div class="small mute" style="margin-top:10px"><b>Add missing</b> keeps everything here and adds what the backup has. <b>Replace</b> makes this log match the backup. Either way, the current log is kept as a safety copy.</div>
  <div class="act"><button class="btn flat danger" data-act="doReplace">Replace</button><button class="pri" data-act="doAdd">Add missing</button></div>`}
async function runRestore(rep){const o=RS;RS=null;try{const c=await applyBackup(o,rep);if(c){closeSheet();render();toast('Restored: '+countText(c))}}catch(e){closeSheet();toast(e.message||'Couldn’t restore')}}
ACT.doAdd=()=>runRestore(false);ACT.doReplace=b=>twoTap(b,'Tap again',()=>runRestore(true));
ACT.useSafety=()=>reviewBackup(pget('bak'));
ACT.pasteBackup=()=>reviewBackup($('#bkTxt').value.trim());
ACT.pickBackup=()=>$('#fileBak').click();
$('#fileBak').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;const ep=EP,t=await f.text();if(ep!==EP)return;if(!ME)restoreFirst(t);else reviewBackup(t)});

ACT.gateRestore=()=>$('#fileBak').click();
/* first screen: the backup becomes this phone's log, under the name it was saved with */
async function restoreFirst(t){let o;try{o=checkBackup(JSON.parse(t))}catch(e){toast(e.message&&/backup/.test(e.message)?e.message:'That isn’t a readable backup. Nothing was changed.');return}
  await addPerson(((o.person||{}).name||'Me').trim()||'Me',false);try{const c=await applyBackup(o,true,true);toast('Restored: '+countText(c))}catch(e){toast(e.message)}}
