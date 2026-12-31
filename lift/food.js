/* ===== food: logging by photo, label, barcode, search, recipes; micros; Food tab ===== */
const MICROS=[['fib','Fibre','g',30],['sug','Sugar','g',50,1],['sat','Saturated fat','g',20,1],['sod','Sodium','mg',2300,1],['pot','Potassium','mg',3400],['cal','Calcium','mg',1000],['iron','Iron','mg',8],['mg','Magnesium','mg',420],['vc','Vitamin C','mg',90],['vd','Vitamin D','µg',15]];
const MKEYS={sugar:'sug',satfat:'sat',sodium:'sod',potassium:'pot',calcium:'cal',iron:'iron',vitc:'vc',vitd:'vd',magnesium:'mg'};
const MI_JSON='"sugar":0,"satfat":0,"sodium":0,"potassium":0,"calcium":0,"iron":0,"vitc":0,"vitd":0,"magnesium":0';
const MI_UNITS='Units: sugar and satfat in g; sodium, potassium, calcium, iron, vitc, magnesium in mg; vitd in micrograms.';
const microTarget=k=>k==='iron'&&S.prof.sex==='f'?18:(MICROS.find(m=>m[0]===k)||[])[3];
const num=v=>Math.max(0,+v||0);
function cleanMi(o){const mi={};for(const [j,k] of Object.entries(MKEYS))if(o&&o[j]!=null)mi[k]=num(o[j]);return mi}
function scaleItem(it,s){const{o:_,blank:__,...src}=it,o={...src,g:(+it.g||0)*s,kcal:(+it.kcal||0)*s,p:(+it.p||0)*s,c:(+it.c||0)*s,f:(+it.f||0)*s,fib:(+it.fib||0)*s};if(it.mi){o.mi={};for(const k in it.mi)o.mi[k]=it.mi[k]*s}return o}
function sumItems(items){const t={kcal:0,p:0,c:0,f:0,fib:0,mi:{}};for(const i of items){t.kcal+=+i.kcal||0;t.p+=+i.p||0;t.c+=+i.c||0;t.f+=+i.f||0;t.fib+=+i.fib||0;for(const k in i.mi||{})t.mi[k]=(t.mi[k]||0)+i.mi[k]}return t}
const mealTot=m=>m.tot||sumItems(m.items||[]);
function dayTotals(k){const ms=getDay(k).meals;const t=sumItems(ms.flatMap(m=>m.items&&m.items.length?m.items:[{...mealTot(m)}]));
  // meals without items (old quick adds) still count through tot
  return t}
function roundItem(i){const o={name:String(i.name).slice(0,60),g:r1(i.g),kcal:r0(i.kcal),p:r1(i.p),c:r1(i.c),f:r1(i.f),fib:r1(i.fib)};if(i.mi&&Object.keys(i.mi).length){o.mi={};for(const k in i.mi)o.mi[k]=r1(i.mi[k])}return o}

/* ----- Claude prompts ----- */
const MEALP=`You estimate nutrition for a macro tracker. Identify every distinct food and drink, including cooking oil, butter, sauces, bread and sides. Estimate each portion in grams from visual cues (plate size, cutlery, hands, packaging) or from the description, then give realistic calories, protein, carbs, fat, fibre and key micronutrients for that portion. Recognise Moroccan and Mediterranean dishes too (tagine, couscous, harira, msemen, baghrir, bissara, rfissa, etc.). When unsure, pick the most likely option and say so in the note. Never refuse; always give a best estimate. ${MI_UNITS}
Reply with JSON only, no other text:
{"name":"short meal name","items":[{"name":"food","grams":0,"kcal":0,"protein":0,"carbs":0,"fat":0,"fiber":0,"micros":{${MI_JSON}}}],"confidence":"low|medium|high","note":"one short sentence about assumptions"}
Use null for any micronutrient you cannot reasonably estimate.`;
const FOODJSON=`{"name":"food name","brand":"brand or empty","per100":{"kcal":0,"protein":0,"carbs":0,"fat":0,"fiber":0,${MI_JSON}},"servings":[{"name":"1 serving","grams":0}]}`;
function cleanMeal(o){
  const items=(Array.isArray(o&&o.items)?o.items:[]).slice(0,30).map(i=>({name:String(i.name||'Item').slice(0,60),g:num(i.grams),kcal:num(i.kcal),p:num(i.protein),c:num(i.carbs),f:num(i.fat),fib:num(i.fiber),mi:cleanMi(i.micros)}));
  if(!items.length)throw{message:'No food found. Try another photo or describe it.'};
  return{name:String(o.name||'Meal').slice(0,60),items,conf:['low','medium','high'].includes(o.confidence)?o.confidence:'medium',note:String(o.note||'').slice(0,280)};
}
function cleanFood(o,src){
  const p=o&&o.per100||{};const f={id:uid(),name:String(o&&o.name||'Food').slice(0,70),brand:String(o&&o.brand||'').slice(0,40),src,
    per:{kcal:num(p.kcal),p:num(p.protein),c:num(p.carbs),f:num(p.fat),fib:num(p.fiber),mi:cleanMi(p)},
    serv:(Array.isArray(o&&o.servings)?o.servings:[]).filter(s=>+s.grams>0).slice(0,4).map(s=>({n:String(s.name||'serving').slice(0,30),g:+s.grams}))};
  if(!f.per.kcal&&!f.per.p)throw{message:'Couldn’t read the nutrition for that.'};
  return f;
}
function itemFromFood(fd,{g,n}){
  if(fd.ps){const k=n!=null?n:(g&&fd.serv[0]&&fd.serv[0].g?g/fd.serv[0].g:1);const it=scaleItem({name:fd.name,g:(fd.serv[0]&&fd.serv[0].g)||0,...fd.ps},k);it.name=fd.name+(k!==1?` (${r1(k)} servings)`:'');return it}
  const s=(+g||0)/100;return scaleItem({name:fd.name+(fd.brand?' · '+fd.brand:''),g:100,...fd.per},s);
}

