/* ===== coach: Strategy tab, program setup, check-ins, coach chat ===== */
/* ----- Strategy tab ----- */
VIEW.strategy=function(){
  const p=S.prog,e=eng();
  if(!p)return`${topBar(fmtLong(today()))}<h1>Strategy</h1><div class="hero"><h3 style="color:#fff">Set up your coached program</h3><p style="margin:4px 0 14px">Tell it your goal once. It estimates what you really burn from your food and weight, then adjusts your calories and macros every week.</p><button class="btn" style="color:var(--blue)" data-act="progSetup">Start setup</button></div>${coachBlock()}`;
  const ci=checkinInfo(),g=goalInfo(),b=baseTargets(),C=2*Math.PI*40;
  const range=+(pget('erange')||30),ser=e.series.slice(-range);
  const ciCard=ci?`<div class="hero"><div class="row" style="justify-content:space-between"><div><div class="small" style="opacity:.8">Weekly check-in</div><div class="num" style="font-size:28px">${ci.due?'Ready now':ci.left===1?'Tomorrow':'In '+ci.left+' days'}</div><div class="small" style="opacity:.8">${esc(WD[parseDk(ci.next).getDay()])} ${esc(parseDk(ci.next).toLocaleDateString(undefined,{day:'numeric',month:'short'}))}</div></div>${ci.due||ci.early?`<button class="btn" style="color:var(--blue)" data-act="checkin">${ci.due?'Check in':'Check in early'}</button>`:''}</div></div>`:`<div class="card"><b>Manual program</b><div class="small mute">Your targets stay fixed. Switch to Coached or Collaborative to get weekly adjustments.</div></div>`;
  return`${topBar(fmtLong(today()))}<h1>Strategy</h1>
  ${ciCard}
  <h2>Goal</h2>
  <div class="card goalring"><svg viewBox="0 0 96 96"><circle cx="48" cy="48" r="40" fill="none" stroke="var(--card2)" stroke-width="10"/><circle cx="48" cy="48" r="40" fill="none" stroke="url(#gg)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-(g?g.pct:0)/100)}"/><defs><linearGradient id="gg"><stop offset="0" stop-color="#5aa9ff"/><stop offset="1" stop-color="#0a6cff"/></linearGradient></defs></svg>
   <div><div class="num" style="font-size:22px">${p.goal==='lose'?'Lose':p.goal==='gain'?'Gain':'Maintain'} ${p.goal==='maintain'?'around '+r1(p.target)+' kg':'to '+r1(p.target)+' kg'}</div>
   <div class="small mute">${p.goal==='maintain'?'Dynamic maintenance keeps your trend weight within about 0.5 kg.':`${r1(p.rate)} kg per week · started ${esc(fmtDay(p.start.date))} at ${r1(p.start.w)} kg`}</div>
   <div class="small" style="margin-top:4px">Trend now <b>${r1(curWeight())} kg</b>${g&&g.eta?` · ETA <b>${esc(parseDk(g.eta).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}))}</b>`:g&&g.done?' · <b>Goal reached</b>':''}</div></div></div>
  <h2>Program<small>${esc({coached:'Coached',collab:'Collaborative',manual:'Manual'}[p.style])}</small></h2>
  <div class="card"><div class="row" style="justify-content:space-between"><div><div class="num" style="font-size:30px">${fmt(b.kcal)} <span class="small mute">kcal / day</span></div><div class="small">${macroDots(b)}</div></div><button class="btn flat" data-act="progSetup">Edit</button></div>
   <div class="small mute" style="margin-top:8px">${p.style==='manual'?'Fixed targets you set.':`Diet: ${esc((DIETS.find(d=>d[0]===p.diet)||DIETS[0])[1])} · protein ${p.style==='collab'&&p.cp?r0(p.cp)+' g':r1(p.prot||2)+' g/kg'}`}${p.shift&&p.shift.days&&p.shift.days.length?` · high days ${esc(p.shift.days.map(d=>WD[d].slice(0,3)).join(', '))} +${p.shift.pct}%`:''}${p.steps?' · step adjustment on':''}</div>${dayTargets(today()).paused?'<div class="note">High days are paused: your other days would drop too low. Edit the program to choose fewer or smaller high days.</div>':''}</div>
  <h2>Expenditure<small>${seg('erange',[[14,'14d'],[30,'30d'],[90,'90d']],range)}</small></h2>
  <div class="card"><div class="num" style="font-size:30px">${fmt(e.E)} <span class="small mute">kcal / day</span></div>
   <div class="small mute">${e.held?esc(e.held)+'. ':''}Started from ${fmt(e.E0)} (${S.prog&&S.prog.initE?'your setup estimate':'a formula'}); moves as your intake and trend weight come in.</div>
   ${lineChart(ser.map(x=>x.E),ser.map(x=>x.k))}</div>
  <h2>Check-in history</h2>
  ${(p.hist||[]).length?`<div class="list">${p.hist.slice().reverse().slice(0,12).map(h=>`<div class="li nt"><span class="t">${esc(fmtDay(h.date))}</span><span class="k num">${fmt(h.kcal)} <small>kcal</small></span><span class="s">Expenditure ${fmt(h.E)} · trend ${h.trend!=null?r1(h.trend)+' kg':'—'}${h.kept?' · kept targets':''}</span></div>`).join('')}</div>`:'<div class="empty">Your weekly check-ins will be listed here.</div>'}
  ${coachBlock()}`;
};
function lineChart(vals,keys){
  const v=vals.filter(x=>x!=null);if(v.length<2)return'<div class="empty" style="margin-top:10px">Chart appears after a few days.</div>';
  const lo=Math.min(...v)-50,hi=Math.max(...v)+50,W=300,H=110,X=i=>i/(vals.length-1)*W,Y=x=>H-(x-lo)/(hi-lo)*H;
  const pts=vals.map((x,i)=>x==null?null:X(i)+','+Y(x)).filter(Boolean).join(' ');
  return`<svg class="svgc" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Expenditure over time"><polygon points="0,${H} ${pts} ${W},${H}" fill="var(--blue)" opacity=".1"/><polyline points="${pts}" fill="none" stroke="var(--blue)" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><div class="row small mute" style="justify-content:space-between"><span>${esc(fmtDay(keys[0]))}</span><span>${fmt(lo+50)}–${fmt(hi-50)} kcal</span><span>${esc(fmtDay(keys[keys.length-1]))}</span></div>`;
}
ACT.erange=b=>{pset('erange',+b.dataset.v);render()};

