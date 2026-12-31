/* ===== train: library, gyms, program generator, auto-progression, session logger, Train tab ===== */
const MUS={chest:'Chest',shoulders:'Shoulders',biceps:'Biceps',triceps:'Triceps',forearms:'Forearms',abs:'Abs',traps:'Traps',lats:'Lats',upperback:'Upper back',lowerback:'Lower back',glutes:'Glutes',quads:'Quads',hamstrings:'Hamstrings',calves:'Calves'};
const EQ=[['barbell','Barbell & rack'],['dumbbell','Dumbbells'],['cable','Cables'],['machine','Machines'],['smith','Smith machine'],['pullup','Pull-up bar'],['bench','Bench']];
const INC={barbell:2.5,smith:2.5,dumbbell:2,cable:2.5,machine:5,pullup:0,bw:0,bench:2};
const LIB={
Chest:[['Bench press','chest','triceps shoulders','barbell'],['Incline bench press','chest shoulders','triceps','barbell'],['Dumbbell bench press','chest','triceps shoulders','dumbbell'],['Incline dumbbell press','chest shoulders','triceps','dumbbell'],['Chest press machine','chest','triceps shoulders','machine'],['Incline chest press machine','chest shoulders','triceps','machine'],['Smith machine bench press','chest','triceps shoulders','smith'],['Pec deck','chest','shoulders','machine'],['Cable fly','chest','shoulders','cable'],['Dips','chest triceps','shoulders','bw'],['Push-up','chest','triceps shoulders abs','bw']],
Back:[['Deadlift','lowerback glutes hamstrings','traps quads forearms','barbell'],['Pull-up','lats','biceps upperback','pullup'],['Assisted pull-up machine','lats','biceps upperback','machine'],['Lat pulldown','lats','biceps upperback','cable'],['Barbell row','upperback lats','biceps lowerback','barbell'],['Dumbbell row','lats upperback','biceps','dumbbell'],['Seated cable row','upperback lats','biceps','cable'],['T-bar row','upperback lats','biceps','barbell'],['Chest-supported row machine','upperback','lats biceps','machine'],['Face pull','shoulders upperback','traps','cable'],['Back extension','lowerback','glutes hamstrings','machine']],
Legs:[['Back squat','quads glutes','hamstrings lowerback','barbell'],['Smith machine squat','quads glutes','hamstrings','smith'],['Hack squat','quads','glutes','machine'],['Leg press','quads glutes','hamstrings','machine'],['Romanian deadlift','hamstrings glutes','lowerback','barbell'],['Dumbbell Romanian deadlift','hamstrings glutes','lowerback','dumbbell'],['Bulgarian split squat','quads glutes','hamstrings','dumbbell'],['Walking lunge','quads glutes','hamstrings','dumbbell'],['Hip thrust','glutes','hamstrings','barbell'],['Leg extension','quads','','machine'],['Lying leg curl','hamstrings','','machine'],['Seated leg curl','hamstrings','','machine'],['Hip abductor machine','glutes','','machine'],['Hip adductor machine','quads','','machine'],['Standing calf raise','calves','','machine'],['Seated calf raise','calves','','machine']],
Shoulders:[['Overhead press','shoulders','triceps traps','barbell'],['Dumbbell shoulder press','shoulders','triceps','dumbbell'],['Shoulder press machine','shoulders','triceps','machine'],['Lateral raise','shoulders','','dumbbell'],['Cable lateral raise','shoulders','','cable'],['Lateral raise machine','shoulders','','machine'],['Reverse pec deck','shoulders upperback','','machine'],['Shrug','traps','forearms','dumbbell']],
Arms:[['Barbell curl','biceps','forearms','barbell'],['Dumbbell curl','biceps','forearms','dumbbell'],['Hammer curl','biceps forearms','','dumbbell'],['Preacher curl machine','biceps','','machine'],['Cable curl','biceps','forearms','cable'],['Triceps pushdown','triceps','','cable'],['Overhead triceps extension','triceps','','cable'],['Skull crusher','triceps','','barbell'],['Triceps dip machine','triceps','chest','machine']],
Core:[['Plank (sec)','abs','','bw'],['Hanging leg raise','abs','','pullup'],['Cable crunch','abs','','cable'],['Ab crunch machine','abs','','machine'],['Ab wheel','abs','lowerback','bw']]
};
const LIBMAP={};for(const g in LIB)for(const [n,p,s,e] of LIB[g])LIBMAP[n]={p:p.split(' ').filter(Boolean),s:s.split(' ').filter(Boolean),eq:e,g};
const exInfo=n=>{const x=S.ex[n]||{},l=LIBMAP[n];const p=(x.p||[]).length?x.p:l?l.p:[];return{p,s:(x.p||[]).length?(x.s||[]):l?l.s:[],eq:x.eqk||(l&&l.eq)||'machine',eqName:x.eq||'',tip:x.tip||'',photos:x.photos||[],gyms:x.gyms||[],inc:x.inc}};
const musclesOf=e=>e.p&&e.p.length?{p:e.p,s:e.s||[]}:exInfo(e.n);
const exInc=n=>{const i=exInfo(n);return i.inc!=null?+i.inc:INC[i.eq]??2.5};
const e1rm=(w,r)=>r<=1?w:w*(1+Math.min(r,12)/30);
const working=sets=>sets.filter(s=>s.t!=='W'&&+s.r>0);
const vol=w=>w.ex.reduce((a,e)=>a+working(e.sets).reduce((b,s)=>b+(+s.w||0)*(+s.r||0),0),0);
const setCount=w=>w.ex.reduce((a,e)=>a+working(e.sets).length,0);
function allWorkouts(){const out=[];for(const k in S.days)for(const w of S.days[k].workouts||[])out.push(w);return out.sort((a,b)=>b.start-a.start)}
function lastSession(n,before=Infinity){for(const w of allWorkouts()){if(w.start>=before)continue;const e=w.ex.find(x=>x.n===n);if(e&&working(e.sets).length)return{w,e}}return null}
function bestE1(n,before=Infinity){let b=0;for(const w of allWorkouts()){if(w.start>=before)continue;for(const e of w.ex)if(e.n===n)for(const s of working(e.sets))b=Math.max(b,e1rm(+s.w||0,+s.r||0))}return b}
const gym=()=>S.gyms.find(g=>g.id===S.curGym)||S.gyms[0]||{id:'g1',name:'My gym',eq:EQ.map(e=>e[0])};
const gymHas=eq=>eq==='bw'||gym().eq.includes(eq);
const exAvail=n=>{const i=exInfo(n);return gymHas(i.eq)||i.gyms.includes(gym().id)};

/* ----- recovery map ----- */
function recovery(){
  const heat={},now=Date.now();
  for(const w of allWorkouts()){const h=(now-(w.end||w.start))/3.6e6;if(h>96)break;const dec=Math.max(0,1-h/96);
    for(const e of w.ex){const inf=musclesOf(e),n=working(e.sets).length;for(const m of inf.p)heat[m]=(heat[m]||0)+n*dec;for(const m of inf.s)heat[m]=(heat[m]||0)+n*.5*dec}}
  for(const m in heat)heat[m]=Math.min(1,heat[m]/10);
  return heat;
}
function bodySVG(heat){
  const c=m=>heat[m]>0.02?`color-mix(in srgb,#0a6cff ${Math.round(25+heat[m]*75)}%,var(--card2))`:'var(--card2)',b='var(--line)';
  const f=`<svg viewBox="0 0 110 225" aria-hidden="true"><circle cx="55" cy="15" r="12" fill="${b}"/><rect x="49" y="26" width="12" height="10" rx="3" fill="${b}"/><rect x="36" y="100" width="38" height="20" rx="8" fill="${b}"/><ellipse cx="31" cy="48" rx="12" ry="10" fill="${c('shoulders')}"/><ellipse cx="79" cy="48" rx="12" ry="10" fill="${c('shoulders')}"/><rect x="35" y="40" width="19" height="24" rx="7" fill="${c('chest')}"/><rect x="56" y="40" width="19" height="24" rx="7" fill="${c('chest')}"/><rect x="40" y="66" width="30" height="36" rx="8" fill="${c('abs')}"/><ellipse cx="24" cy="74" rx="7" ry="15" fill="${c('biceps')}"/><ellipse cx="86" cy="74" rx="7" ry="15" fill="${c('biceps')}"/><ellipse cx="20" cy="106" rx="6" ry="15" fill="${c('forearms')}"/><ellipse cx="90" cy="106" rx="6" ry="15" fill="${c('forearms')}"/><rect x="36" y="118" width="17" height="54" rx="8" fill="${c('quads')}"/><rect x="57" y="118" width="17" height="54" rx="8" fill="${c('quads')}"/><rect x="38" y="176" width="13" height="44" rx="6" fill="${c('calves')}"/><rect x="59" y="176" width="13" height="44" rx="6" fill="${c('calves')}"/></svg>`;
  const k=`<svg viewBox="0 0 110 225" aria-hidden="true"><circle cx="55" cy="15" r="12" fill="${b}"/><rect x="49" y="26" width="12" height="10" rx="3" fill="${b}"/><ellipse cx="55" cy="40" rx="20" ry="8" fill="${c('traps')}"/><ellipse cx="31" cy="50" rx="12" ry="10" fill="${c('shoulders')}"/><ellipse cx="79" cy="50" rx="12" ry="10" fill="${c('shoulders')}"/><rect x="39" y="47" width="32" height="20" rx="7" fill="${c('upperback')}"/><ellipse cx="39" cy="80" rx="8" ry="16" fill="${c('lats')}"/><ellipse cx="71" cy="80" rx="8" ry="16" fill="${c('lats')}"/><rect x="47" y="70" width="16" height="32" rx="6" fill="${c('lowerback')}"/><ellipse cx="24" cy="74" rx="7" ry="15" fill="${c('triceps')}"/><ellipse cx="86" cy="74" rx="7" ry="15" fill="${c('triceps')}"/><ellipse cx="20" cy="106" rx="6" ry="15" fill="${c('forearms')}"/><ellipse cx="90" cy="106" rx="6" ry="15" fill="${c('forearms')}"/><rect x="36" y="103" width="18" height="22" rx="9" fill="${c('glutes')}"/><rect x="56" y="103" width="18" height="22" rx="9" fill="${c('glutes')}"/><rect x="37" y="127" width="16" height="46" rx="8" fill="${c('hamstrings')}"/><rect x="57" y="127" width="16" height="46" rx="8" fill="${c('hamstrings')}"/><ellipse cx="45" cy="196" rx="8" ry="20" fill="${c('calves')}"/><ellipse cx="65" cy="196" rx="8" ry="20" fill="${c('calves')}"/></svg>`;
  return`<div class="body"><figure style="margin:0">${f}<figcaption>Front</figcaption></figure><figure style="margin:0">${k}<figcaption>Back</figcaption></figure></div>`;
}

