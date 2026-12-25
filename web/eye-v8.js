/* KIN / Crimson Eye — original procedural ASCII illustration. */
(function(root){
"use strict";
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const TAU=Math.PI*2;
const random=(n)=>{const r=Math.sin(n*127.1+311.7)*43758.5453123;return r-Math.floor(r)};
const palettes=[
 {name:"CRIMSON",core:[244,39,31],glint:[255,216,134],shadow:[105,8,17]},
 {name:"AMETHYST",core:[164,60,239],glint:[255,205,252],shadow:[67,12,110]},
 {name:"JADE",core:[29,205,160],glint:[200,255,206],shadow:[5,73,66]},
 {name:"SOLAR",core:[247,151,27],glint:[255,237,158],shadow:[104,42,4]},
 {name:"GLACIER",core:[46,146,251],glint:[205,246,255],shadow:[11,37,110]}
];
const marks=" .,:;irxXoO0#@";
function openness(age){
 if(age<0||age>.42)return 1;
 if(age<.12)return 1-ease(age/.12);
 if(age<.17)return 0;
 return ease((age-.17)/.25);
}
function create(ctx){
 let W=1,H=1,cx=0,cy=0,unit=1,step=5,rows=[],targetX=0,targetY=0,gx=0,gy=0,
     lastT=null,lastInput=-100,nextBlink=null,blinkAt=-100,blinkCount=0,palette=0,previous=0,changed=-100,clicks=0,angerUntil=-100,angerStart=-100,anger=0,restorePalette=0,recovering=false,focus=0;
 const rgb=(a,b,t)=>a.map((v,i)=>Math.round(mix(v,b[i],t)));
 function resize(w,h){
  W=w;H=h;cx=w/2;cy=h*.46;unit=Math.min(w*.445,h*.77);
  step=Math.max(3.3,Math.min(8.2,w<650?unit/47:unit/72));
  const rowStep=step*1.24;rows=[];
  let iy=0;
  for(let sy=cy-unit*.78;sy<=cy+unit*.70;sy+=rowStep,iy++){
   let ix=0;for(let sx=cx-unit*1.18;sx<=cx+unit*1.18;sx+=step,ix++){
    const x=(sx-cx)/unit,y=(sy-cy)/unit,n=random(ix+iy*193),q=random(ix*3.17+iy*313+21);
    rows.push({sx,sy,x,y,n,q});
   }
  }
 }
 function point(x,y,t){
  targetX=clamp((x-cx)/Math.max(W/2,1),-1,1)*.19;
  targetY=clamp((y-cy)/Math.max(H/2,1),-1,1)*.104;
  lastInput=typeof t==="number"?t:(lastT??0);
 }
 function interact(x,y,t){
  point(x,y,t);
  if(t<angerUntil){angerUntil=t+7;angerStart=t;blinkAt=t;return;}
  clicks++;previous=palette;
  if(clicks%3===0){restorePalette=palette;palette=0;angerStart=t;angerUntil=t+7;recovering=true;}else{palette=(palette+1)%palettes.length;}
  changed=t;blinkAt=t;
  nextBlink=t+3.25+random(++blinkCount)*2.4;
 }
 function render(t){
  if(nextBlink===null){nextBlink=t+3.3;changed=t-1}
  let dt=lastT===null?0:clamp(t-lastT,0,.1);lastT=t;
  if(t>=nextBlink){blinkAt=t;nextBlink=t+3.15+random(++blinkCount*29)*3.1}
  const targetAnger=t<angerUntil?ease((t-angerStart)/.45):0;
  anger=mix(anger,targetAnger,1-Math.exp(-dt*(targetAnger>anger?8:1.8)));
  if(recovering&&t>=angerUntil){previous=palette;palette=restorePalette;changed=t;recovering=false;}
  const focusTarget=anger*(.82+.18*Math.sin(t*2.2)**2);
  focus=mix(focus,focusTarget,1-Math.exp(-dt*9));
  let idle=t-lastInput>4;
  const tx=idle&&anger<.2?.045*Math.sin(t*.67)+.022*Math.sin(t*1.53):targetX*(1+.56*anger);
  const ty=idle&&anger<.2?.025*Math.sin(t*.49):targetY*(1+.35*anger);
  const smooth=1-Math.exp(-dt*(8.4+24*anger));gx=mix(gx,tx,smooth);gy=mix(gy,ty,smooth);
  const open=openness(t-blinkAt)*(1-.23*anger);
  const fade=ease((t-changed)/.7);
  let p=palettes[palette],prev=palettes[previous];
  let core=rgb(rgb(prev.core,p.core,fade),[255,31,15],anger),glint=rgb(rgb(prev.glint,p.glint,fade),[255,203,102],anger),shadow=rgb(rgb(prev.shadow,p.shadow,fade),[135,5,4],anger);
  ctx.fillStyle="#000000";ctx.fillRect(0,0,W,H);
  const halo=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*.55);
  halo.addColorStop(0,"rgba("+core.join(",")+",.025)");halo.addColorStop(.55,"rgba("+shadow.join(",")+",.008)");halo.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=halo;ctx.fillRect(0,0,W,H);
  const colorLUT=Array.from({length:6},(_,tone)=>Array.from({length:24},(_,i)=>{
    const v=i/23,col=tone===0?shadow:rgb(core,glint,(tone-1)/4);
    const c=col.map((n,k)=>Math.round(Math.max(2,n*mix(.18,1,v))));
    return "rgb("+c.join(",")+")";
  }));
  ctx.font="600 "+(step*1.42).toFixed(2)+"px ui-monospace,Consolas,monospace";
  ctx.textAlign="center";ctx.textBaseline="middle";
  let prevColor="";
  for(const pt of rows){
   const {x,y,n,q,sx,sy}=pt,abs=Math.abs(x);
   let level=0,tone=0;
   const ax=clamp(1-Math.pow(abs,1.75)),arc=Math.pow(ax,.69);
   const seam=-.022*x+.014*Math.sin(x*2.8);
   const top0=seam-.325*arc+anger*.145*arc*(1-.48*x),bottom0=seam+.270*arc-anger*.015*arc;
   const top=mix(seam,top0,open),bottom=mix(seam,bottom0,open);
   const skin=Math.exp(-Math.pow(x/1.10,6)-Math.pow((y+.015)/.59,6));
   if(skin>.009&&abs<1.145){
    const crease=Math.exp(-Math.pow((y-(top0-.055))/.048,2))*.27;
    const upperBrow=-.55+.16*x*x-.036*x+anger*(.12+.13*x);
    const browDist=Math.abs(y-upperBrow-.025*Math.sin(x*8));
    const brow=Math.exp(-Math.pow(browDist/.066,2))*Math.pow(ax,.5);
    const lowerShade=Math.exp(-Math.pow((y-(bottom0+.07))/.105,2));
    level=skin*(.15+.25*lowerShade+.26*crease+.31*brow)*(0.6+0.7*n);
    tone=level>.13?1:0;
    if(browDist<.028&&q>.22)level*=.15;
    const edgeNoise=.035*Math.sin(x*29+y*16)+.025*Math.sin(x*57-y*29);
    if(abs>.92||Math.abs(y)>.45)level*=clamp((skin-.06-edgeNoise)/.4);
   }
   // A true, individually textured eyebrow becomes visibly contracted and angled.
   // It is outside the eyelid, rather than a change of eye aperture alone.
   if(abs<1.04){
    const bx=(x+.045)/1.02,arch=-.57+.18*bx*bx;
    const furrow=arch+anger*(.10+.17*bx);
    const width=(.044+.048*anger)*Math.pow(clamp(1-bx*bx),.45);
    const bd=y-furrow-.013*Math.sin(x*14+q*2);
    if(width>.006&&Math.abs(bd)<width*1.4){
     const hairs=(.50+.50*Math.sin(x*104+y*21+q*3));
     const fullness=clamp(1-Math.abs(bd)/Math.max(.005,width*1.4));
     const intensity=(.19+.68*anger)*fullness*(.65+.35*hairs);
     if(intensity>level){level=intensity;tone=anger>.35?2:1;}
    }
   }
   if(abs<=1&&y>=top&&y<=bottom&&open>.035){
    const r=Math.hypot(x-gx,y-gy),a=Math.atan2(y-gy,x-gx);
    const edge=Math.min(y-top,bottom-y);
    const darkEdge=clamp(edge/.052);
    const scleraGlow=Math.exp(-Math.pow((x+.48)/.34,2)-Math.pow((y+.055)/.32,2));
    level=(.35+.47*scleraGlow+.15*Math.sin((x+1)*2.3))*(.58+.42*darkEdge)*(.84+.16*n);
    tone=1+Math.round(scleraGlow*3.5);
    // Organic radial fibers and broken concentric bands inside the iris.
    const irisRadius=.331-.034*focus,pupilRadius=.128-.069*focus+.007*Math.sin(t*1.7);
    const irisR=r/irisRadius;
    if(r<irisRadius){
     const spoke=.50+.25*Math.sin(a*(47+8*focus)+Math.sin(r*61)*2.7)+.13*Math.sin(a*93-r*91)+.12*Math.sin(a*17+r*37);
     const bands=.5+.5*Math.sin(irisR*(23+9*focus)+Math.sin(a*8)*.7);
     const ring=clamp((irisRadius-r)/.047);
     level=clamp((.48+.42*spoke+.12*bands)*(.37+.63*ring)*(.73+.27*darkEdge));
     tone=1;
     if(irisR<.62&&spoke>.72)tone=3;
     if(irisR>.91)level*=.52;
     // A hot, tightening corona and finer fibers make accommodation readable.
     const corona=Math.exp(-Math.pow((r-(pupilRadius+.028))/.019,2))*focus;
     if(corona>.20){level=clamp(level+.52*corona);tone=4;}
     if(r<pupilRadius){level=.009;tone=0}
     const shine=Math.hypot((x-gx+.091)*1.08,(y-gy+.105)*1.2);
     if(shine<.037){level=clamp(1-shine*.2,.82,1);tone=5}
     if(Math.hypot(x-gx-.063,y-gy-.035)<.012){level=.87;tone=5}
    }
   }
   // Eyelashes and lids have a clean, dark contour, even during a blink.
   if(abs<=1.03){
    const upperLip=Math.abs(y-top)<.025+.004*n;
    const lowerLip=Math.abs(y-bottom)<.018;
    if(upperLip){level*=.13}
    if(lowerLip&&open>.15){level*=.46}
    if(open<.12&&Math.abs(y-seam)<.025){level=.3+.25*q;tone=1}
    if(open>.4&&y<top&&y>top-.10*arc&&n>.78&&Math.sin(x*92+(top-y)*35)>.12)level*=.13;
   }
   level=clamp(level);
   if(level<.022||n>clamp(level*8+.09))continue;
   const l=Math.min(23,Math.max(0,Math.round(level*23)));
   const idx=Math.min(marks.length-1,Math.max(1,Math.floor(level*(marks.length-1)+q*2)));
   let color=colorLUT[tone][l];
   if(color!==prevColor){ctx.fillStyle=color;prevColor=color}
   ctx.fillText(marks[idx],sx,sy);
  }
  ctx.fillStyle="rgba("+core.join(",")+",.35)";ctx.font="10px ui-monospace,monospace";ctx.textAlign="center";
  ctx.fillText("K I N  /  "+(anger>.5?"R A G E":p.name)+"  E Y E",cx,cy+unit*.70);
 }
 return {resize,point,interact,render,state:()=>({anger,focus,palette,clicks,angerUntil})};
}
root.KinEye={create};
})(typeof window!=="undefined"?window:globalThis);
