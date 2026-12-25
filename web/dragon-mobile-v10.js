/* KIN / LONG & STEEL IV. Original reference artwork, independently animated layers.
   Canvas 2D: no WebGL dependency. The old procedural dragon is never used. */
(function(root){
'use strict';
const WIDTH=941,HEIGHT=1672,TAU=2*Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=i=>{const v=Math.sin(i*127.1+34.7)*43758.5453;return v-Math.floor(v)};
const hues=[0,110,195,285,330],colors=['255,195,92','80,255,173','85,184,255','202,116,255','255,73,60'];
const art=new Image();
let layers=null,loadingError=false,painted=null,paintedPalette=-1;
const makeCanvas=(w=WIDTH,h=HEIGHT)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function segmentDistance(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,z=clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(px-ax-dx*z,py-ay-dy*z)}
function prepare(){
 if(layers||!art.naturalWidth)return;
 const read=makeCanvas(),rc=read.getContext('2d',{willReadFrequently:true});rc.drawImage(art,0,0,WIDTH,HEIGHT);
 const pixels=rc.getImageData(0,0,WIDTH,HEIGHT),data=pixels.data;
 const base=makeCanvas(),cape=makeCanvas(250,250),shadow=makeCanvas(286,600),blade=makeCanvas(142,172),arm=makeCanvas(90,143);
 const bc=base.getContext('2d'),cc=cape.getContext('2d'),sc=shadow.getContext('2d'),sw=blade.getContext('2d'),ac=arm.getContext('2d');
 const b=bc.createImageData(WIDTH,HEIGHT),c=cc.createImageData(250,250),d=sc.createImageData(286,600),s=sw.createImageData(142,172),a=ac.createImageData(90,143);
 const glitter=[];
 for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
   const p=(y*WIDTH+x)*4,r=data[p],g=data[p+1],bl=data[p+2],mx=Math.max(r,g,bl),mn=Math.min(r,g,bl);
   // Separate ONLY pixels from each depicted element. Dark background stays transparent.
   const other=x>=655&&y<600&&mx>8&&(mx-mn)<Math.max(9,mx*.18);
   const cloth=x<250&&y>=1165&&y<1415&&x<Math.max(0,209-(y-1210)*.07)&&r>18&&r>g*1.27&&r>bl*1.5;
   const weapon=x>=249&&x<391&&y>=1270&&y<1442&&segmentDistance(x,y,272,1296,365,1423)<20;
   const gauntlet=x>=195&&x<285&&y>=1175&&y<1318&&segmentDistance(x,y,220,1210,268,1295)<16&&mx>8;
   let dst=b.data,k=p;
   if(other){dst=d.data;k=((y*286)+(x-655))*4}
   else if(cloth){dst=c.data;k=(((y-1165)*250)+x)*4}
   else if(weapon){dst=s.data;k=(((y-1270)*142)+(x-249))*4}
   else if(gauntlet){dst=a.data;k=(((y-1175)*90)+(x-195))*4}
   dst[k]=r;dst[k+1]=g;dst[k+2]=bl;dst[k+3]=dst===b.data?255:Math.min(255,mx*9);
   if(dst!==b.data){b.data[p+3]=255;b.data[p]=0;b.data[p+1]=0;b.data[p+2]=0}
   if(dst===b.data&&x%7===0&&y%7===0&&y<1420&&r>115&&g>70&&r>bl*1.15&&hash(x+y*WIDTH)>.67)
      glitter.push({x,y,r:hash(x*71+y*33),a:hash(x+y*179)*TAU});
 }
 bc.putImageData(b,0,0);cc.putImageData(c,0,0);sc.putImageData(d,0,0);sw.putImageData(s,0,0);ac.putImageData(a,0,0);
 layers={base,cape,shadow,blade,arm,glitter};
}
art.onload=()=>{try{prepare()}catch(e){console.warn('KIN layer preparation',e.message)}};
art.onerror=()=>{loadingError=true};
function create(ctx){
 let W=1,H=1,palette=0,hue=0,lastT=0,tap=-100,px=0,py=0;
 const smoke=Array.from({length:170},(_,i)=>({u:hash(i*17+1),v:hash(i*19+2),f:hash(i*29+3),z:hash(i*37+4)}));
 const stars=Array.from({length:34},(_,i)=>({x:650+hash(i*13+1)*278,y:95+hash(i*15+1)*300,f:hash(i*17+2)*TAU}));
 function resize(w,h){W=Math.max(1,w);H=Math.max(1,h)}
 function point(x,y){px=clamp((x-W/2)/(W/2),-1,1);py=clamp((y-H/2)/(H/2),-1,1)}
 function interact(x,y,t){point(x,y);palette=(palette+1)%hues.length;tap=t}
 function wave(x,t,pulse){
  const u=x/WIDTH,head=Math.exp(-Math.pow((u-.5)*8,2));
  return (1-.8*head)*(5.2*Math.sin(u*12-t*1.15)+2.0*Math.sin(u*21+t*.65))+head*(py*3+Math.sin(t*1.0)*2+pulse*4)
 }
 // Shear each image panel between neighboring positions. Unlike a rigid
 // shift per strip, the boundary at its right edge joins the next strip.
 function strip(img,x,sy,sw,sh,dx,dyA,dyB){
   ctx.save();ctx.translate(dx,sy+dyA);ctx.transform(1,(dyB-dyA)/Math.max(1,sw),0,1,0,0);
   ctx.drawImage(img,x,sy,sw,sh,0,0,sw,sh);ctx.restore();
 }
 const ease=n=>{n=clamp(n,0,1);return n*n*(3-2*n)};
 function choreography(age){
   if(age<0||age>=3.35)return {arm:0,sword:0,charge:0};
   if(age<.95){const k=ease(age/.95);return {arm:-.56*k,sword:-1.04*k,charge:k}}
   if(age<1.65)return {arm:-.56,sword:-1.04,charge:1};
   if(age<2.10){const k=ease((age-1.65)/.45);return {arm:-.56+.72*k,sword:-1.04+1.40*k,charge:1-k*.35}}
   const k=ease((age-2.10)/1.25);return {arm:.16*(1-k),sword:.36*(1-k),charge:.65*(1-k)}
 }
 function tintedLayers(selected){
   if(paintedPalette===selected&&painted)return painted;
   const recolor=(source,degree)=>{const target=makeCanvas(source.width,source.height),c=target.getContext('2d');c.filter='hue-rotate('+degree+'deg)';c.drawImage(source,0,0);return target};
   painted={base:recolor(layers.base,hues[selected]),cape:recolor(layers.cape,hues[selected]),shadow:recolor(layers.shadow,hues[selected]+27),blade:recolor(layers.blade,hues[selected]),arm:recolor(layers.arm,hues[selected]),glitter:layers.glitter};
   paintedPalette=selected;return painted;
 }
 function render(t){
  if(!art.src)art.src='dragon-mobile-v10.webp';
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  if(!art.complete||!art.naturalWidth){ctx.fillStyle='#e2b978';ctx.textAlign='center';ctx.font='16px monospace';ctx.fillText(loadingError?'No se pudo cargar la ilustración. Recargá la página.':'Despertando al dragón…',W/2,H/2);return}
  const w=Math.min(W,H*WIDTH/HEIGHT),h=w*HEIGHT/WIDTH,dt=clamp(t-lastT,0,.12);lastT=t;
  hue+=(hues[palette]-hue)*(1-Math.exp(-dt*9));const strike=t-tap,motion=choreography(strike),pulse=motion.charge;
  ctx.save();ctx.translate((W-w)/2,(H-h)/2);ctx.scale(w/WIDTH,h/HEIGHT);
  ctx.filter='none';
  if(!layers){ctx.drawImage(art,0,0,WIDTH,HEIGHT);ctx.restore();return}
  const {base,cape,shadow,blade,arm,glitter}=tintedLayers(palette);
  // Body: traveling waves along its silhouette. Small independent glints follow the same motion.
  for(let x=0;x<WIDTH;x+=25){
    const span=Math.min(25,WIDTH-x),top=x<300?1140:HEIGHT,y=wave(x,t,pulse);
    strip(base,x,0,span,top,x,y,wave(x+span,t,pulse));
    if(top<HEIGHT)ctx.drawImage(base,x,top,span,HEIGHT-top,x,top,span,HEIGHT-top);
  }
  // Rear dragon: its own movement toward the moonlit upper sky, with a return glide.
  const ascend=(1-Math.cos(t*.43))/2,shadowX=-20*ascend+6*Math.sin(t*.8),shadowY=-38*ascend;
  ctx.filter='none';
  ctx.globalAlpha=.72+.28*Math.sin(t*.8)**2;
  for(let i=0;i<286;i+=17){
    const span=Math.min(17,286-i),vy=shadowY+7*Math.sin(i*.045-t*2.1);
    strip(shadow,i,0,span,600,655+i+shadowX,vy,shadowY+7*Math.sin((i+span)*.045-t*2.1));
  }
  ctx.globalAlpha=1;ctx.filter='none';
  // A subtle cloud / moon constellation is suggested in ASCII dots, not a filled shape.
  ctx.font='12px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const p of stars){
   const f=(.5+.5*Math.sin(t*.7+p.f))*.20*ascend;
   ctx.fillStyle='rgba(165,187,213,'+f.toFixed(3)+')';ctx.fillText(p.f>4.8?'✧':'.',p.x,p.y)
  }
  // Individually phased scale glints: traveling light changes each glyph independently.
  ctx.globalCompositeOperation='screen';ctx.font='bold 8px monospace';
  for(const g of glitter){
   const phase=Math.sin(g.x*.029+g.y*.039-t*2.7+g.a),alpha=.06+.30*Math.max(0,phase)**3;
   const color=(hue+37*Math.sin(g.a+t*.7)+48*phase+360)%360;
   ctx.fillStyle='hsla('+Math.round(color+33)+',100%,67%,'+alpha.toFixed(3)+')';
   ctx.fillText(g.r>.7?'*':g.r>.4?'+':'.',g.x,g.y+(g.x<300&&g.y>1140?0:wave(g.x,t,pulse)));
  }
  ctx.globalCompositeOperation='source-over';
  // Cape: wave strength increases toward its loose end, anchored by the knight's shoulder.
  ctx.filter='none';
  for(let i=0;i<250;i+=12){
    const span=Math.min(12,250-i),capeWave=x=>(10*Math.sin(x*.033-t*2.8)+3*Math.sin(x*.055-t*4.5))*clamp((210-x)/210,0,1),vy=capeWave(i);
    ctx.save();ctx.translate(i,1165+vy);ctx.transform(1,(capeWave(i+span)-vy)/span,0,1,0,0);ctx.drawImage(cape,i,0,span,250,0,0,span,250);ctx.restore();
  }
  // Sword layer bends around the hand: sweep, glow and return. The original blade is isolated.
  // The arm and wrist share their pivots, so the sword follows the hand.
  const idle=.035*Math.sin(t*1.3),shoulderAngle=motion.arm+idle,wristAngle=motion.sword,angle=shoulderAngle+wristAngle;
  ctx.save();ctx.translate(220,1210);ctx.rotate(shoulderAngle);ctx.translate(-220,-1210);
  ctx.drawImage(arm,195,1175);ctx.translate(272,1296);ctx.rotate(wristAngle);ctx.translate(-272,-1296);
  ctx.globalCompositeOperation='screen';ctx.shadowColor='rgba('+colors[palette]+',.85)';ctx.shadowBlur=(5+7*(.5+.5*Math.sin(t*3))+20*pulse);
  ctx.drawImage(blade,249,1270);ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over';ctx.restore();
  ctx.filter='none';
  // Hot eyes glow with a changing hue, each anchored to the original pupil and body wave.
  const eyes=[[470,501],[555,503],[734,193]];
  for(let i=0;i<eyes.length;i++){
   const [x,y]=eyes[i],yy=y+(i===2?shadowY:wave(x,t,pulse)),xx=x+(i===2?shadowX:0);
   const a=.35+.35*Math.sin(t*3.0+i)**2;const g=ctx.createRadialGradient(xx,yy,0,xx,yy,i===2?17:26);
   g.addColorStop(0,'rgba('+colors[palette]+','+a+')');g.addColorStop(.25,'rgba('+colors[palette]+',.23)');g.addColorStop(1,'rgba('+colors[palette]+',0)');
   ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.fillRect(xx-30,yy-30,60,60);ctx.globalCompositeOperation='source-over';
  }
  // Mouth breath: a drifting plume of smoky charcoal ASCII characters, bright near the throat.
  const bx=513,by=609+wave(513,t,pulse);ctx.font='bold 14px monospace';
  for(const p of smoke){
   const age=(p.u+t*(.20+.10*pulse))%1,spread=(10+age*76),x=bx-age*126+(p.v-.5)*spread+Math.sin(age*6+t*.8+p.f*5)*age*40,
    y=by+age*80-15*Math.sin(age*4),opacity=(1-age)*(.38+.30*pulse)*(.6+.4*p.z);
   ctx.fillStyle='rgba('+(age<.22?colors[palette]:'191,185,190')+','+opacity.toFixed(3)+')';
   ctx.fillText(age<.18?'·':p.z>.75?'~':p.z>.42?':':'·',x,y);
  }
  if(strike>=1.65&&strike<2.15){
    for(let i=0;i<22;i++){
      const q=hash(i+91),a=angle+Math.PI*.31+q*.5,rad=145+pulse*(20+hash(i*7+19)*44);
      ctx.fillStyle='rgba('+colors[palette]+','+(.56*pulse*(1-q)).toFixed(3)+')';ctx.fillText(i%3?'·':'+',272+rad*Math.cos(a),1296+rad*Math.sin(a));
    }
  }
  ctx.restore();
 }
 return {resize,point,interact,render};
}
root.KinDragonPortrait={create};
})(window);