/* ----- program generator ----- */
const PAT={squat:['Back squat','Smith machine squat','Hack squat','Leg press','Bulgarian split squat'],hinge:['Romanian deadlift','Dumbbell Romanian deadlift','Deadlift','Hip thrust','Back extension'],legpress:['Leg press','Hack squat','Bulgarian split squat','Walking lunge'],legcurl:['Seated leg curl','Lying leg curl','Dumbbell Romanian deadlift'],legext:['Leg extension','Bulgarian split squat','Walking lunge'],calf:['Standing calf raise','Seated calf raise'],
 hpress:['Bench press','Dumbbell bench press','Chest press machine','Smith machine bench press','Push-up'],ipress:['Incline dumbbell press','Incline bench press','Incline chest press machine','Push-up'],vpress:['Overhead press','Dumbbell shoulder press','Shoulder press machine'],fly:['Pec deck','Cable fly'],
 vpull:['Pull-up','Lat pulldown','Assisted pull-up machine'],row:['Seated cable row','Barbell row','Chest-supported row machine','Dumbbell row','T-bar row'],row2:['Chest-supported row machine','Dumbbell row','T-bar row','Seated cable row'],lat:['Cable lateral raise','Lateral raise','Lateral raise machine'],rear:['Reverse pec deck','Face pull'],
 bi:['Barbell curl','Dumbbell curl','Cable curl','Preacher curl machine'],bi2:['Hammer curl','Preacher curl machine','Cable curl'],tri:['Triceps pushdown','Overhead triceps extension','Skull crusher','Triceps dip machine'],tri2:['Overhead triceps extension','Dips','Triceps dip machine'],core:['Cable crunch','Hanging leg raise','Ab crunch machine','Plank (sec)']};
const COMPOUND=new Set(['squat','hinge','legpress','hpress','ipress','vpress','vpull','row','row2']);
const DAYT={full:['squat','hpress','vpull','hinge','row','lat','bi','tri'],full2:['legpress','ipress','row2','legcurl','vpress','rear','bi2','tri2'],full3:['hinge','hpress','vpull','legext','fly','lat','core'],
 upper:['hpress','vpull','ipress','row','lat','bi','tri'],upper2:['vpress','row2','hpress','vpull','fly','bi2','tri2'],lower:['squat','hinge','legext','legcurl','calf','core'],lower2:['hinge','legpress','legcurl','legext','calf','core'],
 push:['hpress','vpress','ipress','fly','lat','tri','tri2'],pull:['vpull','row','row2','rear','bi','bi2'],legs:['squat','hinge','legpress','legcurl','legext','calf']};
const SPLITS={full:[['Full body A','full'],['Full body B','full2'],['Full body C','full3']],ul:[['Upper A','upper'],['Lower A','lower'],['Upper B','upper2'],['Lower B','lower2']],ppl:[['Push','push'],['Pull','pull'],['Legs','legs']],ulppl:[['Upper','upper'],['Lower','lower'],['Push','push'],['Pull','pull'],['Legs','legs2']]};
DAYT.legs2=DAYT.lower2;
function genProgram(o){
  const days=+o.days,split=o.split!=='auto'?o.split:days<=3?'full':days===4?'ul':days===5?'ulppl':'ppl';
  let plan=SPLITS[split];const list=[];for(let i=0;i<days;i++)list.push(plan[i%plan.length]);
  const budget=Math.round(+o.mins/3.2),rir=o.exp==='beg'?2:o.exp==='adv'?1:2;
  const out=list.map(([name,type],di)=>{
    const used=new Set(),ex=[];
    for(const pat of DAYT[type]){
      const cands=PAT[pat].filter(n=>!used.has(n)&&exAvail(n));if(!cands.length)continue;
      const n=cands[(di>=plan.length?1:0)%cands.length]||cands[0];used.add(n);
      const comp=COMPOUND.has(pat),main=o.goal==='strength'&&comp&&ex.filter(e=>e.main).length<1&&['squat','hpress','hinge','vpress'].includes(pat);
      const sets=comp?(o.exp==='adv'?4:3):(o.exp==='beg'?2:3);
      const lo=main?3:comp?(o.goal==='strength'?6:6):10,hi=main?6:comp?(o.goal==='strength'?8:10):15;
      ex.push({n,sets,lo,hi,rir:main?Math.max(1,rir):rir,scheme:o.scheme==='auto'?(main?'linear':'double'):o.scheme,main});
    }
    while(ex.reduce((a,e)=>a+e.sets,0)>budget&&ex.length>3){const iso=[...ex].reverse().find(e=>!COMPOUND.has(Object.keys(PAT).find(p=>PAT[p].includes(e.n))||''));if(iso&&iso.sets>2)iso.sets--;else ex.pop()}
    return{name:(days>plan.length&&di>=plan.length&&split!=='ul'?name+' 2':name),ex};
  });
  return{id:uid(),name:{full:'Full body',ul:'Upper / lower',ppl:'Push / pull / legs',ulppl:'Upper / lower + PPL'}[split]+` · ${days} days`,days:out,next:0,opts:o,created:today()};
}

/* ----- auto-progression ----- */
const SCHEMES=[['double','Double progression'],['linear','Linear'],['undul','Undulating'],['static','Static']];
function nextTarget(n,slot,before=Infinity){
  const ls=lastSession(n,before);if(!ls||!slot)return null;
  const ws=working(ls.e.sets);if(!ws.length)return null;
  const inc=exInc(n),rnd=w=>inc?Math.round(w/inc)*inc:w;
  const W=Math.max(...ws.map(s=>+s.w||0)),top=ws.filter(s=>(+s.w||0)===W),reps=top.map(s=>+s.r),minR=Math.min(...reps),maxR=Math.max(...reps);
  const rirL=top[top.length-1].rir;let w=W,lo=slot.lo,hi=slot.hi,rT=slot.lo,why='',u;
  if(slot.scheme==='static'){rT=Math.min(hi,Math.max(lo,maxR));why='Same as last session'}
  else if(slot.scheme==='linear'){
    if(minR>=lo){w=rnd(W+(inc||0));why=inc?'Hit every rep: add weight':'Hit every rep: add a rep';if(!inc)rT=minR+1}
    else{const prev=lastSession(n,ls.w.start),pm=prev&&Math.min(...working(prev.e.sets).map(s=>+s.r))<lo;
      if(pm&&inc){w=rnd(W*0.9);why='Missed twice: 10% deload'}else why='Missed reps: repeat the weight'}
  }else if(slot.scheme==='undul'){
    if(ls.e.u!=='L'){u='L';w=rnd(W*0.85);lo=slot.hi-2;hi=slot.hi+3;rT=lo;why='Light day after a heavy one'}
    else{u='H';w=rnd(W/0.85+(minR>=slot.hi+3?inc:0));lo=slot.lo;hi=slot.lo+2;rT=lo;why='Heavy day'}
  }else{
    if(minR>=hi){const big=rirL!=null&&rirL>=slot.rir+2;if(inc){w=rnd(W+inc*(big?2:1));rT=lo;why=big?'Topped the range with reps to spare: bigger jump':'Topped the rep range: add weight'}else{rT=minR+1;why='Topped the range: add a rep'}}
    else if(maxR<lo-1){w=inc?rnd(Math.max(0,W-inc)):W;rT=lo;why='Below the range: lighten a little'}
    else{rT=Math.min(hi,minR+1);why='Same weight, one more rep'}
  }
  return{w:r1(w),lo,hi,rT,rir:slot.rir,why,u};
}
const tgtText=t=>t?`${r1(t.w)} kg × ${t.lo===t.hi?t.lo:t.lo+'–'+t.hi}${t.rir!=null?' · RIR '+t.rir:''}`:'';

