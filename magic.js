'use strict';
// Dynamic light field. Keep the projection the same in WebGL and Canvas 2D.
function makeMagic(canvas) {
  const TAU=Math.PI*2, {sin,cos,sqrt,pow,abs}=Math;
  const sat=x=>x<=0?0:x>=1?1:x, smooth=x=>{x=sat(x);return x*x*(3-2*x)};
  let seed=991,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function normal(){return rand()+rand()+rand()-1.5}
  function choice(a){return a[(rand()*a.length)|0]}
  const gold=[1,.568,.14],light=[1,.84,.50],warm=[1,.37,.073],red=[1,.047,.085],rose=[1,.236,.34], frost=[.74,.94,1],aqua=[.21,.69,.6],white=[1,.97,.82],pine=[.04,.42,.32];
  const palette=[gold,light,warm,red,rose,frost,aqua,white,pine];
  const items=[], strands=[], plane=new Float32Array(44000*7);
  let gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false}),soft=null;
  let count=0, w,h,sc,proj,shader,buf,texture;
  if(gl){
    function compile(type,src){
      const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      return s;
    }
    shader=gl.createProgram();
    gl.attachShader(shader,compile(gl.VERTEX_SHADER,`
      attribute vec3 particle;
      attribute vec4 color;
      uniform vec3 proj;
      varying lowp vec4 vColor;
      void main(){
        gl_Position=vec4(particle.x*proj.x-1.,1.-particle.y*proj.y,0.,1.);
        gl_PointSize=max(1.,particle.z*proj.z);
        vColor=color;
      }`));
    gl.attachShader(shader,compile(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying lowp vec4 vColor;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float r=dot(p,p);
        float alpha=clamp((exp(-r*10.)*0.84+0.17*exp(-r*3.)+0.22*exp(-r*90.))*vColor.a,0.,1.);
        gl_FragColor=vec4(vColor.rgb*alpha,alpha);
      }`));
    gl.linkProgram(shader);gl.useProgram(shader);
    buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,plane.byteLength,gl.DYNAMIC_DRAW);
    for(let [name,n,offset] of [['particle',3,0],['color',4,12]]){
      const id=gl.getAttribLocation(shader,name);gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,n,gl.FLOAT,false,28,offset);
    }
    gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,0);
    proj=gl.getUniformLocation(shader,'proj');
  }else{
    soft=canvas.getContext('2d');texture=palette.map(col=>{
      const spr=document.createElement('canvas');spr.width=spr.height=32;const c=spr.getContext('2d'),g=c.createRadialGradient(16,16,0,16,16,16);
      const rgb=col.map(a=>Math.round(a*255)).join(',');
      for(const [p,alpha] of [[0,1],[.17,.77],[.38,.3],[.62,.06],[1,0]])g.addColorStop(p,'rgba('+rgb+','+alpha+')');
      c.fillStyle=g;c.fillRect(0,0,32,32);return spr
    });
  }
  function dot(x,y,size,c,a,pink=0){
    if(a<.008||size<.3)return;
    if(soft){
      soft.globalAlpha=Math.min(1,a);
      soft.drawImage(texture[palette.indexOf(pink>.4?rose:c)],x-size/2,y-size/2,size,size);
      return
    }
    plane[count++]=x;plane[count++]=y;plane[count++]=size;
    plane[count++]=c[0]+pink*(1-c[0]);plane[count++]=c[1]+pink*(.17-c[1]);plane[count++]=c[2]+pink*(.32-c[2]);plane[count++]=a;
  }
  // Each particle has two destinations, one on a three-dimensional fir and one inside a faceted heart.
  function add(f,r,angle,size,color,s,b=1){
    const a=rand()*TAU,m=rand()<.31?.985+.02*normal():sqrt(rand());
    items.push({f,x:r*sin(angle),z:r*cos(angle),size,color,s,b,p:rand()*TAU,t:rand(),j:rand(),speed:1.5+rand()*3.3,
      hx:m*.39*pow(sin(a),3)+normal()*.069*(1-m),hy:.456-m*.0249*(13*cos(a)-5*cos(a*2)-2*cos(a*3)-cos(a*4)),hz:normal()*.19*(1-m)})
  }
  const mult=soft?.25:1;
  for(let level=0;level<38;level++){
    const f=(level+.8)/39,arms=6+(f*14|0),wide=(.012+f*.382)*(1-.17*((level%5)/5)),sway=rand()*TAU;
    for(let j=0;j<arms;j++){
      const a=sway+j*TAU/arms, roll=.035*rand(),lane=rand()*.1;
      const co=choice([gold,light,warm,light,gold,red,rose,aqua,gold,light]);
      for(let i=0;i<Math.floor(38*mult);i++){
        let p=rand()**.72,k=(1-p)*.24,dist=(p*.8+.2)*wide;
        let ang=a+k+.23*normal();
        const height=f+roll+.057*(p*p-.29)+.034*normal()-.019*sin(p*3.14),size=(.0028+rand()**3*.0082)*(.82+f*.28);
        const color=rand()<.31?co:choice([pine,aqua,aqua,light,frost,light,gold,gold,red,warm]);
        add(height,dist,ang,size,color,.25+rand()*.73,0);
      }
    }
  }
  for(let i=0;i<Math.floor(4300*mult);i++){
    let f=rand(),r=(.016+f*.36)*(.94+normal()*.2),a=rand()*TAU;
    add(f,r,a,.0027+rand()**4*.012,choice([light,warm,light,gold,frost,rose,red]),.36+rand()*.65,0)
  }
  for(let j=0;j<3;j++){
    // Thin curved strings with loose stardust around the gold filaments.
    for(let i=0;i<Math.floor(2250*mult);i++){
      const u=rand(),a=u*TAU*4.38+.6,r=.023+.392*u+j*.004+.004*normal();
      let f=.02+u*.938+sin(a*2.35)*.012+j*(.0136+.009*cos(a*2.36))+.008*normal();
      if(j===2)f+=normal()*.018;
      add(f,r,a,j===0?.006+rand()*.007:.004+rand()*.004,j===1?gold:choice([white,light,gold,light,warm]),.58+rand()*.63,1)
    }
  }
  for(let i=0;i<620;i++){
    const f=sqrt(rand());add(f+.02,(.012+f*.39)*(.86+rand()*.17),rand()*TAU,.01+rand()*.018,choice([white,warm,red,gold,light,red]),.64+rand()*.62,2)
  }
  const floor=Array.from({length:soft?520:2150},(_,i)=>({angle:rand()*TAU,r:.20+rand()**1.48*.57,p:rand()*6.28,a:rand(),k:rand(),y:normal()*.012}));
  const fog=Array.from({length:soft?270:1040},()=>({a:rand()*TAU,r:.52+rand()*.35,k:rand(),z:rand()*4,w:rand()}));
  function resize(W,H,dpr){
    w=W;h=H;sc=dpr;canvas.width=w*sc|0;canvas.height=h*sc|0;
    if(gl){gl.viewport(0,0,canvas.width,canvas.height);gl.uniform3f(proj,2/w,2/h,sc)}
    else {soft.setTransform(sc,0,0,sc,0,0);soft.globalCompositeOperation='lighter'}
  }
  let stride=1;
  function draw(t,open,angle,morph,layout,beat){
    const {x,y,ht,bottom,box,giftY}=layout;
    count=0;
    if(gl)gl.clear(gl.COLOR_BUFFER_BIT);else soft.clearRect(0,0,w,h);
    const dark=1-smooth((open-.64)/1.46),intro=smooth((open-.81)/2.4);
    const origin=giftY+box*.523,base=origin+(bottom-origin)*intro,spread=box+(.92*ht-box)*intro;
    for(const o of floor){
      const a=o.angle+t*(.105+o.a*.11),r=o.r*(1+.027*sin(t*1.2+o.p)),z=cos(a);
      const u=x+sin(a)*spread*r,v=base+spread*(z*r*.142+o.y),amp=(.29+.62*o.k)*(.68+.31*sin(o.p+t*2.7));
      dot(u,v,(.0037+o.a**5*.016)*spread,o.k>.18?gold:frost,amp)
    }
    for(let i=0;i<fog.length;i++){
      const p=fog[i],phase=(p.k+t*(.04+.03*p.w))%1,aa=p.a+t*.15;
      let r=(p.r-.29*intro*phase)*spread;
      dot(x+r*sin(aa),base-phase*spread*1.15+cos(aa)*.16*spread,(.004+p.w*.011)*spread,p.w>.3?light:gold,.65*Math.sin(Math.PI*phase)*(.57+.42*sin(p.a+t*2.37)));
    }
    if(open>.72){
      const sn=sin(angle),cs=cos(angle),k=1-morph,pulse=1+.054*morph*sin(t*4.32)+.12*beat;
      let appear=smooth((open-.72)/.75),roseK=morph*.88;
      const done=open>6.65;
      for(let n=0;n<items.length;n+=stride){
        let o=items[n],f=o.f;
        let acc=done?1:smooth((open-1.04-3.39*(1-f)-o.t*.51)/1.39);
        let inv=1-acc;
        let u=(o.x*cs+o.z*sn)*k+o.hx*morph*pulse;
        let z=(o.z*cs-o.x*sn)*k+o.hz*morph;
        let v=(f+.124*z)*k+o.hy*morph;
        if(inv>0){
          const ti=open-.85,spreadNow=.012+smooth(ti/.93)*(.23+o.j*.59),a=o.p+ti*(1.16+o.j)*3;
          let x0=spreadNow*cos(a),y0=.55+spreadNow*sin(a)-ti*.035;
          u=u*acc+x0*inv;v=v*acc+y0*inv;
        }
        const depth=1+.31*z;
        let xx=x+u*ht*depth,yy=y+v*ht;
        let flick=.68+.32*sin(o.p+t*o.speed);
        let opacity=o.s*(.57+.43*sat(.43+z*3))*(.36+.74*flick)*((stride>1||soft)?1.36:1);
        if(o.b===1)opacity*=.2+sat(.4+z*5);
        let size=o.size*ht*depth*(soft?1.41:1.06)*(.89+.32*flick);
        if(inv>.01){opacity*=appear*(acc+.64*inv);size*=.65+.35*acc}
        dot(xx,yy,size,o.color,opacity,roseK*(o.j<.77?1:.22));
        if(o.b===2)dot(xx,yy,size*(2.62+beat),o.color,.23*opacity,roseK);
      }
    }
    if(gl){
      gl.bufferSubData(gl.ARRAY_BUFFER,0,plane.subarray(0,count));gl.drawArrays(gl.POINTS,0,count/7)
    }
  }
  return {draw,resize,adapt(){if(gl)stride=2},hw:!!gl}
}