/* ----- the meal being built or edited (also the "plate") ----- */
let M=null;
closeHooks.push(()=>{if(M&&M.url)URL.revokeObjectURL(M.url);M=null;FD=null;SQ=null});
const newMeal=src=>({day,src,items:[]});
function mealLoading(msg){return()=>`${shead(msg)}${M.url?`<img class="preview" src="${M.url}" alt="Your photo">`:''}<div class="loading"><div class="spin"></div><span>${AIN} is working out ingredients and portions…</span></div>`}
async function runMeal(args,msg){
  const tok=M.tok=uid();sheet(mealLoading(msg));
  try{let p=MEALP;if(args.blob)p+='\n\nThe attached image is a photo of the meal.';if(args.text)p+='\n\nThe user describes the meal: '+args.text;
    if(args.prev)p+='\n\nYour previous estimate was: '+JSON.stringify(args.prev.map(i=>({name:i.name,grams:i.g,kcal:i.kcal})))+'\nThe user corrects it: '+args.fix+'\nReturn the full corrected estimate for the whole meal.';
    const r=cleanMeal(await aiJSON(p,args.blob?{images:[args.blob]}:{}));if(!M||M.tok!==tok)return;Object.assign(M,r);sheet(mealReview)}
  catch(e){if(!M||M.tok!==tok)return;sheet(()=>`${shead('Couldn’t estimate that')}<div class="note" style="color:var(--ink)">${esc(aiErr(e))}</div><div class="act"><button class="btn flat" data-act="close">Close</button>${M&&(M.blob||M.text)?'<button class="pri" data-act="retryMeal">Try again</button>':''}</div>`)}
}
ACT.retryMeal=()=>{if(M)runMeal({blob:M.blob,text:M.text},'Trying again…')};
const itemMeta=i=>`${fmt(i.kcal)} kcal · ${r0(i.p)}P ${r0(i.c)}C ${r0(i.f)}F`;
function mealReview(){
  const t=sumItems(M.items),editing=!!M.id,src=M.url||imgSrc(M),isFav=S.favs.some(f=>f.name===M.name);
  return`${shead(editing?'Edit meal':'Your meal')}
  ${src?`<img class="preview" src="${esc(src)}" alt="Meal photo">`:''}
  <label for="mName">Name</label><input id="mName" value="${esc(M.name||'')}" placeholder="e.g. Lunch">
  <div class="tot"><span><span class="num" id="mK">${fmt(t.kcal)}</span> kcal</span><span class="mute small" id="mM">${macroDots(t)}</span></div>
  ${M.note||M.conf?`<div class="note" style="margin:0 0 8px">${M.conf?`<b style="color:var(--ink)">${esc(M.conf[0].toUpperCase()+M.conf.slice(1))} confidence.</b> `:''}${esc(M.note||'')}</div>`:''}
  <div class="card" style="padding:4px 14px">${M.items.length?M.items.map((i,n)=>`<div class="fi"><input data-mi="${n}" data-f="name" value="${esc(i.name)}" aria-label="Food name"><div class="g" data-u="g"><input data-mi="${n}" data-f="g" type="number" inputmode="decimal" value="${i.blank?'':r0(i.g)}" ${i.g>0?'':'disabled'} aria-label="${esc(i.name)} grams"></div><button class="ghost danger" data-act="rmItem" data-n="${n}" aria-label="Remove ${esc(i.name)}">✕</button><span class="m" id="mi${n}">${i.blank?'Enter grams':itemMeta(i)}</span></div>`).join(''):'<div class="small mute" style="padding:14px 0">No foods yet.</div>'}
   <button class="ghost" style="padding:0;margin:6px 0" data-act="addFood">+ Add food</button></div>
  <div class="row" style="margin-top:10px"><span class="small mute">Whole meal</span>${[[0.5,'½'],[0.75,'−25%'],[1.25,'+25%'],[2,'×2']].map(([v,l])=>`<button class="btn flat" style="min-height:40px;padding:0 10px" data-act="scaleMeal" data-v="${v}">${l}</button>`).join('')}</div>
  ${ai==='ok'&&(M.blob||M.text)?`<label for="mFix" style="margin-top:14px">Something off? Tell ${AIN}</label><div class="row"><input id="mFix" class="grow" placeholder="e.g. cooked in olive oil, it was 2 msemen"><button class="btn flat" data-act="fixMeal">Fix</button></div>`:''}
  <div class="grid2" style="margin-top:14px"><div><label for="mDay">Day</label><input id="mDay" type="date" value="${esc(M.day)}" max="${today()}"></div><div><label for="mTime">Time</label><input id="mTime" type="time" value="${esc(fmtHM(M.t||Date.now()))}"></div></div>
  <label class="check"><input type="checkbox" id="mFav" ${isFav?'checked':''}> Favourite (one-tap logging)</label>
  <div class="row"><button class="btn flat" data-act="saveRecipeFromMeal">Save as recipe</button>${editing&&M.day!==today()?'<button class="btn flat" data-act="copyMealToday">Copy to today</button>':''}${editing?'<button class="btn flat danger" data-act="delMeal">Delete</button>':''}</div>
  <div class="act"><button class="btn flat" data-act="close">Cancel</button><button class="pri" data-act="saveMeal">${editing?'Save':'Log meal'}</button></div>`;
}
function updTotals(){const t=sumItems(M.items);const k=$('#mK'),m=$('#mM');if(k)k.textContent=fmt(t.kcal);if(m)m.innerHTML=macroDots(t)}
const syncName=()=>{if(M&&$('#mName'))M.name=$('#mName').value};
INPUTS.push(e=>{const t=e.target;if(t.dataset.mi==null||!M)return false;const it=M.items[+t.dataset.mi];if(!it)return true;
  if(t.dataset.f==='name'){it.name=t.value.slice(0,60);if(it.o)it.o.name=it.name}
  else{if(!it.o)it.o=clone({...it});const ng=parseFloat(t.value);it.blank=!(ng>0);if(!it.blank)Object.assign(it,scaleItem(it.o,ng/it.o.g))}   // always scale from the original food
  const m=$('#mi'+t.dataset.mi);if(m)m.textContent=it.blank?'Enter grams':itemMeta(it);updTotals();return true});
