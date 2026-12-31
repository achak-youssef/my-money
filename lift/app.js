/* ===== app: Dashboard, More, shortcuts, events, boot ===== */
let ringMode='left',ebMode='exp';
function loadPrefs(){ringMode=pget('ring')||'left';ebMode=pget('eb')||'exp';restLen=clamp(Math.round(+pget('rest'))||90,15,600)}
/* everything a person has open, loaded together when their log opens */
function loadPerson(){conv++;chatBusy=false;chat=pget('chat')||[];draft=pget('draft')||null;finishing=false;draftWarned=false;restEnd=0;PS=null;TP=null;GE=null;RS=null;RELOG=[];CD=null;CR=null;HAVE=[];IDEAS=null;loadPrefs()}
const METRICS=[['waist','Waist','cm'],['chest','Chest','cm'],['arm','Arm','cm'],['thigh','Thigh','cm'],['hips','Hips','cm'],['neck','Neck','cm'],['bf','Body fat','%']];

const backupDue=()=>tab==='dash'&&Object.keys(S.days).length>2&&Date.now()-(pget('lastBackup')||0)>7*864e5;
function render(){
  document.body.classList.toggle('gate',!ME);
  if(!ME){$('#view').innerHTML='<div class="wrap" style="padding-top:24px">'+(GATE?gateView():'<h1>Lift and Fuel</h1><div class="loading"><div class="spin"></div>Opening your log</div>')+'</div>';return}
  document.querySelectorAll('.tabs [data-tab]').forEach(b=>{b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false');const d=b.querySelector('.dotb');if(d)d.remove()});
  const ci=mode==='ready'&&checkinInfo();if(ci&&ci.due){const sb=document.querySelector('.tabs [data-tab=strategy]');sb.insertAdjacentHTML('beforeend','<span class="dotb"></span>')}
  if(mode==='loading'){$('#view').innerHTML='<div class="wrap"><div class="top"><span class="date">'+esc(fmtLong(today()))+'</span></div><h1>Loading…</h1><div class="loading"><div class="spin"></div>Opening your log</div></div>';return}
  $('#view').innerHTML='<div class="wrap">'+(ALONE&&backupDue()?'<div class="card" style="margin:0 0 10px;display:flex;gap:10px;align-items:center"><span class="small" style="flex:1">'+(pget('lastBackup')?'Your last backup is over a week old.':'You have no backup yet.')+'</span><button class="btn flat" data-act="backup">Back up</button></div>':'')+(offlineNote?'<div class="note" style="margin:0 0 8px;color:var(--ink)">Your synced log hasn’t loaded, so older days are missing here for now. Anything you add is kept and merged in when it does.</div>':'')+VIEW[tab]()+'</div>';
  tick();settleView();
}
ACT.add=()=>{if(!ready())return;sheet(addSheet)};
function addSheet(){const q=(a,i,l,x='')=>`<button data-act="${a}" ${x}>${ICON[i]}${l}</button>`;
  const cam=canPhoto||ALONE?[[canPhoto?'mealCam':'aiSetup','Snap a meal'],['machineCam','Snap a machine']]:[[ai==='ok'?'describe':'manual',ai==='ok'?'Describe a meal':'Add a meal'],['pickEx','Log an exercise']];
  if(draft||tab==='train')cam.reverse();
  return`${shead(day===today()?'Log':'Log for '+fmtDay(day))}<div class="addbig">${cam.map(([a,l])=>`<button class="pri" data-act="${a}">${/machine|pick/.test(a)?ICON.db:ICON.cam}${l}</button>`).join('')}</div>
  <h2>Food</h2><div class="quick" style="grid-template-columns:repeat(3,minmax(0,1fr))">${q('search','search','Search')}${canPhoto?q('barcode','bar','Barcode')+q('labelCam','label','Label')+q('mealLib','img','From photos'):''}${ai==='ok'?q('describe','pen','Describe'):''}${q('manual','plus','Quick add')}${q('goCook','flame','What to cook')}</div>
  <h2>Body and training</h2><div class="quick" style="grid-template-columns:repeat(3,minmax(0,1fr))">${q('logWeight','scale','Weigh in')}${q('pickEx','list','Exercise')}${q('coach','chat','Ask coach')}</div>`}
ACT.coach=()=>{closeSheet();tab='strategy';render();$('#coachH')?.scrollIntoView();$('#askIn')?.focus({preventScroll:true})};
ACT.toToday=()=>{day=today();render()};

/* ----- Dashboard ----- */
VIEW.dash=function(){
  const k=day,tg=targetsFor(k),t=dayTotals(k),e=eng(),C=2*Math.PI*50,left=tg.kcal-t.kcal,pct=Math.min(1,t.kcal/(tg.kcal||1));
  const wk=monday(k),wdays=[...Array(7)].map((_,i)=>addDays(wk,i)),wv=wdays.map(d=>({d,i:dayTotals(d).kcal,tg:(savedTarget(d)||{}).kcal||0})),mx=Math.max(...wv.map(x=>Math.max(x.i,x.tg)))*1.1||1;
  const hm=(n,v,g)=>`<div class="hmac"><div class="lab"><span>${n}</span><span>${r0(v)} / ${r0(g)} g</span></div><div class="hbar"><i style="width:${Math.min(100,v/(g||1)*100)}%"></i></div></div>`;
  const ci=checkinInfo(),g=goalInfo(),tr=e.trend,trK=Object.keys(tr).slice(-30),trV=trK.map(x=>tr[x]);
  const wkAgo=trendAt(addDays(today(),-7)),trNow=trV.length?trV[trV.length-1]:null;
  const eSer=e.series.slice(-30).map(x=>x.E),e7=e.series.length>7?e.E-e.series[e.series.length-8].E:0;
  const tp=S.tprog,nd=tp?tp.days[tp.next%tp.days.length]:null,wkW=allWorkouts().filter(w=>dk(w.start)>=monday(today())).length;
  const dd=getDay(k);
  return`${topBar(fmtLong(k))}
  <h1>Dashboard</h1>${todayPill()}
  <div class="hero">
   <div class="row" style="justify-content:space-between;margin-bottom:12px"><b>Nutrition & targets</b><span class="small">${k===today()?'Today':esc(fmtDay(k))+(tg.old?' · current plan shown':'')}</span></div>
   <div class="hring"><button class="ring" data-act="ringMode" aria-label="Switch between remaining and eaten"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="12"/><circle cx="60" cy="60" r="50" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct)}"/></svg>
    <span class="mid"><span class="num big">${fmt(ringMode==='left'?Math.abs(left):t.kcal)}</span><small>${ringMode==='left'?(left>=0?'kcal remaining':'kcal above target'):'kcal eaten'}</small><small>of ${fmt(tg.kcal)}</small></span></button>
    <div>${hm('Protein',t.p,tg.p)}${hm('Carbs',t.c,tg.c)}${hm('Fat',t.f,tg.f)}</div></div>
   <div class="hweek">${wv.map(x=>`<button class="${x.d===k?'sel':''}" data-act="pickDay" data-k="${x.d}" ${x.d>today()?'disabled':''} aria-label="${esc(fmtDay(x.d))}"><span class="col">${x.tg?`<em style="bottom:${x.tg/mx*100}%"></em>`:''}<i style="height:${x.i/mx*100}%"></i></span>${esc(parseDk(x.d).toLocaleDateString(undefined,{weekday:'narrow'}))}</button>`).join('')}</div>
  </div>
  ${k===today()?cookCard(cookK()):''}
  ${ci&&(ci.due||ci.early)?`<div class="card row" style="margin-top:12px"><div class="grow"><b>${ci.due?'Your weekly check-in is ready':'Check-in available early'}</b><div class="small mute">New targets from your latest expenditure and trend.</div></div><button class="pri" data-act="checkin">Check in</button></div>`:''}
  ${!S.prog?`<div class="card row" style="margin-top:12px"><div class="grow"><b>Turn on coaching</b><div class="small mute">Weekly adjusted calories from your real expenditure.</div></div><button class="pri" data-act="progSetup">Set up</button></div>`:''}
  <div class="grid2" style="margin-top:12px">
   <button class="card" style="text-align:left" data-act="goTab" data-v="strategy"><div class="w-title">${ICON.flame.replace('class="i"','class="i" style="width:16px;height:16px;color:var(--blue)"')} Expenditure</div><div class="num w-big">${fmt(e.E)}</div><div class="w-sub">kcal/day · ${e.held?'paused':(e7>=0?'+':'')+fmt(e7)+' this week'}</div>${spark(eSer)}</button>
   <button class="card" style="text-align:left" data-act="logWeight"><div class="w-title">${ICON.scale.replace('class="i"','class="i" style="width:16px;height:16px;color:var(--blue)"')} Weight trend</div><div class="num w-big">${trNow!=null?r1(trNow):'—'}<small class="mute" style="font-size:14px"> kg</small></div><div class="w-sub">${trNow!=null&&wkAgo!=null?(trNow-wkAgo>=0?'+':'')+r1(trNow-wkAgo)+' kg / week':'Tap to weigh in'}${dd.weight!=null?' · '+r1(dd.weight)+' today':''}</div>${spark(trV)}</button>
   <button class="card" style="text-align:left" data-act="goTab" data-v="strategy"><div class="w-title">Goal</div>${g?`<div class="num w-big">${r0(g.pct)}%</div><div class="w-sub">${g.done?'Reached':g.eta?'ETA '+esc(parseDk(g.eta).toLocaleDateString(undefined,{day:'numeric',month:'short'})):S.prog.goal==='maintain'?'Maintaining':''}</div><div class="bar" style="margin-top:12px"><i style="width:${g.pct}%;background:linear-gradient(90deg,#5aa9ff,#0a6cff)"></i></div>`:'<div class="w-sub">Set a goal in Strategy</div>'}${ci?`<div class="w-sub" style="margin-top:8px">Check-in ${ci.due?'ready':ci.left===1?'tomorrow':'in '+ci.left+' days'}</div>`:''}</button>
   <button class="card" style="text-align:left" data-act="goTab" data-v="train"><div class="w-title">${ICON.db.replace('class="i"','class="i" style="width:16px;height:16px;color:var(--blue)"')} Training</div><div class="num w-big">${wkW}</div><div class="w-sub">workouts this week</div><div class="w-sub" style="margin-top:8px">${draft?'<b style="color:var(--blue)">Session in progress</b>':nd?'Up next: <b style="color:var(--ink)">'+esc(nd.name)+'</b>':'No program yet'}</div></button>
  </div>
  <h2>Energy balance<small>${seg('ebMode',[['exp','Burn'],['tgt','Target']],ebMode)}</small></h2>
  <div class="card">${energyChart()}</div>
  <h2>${k===today()?'Today’s habits':'Habits'}</h2>
  <div class="card">
   <div class="row"><span class="grow"><b>Steps</b><div class="small mute">${S.prog&&S.prog.steps?'Feeds your step adjustment':'Optional'}</div></span><input id="stepsIn" type="number" inputmode="numeric" style="width:120px" value="${dd.steps!=null?esc(dd.steps):''}" placeholder="0" aria-label="Steps today"><button class="btn flat" data-act="saveSteps">Save</button></div>
   ${S.habits.map(h=>`<label class="check" style="border-top:1px solid var(--line);padding-top:10px"><input type="checkbox" data-habit="${esc(h.id)}" ${dd.habits[h.id]?'checked':''}> ${esc(h.name)}<span class="small mute" style="margin-left:auto">${habitStreak(h.id)} day streak</span></label>`).join('')}
   <button class="ghost" style="padding:0;margin-top:6px" data-act="habits">${S.habits.length?'Manage habits':'+ Add habits'}</button>
  </div>`;
};
function energyChart(){
  const e=eng(),em=Object.fromEntries(e.series.map(x=>[x.k,x.E])),ks=[...Array(30)].map((_,i)=>addDays(today(),i-29));
  const ins=ks.map(intakeOf),ref=ks.map(k=>ebMode==='exp'?em[k]:(savedTarget(k)||{}).kcal);
  const v=[...ins.filter(x=>x!=null),...ref.filter(x=>x!=null)];if(!v.length)return'<div class="empty">Log food for a few days to see intake against your burn.</div>';
  const mx=Math.max(...v)*1.1,W=300,H=120,bw=W/30;
  const pts=ref.map((r,i)=>r==null?null:(i*bw+bw/2)+','+(H-r/mx*H)).filter(Boolean).join(' ');
  const li=ins.filter(x=>x!=null),diff=avg(li)-avg(ref.filter((r,i)=>ins[i]!=null&&r!=null));
  return`<svg class="svgc" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Daily intake against ${ebMode==='exp'?'expenditure':'targets'}">${ins.map((x,i)=>x==null?'':`<rect x="${i*bw+1}" y="${H-x/mx*H}" width="${bw-2}" height="${x/mx*H}" rx="2" fill="url(#ebg)"/>`).join('')}<defs><linearGradient id="ebg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa9ff"/><stop offset="1" stop-color="#0a6cff"/></linearGradient></defs><polyline points="${pts}" fill="none" stroke="var(--f)" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>
  <div class="row small mute" style="justify-content:space-between;margin-top:6px"><span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:#0a6cff"></i> intake</span><span><i style="display:inline-block;width:12px;height:2px;background:var(--f);vertical-align:3px"></i> ${ebMode==='exp'?'expenditure':'target'}</span><span>avg ${li.length?(diff>=0?'+':'')+fmt(diff)+' kcal/day':'—'}</span></div>${ebMode==='tgt'&&ref.some((r,i)=>r==null&&ins[i]!=null)?'<div class="small mute">Targets weren’t recorded on some earlier days, so those are left blank.</div>':''}`;
}
const habitStreak=id=>{let k=today(),n=0;if(!getDay(k).habits[id])k=addDays(k,-1);while(getDay(k).habits[id]){n++;k=addDays(k,-1)}return n};
ACT.ringMode=()=>{ringMode=ringMode==='left'?'eaten':'left';pset('ring',ringMode);render()};
ACT.ebMode=b=>{ebMode=b.dataset.v;pset('eb',ebMode);render()};
ACT.goTab=b=>{tab=b.dataset.v;render();$('#view').scrollTop=0};
ACT.goMore=()=>{tab='more';render();$('#view').scrollTop=0};
ACT.saveSteps=()=>{if(!ready())return;const v=$('#stepsIn').value,d=dayDoc(day);d.steps=v===''?null:Math.max(0,Math.round(+v));persist('d-'+day);$('#stepsIn').blur();render();toast('Steps saved')};
INPUTS.push(e=>{const id=e.target.dataset&&e.target.dataset.habit;if(!id||e.type!=='change')return false;const d=dayDoc(day);d.habits=d.habits||{};if(e.target.checked)d.habits[id]=1;else delete d.habits[id];persist('d-'+day);return true});
ACT.logWeight=()=>{if(!ready())return;const d=getDay(day),last=weightsList().filter(x=>x.k<=day).pop();sheet(()=>`${shead('Weigh-in')}<div class="small mute" style="margin-bottom:8px">Weigh in most mornings, after the bathroom, before eating. The trend smooths out water swings.</div>
  <div class="grid2"><div class="g" data-u="kg"><input id="wIn" type="number" inputmode="decimal" step="0.1" value="${d.weight!=null?esc(d.weight):''}" placeholder="${last?esc(r1(last.w)):''}" style="font-size:24px;font-weight:700" aria-label="Weight in kg"></div><input id="wDay" type="date" value="${esc(day)}" max="${today()}" aria-label="Date"></div>
  <div class="act">${d.weight!=null?'<button class="btn flat danger" data-act="wClear">Clear</button>':''}<button class="pri" data-act="wSave">Save</button></div>`);setTimeout(()=>$('#wIn')?.focus(),60)};
ACT.wSave=()=>{const v=parseFloat($('#wIn').value),k=$('#wDay').value||day;if(!(v>20&&v<400)){toast('Enter your weight in kg');return}dayDoc(k).weight=r1(v);persist('d-'+k);closeSheet();render();toast('Weight saved: '+r1(v)+' kg')};
ACT.wClear=()=>{const k=$('#wDay').value||day;dayDoc(k).weight=null;persist('d-'+k);closeSheet();render()};

/* ----- More ----- */
VIEW.more=function(){
  const t=parseDk(today()),first=new Date(t.getFullYear(),t.getMonth(),1),pad0=(first.getDay()+6)%7,dim=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();
  const cal=['M','T','W','T','F','S','S'].map(x=>`<span>${x}</span>`).join('')+[...Array(pad0)].map(()=>'<i></i>').join('')+[...Array(dim)].map((_,i)=>{const k=dk(new Date(t.getFullYear(),t.getMonth(),i+1)),d=getDay(k);return`<div class="${d.meals.length?'f':''}"${k===today()?' style="outline:2px solid var(--blue)"':''}><span>${i+1}</span><span>${d.workouts.length?'<i style="background:var(--blue)"></i>':''}${d.weight!=null?'<i style="background:var(--f)"></i>':''}${Object.keys(d.habits).length?'<i style="background:var(--ok)"></i>':''}</span></div>`}).join('');
  const lastM=k=>{const ks=Object.keys(S.days).filter(d=>(S.days[d].metrics||{})[k]!=null).sort();return ks.map(d=>({d,v:+S.days[d].metrics[k]}))};
  const photos=Object.keys(S.days).sort().reverse().flatMap(k=>(S.days[k].photos||[]).map(p=>({...p,k}))).slice(0,12);
  return`<div class="top"><button class="ghost" style="padding:0" data-act="goTab" data-v="dash">‹ Dashboard</button>${syncBtn()}</div><h1>More</h1>
  <div class="list">
   <button class="li" data-act="people"><span class="th tile" style="--tc:#0a7aff">${ICON.people}</span><span class="t">People</span><span class="k chev" aria-hidden="true"></span><span class="s">${esc(ME.name)}’s log is open · ${esc(syncText())}</span></button>
   <button class="li" data-act="backup"><span class="th tile" style="--tc:#1f9d55">${ICON.save}</span><span class="t">Backup and restore</span><span class="k chev" aria-hidden="true"></span><span class="s">${pget('lastBackup')?'Last backup '+esc(fmtDay(dk(pget('lastBackup')))):'No backup made yet'}</span></button>
   ${ALONE?`<button class="li" data-act="aiSetup"><span class="th tile" style="--tc:#5856d6">${ICON.cam}</span><span class="t">Photo recognition</span><span class="k chev" aria-hidden="true"></span><span class="s">${ai==='ok'?'On':'Off. Uses a free Google key'}</span></button>`:''}
   <button class="li" data-act="progSetup"><span class="th tile" style="--tc:#e0533d">${ICON.target}</span><span class="t">Nutrition program</span><span class="k chev" aria-hidden="true"></span><span class="s">${S.prog?esc({coached:'Coached',collab:'Collaborative',manual:'Manual'}[S.prog.style])+' · '+fmt(baseTargets().kcal)+' kcal':'Not set up'}</span></button>
   <button class="li" data-act="progGen"><span class="th tile" style="--tc:#0a7aff">${ICON.db}</span><span class="t">Training program</span><span class="k chev" aria-hidden="true"></span><span class="s">${S.tprog?esc(S.tprog.name):'Not built yet'}</span></button>
   <button class="li" data-act="gyms"><span class="th tile" style="--tc:#d97706">${ICON.pin}</span><span class="t">Gyms & equipment</span><span class="k chev" aria-hidden="true"></span><span class="s">Now at ${esc(gym().name)}</span></button>
   <button class="li" data-act="recipes"><span class="th tile" style="--tc:#0a96a8">${ICON.book}</span><span class="t">Recipes</span><span class="k chev" aria-hidden="true"></span><span class="s">${S.recipes.length} saved</span></button>
   <button class="li" data-act="habits"><span class="th tile" style="--tc:#1f9d55">${ICON.check}</span><span class="t">Habits</span><span class="k chev" aria-hidden="true"></span><span class="s">${S.habits.length} tracked</span></button>
   <button class="li" data-act="credits"><span class="th tile" style="--tc:#8a6d3b">${ICON.cam}</span><span class="t">Photo credits</span><span class="k chev" aria-hidden="true"></span><span class="s">Who took the food photos</span></button>
  </div>
  <h2>Body measurements<small><button class="ghost" style="min-height:30px" data-act="logMetrics">Log</button></small></h2>
  ${METRICS.some(([k])=>lastM(k).length)?`<div class="list">${METRICS.filter(([k])=>lastM(k).length).map(([k,n,u])=>{const s=lastM(k),l=s[s.length-1],f=s[0];return`<div class="li nt"><span class="t">${n}</span><span class="k num">${r1(l.v)}<small> ${u}</small></span><span class="s">${s.length>1?(l.v-f.v>=0?'+':'')+r1(l.v-f.v)+' '+u+' since '+esc(fmtDay(f.d)):esc(fmtDay(l.d))}</span></div>`}).join('')}</div>`:'<div class="empty">Log your waist, arms or body fat every few weeks to see changes the scale misses.</div>'}
  <h2>Progress photos<small>${AS?'<button class="ghost" style="min-height:30px" data-act="addPhoto">Add</button>':''}</small></h2>
  ${photos.length?`<div class="chips">${photos.map(p=>`<figure style="margin:0;flex:none;text-align:center"><img src="${esc(imgSrc(p))}" alt="Progress photo ${esc(fmtDay(p.k))}" style="width:120px;height:160px;object-fit:cover;border-radius:16px;box-shadow:var(--shadow)"><figcaption class="small mute">${esc(fmtDay(p.k))}</figcaption></figure>`).join('')}</div>`:`<div class="empty">${AS?'Add a front or side photo every few weeks; they’re saved with your log.':'Photos can’t be saved right now.'}</div>`}
  <h2>${esc(t.toLocaleDateString(undefined,{month:'long'}))}<small>shaded: food logged</small></h2>
  <div class="card"><div class="cal">${cal}</div><div class="row small mute" style="margin-top:10px;gap:14px"><span><i style="display:inline-block;width:7px;height:7px;border-radius:4px;background:var(--blue)"></i> trained</span><span><i style="display:inline-block;width:7px;height:7px;border-radius:4px;background:var(--f)"></i> weighed</span><span><i style="display:inline-block;width:7px;height:7px;border-radius:4px;background:var(--ok)"></i> habits</span></div></div>
  <h2>Settings</h2>
  <div class="card"><div class="grid2"><div><label for="setWater">Water goal (250 ml glasses)</label><input id="setWater" type="number" inputmode="numeric" value="${r0(S.goals.water||8)}"></div><div><label for="setRest">Rest timer (seconds)</label><input id="setRest" type="number" inputmode="numeric" value="${r0(restLen)}"></div></div><button class="btn flat" style="margin-top:10px" data-act="saveSettings">Save settings</button></div>
  <div class="note">${ALONE?esc(ME.name)+'’s log lives on this phone and works offline. Deleting the app icon deletes it, so save a backup file every week.':'Everything is saved to your Claude account as you type. If the top of the screen says “Not saved yet”, keep the app open until it changes.'}</div>`;
};
ACT.credits=()=>sheet(()=>`<h2>Photo credits</h2><p class="mute">Food photos from Wikimedia Commons, cropped and resized. Some show a very similar dish, so yours may look a little different.</p><div class="list">${Object.entries(CREDITS).map(([k,[t,by,lic,u]])=>{const n=k.startsWith('i_')?(ING[k.slice(2)]||[k])[0]:(DISH[k]||{name:k}).name;
  return `<a class="li dish" target="_blank" rel="noopener" href="${/^https:\/\//.test(u)?esc(u):'#'}"><span class="dimg"><img src="p/${esc(k)}.jpg" alt="" loading="lazy"></span><span class="t">${esc(n)}</span><span class="k chev" aria-hidden="true"></span><span class="s">${esc(t)} · ${esc(by)} · ${esc(lic)}</span></a>`}).join('')}</div>`);
ACT.saveSettings=()=>{const wg=+$('#setWater').value,rs=+$('#setRest').value;if(!Number.isInteger(wg)||wg<1||wg>20){toast('Water goal: whole glasses, from 1 to 20');return}if(!(rs>=15&&rs<=600)){toast('Rest timer: from 15 to 600 seconds');return}
  S.goals.water=wg;restLen=Math.round(rs);pset('rest',restLen);persist('settings');toast('Saved');render()};
ACT.logMetrics=()=>{const m=getDay(day).metrics;sheet(()=>`${shead('Measurements')}<div class="small mute" style="margin-bottom:8px">${esc(fmtDay(day))}. Leave blank what you didn’t measure.</div><div class="grid2">${METRICS.map(([k,n,u])=>`<div><label for="mt${k}">${n} (${u})</label><input id="mt${k}" type="number" inputmode="decimal" step="0.1" value="${m[k]!=null?esc(m[k]):''}"></div>`).join('')}</div><div class="act"><button class="pri" data-act="mtSave">Save</button></div>`)};
ACT.mtSave=()=>{const d=dayDoc(day);d.metrics=d.metrics||{};for(const [k] of METRICS){const v=$('#mt'+k).value;if(v==='')delete d.metrics[k];else d.metrics[k]=r1(+v)}persist('d-'+day);closeSheet();render();toast('Measurements saved')};
ACT.addPhoto=()=>pickPhoto('lib',async blob=>{toast('Saving photo…');const th=await upThumb(blob,900);if(!th){toast('Couldn’t save the photo');return}const d=dayDoc(today());d.photos=[...(d.photos||[]),th];persist('d-'+today());render();toast('Photo saved')});
ACT.habits=()=>sheet(()=>`${shead('Habits')}<div class="small mute" style="margin-bottom:8px">Simple daily ticks on your dashboard, with streaks.</div>${S.habits.length?`<div class="list">${S.habits.map(h=>`<div class="li nt"><span class="t">${esc(h.name)}</span><button class="ghost danger" style="grid-row:span 2" data-act="rmHabit" data-id="${esc(h.id)}">Delete</button><span class="s">${habitStreak(h.id)} day streak</span></div>`).join('')}</div>`:''}
  <form class="row" id="habitForm" style="margin-top:12px"><input id="habitIn" class="grow" placeholder="e.g. Creatine, 8 h sleep, no sugar"><button class="pri">Add</button></form>
  <div class="chips" style="margin-top:8px">${['Creatine','8 h sleep','10k steps','Stretching','No sugary drinks'].filter(n=>!S.habits.some(h=>h.name===n)).map(n=>`<button class="chip" data-act="addHabit" data-n="${esc(n)}">+ ${esc(n)}</button>`).join('')}</div>`);
SUBMITS.habitForm=()=>{const n=($('#habitIn').value||'').trim();if(n)addHabit(n)};
ACT.addHabit=b=>addHabit(b.dataset.n);
function addHabit(n){S.habits.push({id:uid(),name:n.slice(0,40)});persist('lib');drawSheet()}
ACT.rmHabit=b=>twoTap(b,'Tap again',()=>{S.habits=S.habits.filter(h=>h.id!==b.dataset.id);persist('lib');drawSheet()});

/* ----- events ----- */
// leaving by the X, the backdrop or a swipe never loses what was typed
ACT.close=b=>{const soft=!b||b.classList.contains('scrim')||b.classList.contains('icon-btn');
  if(soft&&X&&X.sets.length){xSave();return}
  if(soft&&M&&!M.id&&M.items&&M.items.length&&!M.leave){M.leave=1;const m=M;setTimeout(()=>{m.leave=0},3000);toast('Not logged yet. Close again to discard');return}
  if(!soft&&X&&X.i==null&&X.sets.length&&b.textContent!=='Nice'){twoTap(b,'Discard sets?',closeSheet);return}
  closeSheet()};ACT.pop=()=>popSheet();
document.addEventListener('click',e=>{
  const tb=e.target.closest('.tabs [data-tab]');if(tb){tab=tb.dataset.tab;if(tab==='dash'||tab==='food'){}render();$('#view').scrollTop=0;return}
  const b=e.target.closest('[data-act]');if(!b)return;
  const fn=ACT[b.dataset.act];if(fn){e.preventDefault();fn(b,e)}
});
const onInput=e=>{for(const h of INPUTS)if(h(e))break};
document.addEventListener('input',onInput);
document.addEventListener('change',e=>{if(e.target.type==='checkbox'||e.target.tagName==='SELECT')onInput(e)});
document.addEventListener('submit',e=>{const f=SUBMITS[e.target.id];if(f){e.preventDefault();f(e)}});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&sheetOpen()){SH.length>1?popSheet():ACT.close()}
  if(e.key!=='Enter')return;const id=e.target.id;
  if(id==='exQ'){e.preventDefault();const f=$('#exList [data-act]');if(f)f.click()}
  if(id==='xTxt'){e.preventDefault();ACT.xParse()}
  if(id==='xReps'||id==='xKg'||id==='xRepsL'){e.preventDefault();ACT.xAdd()}
  if(id==='wIn'&&sheetOpen()){e.preventDefault();ACT.wSave()}
});

