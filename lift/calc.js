/* ===== calc: trend weight, calorie burn, targets, check-ins. No screen code here. ===== */
const KCAL_KG=7700;          // energy in 1 kg of body-mass change, same for gain and loss
const RATES={lose:[0.25,0.5,0.75,1],gain:[0.1,0.25,0.5]};
const DIETS=[['balanced','Balanced',.30],['lowfat','Low fat',.20],['lowcarb','Low carb',.40],['keto','Keto',.70]];
const PROT=[[1.6,'Moderate'],[2.0,'High'],[2.4,'Very high']];
const ACTS=[['1.2','Sedentary'],['1.375','Light'],['1.55','Moderate'],['1.725','Very active']];

function bmr(p){return 10*(+p.w)+6.25*(+p.h)-5*(+p.age)+(p.sex==='f'?-161:5)}
const profOk=p=>p&&+p.w>30&&+p.h>100&&+p.age>10;
function weightsList(){return Object.keys(S.days).filter(k=>S.days[k].weight!=null).sort().map(k=>({k,w:+S.days[k].weight}))}
const intakeOf=k=>{const ms=getDay(k).meals;return ms.length&&!(S.days[k]||{}).inc?ms.reduce((a,m)=>a+(+((m.tot||{}).kcal)||0),0):null};

/* engine, recomputed only when data changes */
let ENG={ver:-1};
function eng(){
  if(ENG.ver===VER&&ENG.t===today())return ENG;
  const t=today(),ws=weightsList();
  // trend weight: exponential smoothing that copes with gaps between weigh-ins
  const trend={};let tr=null,last=null;
  if(ws.length){let k=ws[0].k;const wmap=Object.fromEntries(ws.map(x=>[x.k,x.w]));
    while(k<=t){if(wmap[k]!=null){const gap=last?diffDays(k,last):1;const a=1-Math.pow(0.9,Math.max(1,gap));tr=tr==null?wmap[k]:tr+a*(wmap[k]-tr);last=k}if(tr!=null)trend[k]=tr;k=addDays(k,1)}}
  // expenditure: start from the program's estimate, then let intake vs trend change pull it toward the measured value
  const firstMeal=Object.keys(S.days).filter(k=>(S.days[k].meals||[]).length).sort()[0];
  let start=[ws[0]&&ws[0].k,firstMeal].filter(Boolean).sort()[0]||t;
  if(diffDays(t,start)>365)start=addDays(t,-365);
  const E0=initialE();
  let E=E0,series=[],held='Not enough data yet';
  for(let k=start;k<t;k=addDays(k,1)){
    const idx=diffDays(k,start);let ok=idx>=7;
    if(ok){
      const win=[...Array(14)].map((_,i)=>addDays(k,i-13));
      const last7=win.slice(7),miss7=last7.filter(d=>intakeOf(d)==null).length;
      const logged=win.map(intakeOf).filter(v=>v!=null);
      const wIn=win.filter(d=>S.days[d]&&S.days[d].weight!=null).length;
      if(miss7>3){ok=false;held='Paused: more than 3 untracked days this week'}
      else if(wIn<2||trend[win[0]]==null||trend[k]==null){ok=false;held='Paused: needs at least 2 weigh-ins in 2 weeks'}
      else{const Ed=avg(logged)-(trend[k]-trend[win[0]])*KCAL_KG/13;E+=clamp(0.1*(Ed-E),-50,50);held=''}
    }
    series.push({k,E});
  }
  series.push({k:t,E});
  ENG={ver:VER,t,trend,E:Math.round(E),E0,series,held,ws};
  return ENG;
}
function initialE(){
  const p=S.prog;if(p&&p.initE)return p.initE;
  if(profOk(S.prof))return Math.round(bmr(S.prof)*(+S.prof.act||1.55));
  return S.goals.kcal||2400;
}
function curWeight(){const e=eng(),ks=Object.keys(e.trend);if(ks.length)return e.trend[ks[ks.length-1]];return +(S.prof.w)||75}
function trendAt(k){const e=eng();let x=k;for(let i=0;i<60;i++){if(e.trend[x]!=null)return e.trend[x];x=addDays(x,-1)}return null}