ACT.rmItem=b=>{syncName();M.items.splice(+b.dataset.n,1);drawSheet(true)};
ACT.scaleMeal=b=>{syncName();const s=+b.dataset.v;M.items=M.items.map(i=>scaleItem(i,s));drawSheet(true)};
ACT.fixMeal=()=>{const f=($('#mFix')?.value||'').trim();if(!f){toast('Say what to change');return}syncName();runMeal({blob:M.blob,text:M.text,prev:M.items,fix:f},'Re-estimating…')};
ACT.addFood=()=>{syncName();openSearch(true)};
async function saveMeal(){
  if(!ready())return;syncName();if(!M.items.length){toast('Add at least one food');return}
  const hole=M.items.find(i=>i.blank);if(hole){toast('Enter grams for '+hole.name);return}
  const name=(M.name||'').trim().slice(0,60)||mealNameByTime();
  const k=$('#mDay')?.value||M.day||day,tm=($('#mTime')?.value||fmtHM(Date.now())).split(':').map(Number);
  const dd=parseDk(k);dd.setHours(tm[0]||0,tm[1]||0);
  const items=M.items.map(roundItem),t=sumItems(items);
  const meal={id:M.id||uid(),t:dd.getTime(),name,items,tot:{kcal:r0(t.kcal),p:r1(t.p),c:r1(t.c),f:r1(t.f),fib:r1(t.fib)},src:M.src||'manual'};
  if(M.est||M.conf)meal.est=1;if(M.ph){meal.ph=M.ph;meal.pu=M.pu}
  const fav=$('#mFav')?.checked,blob=M.blob;
  if(M.id&&M.day!==k){const old=dayDoc(M.day);old.meals=old.meals.filter(x=>x.id!==M.id);persist('d-'+M.day)}
  const d=dayDoc(k),i=d.meals.findIndex(x=>x.id===meal.id);if(i>=0)d.meals[i]=meal;else d.meals.push(meal);
  const was=S.favs.some(f=>f.name===name);
  if(fav&&!was){S.favs.unshift({name,items,tot:meal.tot,ph:meal.ph,pu:meal.pu});S.favs=S.favs.slice(0,24);persist('lib')}
  if(!fav&&was){S.favs=S.favs.filter(f=>f.name!==name);persist('lib')}
  persist('d-'+k);day=k;closeSheet();render();toast(`${name}: ${fmt(t.kcal)} kcal logged`);
  if(blob&&!meal.ph){const th=await upThumb(blob);if(th){const m2=dayDoc(k).meals.find(x=>x.id===meal.id);if(m2){Object.assign(m2,th);persist('d-'+k)}refresh()}}
}
const mealNameByTime=()=>{const h=new Date().getHours();return h<11?'Breakfast':h<16?'Lunch':h<19?'Snack':'Dinner'};
ACT.saveMeal=saveMeal;
ACT.delMeal=()=>{const k=M.day,d=dayDoc(k),m=d.meals.find(x=>x.id===M.id);d.meals=d.meals.filter(x=>x.id!==M.id);persist('d-'+k);closeSheet();render();toast('Meal deleted',()=>{dayDoc(k).meals.push(m);persist('d-'+k);render()})};
ACT.copyMealToday=()=>{const m=getDay(M.day).meals.find(x=>x.id===M.id);if(!m)return;const n={...JSON.parse(JSON.stringify(m)),id:uid()};const dd=parseDk(today()),o=new Date(m.t);dd.setHours(o.getHours(),o.getMinutes());n.t=dd.getTime();dayDoc(today()).meals.push(n);persist('d-'+today());closeSheet();day=today();render();toast('Copied to today')};
ACT.editMeal=b=>{const m=getDay(day).meals.find(x=>x.id===b.dataset.id);if(!m)return;M={...JSON.parse(JSON.stringify(m)),day};if(!M.items||!M.items.length)M.items=[{name:m.name,g:0,...mealTot(m)}];sheet(mealReview)};

/* ----- AI photo / describe / label / barcode ----- */
ACT.mealCam=ACT.mealLib=(b)=>{if(!ready())return;pickPhoto(b.dataset.act==='mealLib'?'lib':'cam',blob=>{M={...newMeal('photo'),blob,url:URL.createObjectURL(blob)};runMeal({blob},'Looking at your plate…')})};
ACT.describe=()=>{if(!ready())return;M=newMeal('text');sheet(()=>`${shead('Describe it')}<textarea id="dTxt" placeholder="e.g. chicken tagine with olives, half a khobz, mint tea with 2 sugars"></textarea><div class="small mute" style="margin-top:6px">Tip: tap the mic on your keyboard and just say it.</div><div class="act"><button class="btn flat" data-act="close">Cancel</button><button class="pri" data-act="runDescribe">Estimate</button></div>`);setTimeout(()=>$('#dTxt')?.focus(),60)};
ACT.runDescribe=()=>{const t=($('#dTxt')?.value||'').trim();if(!t){toast('Type what you ate');return}M.text=t;runMeal({text:t},'Estimating…')};
async function foodFromPhoto(kind){
  pickPhoto('cam',async blob=>{
    const url=URL.createObjectURL(blob);
    sheet(()=>`${shead(kind==='label'?'Reading the label…':'Finding the product…')}<img class="preview" src="${url}" alt="Your photo"><div class="loading"><div class="spin"></div><span>${kind==='label'?''+AIN+' is reading the nutrition panel…':''+AIN+' is reading the barcode'+(canSearch?' and looking the product up…':'…')}</span></div>`);
    try{
      const p=kind==='label'?`The image is a nutrition facts label or food package. Read it exactly. Give values per 100 g (convert from per-serving if needed) and the printed serving size. ${MI_UNITS} Use null where a value is not printed. Reply with JSON only:\n${FOODJSON}`
        :`The image shows a food product's barcode and/or package. Read the barcode digits and the product name. ${canSearch?'Search the web for this exact product (by barcode or name) to find its official nutrition values. ':'Use what is printed and your knowledge of the product. '}Give values per 100 g and its usual serving size. Use null for any micronutrient you cannot find. In source, say "model knowledge" if you did not find a page or a printed label. ${MI_UNITS} Reply with JSON only:\n{"barcode":"digits","source":"where the values came from",${FOODJSON.slice(1)}`;
      const o=await aiJSON(p,{images:[blob],webSearch:kind==='barcode'});
      const fd=cleanFood(o,kind);if(o.barcode)fd.code=String(o.barcode).slice(0,20);if(o.source)fd.from=String(o.source).slice(0,120);
      saveFood(fd);if(!M)M=newMeal(kind);openDetail(fd,true);
    }catch(e){sheet(()=>`${shead('Couldn’t read that')}<div class="note" style="color:var(--ink)">${esc(aiErr(e))}</div><div class="act"><button class="btn flat" data-act="close">Close</button><button class="pri" data-act="search">Search instead</button></div>`)}
  });
}
ACT.labelCam=()=>{if(ready())foodFromPhoto('label')};
ACT.barcode=()=>{if(ready())foodFromPhoto('barcode')};
function saveFood(fd){const i=S.foods.findIndex(x=>x.name.toLowerCase()===fd.name.toLowerCase()&&(x.brand||'')===(fd.brand||''));if(i>=0)S.foods.splice(i,1);S.foods.unshift(fd);S.foods=S.foods.slice(0,150);persist('lib')}