/* a home-screen app stays open for days: roll over to the new day */
let lastToday=today();
const rollover=()=>{const t=today();if(t===lastToday)return;if(day===lastToday)day=t;lastToday=t;if(!sheetOpen())refresh();else pending=true};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){rollover();retryAll()}});setInterval(rollover,30000);

/* ----- boot ----- */
async function start(h){
  await bootLocal();PEOPLE=LS.get('lf2.people')||PEOPLE;
  if(ALONE&&'serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='127.0.0.1')){const t0=Date.now(),had=navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>setTimeout(()=>r.active&&r.active.postMessage('pics'),2500)).catch(()=>{});
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&Date.now()-t0<15000&&!sheetOpen()&&!draft)location.reload()})}   // new version: use it right away unless something is open
  
  if(ALONE&&navigator.standalone===false&&!PEOPLE.list.length&&!LS.get('lf2.tabok')){GATE='install';render();return}
  boot(h)}
function boot(h){
  try{window.claude?.hot?.snapshot?.(()=>({tab,day}))}catch(e){}
  const p=PEOPLE.list.find(x=>x.id===PEOPLE.cur);
  if(p&&(!PEOPLE.ask||PEOPLE.list.length<2)){openPerson(p);if(h&&h.tab&&VIEW[h.tab])tab=h.tab;if(h&&h.day)day=h.day}
  else if(PEOPLE.list.length>1)GATE='who';
  render();connect();initAI();
}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