/* targets */
function macrosFor(kcal,prog,w){
  prog=prog||{};const diet=DIETS.find(d=>d[0]===prog.diet)||DIETS[0];
  let p=prog.style==='collab'&&prog.cp?+prog.cp:Math.round((+prog.prot||2.0)*w);
  const fatPct=prog.style==='collab'?(+prog.fatPct||30)/100:diet[2];
  let f=Math.max(Math.round(kcal*fatPct/9),Math.round(0.5*w)),c=Math.round((kcal-p*4-f*9)/4);
  if(prog.diet==='keto'&&prog.style!=='collab'){c=Math.min(c,30);f=Math.round((kcal-p*4-c*4)/9)}
  if(c<0){c=0;f=Math.max(0,Math.round((kcal-p*4)/9))}
  return{p,c,f};
}
const goalMet=(p,w)=>!!(+p.target&&((p.goal==='lose'&&w<=+p.target)||(p.goal==='gain'&&w>=+p.target)));
const calFloor=sex=>(sex||S.prof.sex)==='f'?1200:1500;
function coachedKcal(E,trendW,prog,prev){
  let raw=E;
  const there=goalMet(prog,trendW);                    // goal reached: stop the deficit or surplus, hold at burn
  if(there)raw=E;
  else if(prog.goal==='lose')raw=E-(+prog.rate||0.5)*KCAL_KG/7;
  else if(prog.goal==='gain')raw=E+(+prog.rate||0.25)*KCAL_KG/7;
  else if(prog.target){const dev=trendW-(+prog.target);if(Math.abs(dev)>0.5)raw=E-clamp(dev,-3,3)*150}
  raw=Math.max(calFloor(prog.sex),raw);
  if(prev){const d=raw-prev;if(Math.abs(d)<40)raw=prev;else raw=prev+clamp(d,-300,300)}
  return Math.round(raw/10)*10;
}
function baseTargets(){
  const p=S.prog;
  if(!p)return{kcal:S.goals.kcal,p:S.goals.p,c:S.goals.c,f:S.goals.f,style:'legacy'};
  if(p.style==='manual')return{kcal:+p.man.kcal,p:+p.man.p,c:+p.man.c,f:+p.man.f,style:'manual'};
  const m=macrosFor(p.kcal,p,curWeight());return{kcal:p.kcal,...m,style:p.style};
}
function stepMod(k){
  const p=S.prog;if(!p||!p.steps)return 0;const st=getDay(k).steps;if(st==null)return 0;
  const past=[...Array(28)].map((_,i)=>getDay(addDays(k,-i-1)).steps).filter(v=>v!=null);
  if(past.length<5)return 0;
  return Math.round(clamp((st-avg(past))*0.0005*curWeight(),-400,400)/10)*10;
}
/* calories for each weekday (0 = Sunday) once high days are applied; the weekly total stays the same */
function weekKcal(base,sh){
  const d=(sh&&sh.days)||[],pct=+(sh&&sh.pct)||0;if(!d.length||!pct||d.length>6)return Array(7).fill(base);
  const hi=base*(1+pct/100),lo=(base*7-hi*d.length)/(7-d.length);return[0,1,2,3,4,5,6].map(i=>d.includes(i)?hi:lo);
}
const lowLimit=(style,sex)=>style==='manual'||style==='legacy'?1000:calFloor(sex);
const weekOk=(base,sh,low)=>{const w=weekKcal(base,sh);return w.every(v=>isFinite(v)&&v>0)&&(w.every(v=>v===base)||w.every(v=>v>=low))};
function dayTargets(k){
  const b=baseTargets(),p=S.prog||{},low=lowLimit(b.style),ok=weekOk(b.kcal,p.shift,low);
  let kcal=ok?weekKcal(b.kcal,p.shift)[parseDk(k).getDay()]:b.kcal;
  const sm=stepMod(k),before=kcal;kcal=Math.max(Math.min(before,low),kcal+sm);
  let c=b.c+(kcal-b.kcal)/4,f=b.f;if(c<0){f=Math.max(0,f+c*4/9);c=0}
  return{kcal:Math.round(kcal),p:r0(Math.min(b.p,kcal/4)),c:r0(c),f:r0(f),water:wholeWater(S.goals.water),step:Math.round(kcal-before),paused:!ok};
}
/* past days use the target saved that day; older days without one are marked, never recalculated as fact */
const savedTarget=k=>k>=today()?dayTargets(k):(S.days[k]||{}).tg||null;
function targetsFor(k){const s=savedTarget(k);if(k>=today())return s;const now=dayTargets(k);return s?{...now,...s,step:0}:{...now,step:0,old:true}}

/* check-ins */
function checkinInfo(){
  const p=S.prog;if(!p||p.style==='manual')return null;
  const ci=+(p.ciDay??1),t=today();
  let from=p.last?addDays(p.last,5):addDays(p.start.date,6);
  let k=from;for(let i=0;i<8;i++){if(parseDk(k).getDay()===ci)break;k=addDays(k,1)}
  const left=diffDays(k,t);
  return{next:k,left,due:left<=0,early:left>0&&left<=2};
}
function checkinCalc(){
  const p=S.prog,e=eng(),w=curWeight();
  const prevE=p.hist&&p.hist.length?p.hist[p.hist.length-1].E:p.initE;
  const t=today(),k7=addDays(t,-7);
  const tNow=trendAt(t),t7=trendAt(k7);
  const ins=[...Array(7)].map((_,i)=>intakeOf(addDays(t,-i-1))).filter(v=>v!=null);
  const newK=coachedKcal(e.E,w,p,p.kcal);
  const nm=macrosFor(newK,p,w),om=macrosFor(p.kcal,p,w);
  return{E:e.E,prevE,tNow,t7,rate:tNow!=null&&t7!=null?tNow-t7:null,avgIn:ins.length?avg(ins):null,logged:ins.length,old:{kcal:p.kcal,...om},neu:{kcal:newK,...nm},held:e.held};
}
function goalInfo(){
  const p=S.prog;if(!p)return null;const w=curWeight();
  if(p.goal==='maintain')return{pct:p.target?clamp(100-Math.abs(w-p.target)*20,0,100):100,eta:null,w};
  const s=+p.start.w,tg=+p.target;if(!tg||!s||s===tg)return{pct:0,eta:null,w};
  const pct=clamp((s-w)/(s-tg)*100,0,100),left=Math.abs(tg-w),wk=left/(+p.rate||0.5);
  const done=goalMet(p,w);
  return{pct:done?100:pct,eta:done?null:addDays(today(),Math.round(wk*7)),w,done,left};
}