/* ----- search & food detail ----- */
let SQ=null,FD=null;
function openSearch(inMeal){if(!ready())return;if(!M)M=newMeal('search');SQ={q:'',ai:[],busy:false,inMeal:!!inMeal};(inMeal?pushSheet:sheet)(searchSheet);setTimeout(()=>$('#sq')?.focus(),60)}
ACT.search=()=>openSearch(false);
function localFoods(q){
  const ql=q.trim().toLowerCase(),out=[],seen=new Set();
  const add=(fd,tag)=>{const key=fd.name.toLowerCase();if(seen.has(key))return;if(ql&&!key.includes(ql)&&!(fd.brand||'').toLowerCase().includes(ql))return;seen.add(key);out.push({fd,tag})};
  for(const r of S.recipes)add(recipeFood(r),'Recipe');
  for(const f of S.foods)add(f,f.src==='custom'?'My food':'Saved');
  for(const k of Object.keys(S.days).sort().reverse().slice(0,40))for(const m of S.days[k].meals||[])for(const i of m.items||[])if(+i.g>0)add({name:i.name,per:{kcal:i.kcal/i.g*100,p:i.p/i.g*100,c:i.c/i.g*100,f:i.f/i.g*100,fib:(i.fib||0)/i.g*100,mi:Object.fromEntries(Object.entries(i.mi||{}).map(([a,v])=>[a,v/i.g*100]))},serv:[{n:'last time',g:i.g}],src:'recent'},'Recent');
  return out.slice(0,ql?40:20);
}
function searchSheet(){
  const loc=localFoods(SQ.q),t=sumItems(M.items);
  return`${shead('Add food')}
  <form class="row" id="sqForm"><input id="sq" class="grow" placeholder="Search foods, e.g. greek yogurt" value="${esc(SQ.q)}" autocomplete="off" enterkeyhint="search"><button class="pri" ${ai!=='ok'?'disabled':''}>Search</button></form>
  <div class="row" style="margin:10px 0 4px"><button class="btn flat" data-act="barcode">${ICON.bar} Barcode</button><button class="btn flat" data-act="labelCam">${ICON.label} Label</button><button class="btn flat" data-act="customFood">${ICON.pen} Custom</button></div>
  ${SQ.busy?'<div class="loading"><div class="spin"></div>'+AIN+' is searching foods…</div>':''}
  ${SQ.ai.length?`<h2 style="margin-top:14px">Results<small>per 100 g</small></h2><div class="list">${SQ.ai.map((f,i)=>`<button class="li nt" data-act="pickAi" data-i="${i}"><span class="t">${esc(f.name)}${f.brand?` <span class="mute small">· ${esc(f.brand)}</span>`:''}</span><span class="k num">${fmt(f.per.kcal)}<small> kcal</small></span><span class="s">${macroDots(f.per)}</span></button>`).join('')}</div>`:''}
  <h2 style="margin-top:14px">${SQ.q?'Your matches':'Recent and saved'}</h2>
  ${loc.length?`<div class="list">${loc.map((x,i)=>`<button class="li nt" data-act="pickLocal" data-i="${i}"><span class="t">${esc(x.fd.name)}</span><span class="k num">${x.fd.ps?fmt(x.fd.ps.kcal)+'<small> /serv</small>':fmt(x.fd.per.kcal)+'<small> /100 g</small>'}</span><span class="s">${esc(x.tag)}</span></button>`).join('')}</div>`:`<div class="empty">${SQ.q?'Nothing saved matches. Tap Search to ask Claude.':'Foods you log show up here for one-tap reuse.'}</div>`}
  ${M.items.length?`<div class="platebar"><div class="grow"><b>${M.items.length} item${M.items.length>1?'s':''}</b> · <span class="num">${fmt(t.kcal)}</span> kcal</div><button class="pri" style="min-height:46px" data-act="${SQ.inMeal?'pop':'reviewPlate'}">${SQ.inMeal?'Done':'Review & log'}</button></div>`:''}`;
}
SUBMITS.sqForm=async()=>{const q=($('#sq').value||'').trim();SQ.q=q;if(!q)return;SQ.busy=true;SQ.ai=[];drawSheet();
  try{const o=await aiJSON(`List up to 6 foods that best match the search "${q}" for a nutrition log, most likely first. Include common generic versions (raw or cooked as people usually log them) and popular branded products sold in Morocco or Europe when relevant. Values per 100 g from standard food composition data. ${MI_UNITS} Reply with JSON only: {"foods":[${FOODJSON}]}`);
    SQ.ai=(o.foods||[]).map(f=>{try{return cleanFood(f,'ai')}catch(e){return null}}).filter(Boolean)}
  catch(e){toast(aiErr(e))}
  if(SQ){SQ.busy=false;drawSheet()}};
