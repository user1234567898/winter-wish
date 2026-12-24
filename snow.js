'use strict';
(() => {
const el=id=>document.getElementById(id);
const stage=el('stage'), cover=el('surprise'), song=el('song'), music=el('music'), greetings=el('greetings'), caption=el('caption'), restart=el('restart'),starButton=el('star'), box=el('box'),button=el('open'),letter=el('letter');
const canvas=el('weather'),ctx=canvas.getContext('2d'),universe=el('universe');
const prefersStill=window.matchMedia('(prefers-reduced-motion:reduce)').matches;
let magic;
try{magic=makeMagic(universe)}catch(_){
  const clone=universe.cloneNode(false);
  universe.replaceWith(clone);
  const gc=clone.getContext.bind(clone);
  clone.getContext=type=>type==='webgl'?null:gc(type);
  magic=makeMagic(clone);
}
const {sin,cos,PI,round,sqrt,pow,exp,max,min,abs}=Math,tau=PI*2,random=Math.random;
const clamp=v=>v<0?0:v>1?1:v,ss=v=>{v=clamp(v);return v*v*(3-2*v)},pulse=(v,x,s)=>exp(-((v-x)*(v-x))/(s*s));
const pick=arr=>arr[~~(random()*arr.length)],range=(a,b)=>a+(b-a)*random(),list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const shadow=el('shade');
let w,h,dpr,layout,elapsed=0,opening=null,heartAt=null,orb=0,spin=0,drag=null,started=false,reading=false,changed=0,showed=false;
let wantMusic=true,resumeMusic=false;
function resize(){
  w=stage.clientWidth;h=stage.clientHeight;
  dpr=min(window.devicePixelRatio||1,2.25,2350/max(w,h));
  canvas.width=round(w*dpr);canvas.height=round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  magic.resize(w,h,dpr);
  const size=min(.524*h,1.046*w),bottom=h*.758,top=bottom-size;
  layout={x:w/2,y:top,ht:size,bottom,box:cover.offsetWidth,giftY:h*.52};
  starButton.style.top=(top-size*.022)+'px';
  shadow.style.cssText='width:'+size*.91+'px;height:'+size*1.12+'px;top:'+(top-size*.01)+'px';
}
function sprite(sz,fn){
  const c=document.createElement('canvas');c.width=c.height=sz;fn(c.getContext('2d'),sz);return c
}
function lamp(rgb){
 return sprite(112,(c,s)=>{let gr=c.createRadialGradient(56,56,0,56,56,56);
  for(let [k,a] of [[0,1],[.065,.87],[.19,.43],[.39,.145],[.79,.019],[1,0]])gr.addColorStop(k,'rgba('+rgb+','+a+')');
  c.fillStyle=gr;c.fillRect(0,0,s,s)
 })
}
const honey=lamp('255,169,45'),pearl=lamp('255,241,184'),blush=lamp('255,56,76'),ice=lamp('152,207,255');
const airy=sprite(44,(c,s)=>{let g=c.createRadialGradient(22,22,0,22,22,22);g.addColorStop(0,'#eff7ff');g.addColorStop(.45,'#e7f4ff80');g.addColorStop(1,'#d8eaff00');c.fillStyle=g;c.fillRect(0,0,s,s)});
function image(tex,x,y,r,a=1,v=r){if(a<=.003||r<.01)return;ctx.globalAlpha=clamp(a);ctx.drawImage(tex,x-r,y-v,2*r,2*v)}
function fill(color,x,y,r,a=1){ctx.globalAlpha=clamp(a);ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
function path(c,arr,color){c.beginPath();c.moveTo(...arr[0]);for(let i=1;i<arr.length;i++)c.lineTo(...arr[i]);c.closePath();c.fillStyle=color;c.fill()}
function line(x,y,X,Y,color,width,a){ctx.globalAlpha=clamp(a);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
const gem=sprite(180,(c,s)=>{
 c.translate(90,90);
 for(let i=0;i<4;i++){
  c.rotate(PI/2);const g=c.createLinearGradient(0,0,87,0);g.addColorStop(0,'#fffde4');g.addColorStop(.3,'#ffe5a5');g.addColorStop(1,'#ffce6000');
  path(c,[[0,-8],[19,-2],[90,0],[19,2],[0,8]],g)
 }
});
function glitter(x,y,r,a=1){
 if(r<.1||a<=.002)return;
 image(honey,x,y,r*1.57,a*.87);image(gem,x,y,r,a,r*1.39);image(pearl,x,y,.37*r,a)
}
const flakes=list(260,i=>({x:random(),y:random(),z:random()**1.33,a:range(0,tau),k:range(.62,1.26),p:random()}));
const dust=list(150,i=>({x:random(),y:random(),p:random()*tau,r:range(.5,2.6),f:range(.55,1.71)}));
const bursts=[],comets=[];
function sky(t){
  let n=min(260,round(65+w*.155)),k=min(1.5,h/780+.14),fall=prefersStill?.25:1;
  for(let i=0;i<n;i++){
    let p=flakes[i],z=p.z;
    let x=(((p.x+t*.009*p.k*fall)%1)*1.18-.09)*w+sin(t*p.k+p.a)*z*17;
    let y=(((p.y+t*(.024+.053*z)*p.k*fall)%1)*1.13-.085)*h;
    let r=(.38+z*z*2.45)*k,a=.38+.27*sin(t*p.k*1.6+p.a);
    if(z>.9)image(airy,x,y,r*3.8,a*.57);else if(z>.73)image(airy,x,y,r*1.56,a);
    else fill('#daedff',x,y,r,a+.07)
  }
  let k0=min(w,h)/750;
  for(let i=0;i<min(150,80+w*.04);i++){
    const p=dust[i],a=.5+.5*sin(t*p.f+p.p),x=w*p.x,y=h*p.y;
    if(i<22)glitter(x,y,k0*p.r*(1+5*a),a*.75);
    else if(i<51){image(honey,x,y,p.r*6,a*.55);fill('#ffe3ad',x,y,p.r*.62,a*.84)}
    else fill('#ffd8a4',x,y,p.r*.48,a*.67)
  }
  if(!prefersStill){
    let id=Math.floor((t+1.8)/6.7),u=((t+1.8)%6.7)/1.28;
    if(u<1){
      let px=w*(.87-.12*cos(id*3))-u*.55*w,py=h*(.03+.11*sin(id*6)+u*.34);
      let g=ctx.createLinearGradient(px,py,px+w*.15,py-h*.093);g.addColorStop(0,'#ffefc6');g.addColorStop(1,'#b9d7ff00');
      line(px,py,px+w*.15,py-h*.093,g,1.3,sin(u*PI)*.84);glitter(px,py,10,sin(u*PI))
    }
  }
}
function fireworks(x,y,size,n=65,palette=0){
 const colors=[['#fff6b2','#ffd493','#ffae35','#ffeaea'],['#ffbac0','#ff6067','#ff9862','#ffe9ce'],['#a6edff','#f4ffea','#e8caff','#ffee9f']][palette];
 const now=elapsed;
 bursts.push({now,x,y,size,points:list(n,i=>{let a=range(0,tau),v=range(.4,1.14);return{sx:cos(a)*v,sy:sin(a)*v,life:range(.73,1.78),p:random(),col:pick(colors),size:range(.65,1.85)}})});
 if(bursts.length>11)bursts.shift()
}
function fireworksFrame(){
 for(let j=bursts.length-1;j>=0;j--){
  const b=bursts[j],t=elapsed-b.now;
  if(t>1.85){bursts.splice(j,1);continue}
  image(honey,b.x,b.y,b.size*.67,exp(-7*t));
  for(const o of b.points){
   let u=t/o.life;if(u>=1)continue;
   let f=1-pow(1-u,3),v=1-pow(1-max(0,u-.066),3),xx=b.x+b.size*o.sx*f,yy=b.y+b.size*(o.sy*f+.39*u*u);
   let a=(1-ss((u-.35)/.65))*(.72+.25*sin(t*13+o.p*tau));
   line(b.x+b.size*o.sx*v,b.y+b.size*(o.sy*v+.39*(u-.05)*(u-.05)),xx,yy,o.col,o.size*.9,a*.61);
   fill(o.col,xx,yy,o.size,a);if(o.p<.23)glitter(xx,yy,8*o.size,a)
  }
 }
 for(let j=comets.length-1;j>=0;j--){
  const b=comets[j],p=(elapsed-b.time)/.66;
  if(p>=1){comets.splice(j,1);continue}
  glitter(b.x+sin(b.a)*p*32,b.y-45*p,10*(1-p),1-p)
 }
}
function ribbon(t,open){
 let {x,y,ht,box:b,giftY:g}=layout;
 let k=1-ss((open-.59)/.88);if(k<=.003)return;
 let phase=t*.49;
 for(let j=0;j<3;j++){
  let last=null;
  for(let i=0;i<210;i++){
    const f=i/209,theta=(f-.5)*4.8+.32*sin(phase)+j*.032,r=b*(.688+.055*sin(phase*2+j*.23));
    const xx=x+sin(theta)*r,yy=g+b*(.135+.136*cos(theta)+.172*sin(theta)+.035*sin(phase+f*7)+j*.013);
    let amp=k*pow(sin(PI*f),.66)*(.74+.24*cos(f*9-t));
    if(cos(theta)<0&&abs(xx-x)<b*.48)amp=0;
    if(last)line(last[0],last[1],xx,yy,j===0?'#fff4b6':'#ffad4e',j===0?1.18:.68,amp*(j===0?.85:.47));
    last=[xx,yy];
    if(!j&&i%4===0)image(honey,xx,yy,b*.034,amp*.71);
    if(j===1){
      let dx=sin(i*871.3+t*.7)*b*.036,dy=cos(i*715.4+t*.42)*b*.057;
      fill('#ffcf75',xx+dx,yy+dy,b*.0031,amp*(.6+.4*sin(i+t*2)))
    }
    if(!j){let star=pow(max(0,cos(i*.066-t*1.8)),90);
      if(star>.82)glitter(xx,yy,b*.049*star,amp*.6)}
  }
 }
 for(let [i,j,n] of [[-.25,-.333,0],[.19,-.22,2.5],[-.325,.399,1.7],[.282,.191,4.7],[.004,-.18,1.1]]){
  let v=.5+.5*sin(t*2+n);glitter(x+b*i,g+b*(j-.013*sin(1.19*t)),b*(.019+.051*v),k*v)
 }
 image(pearl,x,g,b*.46,.22*k,b*.6);
}
function ballTexture(colors,pattern){
 return sprite(96,(c)=>{
  c.translate(48,48);c.fillStyle='#dbad56';c.fillRect(-6,-45,12,11);
  const g=c.createRadialGradient(-14,-17,0,-2,-2,37);
  colors.forEach((co,i)=>g.addColorStop(i/(colors.length-1),co));
  c.beginPath();c.arc(0,0,36.8,0,tau);c.fillStyle=g;c.fill();
  if(pattern){c.strokeStyle='#fff1ada8';c.lineWidth=1.8;
   for(let h of [-3,5]){c.beginPath();c.ellipse(0,h,35,7,0,0,PI);c.stroke()}}
  c.fillStyle='#fffeed';c.beginPath();c.ellipse(-13,-20,9,4,-.62,0,tau);c.fill();
  c.fillStyle='#fffadfc0';c.beginPath();c.arc(18,10,2.8,0,tau);c.fill();
 });
}
const ruby=['#fff1c4','#ff5d42','#e4131f','#780317','#cf2130'],amber=['#ffffd6','#ffe080','#fb9931','#a4490b','#faca62'],ivory=['#fffefa','#f8f5dd','#dfc8b9','#b37056','#ffddba'];
const gems=[ballTexture(ruby,false),ballTexture(amber,false),ballTexture(ivory,false),ballTexture(ruby,true),ballTexture(amber,true)];
const decorations=[];for(let j=0;j<11;j++){
 let f=(j+.8)/11.42,n=round(3+f*8);
 for(let i=0;i<n;i++)decorations.push({f:f+range(-.029,.026),a:i*tau/n+j*2.4+range(-.12,.12),size:range(.016,.03)*(.61+.57*f),k:pick([0,1,2,3,0,1,3,4])})
}
const lights=list(168,i=>({a:range(0,tau),f:sqrt(random()),p:range(0,tau),r:range(.007,.037)}));
function ornaments(t,angle,open,morph){
 let {x,y,ht}=layout;let alpha=1-ss(morph*1.7);if(!alpha||open<1.3)return;
 for(let a of decorations){
  let r=(.022+.36*a.f),v=cos(a.a+angle),z=r*v;
  let f=a.f+.124*z,xx=x+ht*r*sin(a.a+angle)*(1+.31*z),yy=y+f*ht;
  let k=ss((open-2.23-3.46*(1-a.f))/.86)*ss((v+.035)*2.4)*alpha;
  let flick=sin(t*2+a.a*317),s=ht*a.size*(.91+.19*v);
  if(k<.01)continue;
  image(a.k%3===0?blush:honey,xx,yy,s*2.3,k*.66);
  ctx.globalCompositeOperation='source-over';image(gems[a.k],xx,yy,s,k);ctx.globalCompositeOperation='lighter';
  if(flick>.65)glitter(xx-.3*s,yy-.41*s,s*1.38*ss((flick-.65)/.35),k)
 }
 for(let a of lights){
   let r=(.018+.371*a.f),v=cos(a.a+angle),z=r*v;
   let k=ss((open-1.82-3.57*(1-a.f))/.96)*ss((v+.08)*2.5)*alpha;
   let p=pow(.5+.5*sin(t*2.56+a.p*66),4);
   if(k>.01&&p>.05)glitter(x+ht*r*sin(a.a+angle)*(1+.31*z),y+(a.f+.124*z)*ht,a.r*ht*p,k)
 }
}

function topStar(t,opened,morph){
 const {x,y,ht}=layout,dy=y-.022*ht;
 const k=ss((opened-5.59)/.68)*(1-ss(morph*1.8));
 if(k<=.005)return;
 const r=ht*(.060+.003*sin(t*2.1)+.021*pulse(opened,6.22,.32))*k;
 image(honey,x,dy,r*5,.87*k);
 image(pearl,x,dy,r*2.46,.84*k);
 ctx.save();ctx.translate(x,dy);ctx.rotate(.055*sin(t*1.55));
 for(let i=0;i<16;i++){
   const a=t*.19+i*2.43,l=r*(1.43+.8*sin(t*1.2+i*4)+.81);
   let g=ctx.createLinearGradient(0,0,l*cos(a),l*sin(a));g.addColorStop(0,'#fff7bf');g.addColorStop(1,'#ffe78900');
   ctx.globalAlpha=.14*k;path(ctx,[[0,0],[l*cos(a-.039),l*sin(a-.039)],[l*cos(a+.039),l*sin(a+.039)]],g)
 }
 ctx.globalCompositeOperation='source-over';
 let pts=list(10,i=>{let a=i*PI/5-PI/2,s=r*(i%2?.45:1);return[s*cos(a),s*sin(a)]});
 for(let i=0;i<10;i++){
  let p=pts[i],q=pts[(i+1)%10];
  let gr=ctx.createLinearGradient(0,0,...(i%2?q:p));gr.addColorStop(0,i%2?'#ffea77':'#fffbf2');gr.addColorStop(1,i%2?'#f9970f':'#ffe692');
  ctx.globalAlpha=k;path(ctx,[[0,0],p,q],gr);line(...p,...q,'#fff9c1',1,k)
 }
 ctx.restore();
 image(pearl,x,dy,r*.94,.52*k);
 glitter(x+.11*r,dy-.67*r,r*.52,k);
}
function soundtrack(on){
 wantMusic=on;
 if(!on){song.pause();return}
 const req=song.play();
 if(req)req.catch(()=>paintMusic(false))
}
function paintMusic(on){
 music.setAttribute('aria-pressed',String(on));music.setAttribute('aria-label',on?'暂停音乐':'播放音乐')
}
song.addEventListener('play',()=>paintMusic(true));
song.addEventListener('pause',()=>paintMusic(false));
music.onclick=()=>soundtrack(song.paused);
let mutedByHand=false;
music.addEventListener('click',()=>{mutedByHand=!wantMusic});
function reveal(){
 if(started)return;started=true;
 if(!mutedByHand)soundtrack(true);
 stage.classList.add('unfold');opening=elapsed;button.disabled=true;box.disabled=true;
 restart.hidden=false;changed=0;orb=0;spin=0;heartAt=null;
}
button.onclick=box.onclick=reveal;
function reset(){
 stage.classList.remove('unfold');started=showed=false;opening=heartAt=null;
 button.disabled=false;box.disabled=false;
 restart.hidden=greetings.hidden=starButton.hidden=true;
 song.pause();song.currentTime=0;bursts.length=0;comets.length=0;
 drag=null;lastText='';caption.textContent='';
}
restart.onclick=reset;
let lastText='', previous=0;
function text(str){
 if(str===lastText)return;
 lastText=str;caption.textContent=str;
 if(caption.animate)caption.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:620,easing:'ease-out'})
}
function wish(){
 if(!showed)return;
 if(heartAt!==null){if(elapsed-heartAt<5.7)heartAt=elapsed-5.7;return}
 heartAt=elapsed;previous=0;drag=null;
 fireworks(layout.x,layout.y,layout.ht*.4,110,0);
}
starButton.onclick=el('wish').onclick=wish;
function showLetter(){
 reading=true;letter.hidden=false;stage.setAttribute('inert','');el('close').focus();
}
function closeLetter(){
 reading=false;letter.hidden=true;stage.removeAttribute('inert');el('read').focus();
}
el('read').onclick=showLetter;el('close').onclick=closeLetter;
letter.onclick=e=>{if(e.target===letter)closeLetter()};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&reading)closeLetter();
 else if(!reading&&showed&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))spin=e.key==='ArrowLeft'?-1.7:1.7
});
stage.addEventListener('pointerdown',e=>{
 if(e.target.closest('button')||reading||!e.isPrimary)return;
 drag={x:e.clientX,y:e.clientY,start:e.clientX,downY:e.clientY,last:performance.now(),moved:false};
 if(stage.setPointerCapture)stage.setPointerCapture(e.pointerId)
});
stage.addEventListener('pointermove',e=>{
 if(!drag||!e.isPrimary)return;
 let dx=e.clientX-drag.x,now=performance.now(),dt=now-drag.last;
 if(abs(e.clientX-drag.start)+abs(e.clientY-drag.downY)>5)drag.moved=true;
 if(started&&heartAt===null){
   const a=dx/layout.ht*4.1;
   orb+=a;spin=max(-4,min(4,a*1000/max(12,dt)))
 }
 if(abs(dx)+abs(drag.y-e.clientY)>2)comets.push({x:e.clientX,y:e.clientY,a:random()*tau,time:elapsed});
 drag.x=e.clientX;drag.y=e.clientY;drag.last=now
});
stage.addEventListener('pointerup',e=>{
 if(drag&&!drag.moved){
  fireworks(e.clientX,e.clientY,layout.ht*.285,53,~~(random()*3));
  if(showed&&Math.hypot(e.clientX-layout.x,e.clientY-layout.y)<layout.ht*.12)wish()
 }
 drag=null
});
stage.addEventListener('pointercancel',()=>{drag=null});
let last=0,frames=0,cost=0;
const wishes=['我偷偷许了个愿','想和你一起过圣诞','今年，明年，往后的每一年','圣诞快乐，我爱你'];
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden)return;
 let dt=last?(now-last)/1000:0;
 if(dt>0&&dt<(prefersStill?1/30:.015))return;
 if(dt>.25)dt=.16;
 last=now;elapsed+=dt;
 const t=elapsed,open=started?t-opening:-2;
 if(!drag){orb+=spin*dt;spin*=Math.exp(-dt*2.8)}
 if(started){
  if(changed<1&&open>=.94){changed=1;fireworks(w/2,layout.giftY,layout.ht*.82,165)}
  if(changed<2&&open>=6.05){changed=2;fireworks(w/2,layout.y,layout.ht*.45,96)}
  if(changed<3&&open>=7.22){changed=3;fireworks(w*.235,h*.37,layout.ht*.244,69,1);fireworks(w*.79,h*.425,layout.ht*.28,71,0)}
  if(!showed&&open>=6.33){showed=true;greetings.hidden=starButton.hidden=false}
 }
 let mt=heartAt===null?-1:t-heartAt,morph=ss(mt/1.54)*(1-ss((mt-5.7)/1.55));
 if(mt>=0){
  if(mt>1.41&&previous<1.41){
    fireworks(w*.238,h*.28,layout.ht*.323,71,0);fireworks(w*.777,h*.31,layout.ht*.273,83,1)
  }
  if(mt>3.71&&previous<3.71){fireworks(w*.47,h*.58,layout.ht*.465,104,1)}
  if(mt>=7.3)heartAt=null;
  previous=mt
 }
 if(showed){
  starButton.hidden=mt>=0;
  if(mt>=0)text(mt<3.45?'愿你的每个愿望，都有回应':'也愿每个冬天，都有我们');
  else if(open<19.55)text(wishes[min(3,Math.floor((open-6.33)/3.35))]);
  else if(open<24.62)text('滑动转一转，轻触星星许愿');
  else text(wishes[3])
 }
 if(reading&&frames++%3!==0)return;
 let angle=orb+open*(prefersStill?.064:.216)+.35*sin(1.05*open)*exp(-max(0,open-4)*.36);
 let beat=!song.paused?pulse(song.currentTime,7.29,.25)+pulse(song.currentTime,14.46,.35)+pulse(song.currentTime,18.06,.35):0;
 shadow.style.opacity=String(ss((open-2)/3)*(1-morph));
 magic.draw(t,open,angle,morph,layout,beat);
 ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
 sky(t*(prefersStill?.35:1));ribbon(t,open);
 if(started){ornaments(t,angle,open,morph);topStar(t,open,morph)}
 fireworksFrame();
 if(open>6.8&&open<11.8&&dt>.032){cost++;if(cost===27)magic.adapt()}
}
function visibility(){
 if(document.hidden){resumeMusic=!song.paused;song.pause();drag=null}
 else{last=0;if(resumeMusic&&wantMusic)soundtrack(true);resumeMusic=false}
}
document.addEventListener('visibilitychange',visibility);
window.addEventListener('resize',resize);window.addEventListener('pageshow',resize);
universe.addEventListener('webglcontextrestored',()=>{magic=makeMagic(universe);resize()});
resize();requestAnimationFrame(frame);
})();