/* ----- active session ----- */
let draft=null,restEnd=0,restLen=90,draftWarned=false;
const saveDraft=()=>{const ok=pset('draft',draft);if(!ok&&ME&&!draftWarned){draftWarned=true;toast('This phone’s storage is refusing changes. Keep the app open until you finish.')}if(ok)draftWarned=false;return ok};
function startWorkout(name,slots,pday){
  if(!ready())return false;
  if(draft){toast('Finish or discard the current workout first');tab='train';render();return false}
  const h=new Date().getHours();
  draft={id:uid(),name:name||(h<12?'Morning':h<17?'Afternoon':'Evening')+' session',start:Date.now(),ex:[],plan:slots||[],pday:pday??null,prog:pday!=null&&S.tprog?S.tprog.id:null,gym:gym().id};
  saveDraft();tab='train';render();return true;
}
ACT.startEmpty=()=>startWorkout();
ACT.startNext=()=>{const p=S.tprog;if(!p)return;const d=p.days[p.next%p.days.length];startWorkout(d.name,d.ex.map(e=>({...e})),p.next)};
ACT.startR=b=>{const r=S.routines.find(x=>x.id===b.dataset.id);if(r)startWorkout(r.name,r.ex.map(n=>({n,sets:3,lo:8,hi:12,rir:2,scheme:'double'})))};
/* The draft is the only copy until the finished workout is stored, so it is cleared last.
   Trying again reuses the same id: one workout, and the program moves on once. */
let finishing=false;
async function finishWorkout(){
  if(!ready()||finishing||!draft)return;const D=draft;D.name=($('#wName')?.value||D.name).trim()||'Workout';
  const ex=clone(D.ex.filter(e=>e.sets.length));if(!ex.length){toast('Log at least one set first');return}
  const prs=[];for(const e of ex){const b=bestE1(e.n,D.start),ws=working(e.sets);if(!ws.length)continue;const top=Math.max(...ws.map(s=>e1rm(s.w,s.r)));if(b>0&&top>b)prs.push(e.n+': '+r1(top)+' kg e1RM')}
  if(!D.end)D.end=Date.now();
  const w={id:D.id,name:D.name.slice(0,60),start:D.start,end:D.end,gym:D.gym,ex},k=dk(D.start),d=dayDoc(k),i=d.workouts.findIndex(x=>x.id===w.id);
  if(i>=0)d.workouts[i]=w;else d.workouts.push(w);
  const ep=EP;finishing=true;saveDraft();
  const ok=await persist('d-'+k);finishing=false;if(ep!==EP)return;
  if(!ok){render();sheet(()=>`${shead('Not saved yet')}<p>This workout couldn’t be stored yet. It’s still open here with every set. ${needCloud()?'Check your connection':'Free some storage'}, keep the app open, then try again.</p><div class="act"><button class="btn flat" data-act="exportCopy">Copy a backup</button><button class="pri" data-act="finish">Try again</button></div>`);return}
  settle(D);render();
  const heat={};for(const e of ex){const inf=musclesOf(e),n=working(e.sets).length;for(const m of inf.p)heat[m]=Math.min(1,(heat[m]||0)+n/6);for(const m of inf.s)heat[m]=Math.min(1,(heat[m]||0)+n/12)}
  sheet(()=>`${shead('Workout done')}<div class="mute">${esc(w.name)} · ${esc(dur(w.end-w.start))}</div>
  <div class="stats"><div><b class="num">${fmt(vol(w))}</b><span>kg moved</span></div><div><b class="num">${setCount(w)}</b><span>working sets</span></div><div><b class="num">${prs.length}</b><span>new bests</span></div></div>
  ${prs.length?`<div class="hero" style="margin-top:12px"><b>New personal bests</b><div class="small">${prs.map(esc).join('<br>')}</div></div>`:''}
  <div class="card" style="margin-top:12px"><div class="small mute" style="text-align:center;margin-bottom:6px">Muscles you hit</div>${bodySVG(heat)}</div>
  <div class="act"><button class="pri" data-act="close">Nice</button></div>`);
}
function settle(D){
  if(D.pday!=null&&S.tprog&&S.tprog.id===D.prog&&S.tprog.lastW!==D.id){S.tprog.next=D.pday+1;S.tprog.lastW=D.id;persist('lib')}
  draft=null;saveDraft();restEnd=0;
}
/* the app closed, or a retry worked, after the workout was stored but before the draft was cleared */
function settleFinished(){
  if(!draft||!draft.end||finishing)return;const id='d-'+dk(draft.start),r=REC[id];
  if(r&&(needCloud()?!r.dirty:r.kept||!r.dirty)&&(r.v.workouts||[]).some(w=>w.id===draft.id&&w.end===draft.end)){settle(draft);if(!sheetOpen())refresh()}
}
ACT.finish=()=>finishWorkout();
ACT.discard=b=>twoTap(b,'Tap again to discard',()=>{draft=null;saveDraft();restEnd=0;render();toast('Workout discarded')});
ACT.saveRoutine=()=>{if(!draft.ex.length){toast('Log an exercise first');return}const name=($('#wName')?.value||draft.name).trim()||'Routine';const ex=draft.ex.map(x=>x.n);const r=S.routines.find(r=>r.name===name);if(r)r.ex=ex;else S.routines.push({id:uid(),name,ex});persist('lib');toast(`Routine “${name}” saved`)};
ACT.rmR=b=>twoTap(b,'Tap again',()=>{S.routines=S.routines.filter(x=>x.id!==b.dataset.id);persist('lib');render()});
INPUTS.push(e=>{if(e.target.id==='wName'&&draft){draft.name=e.target.value;saveDraft();return true}return false});
function ssLabels(ex){const lab=[];let g=0,i=0;while(i<ex.length){if(ex[i].ss&&i+1<ex.length){const L=String.fromCharCode(65+g++);let j=i,n=1;while(j<ex.length){lab[j]=L+n++;if(!ex[j].ss||j+1>=ex.length)break;j++}i=j+1}else{lab[i]='';i++}}return lab}

/* ----- exercise logger (the photo-first flow) ----- */
let X=null;
closeHooks.push(()=>{if(X&&X.url)URL.revokeObjectURL(X.url);X=null;PL=null});
const TYPES=[['N','Working'],['W','Warm-up'],['F','Failure'],['D','Drop'],['M','Myo'],['P','Partial']];
function openLogger(o){
  if(!ready())return;
  if(o.i!=null){const e=draft.ex[o.i],inf=musclesOf(e);X={i:o.i,n:e.n,p:inf.p,s:inf.s,eq:e.eq,tip:e.tip,ph:e.ph,pu:e.pu,sets:e.sets.map(s=>({...s})),slot:e.slot||null,lr:!!e.lr,ss:!!e.ss,note:e.note||'',u:e.u,state:'done',named:true}}
  else{X={n:o.name||'',p:[],s:[],sets:[],state:o.blob?'id':'done',blob:o.blob,url:o.blob?URL.createObjectURL(o.blob):null,named:!!o.name,slot:o.slot||null,lr:false,ss:false,note:''};
    if(o.name){const inf=exInfo(o.name);X.p=inf.p;X.s=inf.s;X.tip=inf.tip;X.eq=inf.eqName}}
  X.type='N';X.rir=null;X.edit=null;X.auto=true;X.more=!!X.note;prefill();sheet(logger);
  if(X.blob){const x=X;x.up=upThumb(x.blob);x.up.then(t=>{if(t){x.ph=t.ph;x.pu=t.pu;if(X===x)keepOpen()}});identify()}
}
function prefill(){if(!X)return;const before=draft?draft.start:Infinity;
  X.last=X.n?lastSession(X.n,before):null;
  if(X.n&&!X.slot&&draft){const sl=(draft.plan||[]).find(s=>s.n===X.n);if(sl)X.slot=sl}
  X.tgt=X.n&&X.slot?nextTarget(X.n,X.slot,before):null;
  if(X.auto){const s=X.last&&working(X.last.e.sets)[0];X.kg=X.tgt?X.tgt.w:s?s.w:(X.kg||'');X.reps=X.tgt?X.tgt.rT:s?s.r:(X.reps||'');X.repsL=X.reps}
}
async function identify(){
  const tok=X.tok=uid();X.state='id';
  try{const names=[...new Set([...Object.keys(LIBMAP),...S.custom,...Object.keys(S.ex),...allWorkouts().flatMap(w=>w.ex.map(e=>e.n))])];
    const o=await aiJSON(`The image is a photo taken in a gym of a machine, cable station, bench, rack or free weights, sometimes with a person using it. Identify the single exercise the user most likely just did on it. When one of these names fits, use it spelled exactly, so the same exercise keeps the same name across different gyms: ${names.join('; ')}. Otherwise use a clear standard English name.
Muscle keys: ${Object.keys(MUS).join(', ')}. Equipment keys: barbell, dumbbell, cable, machine, smith, pullup, bw.
Reply with JSON only: {"exercise":"name","equipment":"what it is, with the brand if visible","equipmentKey":"machine","primary":["keys"],"secondary":["keys"],"alternatives":["up to 3 other exercises usually done on this same equipment"],"tip":"one short setup or form cue"}`,{images:[X.blob]});
    if(!X||X.tok!==tok)return;
    const mk=a=>(Array.isArray(a)?a:[]).map(String).filter(k=>MUS[k]);const n=String(o.exercise||'').trim().slice(0,60);
    if(!n)throw{message:'Couldn’t tell which machine that is. Pick it from the list.'};
    xSync();
    if(!X.named){X.n=n;const inf=exInfo(n),p=mk(o.primary);X.p=p.length?p:inf.p;X.s=p.length?mk(o.secondary):inf.s;X.eqk=['barbell','dumbbell','cable','machine','smith','pullup','bw'].includes(o.equipmentKey)?o.equipmentKey:null;prefill()}
    X.eq=String(o.equipment||'').slice(0,80);X.tip=String(o.tip||'').slice(0,160);X.alt=(o.alternatives||[]).map(a=>String(a).slice(0,60)).filter(a=>a!==X.n).slice(0,3);X.state='done';
    if(SH[SH.length-1]===logger)drawSheet(true);
  }catch(e){if(!X||X.tok!==tok)return;X.state='err';X.err=aiErr(e);if(SH[SH.length-1]===logger)drawSheet(true)}
}
function xSync(){if(!X)return;const n=$('#xName');if(n&&n.value.trim()!==X.n){X.n=n.value.trim();X.named=!!X.n}
  for(const [id,k] of [['xKg','kg'],['xReps','reps'],['xRepsL','repsL']]){const el=$('#'+id);if(el)X[k]=el.value}const nt=$('#xNote');if(nt)X.note=nt.value}