INPUTS.push(e=>{if(e.target.id!=='sq'||!SQ)return false;SQ.q=e.target.value;clearTimeout(SQ.t);SQ.t=setTimeout(()=>{if(SQ&&SH[SH.length-1]===searchSheet)drawSheet(true)},250);return true});
ACT.pickAi=b=>{const fd=SQ.ai[+b.dataset.i];if(fd){saveFood(fd);openDetail(fd)}};
ACT.pickLocal=b=>{const x=localFoods(SQ.q)[+b.dataset.i];if(x)openDetail(x.fd)};
ACT.reviewPlate=()=>pushSheet(mealReview);
function openDetail(fd,replace){FD={fd,mode:fd.ps?'serv':(fd.serv[0]?'serv':'g'),val:fd.ps?1:(fd.serv[0]?1:100),si:0};(replace?sheet:pushSheet)(detailSheet)}
function fdItem(){const {fd,mode,val,si}=FD,v=+val||0;
  if(fd.ps){const n=mode==='kcal'?v/(fd.ps.kcal||1):mode==='p'?v/(fd.ps.p||1):v;return itemFromFood(fd,{n})}
  const g=mode==='g'?v:mode==='serv'?v*(fd.serv[si]?fd.serv[si].g:100):mode==='kcal'?v/(fd.per.kcal||1)*100:v/(fd.per.p||1)*100;return itemFromFood(fd,{g})}
function detailSheet(){
  const {fd,mode}=FD,it=fdItem(),modes=fd.ps?[['serv','Servings'],['kcal','By kcal'],['p','By protein']]:[...(fd.serv.length?[['serv','Servings']]:[]),['g','Grams'],['kcal','By kcal'],['p','By protein']];
  return`${shead(fd.name)}
  ${fd.brand?`<div class="small mute" style="margin:-4px 0 8px">${esc(fd.brand)}${fd.code?' · '+esc(fd.code):''}</div>`:''}
  ${fd.src==='barcode'||fd.src==='ai'?`<div class="note" style="margin-top:0"><b style="color:var(--ink)">Estimate.</b> ${fd.src==='barcode'?'Check the name and values match your product'+(fd.code?' (barcode '+esc(fd.code)+')':'')+'. ':'Compare with the pack if you have it. '}${fd.from?'Source: '+esc(fd.from):''}</div>`:''}
  ${seg('fdMode',modes,mode,'full')}
  <div class="row" style="margin-top:12px"><div class="grow g" data-u="${mode==='g'?'g':mode==='kcal'?'kcal':mode==='p'?'g P':''}"><input id="fdVal" type="number" inputmode="decimal" value="${esc(FD.val)}" style="font-size:22px;font-weight:700"></div>
  ${mode==='serv'&&!fd.ps&&fd.serv.length>1?`<select id="fdServ" style="width:auto">${fd.serv.map((s,i)=>`<option value="${i}" ${i===FD.si?'selected':''}>${esc(s.n)} (${r0(s.g)} g)</option>`).join('')}</select>`:mode==='serv'?`<span class="mute">× ${esc(fd.ps?'serving':fd.serv[0]?fd.serv[0].n+' ('+r0(fd.serv[0].g)+' g)':'')}</span>`:''}</div>
  ${mode==='kcal'||mode==='p'?`<div class="small mute" style="margin-top:6px">The amount is worked out for you: <b id="fdG">${fd.ps?r1(it.kcal/(fd.ps.kcal||1))+' servings':r0(it.g)+' g'}</b></div>`:''}
  <div class="card" style="margin-top:12px"><div class="tot" style="margin:0"><span><span class="num" id="fdK">${fmt(it.kcal)}</span> kcal</span><span class="small" id="fdM">${macroDots(it)}</span></div>
   <div class="small mute" id="fdMi" style="margin-top:6px">${microLine(it)}</div></div>
  <div class="act"><button class="pri" data-act="fdAdd">Add to meal</button></div>
  ${SQ?'':'<div class="row" style="margin-top:8px"><button class="btn flat grow" data-act="fdLogNow">Log right now</button></div>'}`;
}
const microLine=it=>{const m=it.mi||{};const parts=MICROS.filter(x=>x[0]!=='fib'&&m[x[0]]!=null&&m[x[0]]>0).slice(0,6).map(x=>`${x[1]} ${r1(m[x[0]])} ${x[2]}`);return parts.length?esc(parts.join(' · ')):'Fibre '+r1(it.fib)+' g'};
ACT.fdMode=b=>{const it=fdItem();FD.mode=b.dataset.v;const fd=FD.fd;FD.val=FD.mode==='g'?r0(it.g):FD.mode==='kcal'?r0(it.kcal):FD.mode==='p'?r0(it.p):fd.ps?r1(it.kcal/(fd.ps.kcal||1)):r1(it.g/((fd.serv[FD.si]||{}).g||100));drawSheet()};
function fdRefresh(){const it=fdItem();const k=$('#fdK');if(!k)return;k.textContent=fmt(it.kcal);$('#fdM').innerHTML=macroDots(it);$('#fdMi').textContent=microLine(it).replace(/&amp;/g,'&');const g=$('#fdG');if(g)g.textContent=FD.fd.ps?r1(it.kcal/(FD.fd.ps.kcal||1))+' servings':r0(it.g)+' g'}
INPUTS.push(e=>{if(!FD)return false;if(e.target.id==='fdVal'){FD.val=e.target.value;fdRefresh();return true}if(e.target.id==='fdServ'){FD.si=+e.target.value;fdRefresh();return true}return false});
ACT.fdAdd=()=>{const it=fdItem();if(!(it.kcal>0||it.p>0)){toast('Enter an amount');return}if(!M)M=newMeal('search');M.items.push(it);if(['ai','barcode'].includes(FD.fd.src))M.est=1;toast(`${it.name}: ${fmt(it.kcal)} kcal added`);
  if(SH.length>1){popSheet()}else{sheet(mealReview)}};
