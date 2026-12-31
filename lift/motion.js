/* ===== motion: springs, sheets you can throw, press feedback, scrolling title =====
   A sheet follows the finger, keeps the speed it was let go with, and can be caught again at any moment.
   Every animation starts from where things are on screen, never from where they were meant to be. */
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* damping 1 = settles with no bounce; response = how quickly it gets there, in seconds */
function spring({from,to,v=0,damping=1,response=.35,step,done}){
  const w=2*Math.PI/response,z=damping,x0=from-to,s={x:from,v,stop(){on=false}};let on=true,t0=null;
  const at=t=>{if(z>=1){const b=v+w*x0,e=Math.exp(-w*t);return[(x0+b*t)*e,(b-w*(x0+b*t))*e]}
    const d=w*Math.sqrt(1-z*z),b=(v+z*w*x0)/d,e=Math.exp(-z*w*t),c=Math.cos(d*t),n=Math.sin(d*t);return[e*(x0*c+b*n),e*((b*d-z*w*x0)*c-(x0*d+z*w*b)*n)]};
  const f=t=>{if(!on)return;if(t0==null)t0=t;const [x,vx]=at((t-t0)/1000);s.x=to+x;s.v=vx;
    if(Math.abs(x)<.4&&Math.abs(vx)<8||t-t0>2500){on=false;s.x=to;s.v=0;step(to);done&&done();return}step(s.x);requestAnimationFrame(f)};
  requestAnimationFrame(f);return s;
}
const project=(v,rate=.99)=>v/1000*rate/(1-rate);               // where a flick would come to rest
const rubber=(over,size)=>over*size*.55/(size+.55*Math.abs(over)); // give a little past the edge, then resist

/* ----- the sheet ----- */
let SY=0,SA=null,SV=0;                                            // position, running spring, speed at release
const panelEl=$('#panel'),scrimEl=document.querySelector('.scrim');
function placeSheet(y){SY=y;panelEl.style.transform=y?`translateY(${y}px)`:'';scrimEl.style.opacity=y>0?Math.max(0,1-y/(panelEl.offsetHeight||1)):''}
function sheetIn(){
  document.querySelectorAll('.ghost-sheet').forEach(g=>g.remove());if(SA)SA.stop();SA=null;SV=0;
  if(calm()){placeSheet(0);panelEl.animate&&panelEl.animate([{opacity:0},{opacity:1}],180);return}
  const h=panelEl.offsetHeight;placeSheet(h);SA=spring({from:h,to:0,response:.36,step:placeSheet});
}
/* closing: the app is usable again at once, while a copy of the sheet leaves the way it came */
function sheetOut(){
  if(SA)SA.stop();SA=null;const y=SY,v=Math.max(0,SV),h=panelEl.offsetHeight;SV=0;
  if(h&&!document.hidden){
    const g=document.createElement('div');g.className='sheet ghost-sheet';g.setAttribute('aria-hidden','true');g.inert=true;
    const s=document.createElement('div');s.className='scrim';const p=panelEl.cloneNode(true),vals=[...panelEl.querySelectorAll('input,textarea')];
    p.querySelectorAll('input,textarea').forEach((e,i)=>{e.value=vals[i].value});p.removeAttribute('role');p.removeAttribute('id');p.querySelectorAll('[id],[data-act]').forEach(e=>{e.removeAttribute('id');e.removeAttribute('data-act')});
    g.append(s,p);document.body.append(g);p.scrollTop=panelEl.scrollTop;const o=1-y/h;
    if(calm()){const a=g.animate([{opacity:1},{opacity:0}],180);a.onfinish=()=>g.remove();setTimeout(()=>g.remove(),400)}
    else{const mv=x=>{p.style.transform=`translateY(${x}px)`;s.style.opacity=Math.max(0,Math.min(o,1-x/h))};mv(y);spring({from:y,to:h+30,v,response:.32,step:mv,done:()=>g.remove()});setTimeout(()=>g.remove(),1500)}
  }
  placeSheet(0);
}
{let st=null;                                                     // drag: null, or {y,x,base,on,pts}
const start=e=>{
  if(!sheetOpen()||e.touches.length>1){st=null;return}
  const t=e.target,handle=t.closest('.grab,.shead');
  if(panelEl.scrollTop>0&&!handle||t.closest('input,textarea,select')){st=null;return}
  const base=SY;if(SA){SA.stop();SA=null}
  st={y:e.touches[0].clientY,x:e.touches[0].clientX,base,on:base>0,pts:[[e.timeStamp,e.touches[0].clientY]]}};
const move=e=>{
  if(!st)return;const y=e.touches[0].clientY,dy=y-st.y,dx=e.touches[0].clientX-st.x;
  if(!st.on){if(Math.abs(dy)<8&&Math.abs(dx)<8)return;if(dy<=0||Math.abs(dx)>dy){st=null;return}st.on=true;if(document.activeElement&&panelEl.contains(document.activeElement))document.activeElement.blur()}
  if(e.cancelable)e.preventDefault();st.pts.push([e.timeStamp,y]);if(st.pts.length>6)st.pts.shift();
  const to=st.base+dy;placeSheet(to>=0?to:rubber(to,panelEl.offsetHeight))};
const end=()=>{
  if(!st)return;const s=st;st=null;if(!s.on)return;
  const a=s.pts[0],b=s.pts[s.pts.length-1],dt=b[0]-a[0],v=dt>8?(b[1]-a[1])/dt*1000:0;
  if((SY-s.base>12||v>250)&&SY+project(v)>Math.min(140,panelEl.offsetHeight*.35)){SV=v;ACT.close();if(!sheetOpen())return}
  SV=0;SA=spring({from:SY,to:0,v,damping:Math.abs(v)>200?.8:1,response:.32,step:placeSheet})};
panelEl.addEventListener('touchstart',start,{passive:true});panelEl.addEventListener('touchmove',move,{passive:false});
panelEl.addEventListener('touchend',end);panelEl.addEventListener('touchcancel',end)}

/* iPhone only shows a button as pressed when the page listens for touches */
document.addEventListener('touchstart',()=>{},{passive:true});

/* ----- title that shrinks into the top bar, and the sliding tab highlight ----- */
const TABI={dash:0,food:1,train:3,strategy:4};
let lastTab=null;
function chrome_(){
  const v=$('#view'),h=v.querySelector('h1'),n=$('#nbar'),t=document.querySelector('.tabs');
  t.style.setProperty('--i',TABI[tab]??0);t.classList.toggle('none',TABI[tab]==null);
  n.firstElementChild.textContent=h?h.textContent:'';n.classList.toggle('on',!!h&&!v.querySelector('.wbar')&&v.scrollTop>h.offsetTop+h.offsetHeight-54);
}
$('#view').addEventListener('scroll',chrome_,{passive:true});
/* called after every draw; only a real change of tab moves */
function settleView(){
  const w=$('#view').firstElementChild,moved=lastTab!=null&&lastTab!==tab;
  if(moved)$('#view').scrollTop=0;
  if(moved&&w&&w.animate)w.animate(calm()?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:calm()?150:260,easing:'cubic-bezier(.2,.8,.2,1)'});
  lastTab=tab;chrome_();
}
