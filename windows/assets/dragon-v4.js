/* KIN / LONG & STEEL IV. Original reference artwork, independently animated layers.
   Canvas 2D: no WebGL dependency. The old procedural dragon is never used. */
(function(root){
'use strict';
const WIDTH=1672,HEIGHT=941,TAU=2*Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=i=>{const v=Math.sin(i*127.1+34.7)*43758.5453;return v-Math.floor(v)};
const hues=[0,110,195,285,330],colors=['255,195,92','80,255,173','85,184,255','202,116,255','255,73,60'];
const art=new Image();art.src='dragon-reference-v4.webp';
let layers=null,loadingError=false;
const makeCanvas=(w=WIDTH,h=HEIGHT)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function segmentDistance(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,z=clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy),0,1);return Math.hypot(px-ax-dx*z,py-ay-dy*z)}
function prepare(){
 if(layers||!art.naturalWidth)return;
 const read=makeCanvas(),rc=read.getContext('2d',{willReadFrequently:true});rc.drawImage(art,0,0,WIDTH,HEIGHT);
 const pixels=rc.getImageData(0,0,WIDTH,HEIGHT),data=pixels.data;
 const base=makeCanvas(),cape=makeCanvas(300,285),shadow=makeCanvas(390,500),blade=makeCanvas(125,160);
 const bc=base.getContext('2d'),cc=cape.getContext('2d'),sc=shadow.getContext('2d'),sw=blade.getContext('2d');
 const b=bc.createImageData(WIDTH,HEIGHT),c=cc.createImageData(300,285),d=sc.createImageData(390,500),s=sw.createImageData(125,160);
 const glitter=[];
 for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
   const p=(y*WIDTH+x)*4,r=data[p],g=data[p+1],bl=data[p+2],mx=Math.max(r,g,bl),mn=Math.min(r,g,bl);
   // Separate ONLY pixels from each depicted element. Dark background stays transparent.
   const other=x>=1282&&y<500&&mx>8&&(mx-mn)<Math.max(9,mx*.18);
   const cloth=x<300&&y>=615&&y<900&&x<Math.max(0,240-(y-660)*.09)&&r>18&&r>g*1.27&&r>bl*1.5;
   const weapon=x>=324&&x<449&&y>=748&&y<908&&segmentDistance(x,y,344,773,430,895)<18;
   let dst=b.data,k=p;
   if(other){dst=d.data;k=((y*390)+(x-1282))*4}
   else if(cloth){dst=c.data;k=(((y-615)*300)+x)*4}
   else if(weapon){dst=s.data;k=(((y-748)*125)+(x-324))*4}
   dst[k]=r;dst[k+1]=g;dst[k+2]=bl;dst[k+3]=255;
   if(dst!==b.data){b.data[p+3]=255;b.data[p]=0;b.data[p+1]=0;b.data[p+2]=0}
   if(dst===b.data&&x%7===0&&y%7===0&&y<850&&r>115&&g>70&&r>bl*1.15&&hash(x+y*WIDTH)>.67)
      glitter.push({x,y,r:hash(x*71+y*33),a:hash(x+y*179)*TAU});
 }
 bc.putImageData(b,0,0);cc.putImageData(c,0,0);sc.putImageData(d,0,0);sw.putImageData(s,0,0);
 layers={base,cape,shadow,blade,glitter};
}
art.onload=()=>{try{prepare()}catch(e){console.warn('KIN layer preparation',e.message)}};
art.onerror=()=>{loadingError=true};
function create(ctx){
 let W=1,H=1,palette=0,hue=0,lastT=0,tap=-100,px=0,py=0;
 const smoke=Array.from({length:170},(_,i)=>({u:hash(i*17+1),v:hash(i*19+2),f:hash(i*29+3),z:hash(i*37+4)}));
 const stars=Array.from({length:34},(_,i)=>({x:1280+hash(i*13+1)*350,y:66+hash(i*15+1)*210,f:hash(i*17+2)*TAU}));
 function resize(w,h){W=Math.max(1,w);H=Math.max(1,h)}
 function point(x,y){px=clamp((x-W/2)/(W/2),-1,1);py=clamp((y-H/2)/(H/2),-1,1)}
 function interact(x,y,t){point(x,y);palette=(palette+1)%hues.length;tap=t}
 function wave(x,t,pulse){
  const u=x/WIDTH,head=Math.exp(-Math.pow((u-.5)*8,2));
  return (1-.67*head)*(12*Math.sin(u*17-t*1.65)+5*Math.sin(u*31+t*.8))+head*(py*6+Math.sin(t*1.4)*4+pulse*11)
 }
 function render(t){
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  if(!art.complete||!art.naturalWidth){ctx.fillStyle='#e2b978';ctx.textAlign='center';ctx.font='16px monospace';ctx.fillText(loadingError?'No se pudo cargar la ilustración. Recargá la página.':'Despertando al dragón…',W/2,H/2);return}
  const w=Math.min(W,H*WIDTH/HEIGHT),h=w*HEIGHT/WIDTH,dt=clamp(t-lastT,0,.12);lastT=t;
  hue+=(hues[palette]-hue)*(1-Math.exp(-dt*9));const strike=t-tap,pulse=strike>=0&&strike<.9?Math.sin(Math.PI*strike/.9):0;
  ctx.save();ctx.translate((W-w)/2,(H-h)/2);ctx.scale(w/WIDTH,h/HEIGHT);
  ctx.filter='hue-rotate('+hue+'deg)';
  if(!layers){ctx.drawImage(art,0,0,WIDTH,HEIGHT);ctx.restore();return}
  const {base,cape,shadow,blade,glitter}=layers;
  // Body: traveling waves along its silhouette. Small independent glints follow the same motion.
  for(let x=0;x<WIDTH;x+=24){
    const span=Math.min(25,WIDTH-x),top=x<310?592:HEIGHT,y=wave(x,t,pulse);
    ctx.drawImage(base,x,0,span,top,x,y,span,top);
    if(top<HEIGHT)ctx.drawImage(base,x,top,span,HEIGHT-top,x,top,span,HEIGHT-top);
  }
  // Rear dragon: its own movement toward the moonlit upper sky, with a return glide.
  const ascend=(1-Math.cos(t*.43))/2,shadowX=-38*ascend+10*Math.sin(t*.8),shadowY=-53*ascend;
  ctx.filter='hue-rotate('+(hue+30*Math.sin(t*.5))+'deg) sepia(.24) saturate(1.8)';
  ctx.globalAlpha=.72+.28*Math.sin(t*.8)**2;
  for(let i=0;i<390;i+=17){
    const span=Math.min(18,390-i),vy=shadowY+7*Math.sin(i*.045-t*2.1);
    ctx.drawImage(shadow,i,0,span,500,1282+i+shadowX,vy,span,500);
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
   ctx.fillText(g.r>.7?'*':g.r>.4?'+':'.',g.x,g.y+(g.x<310&&g.y>592?0:wave(g.x,t,pulse)));
  }
  ctx.globalCompositeOperation='source-over';
  // Cape: wave strength increases toward its loose end, anchored by the knight's shoulder.
  ctx.filter='hue-rotate('+hue+'deg)';
  for(let i=0;i<300;i+=12){
    const span=Math.min(13,300-i),loose=clamp((245-i)/245,0,1),vy=(12*Math.sin(i*.047-t*3.5)+5*Math.sin(i*.078-t*5))*loose;
    ctx.drawImage(cape,i,0,span,285,i,615+vy,span,285);
  }
  // Sword layer bends around the hand: sweep, glow and return. The original blade is isolated.
  const angle=-1.8*pulse;ctx.save();ctx.translate(344,773);ctx.rotate(angle);ctx.translate(-344,-773);
  ctx.globalCompositeOperation='screen';ctx.shadowColor='rgba('+colors[palette]+',.85)';ctx.shadowBlur=(8+10*(.5+.5*Math.sin(t*3))+30*pulse);
  ctx.drawImage(blade,324,748);ctx.shadowBlur=0;ctx.globalCompositeOperation='source-over';ctx.restore();
  ctx.filter='none';
  // Hot eyes glow with a changing hue, each anchored to the original pupil and body wave.
  const eyes=[[783,258],[886,260],[1467,138]];
  for(let i=0;i<eyes.length;i++){
   const [x,y]=eyes[i],yy=y+(i===2?shadowY:wave(x,t,pulse)),xx=x+(i===2?shadowX:0);
   const a=.35+.35*Math.sin(t*3.0+i)**2;const g=ctx.createRadialGradient(xx,yy,0,xx,yy,i===2?17:26);
   g.addColorStop(0,'rgba('+colors[palette]+','+a+')');g.addColorStop(.25,'rgba('+colors[palette]+',.23)');g.addColorStop(1,'rgba('+colors[palette]+',0)');
   ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.fillRect(xx-30,yy-30,60,60);ctx.globalCompositeOperation='source-over';
  }
  // Mouth breath: a drifting plume of smoky charcoal ASCII characters, bright near the throat.
  const bx=833,by=391+wave(833,t,pulse);ctx.font='bold 14px monospace';
  for(const p of smoke){
   const age=(p.u+t*(.20+.10*pulse))%1,spread=(10+age*76),x=bx-age*126+(p.v-.5)*spread+Math.sin(age*6+t*.8+p.f*5)*age*40,
    y=by+age*80-15*Math.sin(age*4),opacity=(1-age)*(.38+.30*pulse)*(.6+.4*p.z);
   ctx.fillStyle='rgba('+(age<.22?colors[palette]:'191,185,190')+','+opacity.toFixed(3)+')';
   ctx.fillText(age<.18?'·':p.z>.75?'~':p.z>.42?':':'·',x,y);
  }
  if(pulse>.01){
    for(let i=0;i<22;i++){
      const q=hash(i+91),a=angle+Math.PI*.31+q*.5,rad=145+pulse*(20+hash(i*7+19)*44);
      ctx.fillStyle='rgba('+colors[palette]+','+(.56*pulse*(1-q)).toFixed(3)+')';ctx.fillText(i%3?'·':'+',344+rad*Math.cos(a),773+rad*Math.sin(a));
    }
  }
  ctx.restore();
 }
 return {resize,point,interact,render};
}
root.KinDragon={create};
})(window);