ACT.fdLogNow=()=>{const it=fdItem();M=newMeal('search');M.items=[it];if(['ai','barcode'].includes(FD.fd.src))M.est=1;M.name=FD.fd.name;sheet(mealReview);saveMeal()};
ACT.customFood=()=>pushSheet(()=>`${shead('Custom food')}<label for="cfN">Name</label><input id="cfN" placeholder="e.g. Mom’s harira">
  <div class="small mute" style="margin:10px 0 6px">Values per</div><div class="grid2"><div class="g" data-u="g"><input id="cfG" type="number" inputmode="decimal" value="100"></div><div></div>
  ${[['cfK','Calories'],['cfP','Protein (g)'],['cfC','Carbs (g)'],['cfF','Fat (g)']].map(([i,l])=>`<div><label for="${i}">${l}</label><input id="${i}" type="number" inputmode="decimal"></div>`).join('')}</div>
  <div class="act"><button class="pri" data-act="cfSave">Save food</button></div>`);
ACT.cfSave=()=>{const n=($('#cfN').value||'').trim(),g=+$('#cfG').value||100,v=i=>num($(i).value)*100/g;if(!n){toast('Name it');return}
  const p=v('#cfP'),c=v('#cfC'),f=v('#cfF');let k=v('#cfK');if(!k)k=p*4+c*4+f*9;if(!k){toast('Add calories or macros');return}
  const fd={id:uid(),name:n.slice(0,70),brand:'',src:'custom',per:{kcal:k,p,c,f,fib:0,mi:{}},serv:g!==100?[{n:'portion',g}]:[]};saveFood(fd);FD=null;popSheet();openDetail(fd,false)};

/* ----- recipes ----- */
function recipeFood(r){const t=r.tot,n=r.servings||1,tg=r.items.reduce((a,i)=>a+(+i.g||0),0);
  return{id:r.id,name:r.name,src:'recipe',ps:{kcal:t.kcal/n,p:t.p/n,c:t.c/n,f:t.f/n,fib:(t.fib||0)/n,mi:Object.fromEntries(Object.entries(t.mi||{}).map(([k,v])=>[k,v/n]))},serv:[{n:'serving',g:tg/n}]}}
ACT.saveRecipeFromMeal=()=>{syncName();if(!M.items.length){toast('Add foods first');return}pushSheet(()=>`${shead('Save as recipe')}<label for="rcN">Recipe name</label><input id="rcN" value="${esc(M.name||'')}"><label for="rcS" style="margin-top:10px">How many servings does this make?</label><input id="rcS" type="number" inputmode="numeric" value="1"><div class="act"><button class="pri" data-act="rcSave">Save recipe</button></div>`)};
ACT.rcSave=()=>{const n=($('#rcN').value||'').trim()||'Recipe',sv=Math.max(1,+$('#rcS').value||1),items=M.items.map(roundItem);
  S.recipes.unshift({id:uid(),name:n.slice(0,60),servings:sv,items,tot:sumItems(items)});persist('lib');popSheet();toast('Recipe saved: '+n)};
ACT.importRecipe=()=>sheet(()=>`${shead('Import a recipe')}<div class="small mute" style="margin-bottom:8px">Paste the ingredient list (and servings) from any recipe page or note. ${AIN} works out the nutrition.</div><textarea id="riTxt" style="min-height:180px" placeholder="Serves 4&#10;500 g chicken thighs&#10;2 tbsp olive oil&#10;1 onion…"></textarea><div class="act"><button class="pri" data-act="riRun">Import</button></div>`);
ACT.riRun=async()=>{const t=($('#riTxt').value||'').trim();if(!t){toast('Paste a recipe');return}
  sheet(()=>`${shead('Importing…')}<div class="loading"><div class="spin"></div>${AIN} is reading the recipe…</div>`);
  try{const o=await aiJSON(`Turn this recipe into nutrition data. Estimate grams for every ingredient as used in the whole recipe and its nutrition for that amount. ${MI_UNITS} Reply with JSON only: {"name":"recipe name","servings":4,"items":[{"name":"ingredient","grams":0,"kcal":0,"protein":0,"carbs":0,"fat":0,"fiber":0,"micros":{${MI_JSON}}}]}\n\nRECIPE:\n${t.slice(0,6000)}`);
    const m=cleanMeal(o),sv=Math.max(1,Math.round(+o.servings||1)),items=m.items.map(roundItem);
    S.recipes.unshift({id:uid(),name:m.name,servings:sv,items,tot:sumItems(items)});persist('lib');
    const r=S.recipes[0];sheet(()=>`${shead(r.name)}<div class="hero"><div class="num" style="font-size:32px">${fmt(r.tot.kcal/r.servings)} kcal</div><div class="small">per serving · ${r.servings} servings · ${macroDots({p:r.tot.p/r.servings,c:r.tot.c/r.servings,f:r.tot.f/r.servings})}</div></div><div class="list" style="margin-top:12px">${r.items.map(i=>`<div class="li nt"><span class="t">${esc(i.name)}</span><span class="k num">${fmt(i.kcal)}</span><span class="s">${r0(i.g)} g</span></div>`).join('')}</div><div class="act"><button class="btn flat" data-act="close">Done</button><button class="pri" data-act="logRecipe" data-id="${esc(r.id)}">Log a serving</button></div>`)}
  catch(e){sheet(()=>`${shead('Couldn’t import')}<div class="note">${esc(aiErr(e))}</div>`)}};
ACT.logRecipe=b=>{const r=S.recipes.find(x=>x.id===b.dataset.id);if(!r)return;M=newMeal('recipe');FD=null;SQ=null;openDetail(recipeFood(r),true)};
ACT.recipes=()=>sheet(()=>`${shead('Recipes')}<div class="row" style="margin-bottom:10px"><button class="btn flat" data-act="importRecipe">Import from text</button></div>${S.recipes.length?`<div class="list">${S.recipes.map(r=>`<div class="li nt"><span class="t">${r.steps?`<button class="ghost" style="padding:0;min-height:32px;text-align:left" data-act="cookSaved" data-id="${esc(r.id)}">${esc(r.name)}</button>`:esc(r.name)}</span><button class="btn flat" style="grid-row:span 2" data-act="logRecipe" data-id="${esc(r.id)}">Log</button><span class="s">${fmt(r.tot.kcal/r.servings)} kcal per serving · ${r.servings} servings · <button class="ghost danger" style="min-height:28px;padding:0" data-act="rmRecipe" data-id="${esc(r.id)}">Delete</button></span></div>`).join('')}</div>`:'<div class="empty">Build a meal and tap “Save as recipe”, or import one from text.</div>'}`);
ACT.rmRecipe=b=>twoTap(b,'Tap again',()=>{S.recipes=S.recipes.filter(r=>r.id!==b.dataset.id);persist('lib');drawSheet()});

