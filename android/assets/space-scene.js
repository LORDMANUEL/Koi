/* KIN • Cosmo Launch — original procedural art, no dependencies or external requests. */
(function(global){
  'use strict';
  const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),
    ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},
    rgb=(c,a)=>'rgba('+c.join(',')+','+a+')',
    seed=n=>{const a=Math.sin(n*127.1+311.7)*43758.5453123;return a-Math.floor(a)};
  const palettes=[
    {core:[130,223,255],rim:[50,119,200],accent:[234,83,105],neb:[49,61,128],fire:[103,224,255],moon:[55,75,104]},
    {core:[194,159,255],rim:[118,81,203],accent:[238,111,168],neb:[83,46,124],fire:[206,134,255],moon:[76,61,103]},
    {core:[127,255,199],rim:[40,162,154],accent:[255,174,90],neb:[26,102,94],fire:[111,243,199],moon:[54,85,79]}
  ];
  function create(ctx) {
    let W=1,H=1,S=1, t0=-1e5, palette=0, px=0,py=0,sparkAt=-1e5,sparkX=.5,sparkY=.5;
    const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stars=Array.from({length:180},(_,i)=>({x:seed(i*9+3),y:seed(i*7+8)*.95,r:.28+seed(i*12+9)*1.2,p:seed(i*3+4)*TAU,b:.18+seed(i*5+2)*.78}));
    const dust=Array.from({length:38},(_,i)=>({a:seed(i*12+121)*TAU,s:.3+seed(i*11+125),r:5+seed(i*5+123)*13,p:seed(i*5+128)}));
    const craters=Array.from({length:16},(_,i)=>({x:(seed(i*5+647)-.5)*2,y:seed(i*7+642),r:3+seed(i*9+643)*11}));
    function ellipse(x,y,rx,ry,fill,stroke,width=1,rotation=0){
      ctx.beginPath();ctx.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),rotation,0,TAU);
      if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
    }
    function shape(draw,fill,stroke,line=1){ctx.beginPath();draw(ctx);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}}
    function grad(x0,y0,x1,y1,stops){const g=ctx.createLinearGradient(x0,y0,x1,y1);for(const [n,c] of stops)g.addColorStop(n,c);return g}
    function glow(x,y,r,col,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgb(col,a));g.addColorStop(.3,rgb(col,a*.5));g.addColorStop(1,rgb(col,0));ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
    function line(x1,y1,x2,y2,col,w){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke()}
    function bezier(draw,col,w){ctx.beginPath();draw(ctx);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke()}
    function star(x,y,r,a){ctx.save();ctx.translate(x,y);ctx.globalAlpha=a;ctx.fillStyle='#d9eeff';ellipse(0,0,r,r,null);ctx.fill();if(r>1.05){line(-r*3,0,r*3,0,'#e3f5ff',.55);line(0,-r*3,0,r*3,'#e3f5ff',.55)}ctx.restore()}
    function resize(w,h){W=Math.max(1,w);H=Math.max(1,h);S=Math.min(W/430,H/550)}
    function point(x,y){px=clamp((x-W/2)/(W/2),-1,1);py=clamp((y-H/2)/(H/2),-1,1)}
    function interact(x,y,t) {
      sparkX=clamp(x/W,0,1);sparkY=clamp(y/H,0,1);sparkAt=t;
      if(t-t0>6.5){t0=t;palette=(palette+1)%palettes.length}
    }
    function background(t,p){
      ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
      // Near-black atmospheric vignette; corners remain true AMOLED black.
      glow(W*.53,H*.55,Math.min(W,H)*.55,p.neb,.13);
      for(const q of stars){const pulse=reduce?1:.76+.24*Math.sin(t*.58+q.p);star(q.x*W,q.y*H,q.r*Math.max(.7,S*.78),q.b*pulse)}
      // Tiny distant ringed world in the upper-left field.
      ctx.save();ctx.translate(W*(W>H?.22:.18),H*.22);ctx.scale(S,S);ctx.rotate(-.36);
      ellipse(0,0,30,7,null,rgb(p.core,.17),1.2);
      const ball=ctx.createRadialGradient(-5,-7,1,0,0,17);
      ball.addColorStop(0,'#475b7b');ball.addColorStop(.7,'#18232f');ball.addColorStop(1,'#060b10');
      ellipse(0,0,15,15,ball,rgb(p.core,.16),.6);
      ctx.beginPath();ctx.ellipse(0,0,30,7,0,0,Math.PI);ctx.strokeStyle=rgb(p.core,.32);ctx.lineWidth=1.3;ctx.stroke();ctx.restore();
      // Slim constellation lines, intentionally subtle.
      if(W>H){let a=[[.73,.18],[.79,.31],[.87,.25],[.9,.12]];for(let i=1;i<a.length;i++)line(a[i-1][0]*W,a[i-1][1]*H,a[i][0]*W,a[i][1]*H,'rgba(146,178,215,.08)',.7)}
      const q=t-sparkAt;if(q>=0&&q<1.6){const f=q/1.6;ctx.save();ctx.translate(sparkX*W,sparkY*H);for(let i=0;i<8;i++){const ang=i*TAU/8;const r=(8+f*34)*S;line(Math.cos(ang)*r,Math.sin(ang)*r,Math.cos(ang)*(r+6*S*(1-f)),Math.sin(ang)*(r+6*S*(1-f)),rgb(p.core,.8*(1-f)),Math.max(.5,S))}ctx.restore()}
    }
    function planet(p,fade){
      if(fade<.01)return;ctx.save();ctx.globalAlpha=fade;
      let cx=W/2,cy=H+Math.min(W,H)*.42,r=Math.min(W,H)*.59;
      const g=ctx.createRadialGradient(cx-r*.23,cy-r*.56,1,cx,cy,r);
      g.addColorStop(0,'#29344b');g.addColorStop(.5,'#121c2d');g.addColorStop(1,'#030609');
      ellipse(cx,cy,r,r,g,rgb(p.core,.22),Math.max(.7,S));
      ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,TAU);ctx.clip();
      for(const q of craters){const x=cx+q.x*r*.8,y=H+q.y*r*.42-r*.15;ellipse(x,y,q.r*S*1.9,q.r*S*.6,'rgba(0,0,0,.28)',rgb(p.rim,.11),.65)}
      ctx.restore();ctx.restore();
    }
    function pad(x,y,p,opacity){
      ctx.save();ctx.globalAlpha=opacity;ctx.translate(x,y);ctx.scale(S,S);
      glow(0,0,75,p.core,.11);
      ellipse(0,0,78,13,'#111d2b',rgb(p.rim,.65),1);
      ellipse(0,-3,70,10,'#27364b',rgb(p.core,.37),.8);
      ellipse(0,-4,50,7,null,rgb(p.core,.22),1);
      for(let i=0;i<10;i++){let a=i*TAU/10;ellipse(Math.cos(a)*66,Math.sin(a)*8-2,2,1.1,i%2?rgb(p.core,.65):rgb(p.accent,.75))}
      ctx.restore();
    }
    function cockpit(p,t){
      // Original blue space mascot: round aqua face, small external antennae, asymmetric fin-like ears.
      const face=ctx.createRadialGradient(-14,-73,6,0,-59,55);
      face.addColorStop(0,'#93edff');face.addColorStop(.45,'#56b7e7');face.addColorStop(1,'#2879bd');
      shape(c=>{c.moveTo(-22,-78);c.quadraticCurveTo(-64,-110,-58,-76);c.quadraticCurveTo(-52,-55,-24,-52)},'#2886bd','#70d4f2',1.2);
      shape(c=>{c.moveTo(23,-78);c.quadraticCurveTo(63,-112,62,-75);c.quadraticCurveTo(56,-56,25,-53)},'#2886bd','#70d4f2',1.2);
      shape(c=>{c.moveTo(-32,-75);c.quadraticCurveTo(-55,-93,-50,-76);c.quadraticCurveTo(-44,-62,-32,-62)},'#af88c7');
      shape(c=>{c.moveTo(32,-75);c.quadraticCurveTo(55,-93,51,-76);c.quadraticCurveTo(43,-62,32,-62)},'#af88c7');
      // Antennae distinguish the mascot and glimmer through the helmet.
      bezier(c=>{c.moveTo(-12,-95);c.quadraticCurveTo(-17,-106,-23,-108)},'#60c7ee',2.3);
      bezier(c=>{c.moveTo(14,-96);c.quadraticCurveTo(18,-106,24,-105)},'#60c7ee',2.3);
      ellipse(-24,-109,3.4,3.4,'#b9ffea');ellipse(24,-106,3.4,3.4,'#b9ffea');
      // Suit and collar under the big round head.
      shape(c=>{c.moveTo(-30,-35);c.quadraticCurveTo(-35,-13,0,-13);c.quadraticCurveTo(35,-13,30,-35);c.quadraticCurveTo(20,-46,0,-45);c.quadraticCurveTo(-20,-46,-30,-35)},grad(-30,-35,30,-20,[[0,'#9ebace'],[.5,'#eff9fb'],[1,'#97aebe']]),'#60879e',1);
      ellipse(0,-30,23,7,'#244555','#bbdce7',1.3);
      ellipse(0,-63,39,34,face,'#8bd7ee',1.1);
      ellipse(-13,-69,10,13,'#b4e6fb',null);ellipse(13,-69,10,13,'#b4e6fb',null);
      const blink=reduce?1:(Math.sin(t*.79+1.3)>.985?.12:1);
      const ex=px*2.4,ey=py*1.2;
      ellipse(-13+ex,-69+ey,7.7,10*blink,'#102231');ellipse(13+ex,-69+ey,7.7,10*blink,'#102231');
      if(blink>.5){ellipse(-15+ex,-74+ey,2.6,3.3,'#efffff');ellipse(11+ex,-74+ey,2.6,3.3,'#efffff')}
      ellipse(0,-57,9,4.7,'#284f78');ellipse(-2,-59,2.5,1.2,'#91c7e9');
      bezier(c=>{c.moveTo(-7,-45);c.quadraticCurveTo(0,-39,8,-45)},'#174a64',1.7);
      ellipse(-24,-53,6,2.7,'rgba(245,146,193,.44)');ellipse(24,-53,6,2.7,'rgba(245,146,193,.44)');
      // Gloved hand waves gently.
      ctx.save();ctx.translate(35,-31);ctx.rotate(.22+(reduce?0:.2*Math.sin(t*2.1)));
      ellipse(0,7,7,12,'#cbdde7','#7397ac',1,-.25);
      ellipse(0,-2,7,6,'#edf7f7','#7397ac',.8);for(let k=0;k<3;k++)ellipse(-4+k*4,-7,2.3,4.2,'#edf7f7','#93aab7',.55);
      ctx.restore();
    }
    function flame(t,p,power){
      if(power<.015)return;
      let k=power*(reduce?1:.93+.07*Math.sin(t*31));
      glow(0,91,65*k,p.fire,.4*power);
      shape(c=>{c.moveTo(-17,63);c.bezierCurveTo(-30,89,-9,117*k+63,0,139*k+63);c.bezierCurveTo(11,115*k+63,30,89,17,63)},grad(0,62,0,210,[[0,'#b8faff'],[.19,rgb(p.fire,.95)],[.47,rgb(p.rim,.7)],[1,rgb(p.rim,0)]]));
      shape(c=>{c.moveTo(-7,64);c.quadraticCurveTo(-11,91,0,64+82*k);c.quadraticCurveTo(11,91,7,64)},grad(0,64,0,150,[[0,'#fff'],[.4,'#e5f8ff'],[1,rgb(p.fire,0)]]));
      for(let i=0;i<14;i++){let q=(t*(.64+i*.012)+seed(i*8+349))%1;let y=76+q*145*k,x=(seed(i*7+347)-.5)*35*q;ellipse(x,y,(1-q)*2+0.5,(1-q)*4+1,rgb(p.fire,(1-q)*.75*power))}
    }
    function rocket(x,y,scale,angle,t,p,power){
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
      flame(t,p,power);
      // Retro fins sit behind the silver hull.
      const red=grad(-58,18,58,63,[[0,'#76364a'],[.5,rgb(p.accent,.98)],[1,'#512b42']]);
      shape(c=>{c.moveTo(-25,10);c.quadraticCurveTo(-57,23,-56,68);c.lineTo(-23,49)},red,'#e69bad',1.2);
      shape(c=>{c.moveTo(25,10);c.quadraticCurveTo(57,23,56,68);c.lineTo(23,49)},red,'#e69bad',1.2);
      shape(c=>{c.moveTo(-20,52);c.lineTo(-22,65);c.quadraticCurveTo(0,76,22,65);c.lineTo(20,52)},grad(-22,0,22,0,[[0,'#344356'],[.5,'#9ab2c2'],[1,'#334657']]),'#91adbc',1);
      const body=grad(-44,0,44,0,[[0,'#46637d'],[.2,'#9eb7c9'],[.43,'#f0faff'],[.63,'#c3d6e5'],[1,'#4a6680']]);
      shape(c=>{c.moveTo(0,-145);c.bezierCurveTo(-30,-129,-46,-63,-42,-20);c.bezierCurveTo(-40,20,-34,44,-22,58);c.quadraticCurveTo(0,70,22,58);c.bezierCurveTo(34,44,40,20,42,-20);c.bezierCurveTo(46,-63,30,-129,0,-145)},body,'#91adc1',1.2);
      shape(c=>{c.moveTo(0,-145);c.quadraticCurveTo(-20,-136,-28,-111);c.quadraticCurveTo(0,-103,28,-111);c.quadraticCurveTo(20,-136,0,-145)},red,'#c56881',1);
      ellipse(0,-26,48,48,'#253d56','#9ebed2',2);
      ellipse(0,-26,44,44,'#132635','#5393be',2);
      // Larger glass canopy contains the character above the center of the hull.
      ellipse(0,-63,59,47,'#194058','#8faec0',2);
      ctx.save();ctx.beginPath();ctx.ellipse(0,-63,55,43,0,0,TAU);ctx.clip();
      const glass=ctx.createRadialGradient(-16,-79,3,0,-63,68);glass.addColorStop(0,'#38668c');glass.addColorStop(.6,'#19394e');glass.addColorStop(1,'#0a1b30');ellipse(0,-63,55,43,glass);
      for(let i=0;i<15;i++){let sx=(seed(i+621)-.5)*106,sy=-103+seed(i+641)*79;ellipse(sx,sy,.6,.6,'rgba(220,255,255,.4)')}
      cockpit(p,t);
      bezier(c=>{c.moveTo(-47,-70);c.quadraticCurveTo(-42,-91,-13,-99)},'rgba(255,255,255,.37)',2.2);
      bezier(c=>{c.moveTo(37,-91);c.quadraticCurveTo(46,-80,48,-66)},'rgba(128,212,239,.58)',1.8);
      ctx.restore();ellipse(0,-63,55,43,null,'#b0dced',1);
      // Lower body badge, blue status lamp and metallic seams.
      ellipse(0,8,16,16,'#233b55','#c0d9e8',1.3);
      ellipse(0,8,10,10,'#3a5f79',rgb(p.core,.45),1.1);
      shape(c=>{c.moveTo(0,0);c.lineTo(5,10);c.lineTo(0,8);c.lineTo(-5,10)},rgb(p.core,.9));
      bezier(c=>{c.moveTo(-34,28);c.quadraticCurveTo(0,37,34,28)},'rgba(36,66,92,.57)',1.2);
      bezier(c=>{c.moveTo(-27,43);c.quadraticCurveTo(0,49,27,43)},'rgba(36,66,92,.45)',1);
      for(const sx of [-1,1]){ellipse(sx*26,38,3,3,'#263d4f',rgb(p.core,.4),.6)}
      ctx.restore();
    }
    function render(t){
      const p=palettes[palette];let d=t-t0;const active=d>=0&&d<6.5;
      let climb=0,fl=0,returning=0;
      if(active){fl=d<.7?ease(d/.7):d<4.7?1:1-ease((d-4.7)/1.6);climb=d<.9?0:d<3.6?ease((d-.9)/2.7):d<4.3?1:1-ease((d-4.3)/2.2);returning=d>4.3?climb:0;}
      if(reduce){climb=active?.25*Math.sin(Math.PI*clamp(d/6.5,0,1)):0;fl=active?.6:0}
      background(t,p);
      const floor=H*.82,baseY=floor-S*70;
      planet(p,1-.27*climb);
      pad(W/2,floor,p,1-.4*climb);
      if(active&&fl>.1&&d<4.0){
        ctx.save();ctx.translate(W/2,floor);ctx.scale(S,S);
        for(const q of dust){const z=(d*q.s*.36+q.p)%1;const r=z*(95+q.r);const a=q.a;ellipse(Math.cos(a)*r,Math.sin(a)*r*.19-3*z,q.r*(.55+z),q.r*(.25+z*.3),rgb(p.rim,(1-z)*.11*fl))}
        ctx.restore();
      }
      const x=W*.5+(reduce?0:Math.sin(t*.83)*S*2.5+climb*Math.sin(d*1.3)*W*.075);
      const y=baseY-climb*H*.64+(active?0:reduce?0:Math.sin(t*1.8)*S*2.6);
      const angle=reduce?0:climb*.12*Math.sin(d*1.1)+(active&&d<.9?Math.sin(t*34)*.009:.012*Math.sin(t*.9));
      rocket(x,y,S*(1-.18*climb),angle,t,p,fl);
    }
    return {resize,render,point,interact,state(){return{palette,t0,active:t0>-100000}}};
  }
  global.KinSpace={create};
})(typeof window!=='undefined'?window:globalThis);