/* ----- program setup sheet ----- */
let PS=null;
ACT.progSetup=()=>{
  if(!ready())return;
  const p=S.prog,pr=S.prof||{},lw=weightsList().slice(-1)[0];
  PS={sex:pr.sex||'m',age:pr.age||'',h:pr.h||'',w:r1(curWeightOr(lw)),act:String(pr.act||'1.55'),
    style:p?p.style:'coached',goal:p?p.goal:'lose',rate:p?p.rate:0.5,target:p?p.target:'',diet:p?p.diet:'balanced',prot:p?p.prot:2.0,
    cp:p&&p.cp||'',fatPct:p&&p.fatPct||30,shiftDays:p&&p.shift?[...p.shift.days]:[],shiftPct:p&&p.shift?p.shift.pct:0,ciDay:p?p.ciDay:1,steps:p?!!p.steps:false,
    man:p&&p.man?{...p.man}:{kcal:S.goals.kcal,p:S.goals.p,c:S.goals.c,f:S.goals.f}};
  PS.w0=String(PS.w);PS.key0=psKey();sheet(progSheet);
};
const psKey=()=>JSON.stringify([PS.sex,+PS.age,+PS.h,String(PS.w),+PS.act,PS.style,PS.goal,+PS.rate,+PS.target,PS.diet,+PS.prot,+PS.cp||0,+PS.fatPct,PS.man].map(x=>x&&typeof x==='object'?Object.values(x).map(Number):x));
function curWeightOr(lw){const e=eng();return Object.keys(e.trend).length?curWeight():lw?lw.w:(S.prof.w||'')}
/* one set of checks for both the preview and the save */
function psCheck(){
  const er={},nb=(v,lo,hi)=>String(v??'').trim()!==''&&isFinite(+v)&&+v>=lo&&+v<=hi;
  if(!nb(PS.age,13,100))er.psAge='Enter an age from 13 to 100';
  if(!nb(PS.h,120,230))er.psH='Enter a height from 120 to 230 cm';
  if(!nb(PS.w,30,300))er.psW='Enter a weight from 30 to 300 kg';
  const blankT=String(PS.target??'').trim()==='',same=S.prog&&PS.key0===psKey();
  if(!(PS.goal==='maintain'&&blankT)&&!nb(PS.target,30,300))er.psT='Enter a weight from 30 to 300 kg';
  else if(!same&&!er.psW&&PS.goal==='lose'&&+PS.target>=+PS.w)er.psT='To lose weight, choose less than '+r1(PS.w)+' kg';
  else if(!same&&!er.psW&&PS.goal==='gain'&&+PS.target<=+PS.w)er.psT='To gain weight, choose more than '+r1(PS.w)+' kg';
  if(PS.style==='collab'&&String(PS.cp??'').trim()!==''&&!nb(PS.cp,30,400))er.psCp='Enter 30 to 400 g, or leave it blank';
  if(PS.style==='manual'){if(!nb(PS.man.kcal,1000,8000))er.psMkcal='Enter 1,000 to 8,000';for(const k of ['p','c','f'])if(!nb(PS.man[k],0,1200))er['psM'+k]='Enter 0 to 1,200'}
  return er;
}
function psPreview(){
  const er=psCheck();if(Object.keys(er).length)return{E:null,er};
  const w=+PS.w,prof={sex:PS.sex,age:+PS.age,h:+PS.h,w},e=eng(),measured=e.series.length>21&&!e.held?e.E:null;
  const E=measured||Math.round(bmr(prof)*+PS.act),same=S.prog&&PS.key0===psKey();
  const prog={goal:PS.goal,rate:+PS.rate,target:+PS.target||w,diet:PS.diet,prot:+PS.prot,style:PS.style,cp:+PS.cp,fatPct:+PS.fatPct,sex:PS.sex};
  const kcal=PS.style==='manual'?+PS.man.kcal:same?S.prog.kcal:coachedKcal(E,w,prog,null);
  const m=PS.style==='manual'?{p:+PS.man.p,c:+PS.man.c,f:+PS.man.f}:macrosFor(kcal,prog,w);
  const sh={days:PS.shiftDays,pct:+PS.shiftPct},low=lowLimit(PS.style,PS.sex);
  if(!weekOk(kcal,sh,low))er.shift=`Your other days would drop to ${fmt(Math.min(...weekKcal(kcal,sh)))} kcal, below the ${fmt(low)} minimum. Choose fewer high days or a smaller extra.`;
  let eta=null;if(PS.goal!=='maintain'&&!goalMet(prog,w))eta=addDays(today(),Math.round(Math.abs(prog.target-w)/(+PS.rate||0.5)*7));
  return{E,measured:!!measured,kcal,m,eta,er};
}
function progSheet(){let h=progHTML();if(PS.tried){const er=psPreview().er;for(const id in er)if(id!=='shift')h=h.replace(new RegExp('(<input id="'+id+'"[^>]*)>'),'$1 aria-invalid="true"><div class="ferr">'+esc(er[id])+'</div>')}return h}
function progHTML(){
  const pv=psPreview(),rates=RATES[PS.goal]||[];
  return`${shead('Your program')}
  <div class="card" style="margin-bottom:12px"><div class="w-title">About you</div>
   <div class="grid2"><div><label>Sex</label>${seg('ps',[['m','Male'],['f','Female']],PS.sex,'full').replace(/data-act="ps"/g,'data-act="ps" data-k="sex"')}</div><div><label for="psAge">Age</label><input id="psAge" data-ps="age" type="number" inputmode="numeric" value="${esc(PS.age)}"></div>
   <div><label for="psH">Height (cm)</label><input id="psH" data-ps="h" type="number" inputmode="numeric" value="${esc(PS.h)}"></div><div><label for="psW">Weight (kg)</label><input id="psW" data-ps="w" type="number" inputmode="decimal" value="${esc(PS.w)}"></div></div>
   <label style="margin-top:10px">Activity outside the gym</label>${seg('ps',ACTS,PS.act,'full').replace(/data-act="ps"/g,'data-act="ps" data-k="act"')}</div>
  <div class="card" style="margin-bottom:12px"><div class="w-title">Goal</div>
   ${seg('ps',[['lose','Lose'],['maintain','Maintain'],['gain','Gain']],PS.goal,'full').replace(/data-act="ps"/g,'data-act="ps" data-k="goal"')}
   <div class="grid2" style="margin-top:10px"><div><label for="psT">${PS.goal==='maintain'?'Weight to hold (kg)':'Target weight (kg)'}</label><input id="psT" data-ps="target" type="number" inputmode="decimal" value="${esc(PS.target)}"></div>
   ${PS.goal!=='maintain'?`<div><label>Rate (kg per week)</label>${seg('ps',rates.map(r=>[r,String(r)]),PS.rate,'full').replace(/data-act="ps"/g,'data-act="ps" data-k="rate"')}</div>`:'<div class="small mute" style="align-self:end">Calories follow your expenditure and nudge you back if your trend drifts.</div>'}</div></div>
  <div class="card" style="margin-bottom:12px"><div class="w-title">Program style</div>
   ${seg('ps',[['coached','Coached'],['collab','Collaborative'],['manual','Manual']],PS.style,'full').replace(/data-act="ps"/g,'data-act="ps" data-k="style"')}
   <div class="small mute" style="margin-top:8px">${{coached:'Full autopilot: calories and macros update at every weekly check-in.',collab:'The coach sets your weekly calories; you choose protein, fat share and high days.',manual:'Fixed targets you type. No check-ins.'}[PS.style]}</div>
   ${PS.style==='coached'?`<label style="margin-top:12px">Diet style</label>${seg('ps',DIETS.map(d=>[d[0],d[1]]),PS.diet,'full').replace(/data-act="ps"/g,'data-act="ps" data-k="diet"')}<label style="margin-top:10px">Protein</label>${seg('ps',PROT.map(([v,l])=>[v,l+' '+v]),PS.prot,'full').replace(/data-act="ps"/g,'data-act="ps" data-k="prot"')}`:''}
   ${PS.style==='collab'?`<div class="grid2" style="margin-top:12px"><div><label for="psCp">Protein (g / day)</label><input id="psCp" data-ps="cp" type="number" inputmode="numeric" value="${esc(PS.cp)}" placeholder="${r0(2*(+PS.w||75))}"></div><div><label>Fat share</label>${seg('ps',[[20,'20%'],[30,'30%'],[40,'40%']],PS.fatPct,'full').replace(/data-act="ps"/g,'data-act="ps" data-k="fatPct"')}</div></div>`:''}
   ${PS.style==='manual'?`<div class="grid2" style="margin-top:12px">${[['kcal','Calories'],['p','Protein (g)'],['c','Carbs (g)'],['f','Fat (g)']].map(([k,l])=>`<div><label for="psM${k}">${l}</label><input id="psM${k}" data-psm="${k}" type="number" inputmode="numeric" value="${esc(PS.man[k])}"></div>`).join('')}</div>`:''}
  </div>
  <div class="card" style="margin-bottom:12px"><div class="w-title">Calorie shifting (optional)</div>
   <div class="small mute" style="margin-bottom:8px">Eat more on chosen days, a bit less on the rest; the weekly total stays the same.</div>
   <div class="chips" style="flex-wrap:wrap">${[1,2,3,4,5,6,0].map(d=>`<button class="chip${PS.shiftDays.includes(d)?' on':''}" data-act="psDay" data-v="${d}">${WD[d].slice(0,3)}</button>`).join('')}</div>
   <label style="margin-top:8px">Extra on high days</label>${seg('ps',[[0,'Off'],[10,'+10%'],[15,'+15%'],[20,'+20%'],[25,'+25%']],PS.shiftPct,'full').replace(/data-act="ps"/g,'data-act="ps" data-k="shiftPct"')}${pv.er.shift?`<div class="ferr">${esc(pv.er.shift)}</div>`:''}</div>
  ${S.prog&&PS.style!=='manual'?`<label class="check" style="margin:0 4px 14px"><input type="checkbox" id="psRestart" ${PS.restart?'checked':''}> Restart from today: progress and check-ins begin again. Leave off to just edit the plan.</label>`:''}
  ${PS.style!=='manual'?`<div class="card" style="margin-bottom:12px"><div class="w-title">Check-in day</div>${seg('ps',[1,2,3,4,5,6,0].map(d=>[d,WD[d].slice(0,3)]),PS.ciDay,'full').replace(/data-act="ps"/g,'data-act="ps" data-k="ciDay"')}
   <label class="check"><input type="checkbox" id="psSteps" ${PS.steps?'checked':''}> Step adjustment: when you log more steps than usual, that day’s calories go up (and down on quiet days)</label></div>`:''}
  <div class="hero">${pv.E?`<div class="small" style="opacity:.85">${pv.measured?'Your measured expenditure':'Starting estimate'}: ${fmt(pv.E)} kcal</div><div class="num" style="font-size:34px">${fmt(pv.kcal)} kcal / day</div><div class="small" style="opacity:.9">${r0(pv.m.p)} g protein · ${r0(pv.m.c)} g carbs · ${r0(pv.m.f)} g fat${pv.eta?` · ETA ${esc(parseDk(pv.eta).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}))}`:''}</div>`:'<div>Complete the fields above to see your targets.</div>'}</div>
  <div class="act"><button class="btn flat" data-act="close">Cancel</button><button class="pri" data-act="psSave">Save program</button></div>`;
}
ACT.ps=b=>{const k=b.dataset.k;let v=b.dataset.v;if(['rate','prot','fatPct','shiftPct','ciDay'].includes(k))v=+v;PS[k]=v;if(k==='goal')PS.rate=PS.goal==='gain'?0.25:0.5;drawSheet(true)};
ACT.psDay=b=>{const d=+b.dataset.v;PS.shiftDays=PS.shiftDays.includes(d)?PS.shiftDays.filter(x=>x!==d):[...PS.shiftDays,d];drawSheet(true)};
ACT.psSave=()=>{
  const pv=psPreview(),bad=Object.keys(pv.er);
  if(bad.length){PS.tried=true;drawSheet();const el=$('#panel .ferr');if(el)el.scrollIntoView({block:'center'});toast('Nothing saved yet. Check the marked field'+(bad.length>1?'s':''));return}
  const w=+PS.w,old=S.prog,fresh=!old||PS.restart;
  S.prof={sex:PS.sex,age:+PS.age,h:+PS.h,w:String(PS.w)===PS.w0&&+S.prof.w>=30?+S.prof.w:w,act:+PS.act};
  S.prog={style:PS.style,goal:PS.goal,rate:+PS.rate,target:+PS.target||w,diet:PS.diet,prot:+PS.prot,cp:+PS.cp||null,fatPct:+PS.fatPct,
    shift:{days:PS.shiftDays,pct:+PS.shiftPct},ciDay:+PS.ciDay,steps:!!PS.steps,man:{kcal:+PS.man.kcal,p:+PS.man.p,c:+PS.man.c,f:+PS.man.f},
    kcal:pv.kcal,initE:old&&old.initE?old.initE:pv.E,start:fresh?{date:today(),w}:old.start,last:fresh?today():old.last,hist:old&&old.hist?old.hist:[]};
  const t=dayTargets(today());S.goals={...S.goals,kcal:t.kcal,p:t.p,c:t.c,f:t.f};
  saveTodayTarget();persist('settings');closeSheet();render();toast('Program saved');
};
/* keep today's recorded target in step with a plan change */
function saveTodayTarget(){if(S.days[today()])persist('d-'+today())}
INPUTS.push(e=>{const t=e.target;if(!PS)return false;
  if(t.dataset.ps){PS[t.dataset.ps]=t.value;refreshPreview();return true}
  if(t.dataset.psm){PS.man[t.dataset.psm]=t.value;refreshPreview();return true}
  if(t.id==='psRestart'){PS.restart=t.checked;return true}
  if(t.id==='psSteps'){PS.steps=t.checked;return true}return false});