/* ----- quick add, favourites, copy day ----- */
ACT.manual=()=>{if(!ready())return;M=newMeal('manual');sheet(()=>`${shead('Quick add')}<label for="qN">Name</label><input id="qN" placeholder="e.g. Protein shake"><div class="grid2" style="margin-top:10px">${[['qK','Calories'],['qP','Protein (g)'],['qC','Carbs (g)'],['qF','Fat (g)']].map(([i,l])=>`<div><label for="${i}">${l}</label><input id="${i}" type="number" inputmode="decimal"></div>`).join('')}</div><div class="act"><button class="btn flat" data-act="close">Cancel</button><button class="pri" data-act="qSave">Next</button></div>`)};
ACT.qSave=()=>{const p=num($('#qP').value),c=num($('#qC').value),f=num($('#qF').value);let k=num($('#qK').value);if(!k)k=p*4+c*4+f*9;if(!k){toast('Enter calories or macros');return}const n=($('#qN').value||'Quick add').trim();M.items=[{name:n,g:0,kcal:k,p,c,f,fib:0}];M.name=n;sheet(mealReview)};
let RELOG=[];
ACT.relog=b=>{const m=RELOG[+b.dataset.i];if(!m||!ready())return;const dd=parseDk(day),now=new Date();dd.setHours(now.getHours(),now.getMinutes());
  const meal={id:uid(),t:day===today()?Date.now():dd.getTime(),name:m.name,items:JSON.parse(JSON.stringify(m.items||[])),tot:{...mealTot(m)},src:'relog'};if(m.ph){meal.ph=m.ph;meal.pu=m.pu}
  dayDoc(day).meals.push(meal);persist('d-'+day);render();const k=day;toast(`${m.name} logged · ${fmt(meal.tot.kcal)} kcal`,()=>{const d=dayDoc(k);d.meals=d.meals.filter(x=>x.id!==meal.id);persist('d-'+k);render()})};
ACT.copyPrev=b=>{const from=addDays(day,-1),ms=getDay(from).meals;if(!ms.length){toast('Nothing logged '+fmtDay(from).toLowerCase());return}
  twoTap(b,`Copy ${ms.length} meal${ms.length>1?'s':''}?`,()=>{const d=dayDoc(day);for(const m of ms){const n={...JSON.parse(JSON.stringify(m)),id:uid()};const o=new Date(m.t),dd=parseDk(day);dd.setHours(o.getHours(),o.getMinutes());n.t=dd.getTime();d.meals.push(n)}persist('d-'+day);render();toast('Copied '+ms.length+' meals')})};
ACT.micros=()=>sheet(microSheet);
function microSheet(){const t=dayTotals(day);return`${shead('Micronutrients')}<div class="small mute" style="margin-bottom:8px">${esc(fmtDay(day))} · from foods with micronutrient data (photo, label, barcode and search logs). Tap one to see which foods it came from.</div>
  <div class="card">${MICROS.map(([k,n,u,tg,lim])=>{const v=k==='fib'?t.fib:t.mi[k],T=microTarget(k)||tg;return`<button class="mrow" data-act="contrib" data-k="${k}"><span>${n}</span><span class="bar"><i style="width:${Math.min(100,(v||0)/T*100)}%;background:${lim?'var(--f)':'var(--blue)'}"></i></span><span class="num">${v==null?'no data':fmt(v)+' / '+fmt(T)+' '+u}</span></button>`}).join('')}</div>
  <div class="small mute" style="margin-top:8px">Orange bars are upper limits (sugar, saturated fat, sodium); blue bars are amounts to reach.</div>`}
ACT.contrib=b=>{const k=b.dataset.k,[,n,u]=MICROS.find(m=>m[0]===k),rows=[];
  for(const m of getDay(day).meals)for(const i of m.items||[]){const v=k==='fib'?+i.fib||0:((i.mi||{})[k]||0);if(v>0)rows.push({n:i.name,v,meal:m.name})}
  rows.sort((a,b)=>b.v-a.v);const tot=rows.reduce((a,r)=>a+r.v,0)||1;
  pushSheet(()=>`${shead(n)}${rows.length?`<div class="card">${rows.slice(0,15).map(r=>`<div class="mrow"><span style="overflow-wrap:anywhere">${esc(r.n)}</span><span class="bar"><i style="width:${r.v/tot*100}%;background:var(--blue)"></i></span><span class="num">${r1(r.v)} ${u}</span></div>`).join('')}</div>`:'<div class="empty">No logged food has data for this yet.</div>'}`)};