const setLabel=s=>`${r1(s.w)} kg × ${s.rl!=null?r0(s.rl)+'L / '+r0(s.r)+'R':r0(s.r)}${s.rir!=null?' · RIR '+s.rir:''}`;
function logger(){
  const src=X.url||imgSrc(X),best=X.n?bestE1(X.n,draft?draft.start:Infinity):0,wn=X.sets.filter(s=>s.t!=='W').length;
  const stepper=(id,f,d,lab,val)=>`<div><label for="${id}">${lab}</label><div class="step"><button data-act="xStep" data-f="${f}" data-n="-${d}" aria-label="Less">−</button><input id="${id}" type="number" inputmode="decimal" step="any" value="${esc(val)}"><button data-act="xStep" data-f="${f}" data-n="${d}" aria-label="More">+</button></div></div>`;
  const inc=X.n?exInc(X.n)||1:2.5;
  return`<div class="shead" style="min-height:44px"><b style="flex:1">${X.i!=null?"Edit exercise":"Log exercise"}</b><div class="restbox"></div><button class="icon-btn" data-act="close" aria-label="Close">✕</button></div>
  <div class="mhead">${src?`<img src="${esc(src)}" alt="Machine photo">`:`<span class="ph">${ICON.db}</span>`}<div>
   <input id="xName" value="${esc(X.n)}" placeholder="${X.state==='id'?'Identifying machine…':'Exercise name'}" style="font-weight:750;font-size:18px" aria-label="Exercise name">
   ${X.state==='id'?'<div class="idl"><div class="spin"></div>'+AIN+' is looking at the machine. Log your set meanwhile.</div>':''}
   ${X.state==='err'?`<div class="idl" style="color:var(--del)">${esc(X.err)}</div>`:''}
   ${X.p.length?`<div class="musc">${X.p.map(m=>`<span class="p">${esc(MUS[m])}</span>`).join('')}${X.s.map(m=>`<span>${esc(MUS[m])}</span>`).join('')}</div>`:''}</div></div>
  ${X.eq||X.tip?`<div class="small mute" style="margin-bottom:8px">${X.eq?esc(X.eq)+'. ':''}${X.tip?'<b style="color:var(--ink)">Cue:</b> '+esc(X.tip):''}</div>`:''}
  ${X.blob||!X.n?`<div class="chips">${(X.alt||[]).map(n=>`<button class="chip" data-act="xAlt" data-n="${esc(n)}">${esc(n)}</button>`).join('')}<button class="chip" data-act="xList">${X.alt&&X.alt.length?'Not it? ':''}Pick from list</button></div>`:''}
  ${X.tgt?`<div class="target"><span>Target: ${esc(tgtText(X.tgt))}<br><span style="font-weight:500;font-size:12px">${esc(X.tgt.why)}</span></span><button data-act="xUseT">Use</button></div>`:X.slot&&!X.last?'<div class="note" style="margin:0 0 10px">First time on this one: pick a weight you could do for the reps with 2 left in the tank. Targets start next session.</div>':''}
  ${X.last?`<div class="note" style="margin:0 0 10px">Last time · ${esc(fmtDay(dk(X.last.w.start)))}: <b style="color:var(--ink)">${esc(working(X.last.e.sets).map(s=>r1(s.w)+'×'+r0(s.r)).join(', '))}</b>${best?` · best e1RM ${r1(best)} kg`:''}${wn?'':'<br><button class="ghost" style="padding:0;min-height:36px" data-act="xSame">Log the same again</button>'}</div>`:''}
  <div class="grid2">${stepper('xKg','kg',inc,'Kilos',X.kg)}${X.lr?stepper('xRepsL','repsL',1,'Reps left',X.repsL):''}${stepper('xReps','reps',1,X.lr?'Reps right':'Reps',X.reps)}</div>
  <label style="margin-top:12px">Reps you had left (RIR, optional)</label>${seg('xRir',[['','—'],[0,'0'],[1,'1'],[2,'2'],[3,'3'],[4,'4+']],X.rir??'','full')}
  <div class="row" style="margin-top:12px"><button class="pri grow" style="min-height:56px;font-size:17px" data-act="xAdd">${X.edit!=null?'Update set '+(X.edit+1):'+ Add '+(X.type==='N'?'set '+(wn+1):TYPES.find(t=>t[0]===X.type)[1].toLowerCase()+' set')}</button>${X.edit!=null?'<button class="btn flat" style="min-height:56px" data-act="xEditCancel">Cancel</button>':''}</div>
  ${X.sets.length?`<div class="setlist" style="margin-top:12px">${X.sets.map((s,j)=>`<div class="setrow"><span class="tbadge ${s.t}">${s.t==='N'?j+1-X.sets.slice(0,j).filter(x=>x.t==='W').length:s.t}</span><button data-act="xEdit" data-j="${j}" style="text-align:left;padding:0" aria-label="Edit set ${j+1}"><b>${esc(setLabel(s))}${best>0&&s.t!=='W'&&e1rm(s.w,s.r)>best?' <span class="pill blue">PR</span>':''}</b></button><span></span><button class="x" data-act="xRm" data-j="${j}" aria-label="Remove set ${j+1}">✕</button></div>`).join('')}</div>`:''}
  <label for="xTxt" style="margin-top:14px">Or type every set at once</label>
  <div class="row"><input id="xTxt" class="grow" placeholder="60x10, 60x10, 65x8" autocomplete="off" enterkeyhint="done" value="${esc(X.ask||'')}"><button class="btn flat" data-act="xParse">Add</button></div>
  <div id="xPrev" class="small mute" style="margin-top:4px"></div>
  ${X.ask?`<div class="note" style="color:var(--ink);margin-top:6px"><b>What did you mean by “${esc(parseSets(X.ask,+X.kg).unclear)}”?</b><div class="grid2" style="margin-top:8px">${['sets','load'].map(v=>{const s=parseSets(parseSets(X.ask,+X.kg).unclear,+X.kg,v);return`<button class="btn" style="line-height:1.25" data-act="xPick" data-v="${v}">${v==='sets'?`${s.length} set${s.length===1?'':'s'} of ${s[0].r} at ${r1(s[0].w)} kg`:`1 set: ${r1(s[0].w)} kg × ${s[0].r}`}</button>`}).join('')}</div></div>`:''}
  <button class="ghost" style="padding:0;margin-top:6px" data-act="xMore" aria-expanded="${!!X.more}">${X.more?'Fewer options':'More: swap, warm-ups, plates, set type, notes'}</button>
  ${X.more?`<label style="margin-top:6px">Set type</label><div class="chips">${TYPES.map(([v,l])=>`<button class="chip${X.type===v?' on':''}" data-act="xType" data-v="${v}">${l}</button>`).join('')}</div>
  <div class="grid2" style="gap:8px;margin-top:4px">${X.n?'<button class="btn flat" data-act="xSwap">Swap exercise</button>':''}<button class="btn flat" data-act="xList">Pick from list</button><button class="btn flat" data-act="xWarm">Add warm-ups</button><button class="btn flat" data-act="xPlates">Plates</button><button class="btn flat" data-act="xLR" aria-pressed="${X.lr}">${X.lr?'✓ ':''}Left / right</button><button class="btn flat" data-act="xSS" aria-pressed="${X.ss}">${X.ss?'✓ ':''}Superset next</button></div>
  <label for="xNote" style="margin-top:12px">Notes (seat height, grip…)</label><input id="xNote" value="${esc(X.note)}" placeholder="e.g. seat 4, pin at 3">`:''}
  <div class="act">${X.i!=null?'<button class="btn flat danger" data-act="xDel">Remove</button>':'<button class="btn flat" data-act="close">Cancel</button>'}<button class="pri" data-act="xSave">${X.i!=null?'Save':'Done'}</button></div>`;
}
/* "3x10" could be 3 sets of 10 or one set at 3 kg. Unless the reader has picked, it's reported as unclear. */
function parseSets(txt,defW,pick){
  const out=[];let unclear='';
  for(let ch of String(txt).toLowerCase().split(/[;\n,]+|\s+(?=\d+(?:\.\d+)?\s*(?:kg)?\s*[x×*]\s*\d)/)){
    ch=ch.trim();if(!ch)continue;let m;
    if((m=ch.match(/^(\d+)\s*[x×*]\s*(\d+)(?:\s*(?:@|at|à|with)\s*|\s+)(\d+(?:\.\d+)?)\s*(?:kg)?$/))){for(let i=0;i<Math.min(+m[1],10);i++)out.push({w:+m[3],r:+m[2]});continue}
    if((m=ch.match(/^(\d+(?:\.\d+)?)\s*kg\s*[x×*]?\s*(\d+)\s*(?:reps?)?(?:\s*[x×*]\s*(\d+))?$/))){for(let i=0;i<Math.min(+(m[3]||1),10);i++)out.push({w:+m[1],r:+m[2]});continue}
    if((m=ch.match(/^(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+)(?:\s*[x×*]\s*(\d+))?$/))){const a=+m[1],b=+m[2];
      if(!m[3]&&a>=1&&a<=6&&!/\./.test(m[1])&&pick!=='load'){if(!pick)unclear=unclear||ch;for(let i=0;i<a;i++)out.push({w:defW||0,r:b})}else for(let i=0;i<Math.min(+(m[3]||1),10);i++)out.push({w:a,r:b});continue}
    if((m=ch.match(/^(\d+)\s*(?:reps?)?$/))&&defW>0){out.push({w:defW,r:+m[1]});continue}
  }
  const res=out.filter(s=>s.r>0&&s.r<1000&&s.w>=0&&s.w<1000).map(s=>({...s,t:'N'}));if(unclear)res.unclear=unclear;return res;
}
INPUTS.push(e=>{const t=e.target;if(!X)return false;
  if(t.id==='xTxt'){const s=parseSets(t.value,+($('#xKg')?.value||0));X.ask=null;$('#xPrev').textContent=t.value.trim()?(s.unclear?'“'+s.unclear+'” can mean two things. Tap Add to choose.':s.length?'Reads as: '+s.map(x=>r1(x.w)+'×'+r0(x.r)).join(', '):'Not sure how to read that yet'):'';return true}
  if(['xKg','xReps','xRepsL','xNote'].includes(t.id)){X.auto=false;xSync();return true}
  if(t.id==='xName'){X.named=!!t.value.trim();return true}return false});
