'use strict';
const find = (selector, parent=document) => parent.querySelector(selector);
const all = (selector, parent=document) => [...parent.querySelectorAll(selector)];
const root = document.documentElement;
const scenes = all('.scene');
const pad = number => String(number).padStart(2, '0');
const clamp = (v, min=0, max=1) => Math.min(max,Math.max(min,v));
const mediaMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let animate = !mediaMotion.matches;
let current = -1;
let ticking = false;
const chapters = find('#chapters');
const essay = find('#essay');
const next = find('#next');
const motion = find('#motion');
const sound = find('#sound');
const audio = find('#score');
const footer = find('#foot');
const mast = find('#mast');
const portrait = find('#portrait');
const dust = find('#dust');
const orbit = find('#orbit');
const hands = find('.hands');

let focusAfterEssay = null;

// All forms of navigation share the same six anchors and reading position.
scenes.forEach((scene,i)=>{
  const link = document.createElement('a');
  link.href = '#'+scene.id;
  link.dataset.num = pad(i+1);
  link.textContent = scene.dataset.label;
  find('.contents').append(link);
  const tick = link.cloneNode(false);
  tick.setAttribute('aria-label',scene.dataset.label);
  find('.segments').append(tick);
});
const navLinks = all('.segments a,.contents a');
const reducedScroll = () => animate ? 'smooth' : 'instant';
function jump(index,record=true) {
  const target = scenes[index];
  if(!target) return;
  if(chapters.open) chapters.close();
  if(record && location.hash!=='#'+target.id) history.pushState(null,'','#'+target.id);
  find('h1,h2',target).focus({preventScroll:true});
  target.classList.add('visible');
  target.scrollIntoView({behavior:reducedScroll(),block:'start'});
}
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  const ix=scenes.findIndex(s=>'#'+s.id===link.hash);
  if(link===next && ix===current){
    event.preventDefault();
    const remaining=scenes[current].getBoundingClientRect().bottom-window.innerHeight;
    window.scrollBy({top:Math.min(remaining,window.innerHeight*.68),behavior:reducedScroll()});
  }else if(ix>=0){ event.preventDefault(); jump(ix); }
});
document.addEventListener('keydown',event=>{
  if(chapters.open||essay.open||event.altKey||event.ctrlKey||event.metaKey) return;
  if(event.key==='ArrowRight'|| event.key==='ArrowLeft'){
    event.preventDefault();
    jump(clamp(current+(event.key==='ArrowRight'?1:-1),0,scenes.length-1));
  }
});
find('#show-chapters').onclick=()=>chapters.showModal();
all('.essay-btn').forEach(btn=>btn.onclick=()=>{
  focusAfterEssay=chapters.open ? find('#show-chapters') : btn;
  if(chapters.open) chapters.close();
  essay.showModal();
  essay.scrollTop=0;
});
essay.addEventListener('close',()=>focusAfterEssay?.focus({preventScroll:true}));
all('dialog').forEach(dialog=>{
  all('.close,.return',dialog).forEach(btn=>btn.onclick=()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if(event.target===dialog && event.clientX<dialog.getBoundingClientRect().left) dialog.close();
  });
});
const updateAudio = () => {
  const on = !audio.paused;
  sound.setAttribute('aria-pressed',String(on));
  find('.sound-label').textContent=on?'Sound on':'Sound off';
};
audio.volume=.78;
audio.onplaying=audio.onpause=updateAudio;
sound.onclick=async()=>{
  if(!audio.paused){ audio.pause(); return; }
  try{await audio.play();}
  catch(error){
    updateAudio();
    const notice=find('#notice');
    notice.textContent='Sound unavailable. You can continue reading.';
    setTimeout(()=>notice.textContent='',3600);
  }
};