/* ----- Food tab ----- */
VIEW.food=function(){
  const tg=targetsFor(day),t=dayTotals(day),d=getDay(day),wk=monday(day),days=[...Array(7)].map((_,i)=>addDays(wk,i));
  const meals=[...d.meals].sort((a,b)=>a.t-b.t);
  const seen=new Set();RELOG=[];
  for(const f of S.favs)if(!seen.has(f.name)){seen.add(f.name);RELOG.push({...f,fav:1})}
  for(const k of Object.keys(S.days).sort().reverse()){for(const m of [...(S.days[k].meals||[])].reverse()){if(RELOG.length>=14)break;if(!seen.has(m.name)){seen.add(m.name);RELOG.push(m)}}if(RELOG.length>=14)break}
  const mac=(n,v,g,c)=>`<div><div class="row small" style="justify-content:space-between"><b>${n}</b><span class="mute">${r0(v)}/${r0(g)}</span></div><div class="bar" style="margin-top:4px"><i style="width:${Math.min(100,v/(g||1)*100)}%;background:${c}"></i></div></div>`;
  let lastH=-1;const tl=meals.map(m=>{const h=new Date(m.t).getHours();const head=h!==lastH?`<div class="tlh"><span>${esc(fmtTime(m.t))}</span>&nbsp;</div>`:'';lastH=h;const tt=mealTot(m);
    return head+`<div class="list" style="margin-bottom:8px"><button class="li" data-act="editMeal" data-id="${esc(m.id)}">${thumb(m,ICON.book)}<span class="t">${esc(m.name)}</span><span class="k num">${fmt(tt.kcal)}<small> kcal</small></span><span class="s">${m.est?'<span class="est">Estimate</span> ':''}${macroDots(tt)}</span></button></div>`}).join('');
  const wg=tg.water,wv=d.water;
  return`${topBar(fmtLong(day))}<h1>Food log</h1>${todayPill()}
  <div class="card" style="padding:10px"><div style="display:grid;grid-template-columns:28px repeat(7,minmax(0,1fr)) 28px;gap:2px;align-items:center">
   <button data-act="week" data-n="-7" aria-label="Previous week" style="min-height:40px">‹</button>
   ${days.map(k=>{const fut=k>today(),has=getDay(k).meals.length;return`<button data-act="pickDay" data-k="${k}" ${fut?'disabled':''} style="min-height:52px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px;color:var(--mute)"><span>${esc(parseDk(k).toLocaleDateString(undefined,{weekday:'narrow'}))}</span><span style="width:30px;height:30px;border-radius:15px;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;${k===day?'background:linear-gradient(180deg,#2b84ff,#0a5fee);color:#fff;box-shadow:0 4px 10px rgba(10,108,255,.35)':'color:var(--ink)'}">${parseDk(k).getDate()}</span><i style="width:4px;height:4px;border-radius:2px;background:${has?'var(--blue)':'transparent'}"></i></button>`}).join('')}
   <button data-act="week" data-n="7" aria-label="Next week" ${addDays(wk,7)>today()?'disabled':''} style="min-height:40px">›</button></div></div>
  <div class="card" style="margin-top:12px"><div class="row" style="justify-content:space-between;align-items:baseline"><div><span class="num" style="font-size:32px">${fmt(t.kcal)}</span> <span class="mute">/ ${fmt(tg.kcal)} kcal</span></div><span class="pill blue">${t.kcal<=tg.kcal?fmt(tg.kcal-t.kcal)+' left':fmt(t.kcal-tg.kcal)+' above target'}</span></div>
   ${tg.old?'<div class="small mute">No target was recorded that day; your current plan is shown.</div>':''}${tg.step?`<div class="small mute">Includes ${tg.step>0?'+':''}${tg.step} kcal step adjustment</div>`:''}
   <div class="grid2 mac3" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:12px">${mac('Protein',t.p,tg.p,'var(--p)')}${mac('Carbs',t.c,tg.c,'var(--c)')}${mac('Fat',t.f,tg.f,'var(--f)')}</div></div>
  ${RELOG.length?`<h2>Log again</h2><div class="chips">${RELOG.map((m,i)=>`<button class="chip" data-act="relog" data-i="${i}">${m.fav?'★ ':''}${esc(m.name)}<b>${fmt(mealTot(m).kcal)}</b></button>`).join('')}</div>`:''}
  <h2>Meals<small><button class="ghost" style="min-height:30px" data-act="copyPrev">${ICON.copy.replace('class="i"','class="i" style="width:16px;height:16px;vertical-align:-3px"')} Copy previous day</button></small></h2>
  ${meals.length?`<div class="tl">${tl}</div>`:'<div class="empty">Nothing logged yet. Tap + to snap, search, scan or describe a meal.</div>'}
  <div class="row" style="margin-top:10px"><button class="btn grow" data-act="manual">Quick add</button><button class="btn grow" data-act="recipes">Recipes</button></div>
  ${meals.length?`<label class="check" style="margin:12px 4px 0"><input type="checkbox" id="dayInc" ${(S.days[day]||{}).inc?'checked':''}> I didn’t log everything this day (leave it out of averages and calorie burn)</label>`:''}
  <h2>Micronutrients<small><button class="ghost" style="min-height:30px" data-act="micros">All</button></small></h2>
  <div class="card">${MICROS.slice(0,4).map(([k,n,u,tgt,lim])=>{const v=k==='fib'?t.fib:t.mi[k],T=microTarget(k)||tgt;return`<button class="mrow" data-act="contrib" data-k="${k}"><span>${n}</span><span class="bar"><i style="width:${Math.min(100,(v||0)/T*100)}%;background:${lim?'var(--f)':'var(--blue)'}"></i></span><span class="num">${v==null?'no data':fmt(v)+' / '+fmt(T)+' '+u}</span></button>`}).join('')}</div>
  <h2>Water<small>${wv*250} / ${wg*250} ml</small></h2>
  <div class="card row"><button class="btn flat" data-act="water" data-n="-1" aria-label="Remove a glass">−</button><div class="grow" style="display:grid;grid-template-columns:repeat(${Math.max(wg,wv)},minmax(0,1fr));gap:4px">${[...Array(Math.max(wg,wv))].map((_,i)=>`<button style="min-height:38px;border-radius:9px;background:${i<wv?'linear-gradient(180deg,#5ac8fa,#0a84ff)':'var(--card2)'}" data-act="waterSet" data-n="${i+1}" aria-label="${i+1} glasses"></button>`).join('')}</div><button class="btn flat" data-act="water" data-n="1" aria-label="Add a glass">+</button></div>`;
};
INPUTS.push(e=>{if(e.target.id!=='dayInc')return false;if(e.type==='change'){const d=dayDoc(day);if(e.target.checked)d.inc=1;else delete d.inc;persist('d-'+day);toast(d.inc?'Marked incomplete':'Marked complete')}return true});
ACT.week=b=>{let n=addDays(day,+b.dataset.n);if(n>today())n=today();day=n;render()};
ACT.pickDay=b=>{day=b.dataset.k;render()};
ACT.water=ACT.waterSet=b=>{if(!ready())return;const d=dayDoc(day),n=+b.dataset.n;d.water=clamp(b.dataset.act==='water'?(d.water||0)+n:(n===d.water?n-1:n),0,40);persist('d-'+day);render()};