ACT.xStep=b=>{xSync();const f=b.dataset.f,n=+b.dataset.n;X[f]=Math.max(0,r1((+X[f]||0)+n));X.auto=false;const el=$('#'+{kg:'xKg',reps:'xReps',repsL:'xRepsL'}[f]);if(el)el.value=X[f]};
ACT.xRir=b=>{xSync();X.rir=b.dataset.v===''?null:+b.dataset.v;drawSheet(true)};
ACT.xType=b=>{xSync();X.type=b.dataset.v;drawSheet(true)};
ACT.xUseT=()=>{xSync();X.kg=X.tgt.w;X.reps=X.tgt.rT;X.repsL=X.tgt.rT;X.rir=X.tgt.rir;X.auto=false;drawSheet(true)};
ACT.xAdd=()=>{xSync();if(!(+X.reps>0)){toast('Enter reps');return}
  const s={w:+X.kg||0,r:+X.reps,t:X.type};if(X.rir!=null)s.rir=X.rir;if(X.lr)s.rl=+X.repsL||+X.reps;
  if(X.edit!=null){X.sets[X.edit]=s;X.edit=null}else{X.sets.push(s);if(X.type!=='W'&&!X.ss)restEnd=Date.now()+restLen*1000}
  X.auto=false;if(X.type==='W')X.type='N';drawSheet(true);tick()};
ACT.xEdit=(b,e)=>{xSync();const s=X.sets[+b.dataset.j];X.edit=+b.dataset.j;X.kg=s.w;X.reps=s.r;X.repsL=s.rl??s.r;X.type=s.t||'N';X.rir=s.rir??null;drawSheet(true)};
ACT.xRm=(b,e)=>{xSync();X.sets.splice(+b.dataset.j,1);X.edit=null;drawSheet(true)};
ACT.xEditCancel=()=>{X.edit=null;drawSheet(true)};
ACT.xParse=()=>{xSync();const s=parseSets($('#xTxt').value,+X.kg);if(!s.length){toast('Try a format like 60x10, 65x8');return}if(s.unclear){X.ask=$('#xTxt').value;drawSheet(true);return}X.sets.push(...s);$('#xTxt').value='';X.auto=false;restEnd=Date.now()+restLen*1000;drawSheet(true)};
ACT.xMore=()=>{xSync();X.more=!X.more;drawSheet(true)};
ACT.xSame=()=>{xSync();X.sets.push(...working(X.last.e.sets).map(s=>({w:+s.w||0,r:+s.r,t:'N',...(s.rl!=null?{rl:s.rl}:{})})));X.auto=false;drawSheet(true)};
ACT.xPick=b=>{xSync();X.sets.push(...parseSets(X.ask,+X.kg,b.dataset.v));X.ask=null;X.auto=false;restEnd=Date.now()+restLen*1000;drawSheet(true)};
ACT.xLR=()=>{xSync();X.lr=!X.lr;drawSheet(true)};
ACT.xSS=()=>{xSync();X.ss=!X.ss;drawSheet(true)};
ACT.xWarm=()=>{xSync();const W=+X.kg||(X.tgt&&X.tgt.w)||0;if(W<10){toast('Set your working weight first');return}
  const inc=exInc(X.n)||2.5,rnd=w=>Math.max(exInfo(X.n).eq==='barbell'?20:0,Math.round(w/inc)*inc),plan=W>=40?[[.5,8],[.7,5],[.85,3]]:[[.6,8],[.8,4]];
  const ws=plan.map(([p,r])=>({w:rnd(W*p),r,t:'W'})).filter(s=>s.w<W);X.sets=[...ws,...X.sets.filter(s=>s.t!=='W')];toast(ws.length+' warm-up sets added');drawSheet(true)};
ACT.xAlt=b=>{xSync();const n=b.dataset.n;X.alt=(X.alt||[]).filter(x=>x!==n);if(X.n)X.alt.unshift(X.n);setName(n)};
function setName(n){X.n=n;X.named=true;const inf=exInfo(n);if(inf.p.length){X.p=inf.p;X.s=inf.s}X.tip=inf.tip||X.tip;X.slot=null;X.auto=!X.sets.length;prefill();if(SH[SH.length-1]!==logger)popSheet();else drawSheet()}
ACT.xList=()=>{xSync();X.picking=true;openPicker()};
ACT.xSwap=()=>{xSync();const me=exInfo(X.n);const all=[...new Set([...Object.keys(LIBMAP),...Object.keys(S.ex)])].filter(n=>n!==X.n&&exInfo(n).p.some(m=>me.p.includes(m)));
  const avail=all.filter(exAvail),rest=all.filter(n=>!exAvail(n));
  pushSheet(()=>`${shead('Swap exercise')}<div class="small mute" style="margin-bottom:8px">Same main muscles${me.p.length?' ('+esc(me.p.map(m=>MUS[m]).join(', '))+')':''}, available at ${esc(gym().name)} first. Your sets stay.</div><div class="list">${[...avail,...rest].slice(0,20).map(n=>`<button class="li nt" data-act="pickName" data-n="${esc(n)}"><span class="t">${esc(n)}</span><span class="k small mute">${exAvail(n)?'':'not here'}</span><span class="s">${esc(exInfo(n).p.map(m=>MUS[m]).join(', '))}</span></button>`).join('')}</div>`)};
let PL=null;
ACT.xPlates=()=>{xSync();PL={w:+X.kg||60,bar:exInfo(X.n).eq==='smith'?0:20};pushSheet(plateSheet)};
function plateSheet(){const per=(PL.w-PL.bar)/2,plates=[25,20,15,10,5,2.5,1.25],out=[];let left=per;for(const p of plates){while(left>=p-1e-9){out.push(p);left-=p}}
  const col={25:'#d92d20',20:'#0a6cff',15:'#e8a300',10:'#1f9d4c',5:'#f2f2f7',2.5:'#3a3a3c',1.25:'#9a9aa0'};
  return`${shead('Plate calculator')}<div class="grid2"><div class="g" data-u="kg"><input id="plW" type="number" inputmode="decimal" value="${esc(PL.w)}" aria-label="Total weight"></div><div><label style="margin:0 0 3px">Bar</label>${seg('plBar',[[20,'20'],[15,'15'],[0,'None']],PL.bar,'full')}</div></div>
  <div class="card" style="margin-top:12px;text-align:center">${per<0?'<span class="mute">Lighter than the bar.</span>':`<div class="small mute">Each side</div><div style="display:flex;justify-content:center;align-items:center;gap:3px;margin:12px 0;min-height:90px"><span style="width:40px;height:10px;background:var(--mute);border-radius:3px"></span>${out.map(p=>`<span title="${p} kg" style="width:${p>=10?16:12}px;height:${30+p*2.4}px;border-radius:4px;background:${col[p]};border:1px solid var(--line)"></span>`).join('')}</div><div class="num" style="font-size:20px">${out.length?out.join(' + ')+' kg':'Just the bar'}</div>${left>0.01?`<div class="small mute">${r1(left*2)} kg can’t be made with standard plates</div>`:''}`}</div>`}