const handoffStates=[
  ['“Run the tests I wrote.”','You choose what counts as a failure. The machine checks for it.'],
  ['“What could my tests miss?”','AI suggests a failure you hadn’t considered. You decide whether its reasoning holds up.'],
  ['“Tell me whether to launch.”','AI chooses the tests and interprets the results. What judgment is left for you to practise?']
];
function setDelegation(step) {
  all('[data-step]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.step)===step)));
  find('#handoff').style.setProperty('--step',step);
  find('.prompt').textContent=handoffStates[step][0];
  find('.explain').textContent=handoffStates[step][1];
  if(animate) find('.delegation-quote').animate([{opacity:.2,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
}
all('[data-step]').forEach(btn=>btn.onclick=()=>setDelegation(+btn.dataset.step));

// In this fictional rehearsal there is exactly one submission per student.
// Each block represents ten records. The extra blocks come from a separate log.
const saved=1000, total=1040;
const mosaic=find('#mosaic');
for(let i=0;i<total/10;i++)mosaic.append(document.createElement('i'));
const decision=find('#decision');
const copy=find('#decision-copy');
const actions=find('#decision-actions');
const reset=find('#reset-case');
const reflection=find('#reflection');
const heading=find('#decision-title');
const report=find('#report');
const first={title:heading.innerHTML,copy:copy.innerHTML,actions:actions.innerHTML,reflection:reflection.textContent};
const choices={
  inspect:{
    title:'What would you check?',
    copy:['The AI started with records already in the database and checked each one for a receipt.','You could repeat that test or compare its results with a separate log of everyone who pressed Submit.'],
    buttons:[['repeat','Rerun the test'],['verify','Check the entry log']]
  },
  repeat:{
    title:'Another perfect score.',
    copy:['The second run agrees with the first. Both tests start at the same place.','What happens to a student whose application disappears before it reaches the database?'],
    buttons:[['verify','Check the entry log'],['approve','Approve anyway']]
  },
  approve:{
    title:'The test missed 40 students.',
    copy:['After your approval, a colleague checks the rehearsal log. Of 1,040 students who pressed Submit, 40 never made it into the database.','The AI’s arithmetic was right. Its test excluded the very students who needed help.'],
    insight:'You had the final say. It took someone else, with a separate record, to see who was missing. Where will the next reviewer learn to look?'
  },
  verify:{
    title:'You caught 40 lost applications.',
    copy:['The independent log shows 1,040 students pressed Submit. Only 1,000 got a receipt. You pause the launch.','The AI tested saved records. You tested the promise to every student. Your team can trace those 40 attempts before launch.'],
    insight:'You caught the error because you knew what the test left out. Where will the next person learn to ask that question?'
  }
};
function renderDecision(key,follow=true) {
  const state=choices[key];
  const revealed=Boolean(state?.insight);
  heading.innerHTML=first.title;
  actions.innerHTML=first.actions;
  copy.innerHTML=first.copy;
  if(state){
    heading.textContent=state.title;
    copy.replaceChildren(...state.copy.map(text=>{const p=document.createElement('p');p.textContent=text;return p;}));
    actions.replaceChildren();
    if(revealed){
      const link=document.createElement('a');
      link.className='pill';
      link.href='#paradox';
      link.textContent='Continue the story';
      actions.append(link);
    }else{
      state.buttons.forEach(([value,label],i)=>{
        const button=document.createElement('button');
        button.dataset.choice=value;
        button.className=i===0?'pill':'pill outline';
        button.textContent=label;
        actions.append(button);
      });
    }
  }
  decision.classList.toggle('deciding',Boolean(state)&&!revealed);
  reset.hidden=!state;
  reset.textContent=revealed?'Try the other choice':'Start this decision over';
  reflection.textContent=state?.insight||first.reflection;
  report.classList.toggle('revealed',revealed);
  find('#attempts').hidden=find('#missing').hidden=!revealed;
  find('#test-figure').innerHTML=(revealed?(saved*100/total).toFixed(1):'100')+'<span>%</span>';
  find('#metric').textContent=revealed?'of all students who pressed Submit got a receipt':'of saved applications received a receipt';
  find('.report-label').textContent=revealed?'Independent check':key==='repeat'?'AI test report · Run 2':'AI test report';
  find('#verdict').textContent=revealed?'Each red square represents 10 lost applications.':key==='repeat'?'“All checks passed again.”':'“All checks passed. Ready to launch.”';
  if(animate && follow)report.animate([{opacity:.3,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:410,easing:'ease-out'});
  if(follow){
    heading.focus({preventScroll:true});
    decision.scrollIntoView({behavior:reducedScroll(),block:'start'});
    schedule();
  }
}
actions.onclick=event=>{
  const action=event.target.closest('[data-choice]');
  if(action)renderDecision(action.dataset.choice);
};
reset.onclick=()=>renderDecision(null);
find('#replay').onclick=()=>{
  setDelegation(0);renderDecision(null,false);
  all('details').forEach((el,i)=>el.open=i===0);
  jump(0);
};
all('.practices details').forEach(d=>d.addEventListener('toggle',()=>{
  if(d.open)all('.practices details').forEach(other=>{if(other!==d)other.open=false;});
  schedule();
}));

// Motion is bounded by each chapter's viewport, with a still frame for reduced motion.
let viewHeight=0, faceProgress=0, dustVisible=false,orbitVisible=false;
let pointer={x:-4,y:-4}, particles=[], dustCtx, orbitCtx, orbitSize;
let startTime=0, lastFrame=-1, animationFrame=0;
function fit(canvas){
  const dpr=Math.min(1.7,window.devicePixelRatio||1);
  const w=canvas.clientWidth,h=canvas.clientHeight;
  canvas.width=Math.max(1,Math.round(w*dpr)); canvas.height=Math.max(1,Math.round(h*dpr));
  const ctx=canvas.getContext('2d');
  if(ctx)ctx.setTransform(dpr,0,0,dpr,0,0);
  return ctx;
}
function setupArt(){
  dustCtx=fit(dust);orbitCtx=fit(orbit);
  orbitSize=orbit.clientWidth;
  let seed=42;
  const rand=()=> (seed=(seed*16807)%2147483647)/2147483647;
  const size=portrait.clientWidth;
  particles=Array.from({length:205},(_,i)=>{
    const y=.04+rand()*.89;
    const edge=.77-Math.max(0,y-.49)*.91-Math.max(0,.22-y)*.85;
    return {u:edge-.10+rand()*.14,v:y,step:.15+rand()*.4,drift:(rand()-.5)*.15,
        off:rand(),period:2.8+rand()*6.8,dim:Math.max(.85,(.0016+Math.pow(rand(),4)*.014)*size),red:i%7===0,line:i%17===0};
  });
  if(!animate) drawOrbit(0);
  schedule();
}
portrait.parentElement.addEventListener('pointermove',e=>{
  if(!animate||e.pointerType==='touch')return;
  const box=portrait.getBoundingClientRect();
  pointer.x=(e.clientX-box.left)/box.width;
  pointer.y=(e.clientY-box.top)/box.height;
});
portrait.parentElement.addEventListener('pointerleave',()=>{pointer.x=-4;pointer.y=-4;});
function drawDust(t){
  if(!dustCtx)return;
  const c=dustCtx,size=portrait.clientWidth;
  c.clearRect(0,0,dust.clientWidth,dust.clientHeight);
  for(const p of particles){
    const life=(t/p.period+p.off)%1;
    const travel=life*life*.55+.45*life;
    const x=p.u+travel*p.step+faceProgress*(.04+travel*.35);
    const y=p.v+p.drift*travel+Math.sin(t*1.4+p.off*17)*.005;
    const dx=x-pointer.x,dy=y-pointer.y;
    const pull=Math.max(0,1-Math.hypot(dx,dy)*5);
    const offset=pull*pull*3;
    c.fillStyle=p.red?'#fa3710':'#161714';
    c.globalAlpha=clamp(Math.sin(Math.PI*life)*1.12)*.88;
    const w=p.dim*(1-.47*travel)*(1+.9*pull);
    c.fillRect(Math.round((x-.42+offset*dx)*size),Math.round((y+.07+offset*dy)*size),p.line?w*8:w,p.line?1:w);
  }
  c.globalAlpha=1;
}
function drawOrbit(t){
  if(!orbitCtx)return;
  const c=orbitCtx,s=orbitSize, tau=2*Math.PI;
  c.clearRect(0,0,s,s);
  const loops=s>590?105:70, count=s>590?80:62;
  for(let i=0;i<loops;i++){
    const u=i/loops*tau+t*.039,cu=Math.cos(u),su=Math.sin(u);
    const spiral=Math.cos(u*3+t*.27);
    for(let j=0;j<count;j++){
      const v=j/count*tau+t*.15+.75*spiral+u*2;
      const cv=Math.cos(v),sv=Math.sin(v);
      const r=.296+.124*cv+.026*spiral;
      const z=.19*sv+.04*su;
      const x=cu*r,y=su*r*.887-z*.49,depth=su*r*.49+z*.887;
      const zoom=1/(1-.36*depth);
      const a=clamp(.51+.98*depth+.16*cv);
      const side=Math.max(1,s*.0027*zoom*(.77+.98*a));
      c.fillStyle=(i%17===0||j%21===0||cv<-.68)?'#ff4927':'#f9f7ed';
      c.globalAlpha=a;
      c.fillRect(s*(.50+x*zoom),s*(.50+y*zoom),side,side);
    }
  }
  c.globalAlpha=1;
}
function frame(now){
  animationFrame=0;
  if(document.hidden||!animate||(!orbitVisible&&!dustVisible)||chapters.open||essay.open)return;
  if(!startTime)startTime=now;
  if(now-lastFrame>=1000/32){
    lastFrame=now;
    const t=(now-startTime)*.001;
    if(dustVisible)drawDust(t);
    if(orbitVisible)drawOrbit(t);
  }
  animationFrame=requestAnimationFrame(frame);
}
function startFrame(){
  if(!animationFrame && animate && (dustVisible||orbitVisible))animationFrame=requestAnimationFrame(frame);
}
function setMotion(on){
  animate=on;
  root.classList.toggle('still',!on);
  root.classList.toggle('allow-motion',on);
  motion.setAttribute('aria-pressed',String(on));
  find('span',motion).textContent=on?'Motion on':'Motion off';
  if(!animate){
    dustCtx?.clearRect(0,0,dust.clientWidth,dust.clientHeight);
    drawOrbit(0);
  }
  schedule();
}
function update(){
  ticking=false;
  viewHeight=window.innerHeight;
  const bounds=scenes.map(el=>el.getBoundingClientRect());
  const middle=viewHeight*.48;
  const index=Math.max(0,bounds.findIndex(b=>b.top<=middle&&b.bottom>middle));
  document.body.classList.toggle('past-top',window.scrollY>30);
  const black=bounds[4];
  mast.classList.toggle('dark',black.top<mast.offsetHeight*.65&&black.bottom>mast.offsetHeight*.65);
  const footLine=viewHeight-footer.offsetHeight*.5;
  footer.classList.toggle('dark',black.top<footLine&&black.bottom>footLine);
  mast.style.setProperty('--header-bg',bounds[3].top<=0 && bounds[3].bottom>0?'#eeede7':'var(--paper)');
  footer.style.setProperty('--header-bg',bounds[3].top<footLine && bounds[3].bottom>footLine?'#eeede7':'var(--paper)');
  if(index!==current){
    current=index;
    find('.counter b').textContent=pad(index+1);
    navLinks.forEach(link=>{
      if(link.hash==='#'+scenes[index].id)link.setAttribute('aria-current','step');
      else link.removeAttribute('aria-current');
    });
  }
  const done = index === scenes.length-1;
  const more = bounds[index].bottom>viewHeight+40 && bounds[index].top<4;
  const caption = more?'Keep reading':done?'Back to top':index===0?'Scroll to explore':'Next chapter';
  const destination = more?scenes[index]:done?scenes[0]:scenes[index+1];
  if(find('span',next).textContent!==caption) find('span',next).textContent=caption;
  if(next.hash!=='#'+destination.id) next.href='#'+destination.id;
  find('.mouse',next).style.display=done&&!more?'none':'';
  scenes.forEach((el,i)=>{
    const b=bounds[i];
    if(b.top<viewHeight*.89&&b.bottom>0)el.classList.add('visible');
    if(b.bottom<0||b.top>viewHeight)el.classList.remove('visible');
  });
  faceProgress=clamp(-bounds[0].top/bounds[0].height);
  dustVisible=bounds[0].bottom>0;
  orbitVisible=black.top<viewHeight&&black.bottom>0;
  const handDistance=animate?clamp((bounds[1].top/viewHeight-.08),0,1):0;
  hands.style.setProperty('--apart',(handDistance*19)+'%');

  startFrame();
}
function schedule(){if(!ticking){ticking=true;requestAnimationFrame(update);}}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('scrollend',update,{passive:true});
window.addEventListener('resize',setupArt,{passive:true});
document.addEventListener('visibilitychange',schedule);
[essay,chapters].forEach(dialog=>dialog.addEventListener('close',schedule));
mediaMotion.addEventListener('change',ev=>setMotion(!ev.matches));
motion.onclick=()=>setMotion(!animate);
setMotion(animate);
setupArt();update();
root.classList.add('enhanced');