let pvT;function refreshPreview(){clearTimeout(pvT);pvT=setTimeout(()=>{if(SH.length&&SH[SH.length-1]===progSheet)drawSheet(true)},500)}

/* ----- check-in sheet ----- */
ACT.checkin=()=>{if(!ready())return;const c=checkinCalc();sheet(()=>{
  const p=S.prog,g=goalInfo(),d=c.neu.kcal-c.old.kcal;
  return`${shead('Weekly check-in')}
  <div class="stats" style="margin-top:0"><div><b class="num">${fmt(c.E)}</b><span>expenditure${c.prevE?` (${c.E-c.prevE>=0?'+':''}${fmt(c.E-c.prevE)})`:''}</span></div><div><b class="num">${c.tNow!=null?r1(c.tNow):'—'}</b><span>trend kg${c.rate!=null?` (${c.rate>=0?'+':''}${r1(c.rate)} this week)`:''}</span></div><div><b class="num">${c.avgIn?fmt(c.avgIn):'—'}</b><span>avg intake · ${c.logged}/7 days</span></div></div>
  ${c.held?`<div class="note">${esc(c.held)} — expenditure is held at its last value, so this check-in changes little.</div>`:''}
  <div class="card" style="margin-top:12px"><div class="w-title">New daily targets</div>
   <div class="num" style="font-size:34px">${fmt(c.neu.kcal)} kcal <span class="small mute">${d===0?'no change':(d>0?'+':'')+fmt(d)+' from '+fmt(c.old.kcal)}</span></div>
   ${p.style==='coached'?`<div class="small">${r0(c.neu.p)} g protein · ${r0(c.neu.c)} g carbs · ${r0(c.neu.f)} g fat</div>`:'<div class="small mute">Collaborative: your own protein, fat share and high days apply on top.</div>'}
   <div class="small mute" style="margin-top:8px">${p.goal==='maintain'?'Aimed at holding your trend weight.':`Aimed at ${p.goal==='lose'?'losing':'gaining'} ${r1(p.rate)} kg a week.`} Whether you hit last week’s targets doesn’t matter — only what you ate and how your weight moved.</div></div>
  ${g&&g.done?'<div class="note" style="color:var(--ink)"><b>You’ve reached your goal.</b> Calories now hold this weight instead of changing it further. Set a maintain goal when you’re ready.</div>':''}
  <div class="act"><button class="btn flat" data-act="ciKeep">Keep current</button><button class="pri" data-act="ciAccept">Accept</button></div>`})};