INPUTS.push(e=>{if(e.target.id==='plW'&&PL){PL.w=+e.target.value||0;clearTimeout(PL.t);PL.t=setTimeout(()=>drawSheet(true),300);return true}return false});
ACT.plBar=b=>{PL.bar=+b.dataset.v;drawSheet(true)};
ACT.xDel=b=>twoTap(b,'Tap again',()=>{draft.ex.splice(X.i,1);saveDraft();closeSheet();render()});
function xSave(){
  xSync();const n=(X.n||'').slice(0,60);if(!n){toast(X.state==='id'?'Still identifying — type a name or wait a second':'Name the exercise');return}
  const more=parseSets($('#xTxt')?.value||'',+X.kg);if(more.unclear){X.ask=$('#xTxt').value;drawSheet(true);toast('Choose what “'+more.unclear+'” means first');return}if(more.length)X.sets.push(...more);
  if(!X.sets.length){if(+X.reps>0)X.sets.push({w:+X.kg||0,r:+X.reps,t:'N',...(X.rir!=null?{rir:X.rir}:{})});else{toast('Add at least one set');return}}
  if(!X.p.length){const inf=exInfo(n);X.p=inf.p;X.s=inf.s}
  if(!draft&&!startWorkout())return;
  const e={n,p:X.p,s:X.s,eq:X.eq||'',tip:X.tip||'',sets:X.sets.map(s=>({...s,w:r1(s.w),r:r0(s.r)})),lr:X.lr,ss:X.ss,note:X.note||''};
  if(X.slot)e.slot={lo:X.slot.lo,hi:X.slot.hi,rir:X.slot.rir,scheme:X.slot.scheme};if(X.tgt&&X.tgt.u)e.u=X.tgt.u;if(X.ph){e.ph=X.ph;e.pu=X.pu}
  let idx;if(X.i!=null){draft.ex[X.i]={...draft.ex[X.i],...e};idx=X.i}else{draft.ex.push(e);idx=draft.ex.length-1}
  const g=gym().id,prev=S.ex[n]||{};S.ex[n]={...prev,p:X.p,s:X.s,eq:X.eq||prev.eq||'',eqk:X.eqk||prev.eqk,tip:X.tip||prev.tip||'',photos:prev.photos||[],gyms:[...new Set([...(prev.gyms||[]),g])],note:X.note||prev.note||''};persist('lib');
  delete draft.end;const pic=X.up||(X.i==null&&X.ph?Promise.resolve({ph:X.ph,pu:X.pu}):null);saveDraft();closeSheet();tab='train';render();toast(`${n}: ${working(e.sets).length} working set${working(e.sets).length===1?'':'s'} logged`);
  if(pic)pic.then(th=>{if(!th)return;if(draft){const ex=draft.ex[idx];if(ex&&ex.n===n){Object.assign(ex,th);saveDraft()}}const L=S.ex[n];if(L){L.photos=[{...th,gym:g},...(L.photos||[]).filter(p=>p.ph!==th.ph)].slice(0,6);persist('lib')}refresh()});
}
ACT.xSave=xSave;
ACT.editEx=b=>openLogger({i:+b.dataset.i});
ACT.machineCam=ACT.machineLib=b=>{if(!ready())return;pickPhoto(b.dataset.act==='machineCam'?'cam':'lib',blob=>openLogger({blob}))};
ACT.planEx=b=>{const sl=draft.plan[+b.dataset.i];const i=draft.ex.findIndex(e=>e.n===sl.n);if(i>=0)openLogger({i});else openLogger({name:sl.n,slot:sl})};

/* ----- exercise picker ----- */
let PQ='';
function openPicker(){PQ='';(X&&X.picking?pushSheet:sheet)(pickerSheet);setTimeout(()=>$('#exQ')?.focus(),60)}
ACT.pickEx=()=>{if(ready())openPicker()};
function pickerSheet(){
  const ql=PQ.trim().toLowerCase(),g=gym(),done=[];for(const w of allWorkouts())for(const e of w.ex)if(!done.includes(e.n))done.push(e.n);
  const here=Object.keys(S.ex).filter(n=>(S.ex[n].gyms||[]).includes(g.id));
  const groups=[['At '+g.name,here],['Recent',done.slice(0,8)],...Object.entries(LIB).map(([k,l])=>[k,l.map(x=>x[0])]),['Yours',S.custom]];
  let body='';
  for(const [gn,list] of groups){if((gn==='Recent'||gn.startsWith('At '))&&ql)continue;const m=list.filter(n=>!ql||n.toLowerCase().includes(ql));if(!m.length)continue;
    body+=`<h2 style="font-size:15px;margin:14px 2px 6px">${esc(gn)}</h2><div class="list">${m.map(n=>`<button class="li nt" data-act="pickName" data-n="${esc(n)}"><span class="t">${esc(n)}</span><span class="k small mute">${exAvail(n)?'':'not here'}</span><span class="s">${esc(exInfo(n).p.map(k=>MUS[k]).join(', '))}</span></button>`).join('')}</div>`}
  const exact=[...Object.keys(LIBMAP),...S.custom,...Object.keys(S.ex)].some(n=>n.toLowerCase()===ql);
  const html=`${PQ.trim()&&!exact?`<button class="btn" style="width:100%;margin-top:10px" data-act="addCustom">+ Add “${esc(PQ.trim())}” as a new exercise</button>`:''}${body||'<div class="empty" style="margin-top:10px">No match.</div>'}`;
  return`${shead('Pick exercise')}<input id="exQ" placeholder="Search, or type a new name" autocomplete="off" value="${esc(PQ)}"><div id="exList">${html}</div>`;
}
INPUTS.push(e=>{if(e.target.id!=='exQ')return false;PQ=e.target.value;clearTimeout(window.__pq);window.__pq=setTimeout(()=>drawSheet(true),200);return true});
ACT.pickName=b=>{const n=b.dataset.n;if(X&&(X.picking||SH.includes(logger))){X.picking=false;setName(n);return}closeSheet();openLogger({name:n})};
ACT.addCustom=()=>{const n=PQ.trim().slice(0,50);if(!n)return;if(!S.custom.includes(n)){S.custom.push(n);persist('lib')}if(X&&X.picking){X.picking=false;setName(n)}else{closeSheet();openLogger({name:n})}};

/* ----- gyms ----- */
ACT.gyms=()=>sheet(gymSheet);
let GE=null;
function gymSheet(){const cur=gym();return`${shead('Gyms')}<div class="small mute" style="margin-bottom:10px">Your program only uses equipment the current gym has, and machine photos are kept per gym.</div>
  <div class="list">${S.gyms.map(g=>`<button class="li nt" data-act="pickGym" data-id="${esc(g.id)}"><span class="t">${g.id===cur.id?'✓ ':''}${esc(g.name)}</span><span class="k small mute">${Object.values(S.ex).filter(x=>(x.gyms||[]).includes(g.id)).length} exercises</span><span class="s">${esc(g.eq.map(e=>(EQ.find(x=>x[0]===e)||[0,e])[1]).join(', '))}</span></button>`).join('')}</div>
  <div class="row" style="margin-top:12px"><button class="btn grow" data-act="editGym" data-id="${esc(cur.id)}">Edit ${esc(cur.name)}</button><button class="pri grow" data-act="editGym">+ New gym</button></div>`}
ACT.pickGym=b=>{S.curGym=b.dataset.id;persist('lib');if(draft){draft.gym=S.curGym;saveDraft()}closeSheet();render();toast('Now at '+gym().name)};
ACT.editGym=b=>{const g=S.gyms.find(x=>x.id===b.dataset.id);GE=g?{...g,eq:[...g.eq]}:{id:uid(),name:'',eq:EQ.map(e=>e[0]),isNew:true};pushSheet(()=>`${shead(GE.isNew?'New gym':'Edit gym')}<label for="gName">Name</label><input id="gName" value="${esc(GE.name)}" placeholder="e.g. Hotel gym Marrakech"><label style="margin-top:12px">Equipment</label><div class="chips" style="flex-wrap:wrap">${EQ.map(([k,l])=>`<button class="chip${GE.eq.includes(k)?' on':''}" data-act="gEq" data-v="${k}">${l}</button>`).join('')}</div><div class="act">${!GE.isNew&&S.gyms.length>1?'<button class="btn flat danger" data-act="gDel">Delete</button>':''}<button class="pri" data-act="gSave">Save</button></div>`)};
ACT.gEq=b=>{GE.name=$('#gName').value;const k=b.dataset.v;GE.eq=GE.eq.includes(k)?GE.eq.filter(x=>x!==k):[...GE.eq,k];drawSheet(true)};
ACT.gSave=()=>{GE.name=($('#gName').value||'').trim()||'Gym';const i=S.gyms.findIndex(g=>g.id===GE.id),g={id:GE.id,name:GE.name.slice(0,40),eq:GE.eq};if(i>=0)S.gyms[i]=g;else{S.gyms.push(g);S.curGym=g.id}persist('lib');popSheet()};
ACT.gDel=b=>twoTap(b,'Tap again',()=>{S.gyms=S.gyms.filter(g=>g.id!==GE.id);if(S.curGym===GE.id)S.curGym=S.gyms[0].id;persist('lib');popSheet()});

/* ----- program sheet ----- */
let TP=null;
ACT.progGen=()=>{const o=S.tprog&&S.tprog.opts||{goal:'hyp',exp:'int',days:4,split:'auto',mins:60,scheme:'auto'};TP={o:{...o},prev:null};TP.prev=genProgram(TP.o);sheet(tprogSheet)};
function tprogSheet(){const o=TP.o,p=TP.prev;const sg=(k,opts)=>seg('tpo',opts,o[k],'full').replace(/data-act="tpo"/g,`data-act="tpo" data-k="${k}"`);
  return`${shead('Build a program')}
  <div class="card"><label>Goal</label>${sg('goal',[['hyp','Muscle'],['strength','Strength']])}
  <label style="margin-top:10px">Experience</label>${sg('exp',[['beg','Beginner'],['int','Intermediate'],['adv','Advanced']])}
  <label style="margin-top:10px">Days per week</label>${sg('days',[[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6']])}
  <label style="margin-top:10px">Split</label>${sg('split',[['auto','Auto'],['full','Full body'],['ul','Upper/lower'],['ppl','PPL']])}
  <label style="margin-top:10px">Session length</label>${sg('mins',[[45,'45 min'],[60,'60'],[75,'75'],[90,'90']])}
  <label style="margin-top:10px">Progression</label>${sg('scheme',[['auto','Auto'],...SCHEMES.map(([k,l])=>[k,l.split(' ')[0]])])}
  <div class="small mute" style="margin-top:8px">Built for ${esc(gym().name)}: ${esc(gym().eq.map(e=>(EQ.find(x=>x[0]===e)||[0,e])[1]).join(', '))}. <button class="ghost" style="min-height:28px;padding:0" data-act="gyms">Change gym</button></div></div>
  <h2>${esc(p.name)}</h2>
  ${p.days.map(d=>`<div class="card" style="margin-bottom:10px"><b>${esc(d.name)}</b><div class="small mute">${d.ex.reduce((a,e)=>a+e.sets,0)} sets</div>${d.ex.map(e=>`<div class="row small" style="justify-content:space-between;padding:5px 0;border-top:1px solid var(--line);margin-top:5px"><span>${esc(e.n)}</span><span class="mute">${e.sets} × ${e.lo}–${e.hi} · RIR ${e.rir}</span></div>`).join('')}</div>`).join('')}
  <div class="act"><button class="btn flat" data-act="close">Cancel</button><button class="pri" data-act="tpSave">Use this program</button></div>`}
ACT.tpo=b=>{const k=b.dataset.k;TP.o[k]=['days','mins'].includes(k)?+b.dataset.v:b.dataset.v;TP.prev=genProgram(TP.o);drawSheet(true)};
ACT.tpSave=()=>{S.tprog=TP.prev;persist('lib');closeSheet();render();toast('Program ready: '+S.tprog.days[0].name+' is up next')};
ACT.tpDel=b=>twoTap(b,'Tap again',()=>{S.tprog=null;persist('lib');render()});
ACT.tpSkip=()=>{S.tprog.next++;persist('lib');render()};

/* ----- detail sheets ----- */
const setChips=(sets,best)=>`<span class="setchips">${sets.map(s=>`<span class="sc${s.t==='W'?' w':''}${best>0&&s.t!=='W'&&e1rm(+s.w,+s.r)>best?' pr':''}">${r1(s.w)}×${s.rl!=null?r0(s.rl)+'/'+r0(s.r):r0(s.r)}${s.rir!=null?`<sup>@${s.rir}</sup>`:''}</span>`).join('')}</span>`;
ACT.wDetail=b=>{const w=allWorkouts().find(x=>x.id===b.dataset.id);if(!w)return;const lab=ssLabels(w.ex);
  sheet(()=>`${shead(w.name)}<div class="mute small">${esc(fmtDay(dk(w.start)))} · ${esc(fmtTime(w.start))} · ${esc(dur(w.end-w.start))}${w.gym?' · '+esc((S.gyms.find(g=>g.id===w.gym)||{}).name||''):''}</div>
  <div class="stats"><div><b class="num">${fmt(vol(w))}</b><span>kg volume</span></div><div><b class="num">${setCount(w)}</b><span>working sets</span></div><div><b class="num">${w.ex.length}</b><span>exercises</span></div></div>
  <div class="list" style="margin-top:12px">${w.ex.map((e,i)=>`<div class="li">${thumb(e)}<span class="t">${lab[i]?`<span class="ssl">${lab[i]}</span>`:''}${esc(e.n)}</span><span></span><span class="s">${setChips(e.sets,bestE1(e.n,w.start))}${e.note?'<br>'+esc(e.note):''}</span></div>`).join('')}</div>
  <div class="act"><button class="btn flat danger" data-act="delW" data-id="${esc(w.id)}">Delete</button><button class="pri" data-act="repeat" data-id="${esc(w.id)}">Do it again</button></div>`)};
ACT.delW=b=>twoTap(b,'Tap again',()=>{for(const k in S.days){const d=S.days[k];if((d.workouts||[]).some(w=>w.id===b.dataset.id)){d.workouts=d.workouts.filter(w=>w.id!==b.dataset.id);persist('d-'+k)}}closeSheet();render()});
ACT.repeat=b=>{const w=allWorkouts().find(x=>x.id===b.dataset.id);if(!w)return;closeSheet();startWorkout(w.name,w.ex.map(e=>({n:e.n,sets:working(e.sets).length,lo:e.slot?e.slot.lo:8,hi:e.slot?e.slot.hi:12,rir:e.slot?e.slot.rir:2,scheme:e.slot?e.slot.scheme:'double'})))};
ACT.exDetail=b=>{const n=b.dataset.n,ses=[];for(const w of allWorkouts())for(const e of w.ex)if(e.n===n&&working(e.sets).length)ses.push({t:w.start,sets:e.sets,o:e,g:w.gym});
  const asc=ses.slice().reverse(),pts=asc.map(s=>Math.max(...working(s.sets).map(x=>e1rm(+x.w,+x.r)))),inf=exInfo(n);
  const photos=[...new Map([...(inf.photos||[]),...ses.map(s=>({...s.o,gym:s.g}))].filter(o=>imgSrc(o)).map(o=>[imgSrc(o),o])).values()].slice(0,6);
  sheet(()=>`${shead(n)}<div class="musc">${inf.p.map(m=>`<span class="p">${esc(MUS[m])}</span>`).join('')}${inf.s.map(m=>`<span>${esc(MUS[m])}</span>`).join('')}</div>
  ${photos.length?`<div class="chips" style="margin-top:10px">${photos.map(o=>`<figure style="margin:0;flex:none;text-align:center"><img src="${esc(imgSrc(o))}" alt="Machine photo" style="width:96px;height:96px;object-fit:cover;border-radius:14px"><figcaption class="small mute">${esc((S.gyms.find(g=>g.id===o.gym)||{}).name||'')}</figcaption></figure>`).join('')}</div>`:''}
  ${inf.tip?`<div class="note"><b style="color:var(--ink)">Cue:</b> ${esc(inf.tip)}</div>`:''}${(S.ex[n]||{}).note?`<div class="note"><b style="color:var(--ink)">Your note:</b> ${esc(S.ex[n].note)}</div>`:''}
  <h2>Estimated 1-rep max</h2>${pts.length>1?`<div class="card"><div class="num" style="font-size:28px">${r1(pts[pts.length-1])} kg</div><div class="small mute">from ${r1(pts[0])} kg on ${esc(fmtDay(dk(asc[0].t)))}</div>${spark(pts)}</div>`:'<div class="note">Log it in a second session to see the trend.</div>'}
  <h2>Sessions</h2><div class="list">${ses.slice(0,12).map(s=>`<div class="li nt"><span class="t">${esc(fmtDay(dk(s.t)))}</span><span></span><span class="s">${setChips(s.sets)}</span></div>`).join('')||'<div class="empty">No sessions yet.</div>'}</div>
  <div class="act"><button class="pri" data-act="pickName" data-n="${esc(n)}">Log it now</button></div>`)};

/* ----- rest timer ----- */
function tick(){
  const el=$('#elapsed');
  if(el&&draft){const s=Math.floor((Date.now()-draft.start)/1000);el.textContent=(s>=3600?Math.floor(s/3600)+':'+pad(Math.floor(s/60)%60):Math.floor(s/60))+':'+pad(s%60)}
  const off=!restEnd||restEnd-Date.now()<-45000;if(off)restEnd=0;
  const left=Math.round((restEnd-Date.now())/1000),over=left<=0;
  for(const r of document.querySelectorAll('.restbox')){
    if(off){r.className='restbox';r.innerHTML='';continue}
    r.className='restbox rest'+(over?' over':'');
    if(!r.firstChild)r.innerHTML='<span class="num" style="font-size:18px;min-width:40px"></span><button data-act="rest" data-n="-15" aria-label="Shorter rest">−15</button><button data-act="rest" data-n="15" aria-label="Longer rest">+15</button><button data-act="rest" data-n="0" aria-label="Stop rest timer">✕</button>';
    r.firstChild.textContent=over?'Go':Math.floor(left/60)+':'+pad(left%60);
  }
}
setInterval(tick,1000);
ACT.rest=b=>{const n=+b.dataset.n;if(!n)restEnd=0;else{restEnd=Math.max(Date.now()+5000,restEnd+n*1000);restLen=clamp(restLen+n,15,600);pset('rest',restLen)}tick()};