function ciDone(kept){
  const c=checkinCalc(),p=S.prog;
  if(!kept)p.kcal=c.neu.kcal;
  p.hist=[...(p.hist||[]),{date:today(),E:c.E,trend:c.tNow!=null?r1(c.tNow):null,kcal:p.kcal,kept:!!kept}].slice(-60);
  p.last=today();const t=dayTargets(today());S.goals={...S.goals,kcal:t.kcal,p:t.p,c:t.c,f:t.f};
  saveTodayTarget();persist('settings');closeSheet();render();toast(kept?'Targets kept':'New targets set: '+fmt(p.kcal)+' kcal');
}
ACT.ciAccept=()=>ciDone(false);ACT.ciKeep=()=>ciDone(true);

/* ----- coach chat ----- */
let chat=[],chatBusy=false,conv=0;               // conv changes when a conversation ends, so late replies are ignored
const SUGG=['What should I eat for the rest of today?','What should I train today?','Review my last 7 days','Why did my calories change?'];
function coachBlock(){
  if(ai!=='ok')return`<h2>Ask the coach</h2><div class="note">${ai==='checking'?'Connecting…':ALONE?'The coach uses the same free Google key as photo recognition.<br><button class="ghost" style="padding:0" data-act="aiSetup">Turn it on</button>':'The coach works when this page is open in Claude while you’re signed in.'}</div>`;
  return`<h2 id="coachH">Ask the coach</h2><div id="chat">${chat.map(m=>`<div class="msg ${m.role==='user'?'u':'a'}">${esc(m.text)}</div>`).join('')}</div>
  ${chat.length?'':`<div class="chips" style="flex-wrap:wrap">${SUGG.map(s=>`<button class="chip" data-act="ask" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>`}
  <form class="row" id="askForm" style="margin-top:8px"><input id="askIn" class="grow" placeholder="Ask in English, French or Darija…" autocomplete="off" aria-label="Message to coach"><button class="pri" ${chatBusy?'disabled':''}>Send</button></form>
  ${chat.length?'<button class="ghost" data-act="clearChat">New conversation</button>':''}`;
}
function coachData(){
  const t=today(),e=eng(),d7=[...Array(7)].map((_,i)=>addDays(t,i-6)),tt=dayTotals(t);
  return JSON.stringify({now:new Date().toLocaleString(),program:S.prog?{style:S.prog.style,goal:S.prog.goal,rateKgWeek:S.prog.rate,targetKg:S.prog.target}:null,
    expenditureKcal:e.E,expenditureNote:e.held||null,targetsToday:dayTargets(t),trendWeightKg:r1(curWeight()),
    today:{kcal:r0(tt.kcal),protein:r0(tt.p),carbs:r0(tt.c),fat:r0(tt.f),meals:getDay(t).meals.map(m=>m.name)},
    last7days:d7.map(k=>({date:k,kcal:intakeOf(k),weight:getDay(k).weight})),
    recentWorkouts:allWorkouts().slice(0,6).map(w=>({date:dk(w.start),name:w.name,exercises:w.ex.map(x=>x.n+': '+x.sets.filter(s=>s.t!=='W').map(s=>s.w+'×'+s.r).join(', '))})),
    nextProgramDay:S.tprog?S.tprog.days[S.tprog.next%S.tprog.days.length].name:null,
    muscleFatigue:Object.fromEntries(Object.entries(recovery()).filter(([,v])=>v>.05).map(([k,v])=>[MUS[k],Math.round(v*100)+'%']))});
}
async function askCoach(q){
  if(!q||chatBusy)return;if(!SM){toast('The coach isn’t turned on');return}
  chat.push({role:'user',text:q});chat.push({role:'assistant',text:'…'});chatBusy=true;render();$('#askForm')?.scrollIntoView({block:'center'});
  const msgs=chat.slice(0,-1).map((m,i)=>({role:m.role,content:i===0?`You are a concise, practical nutrition and strength coach inside the user's tracker app, which works like an adaptive macro coach: expenditure is measured from intake and trend weight, and targets change at weekly check-ins. Never shame missed targets. Use the data below for specific numbers. Reply in the user's language (English, French or Moroccan Darija), in plain text: a few short lines or a tight list, no markdown headings or asterisks. You are not a doctor; for pain or medical questions suggest seeing one.\n\nDATA:\n${coachData()}\n\nQUESTION: ${m.text}`:m.text}));
  const mine=++conv,msg=chat[chat.length-1],live=()=>mine===conv;
  try{const r=await SM(msgs,{cache:false,...(aborter?{signal:aborter.signal}:{}),onText:({text})=>{if(!live())return;msg.text=text;const ns=document.querySelectorAll('#chat .msg');if(ns.length)ns[ns.length-1].textContent=text}});if(live())msg.text=r.text}
  catch(e){if(live())msg.text=(e&&e.text)||aiErr(e)}
  finally{if(live()){chatBusy=false;pset('chat',chat.slice(-20));if(tab==='strategy')refresh()}}
}
ACT.ask=b=>askCoach(b.dataset.q);
ACT.clearChat=()=>{conv++;chatBusy=false;chat=[];pset('chat',null);render()};
SUBMITS.askForm=()=>{const i=$('#askIn');const q=i.value.trim();i.value='';i.blur();askCoach(q)};