/* ----- Train tab ----- */
function muscleSets(sinceK){const ms={};for(const w of allWorkouts()){if(dk(w.start)<sinceK)break;for(const e of w.ex){const inf=musclesOf(e),n=working(e.sets).length;for(const m of inf.p)ms[m]=(ms[m]||0)+n;for(const m of inf.s)ms[m]=(ms[m]||0)+n*.5}}return ms}
VIEW.train=function(){
  const g=gym();
  if(draft){
    const v=draft.ex.reduce((a,e)=>a+working(e.sets).reduce((b,s)=>b+s.w*s.r,0),0),lab=ssLabels(draft.ex);
    return`<div class="wbar"><div><div class="small mute">Time</div><span class="num" id="elapsed">0:00</span></div><div><div class="small mute">Volume</div><span class="num">${fmt(v)}<small class="mute" style="font-size:12px"> kg</small></span></div><div class="restbox"></div></div>
    <div class="row" style="flex-wrap:nowrap"><input id="wName" class="grow" value="${esc(draft.name)}" aria-label="Workout name" style="font-weight:750;font-size:18px;background:var(--card);box-shadow:var(--shadow)"><button class="btn" style="color:var(--blue);min-height:50px" data-act="finish">Finish</button></div>
    <div class="row" style="margin:8px 0 12px"><button class="pill blue" style="min-height:40px" data-act="gyms">${ICON.pin.replace('class="i"','class="i" style="width:14px;height:14px"')} ${esc(g.name)}</button></div>
    ${canPhoto||ALONE?`<button class="pri big-btn" data-act="machineCam">${ICON.cam}Snap the machine</button><div class="quick" style="grid-template-columns:repeat(2,minmax(0,1fr))"><button data-act="machineLib">${ICON.img}From photos</button><button data-act="pickEx">${ICON.list}Pick from list</button></div>`:`<button class="pri big-btn" data-act="pickEx">${ICON.list}Add exercise</button>`}
    ${draft.plan&&draft.plan.length?`<h2>Today’s plan</h2><div class="list">${draft.plan.map((sl,i)=>{const done=draft.ex.find(e=>e.n===sl.n),t=nextTarget(sl.n,sl,draft.start);return`<button class="li nt" data-act="planEx" data-i="${i}"><span class="t">${done?'✓ ':''}${esc(sl.n)}${exAvail(sl.n)?'':' <span class="pill">not at this gym · swap</span>'}</span><span class="k small mute">${done?working(done.sets).length+'/'+sl.sets:sl.sets+' sets'}</span><span class="s">${t?esc('Target '+tgtText(t)):esc(sl.lo+'–'+sl.hi+' reps · RIR '+sl.rir)}</span></button>`}).join('')}</div>`:''}
    <h2>Logged<small>${draft.ex.length} exercise${draft.ex.length===1?'':'s'} · ${draft.ex.reduce((a,e)=>a+working(e.sets).length,0)} sets</small></h2>
    ${draft.ex.length?`<div class="list">${draft.ex.map((e,i)=>`<button class="li" data-act="editEx" data-i="${i}">${thumb(e)}<span class="t">${lab[i]?`<span class="ssl">${lab[i]}</span>`:''}${esc(e.n)}</span><span class="k num">${working(e.sets).length}<small> sets</small></span><span class="s">${setChips(e.sets,bestE1(e.n,draft.start))}</span></button>`).join('')}</div>`:'<div class="empty">Snap the machine you just used, then type the kilos and reps.</div>'}
    <div class="act"><button class="btn" style="color:var(--blue)" data-act="finish">Finish workout</button></div>
    <div class="row" style="margin-top:8px;justify-content:space-between"><button class="ghost" data-act="saveRoutine">Save as routine</button><button class="ghost danger" data-act="discard">Discard</button></div>`;
  }
  const heat=recovery(),hot=Object.entries(heat).filter(([,v])=>v>.05).sort((a,b)=>b[1]-a[1]);
  const ws=allWorkouts(),wk=monday(today()),thisWeek=ws.filter(w=>dk(w.start)>=wk),ms=muscleSets(wk);
  const exDone={};for(const w of ws)for(const e of w.ex){if(!exDone[e.n])exDone[e.n]={n:e.n,last:w.start,count:0,o:e};exDone[e.n].count++;if(!imgSrc(exDone[e.n].o)&&imgSrc(e))exDone[e.n].o=e}
  const exList=Object.values(exDone).sort((a,b)=>b.last-a.last).slice(0,10),tp=S.tprog,nd=tp?tp.days[tp.next%tp.days.length]:null;
  return`<div class="top"><span class="date">${esc(fmtLong(today()))}</span><button class="pill blue" style="margin-left:auto;min-height:40px" data-act="gyms">${ICON.pin.replace('class="i"','class="i" style="width:14px;height:14px"')} ${esc(g.name)}</button>${gearBtn}</div><h1>Train</h1>
  ${nd?`<div class="hero"><div class="row" style="justify-content:space-between"><div><div class="small">Up next · ${esc(tp.name)}</div><div class="num" style="font-size:28px">${esc(nd.name)}</div></div><button class="btn" style="color:var(--blue)" data-act="startNext">Start</button></div>
    <div style="margin-top:10px">${nd.ex.map(e=>{const t=nextTarget(e.n,e);return`<div class="row small" style="justify-content:space-between;padding:4px 0;border-top:1px solid rgba(255,255,255,.2)"><span>${esc(e.n)}${exAvail(e.n)?'':' · swap needed'}</span><span style="opacity:.85">${t?esc(tgtText(t)):e.sets+' × '+e.lo+'–'+e.hi}</span></div>`}).join('')}</div>
    <div class="row" style="margin-top:8px"><button class="ghost" style="color:#fff;padding:0" data-act="tpSkip">Skip this day</button><button class="ghost" style="color:#fff;padding:0;margin-left:auto" data-act="progGen">Change program</button></div></div>`
  :`<div class="hero"><div class="num" style="font-size:24px">Get a program built for you</div><p style="margin:6px 0 12px" class="small">Pick your goal, days and gym. Weights and reps then progress automatically every session.</p><button class="btn" style="color:var(--blue)" data-act="progGen">Build my program</button></div>`}
  <button class="pri big-btn" style="margin-top:14px" data-act="${canPhoto||ALONE?'machineCam':'startEmpty'}">${canPhoto||ALONE?ICON.cam+'Snap a machine to log':ICON.plus+'Start a free workout'}</button>
  <div class="grid2" style="margin-top:10px"><button class="btn" data-act="startEmpty">Free workout</button><button class="btn" data-act="pickEx">Pick exercise</button></div>
  <div class="stats"><div><b class="num">${thisWeek.length}</b><span>workouts this week</span></div><div><b class="num">${thisWeek.reduce((a,w)=>a+setCount(w),0)}</b><span>working sets</span></div><div><b class="num">${r1(thisWeek.reduce((a,w)=>a+vol(w),0)/1000)} t</b><span>lifted</span></div></div>
  <h2>Recovery<small>last 4 days</small></h2>
  <div class="card">${bodySVG(heat)}<div class="mlist">${hot.length?hot.slice(0,6).map(([m,v])=>`<span class="pill">${esc(MUS[m])} · ${v>.66?'worked hard':v>.33?'recovering':'nearly fresh'}</span>`).join(''):'<span class="small mute">All fresh. Muscles you train light up here and fade as they recover.</span>'}</div></div>
  <h2>Sets per muscle<small>this week · aim 10–20</small></h2>
  ${Object.keys(ms).length?`<div class="card">${Object.entries(ms).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="mrow"><span>${esc(MUS[k])}</span><span class="bar"><i style="width:${Math.min(100,v/20*100)}%;background:${v>=10?'linear-gradient(90deg,#5aa9ff,#0a6cff)':'var(--mute)'}"></i></span><span class="num">${r1(v)} sets</span></div>`).join('')}</div>`:'<div class="empty">Train this week to see the sets each muscle gets.</div>'}
  ${tp?`<h2>Program<small><button class="ghost danger" style="min-height:28px" data-act="tpDel">Remove</button></small></h2><div class="list">${tp.days.map((d,i)=>`<div class="li nt"><span class="t">${i===tp.next%tp.days.length?'▶ ':''}${esc(d.name)}</span><span class="k small mute">${d.ex.reduce((a,e)=>a+e.sets,0)} sets</span><span class="s">${esc(d.ex.map(e=>e.n).join(' · '))}</span></div>`).join('')}</div>`:''}
  ${S.routines.length?`<h2>Routines</h2><div class="list">${S.routines.map(r=>`<div class="li nt"><span class="t">${esc(r.name)}</span><button class="btn flat" style="grid-row:span 2" data-act="startR" data-id="${esc(r.id)}">Start</button><span class="s">${esc(r.ex.join(' · '))} · <button class="ghost danger" style="min-height:24px;padding:0" data-act="rmR" data-id="${esc(r.id)}">Delete</button></span></div>`).join('')}</div>`:''}
  <h2>Your exercises</h2>
  ${exList.length?`<div class="list">${exList.map(x=>`<button class="li" data-act="exDetail" data-n="${esc(x.n)}">${thumb(x.o)}<span class="t">${esc(x.n)}</span><span class="k num">${r1(bestE1(x.n))}<small> e1RM</small></span><span class="s">${x.count} session${x.count>1?'s':''} · last ${esc(fmtDay(dk(x.last)))}</span></button>`).join('')}</div>`:'<div class="empty">Exercises you log, with their machine photos, collect here so you can find them at any gym.</div>'}
  <h2>History</h2>
  ${ws.length?`<div class="list">${ws.slice(0,15).map(w=>`<button class="li" data-act="wDetail" data-id="${esc(w.id)}">${thumb(w.ex.find(e=>imgSrc(e)))}<span class="t">${esc(w.name)}</span><span class="k num">${fmt(vol(w))}<small> kg</small></span><span class="s">${esc(fmtDay(dk(w.start)))} · ${esc(dur(w.end-w.start))} · ${setCount(w)} sets</span></button>`).join('')}</div>`:'<div class="empty">Finished workouts show up here.</div>'}`;
};
