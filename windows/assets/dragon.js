/* KIN // LONG & STEEL — original procedural ASCII scene. No external assets. */
(function (global) {
  'use strict';
  const PI = Math.PI, TAU = PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const rnd = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return v - Math.floor(v); };
  const GLYPHS = '.:;=+oxX#%@';
  const themes = [
    { dragon: [243, 74, 53], gold: [251, 185, 88], armor: [171, 192, 208], air: [110, 38, 38] },
    { dragon: [80, 221, 171], gold: [244, 204, 105], armor: [182, 214, 222], air: [22, 83, 67] },
    { dragon: [157, 108, 255], gold: [241, 151, 215], armor: [195, 204, 249], air: [70, 35, 99] },
    { dragon: [240, 162, 53], gold: [255, 224, 143], armor: [192, 214, 230], air: [118, 77, 25] },
    { dragon: [79, 172, 255], gold: [151, 238, 247], armor: [208, 218, 235], air: [27, 64, 112] }
  ];
  // Local world coordinates: head to tail. A spline yields an organic, anchored coil.
  const spineKnots = [
    [636, 250], [558, 250], [477, 176], [384, 130], [302, 169],
    [289, 248], [350, 321], [398, 390], [345, 460], [236, 471],
    [156, 410], [168, 320], [144, 240], [91, 196], [54, 146]
  ];
  function sampleSpline(knots, u) {
    const f = clamp(u, 0, 1) * (knots.length - 1), i = Math.min(knots.length - 2, Math.floor(f)), q = f - i;
    const p0 = knots[Math.max(0, i - 1)], p1 = knots[i], p2 = knots[i + 1], p3 = knots[Math.min(knots.length - 1, i + 2)];
    const q2 = q*q, q3 = q2*q;
    const get = a => .5 * ((2*p1[a])+(-p0[a]+p2[a])*q+(2*p0[a]-5*p1[a]+4*p2[a]-p3[a])*q2+(-p0[a]+3*p1[a]-3*p2[a]+p3[a])*q3);
    return { x: get(0), y: get(1) };
  }
  function pointInPolygon(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length-1; i < pts.length; j=i++) {
      const [xi,yi] = pts[i], [xj,yj] = pts[j];
      if (((yi>y)!==(yj>y)) && x < (xj-xi)*(y-yi)/(yj-yi)+xi) inside = !inside;
    }
    return inside;
  }
  function attackAngle(dt) {
    if (dt < 0 || dt >= .88) return -2.04;
    if (dt < .16) return lerp(-2.04, -.92, ease(dt/.16));
    if (dt < .43) return lerp(-.92, -3.55, ease((dt-.16)/.27));
    return lerp(-3.55, -2.04, ease((dt-.43)/.45));
  }
  function create(ctx) {
    let W = 1, H = 1, scale = 1, step = 5, mx = 0, my = 0, palette = 0, attackAt = -1000;
    let paletteFrom = 0, paletteAt = -1000;
    const stars = Array.from({ length: 140 }, (_, i) => ({ x:rnd(i+511), y:rnd(i+714), r:rnd(i+1881), f:rnd(i+177)*TAU }));
    const embers = Array.from({ length: 46 }, (_, i) => ({ x:rnd(i+177), y:rnd(i+877), d:rnd(i+971), f:rnd(i+155) }));
    function resize(w, h) {
      W=Math.max(1,w); H=Math.max(1,h);
      scale = Math.min(W/1070, H/620);
      // Keep characters readable rather than blindly scaling a dense bitmap.
      step = clamp(3.45/scale, 4.6, 10.1);
    }
    function point(x, y) {
      mx = clamp((x-W/2)/(W/2),-1,1);
      my = clamp((y-H/2)/(H/2),-1,1);
    }
    function interact(x,y,t) {
      point(x,y);
      paletteFrom=palette; palette=(palette+1)%themes.length; paletteAt=t; attackAt=t;
    }
    function colors(t) {
      const a=themes[paletteFrom], b=themes[palette], d=ease((t-paletteAt)/.65);
      const blend = key => b[key].map((v,i)=>Math.round(lerp(a[key][i],v,d)));
      return {dragon:blend('dragon'),gold:blend('gold'),armor:blend('armor'),air:blend('air')};
    }
    function colorRamp(rgb, alpha=1) {
      return Array.from({length: 12},(_,i)=>{
        const v=i/11, lo=.2+.8*v;
        return 'rgba('+rgb.map(x=>Math.round(x*lo)).join(',')+','+((.28+.72*v)*alpha).toFixed(3)+')';
      });
    }
    function glyph(x,y,level,ramp,seed=0, override=null) {
      if(level<=.035)return;
      const n=clamp(Math.floor(level*11),0,11), r=rnd(seed);
      ctx.fillStyle=ramp[n];
      ctx.fillText(override || GLYPHS[clamp(Math.floor(level*(GLYPHS.length-1)+(r-.5)*1.7),0,GLYPHS.length-1)],x,y);
    }
    function polygon(pts,ramp,brightness=1,seed=0,spacing=step) {
      const xmin=Math.min(...pts.map(p=>p[0])), xmax=Math.max(...pts.map(p=>p[0]));
      const ymin=Math.min(...pts.map(p=>p[1])), ymax=Math.max(...pts.map(p=>p[1]));
      const span=Math.max(1,xmax-xmin), hi=Math.max(1,ymax-ymin);
      for (let y=Math.floor(ymin/spacing)*spacing;y<=ymax;y+=spacing) {
        for (let x=Math.floor(xmin/spacing)*spacing+(Math.round(y/spacing)%2)*spacing*.22;x<=xmax;x+=spacing) {
          if(!pointInPolygon(x,y,pts))continue;
          const n=seed+x*1.19+y*17.7, shade=.58+.3*rnd(n)+.09*Math.sin(x*.25+y*.13);
          const slope=.8+.2*Math.sin((x-xmin)/span*PI)-.13*(y-ymin)/hi;
          glyph(x,y,clamp(brightness*shade*slope,0,1),ramp,n);
        }
      }
    }
    function line(pts,ramp,level=.8,spacing=step*.85,char=null) {
      for(let i=1;i<pts.length;i++){
        const a=pts[i-1],b=pts[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(len/spacing));
        for(let j=0;j<n;j++){const k=j/n; glyph(lerp(a[0],b[0],k),lerp(a[1],b[1],k),level*(.8+.2*rnd(i*11+j)),ramp,i*53+j,char);}
      }
    }
    function circle(x,y,r,ramp,brightness=1,seed=0) {
      const s=step*.8;
      for(let yy=-r;yy<=r;yy+=s)for(let xx=-r;xx<=r;xx+=s){
        const d=Math.hypot(xx,yy)/r;if(d<=1)glyph(x+xx,y+yy,brightness*(.72+.28*(1-d)),ramp,seed+xx*19+yy);
      }
    }
    function shadow(x,y,r) {
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba(0,0,0,.97)');g.addColorStop(.7,'rgba(0,0,0,.86)');g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    function ambient(t,c) {
      ctx.fillStyle='#020406';ctx.fillRect(0,0,W,H);
      const g=ctx.createRadialGradient(W*.49,H*.50,0,W*.49,H*.50,Math.max(W,H)*.72);
      g.addColorStop(0,'rgba('+c.air.join(',')+',.32)');g.addColorStop(.4,'rgba('+c.air.join(',')+',.12)');g.addColorStop(1,'rgba(0,0,0,.2)');
      ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='10px monospace';
      for(const p of stars){
        const x=(p.x*W+Math.sin(t*.13+p.f)*5),y=(p.y*H+Math.cos(t*.17+p.f)*4);
        ctx.fillStyle='rgba('+c.air.map(x=>clamp(x+35,0,255)).join(',')+','+(.1+.13*(.5+.5*Math.sin(t*.55+p.f)))+')';
        ctx.fillText(p.r>.93?'+':p.r>.7?':':'.',x,y);
      }
      // Fog written in sparse horizontal bands of ASCII marks.
      ctx.font='11px monospace';
      for(let i=0;i<15;i++){
        const base=(.52+i*.031)*H;
        for(let j=0;j<30;j++){
          const x=(rnd(i*23+j+720)*W+t*(3+rnd(i)*4))%(W+80)-40;
          const y=base+Math.sin(x*.018+t*.25+i)*14;
          ctx.fillStyle='rgba('+c.air.join(',')+','+(.035+rnd(i*57+j)*.07)+')';
          ctx.fillText(j%4===0?'…':'·',x,y);
        }
      }
    }
    function scenePoint(u,t,recoil) {
      const p=sampleSpline(spineKnots,u);
      const p0=sampleSpline(spineKnots,clamp(u-.012,0,1)),p1=sampleSpline(spineKnots,clamp(u+.012,0,1));
      const dx=p1.x-p0.x,dy=p1.y-p0.y,d=Math.hypot(dx,dy)||1;
      // Traveling wave is perpendicular to the body's local spine. The
      // head breathes, the tail follows with a growing phase lag.
      const wave=(.30+u*.70)*(Math.sin(u*15-t*1.65)*19+Math.sin(u*28-t*.81)*5);
      const head=Math.pow(1-u,2);
      return { x:p.x-dy/d*wave + head*(Math.sin(t*.84)*10-recoil*26+mx*8),
               y:p.y+dx/d*wave + head*(Math.sin(t*1.05+.6)*13-recoil*24+my*8) };
    }
    function frame(u,t,recoil) {
      const p=scenePoint(u,t,recoil),q=scenePoint(clamp(u+.002,0,1),t,recoil),q0=scenePoint(clamp(u-.002,0,1),t,recoil);
      const dx=q0.x-q.x,dy=q0.y-q.y,d=Math.hypot(dx,dy)||1;
      return {x:p.x,y:p.y,tx:dx/d,ty:dy/d,nx:-dy/d,ny:dx/d};
    }
    function dragonBody(t,r,g,recoil) {
      const length=1380, samples=Math.ceil(length/(step*.91));
      // A distant, almost ghostly second dragon traces a separate curl overhead.
      const ghost=[[1000,100],[922,60],[851,82],[814,138],[858,172],[917,149],[975,188],[983,234]];
      const faint=colorRamp([125,108,115],.68);
      const gn=115;
      for(let k=0;k<gn;k++){
        const u=k/(gn-1),p=sampleSpline(ghost,u);
        const rr=(1-u)*11+2,ny=Math.sin(u*10-t*.90)*11;
        glyph(p.x,p.y+ny,.62,faint,k);
        if(k%2===0){glyph(p.x+rr*.42,p.y+ny+rr*.75,.43,faint,k+9);glyph(p.x-rr*.45,p.y+ny-rr*.8,.48,faint,k+20);}
      }
      const h=sampleSpline(ghost,0),hy=h.y+Math.sin(-t*.90)*11;
      polygon([[h.x-11,hy-8],[h.x+7,hy-12],[h.x+20,hy-3],[h.x+22,hy+6],[h.x+3,hy+12],[h.x-13,hy+7]],faint,.74,613,step*.8);
      line([[h.x-4,hy-7],[h.x-8,hy-22],[h.x-18,hy-32]],faint,.7,step*.8,'+');
      line([[h.x+6,hy-9],[h.x+10,hy-24],[h.x+18,hy-32]],faint,.7,step*.8,'+');
      line([[h.x+17,hy+1],[h.x+31,hy-5],[h.x+39,hy-10]],faint,.58,step*.85,'~');
      // Ridge and light scale facets follow the body; tail always rendered first.
      for(let i=samples;i>=0;i--){
        const u=i/samples, f=frame(u,t,recoil);
        const width=clamp(7+30*Math.sin(PI*(.12+u*.88))*(1-u*.24),2.5,36);
        const skin=width*(.94+.06*Math.sin(t*1.5-u*9));
        const count=Math.max(1,Math.round(skin*2/step));
        for(let j=0;j<=count;j++){
          const v=(j+(i%2)*.26)/count*2-1;if(Math.abs(v)>1.03)continue;
          const seam=Math.sin(u*180+v*12), scaleFacet=Math.sin(v*6+i*.9);
          const level=clamp(.34+.46*Math.pow(1-Math.abs(v),.60)+.10*seam+.08*scaleFacet+.10*rnd(i*97+j),0,1);
          const x=f.x+f.nx*v*skin,y=f.y+f.ny*v*skin;
          glyph(x,y,level,v>.72?g:r,i*97+j);
        }
        // A luminous ridge of discrete thorn-like triangles and whisker scales.
        if(i%Math.max(3,Math.floor(17/step))===0 && u<.94){
          const a=[f.x-f.nx*skin*.93,f.y-f.ny*skin*.93];
          const b=[a[0]-f.nx*(10+8*Math.sin(u*25))+f.tx*5,a[1]-f.ny*(10+8*Math.sin(u*25))+f.ty*5];
          line([a,b],g,.67,step*.8,'+');
        }
      }
      // Talons project from the neck, one raised in challenge.
      for(const [u,side,reach] of [[.08,1,48],[.18,-1,42],[.51,1,39],[.62,-1,35]]){
        const f=frame(u,t,recoil),k=Math.sin(t*.95+u*30)*5;
        const a=[f.x+f.nx*side*20,f.y+f.ny*side*20];
        const b=[a[0]+f.nx*side*reach+f.tx*18,a[1]+f.ny*side*reach+f.ty*18+k];
        const elbow=[lerp(a[0],b[0],.55)-f.tx*7,lerp(a[1],b[1],.55)-f.ty*7];
        line([a,elbow,b],r,.8,step*.65,'#');
        line([[a[0]+3,a[1]+3],[elbow[0]+3,elbow[1]+3],[b[0]+2,b[1]+2]],r,.45,step*.8,':');
        for(let i=0;i<3;i++){
          const tip=[b[0]+f.tx*(12+i*6)-f.nx*side*(i*5),b[1]+f.ty*(12+i*6)-f.ny*side*(i*5)];
          const hook=[tip[0]-f.nx*side*6-f.tx*2,tip[1]-f.ny*side*6-f.ty*2];
          line([b,tip,hook],g,.78,step*.65,'+');
        }
      }
    }
    function dragonHead(t,r,g,dark,recoil) {
      const f=frame(0,t,recoil);
      ctx.save();ctx.translate(f.x,f.y);ctx.rotate(clamp(Math.atan2(f.ty,f.tx),-.32,.32)+Math.sin(t*.85)*.055+recoil*.12);
      // Mane of flame-edged strands and two antler-like horns.
      for(let i=0;i<15;i++){
        const a=[-35,-25+i*4],k=Math.sin(t*1.45+i*.55)*4;
        const b=[-59-i%4*5,-48+i*6+k],d=[-77-i%5*3,-72+i*7+k*2];
        line([a,b,d],i%3? r:g,.60+i%4*.06,step*.75,i%2?'/':'+');
      }
      line([[-23,-26],[-36,-65],[-60,-90],[-64,-119]],g,.88,step*.65,'#');
      line([[-41,-70],[-22,-84],[-18,-105]],g,.74,step*.7,'/');
      line([[-60,-90],[-84,-97],[-94,-114]],g,.74,step*.7,'/');
      line([[1,-31],[10,-63],[0,-86],[10,-109]],g,.87,step*.65,'#');
      line([[9,-63],[30,-77],[38,-94]],g,.74,step*.7,'/');
      // Angular skull: high brow, wide nose, long muzzle and lower jaw.
      polygon([[-58,-20],[-40,-46],[-4,-45],[20,-32],[35,-18],[65,-13],[90,-1],[91,14],[69,19],[36,15],[10,32],[-30,34],[-60,21]],r,.97,19);
      polygon([[-32,-31],[-9,-43],[16,-31],[31,-17],[13,-14],[-11,-18]],g,.78,37);
      polygon([[-42,8],[-13,3],[10,13],[-2,35],[-33,31]],r,.74,91);
      // Mouth is deliberately black, with separate moving lower lip and fangs.
      polygon([[15,11],[41,8],[78,13],[58,30],[36,39],[13,28]],dark,.18,123);
      const jaw=4+5.5*Math.sin(t*1.2)+recoil*10;
      polygon([[8,28],[30,32+jaw],[66,25+jaw],[83,17],[77,33+jaw],[49,46+jaw],[18,45+jaw],[-3,35]],r,.85,29);
      line([[15,29],[32,36+jaw],[61,30+jaw],[79,19]],g,.68,step*.8,'+');
      for(const x of [25,41,57,72]){
        polygon([[x-3,14],[x+5,15],[x+1,24+(x%3)]],g,.95,x,step*.65);
        polygon([[x-2,32+jaw],[x+4,31+jaw],[x+2,24+jaw]],g,.8,x+22,step*.65);
      }
      // Eye ridge, black pupil and a sharp single gleam.
      polygon([[-12,-17],[1,-26],[15,-24],[23,-16],[8,-12],[-3,-12]],dark,.16,91);
      circle(7+mx*1.6,-19+my,5.4,g,1,5);
      glyph(9+mx*1.6,-20+my,.97,g,4,'*');
      line([[-16,-18],[-5,-27],[11,-28],[24,-21]],g,.98,step*.65,'#');
      line([[53,-8],[67,-12],[85,-1]],g,.79,step*.8,'+');
      shadow(78,4,7);
      glyph(79,4,.78,r,82,':');
      // Whiskers of long fine text trails; moving with the dragon's breath.
      for(const s of [-1,1]){
        const pts=[];
        for(let i=0;i<=30;i++){
          const q=i/30, wave=Math.sin(t*1.6-q*5+s)*13*q;
          pts.push([65+q*51,12+s*q*28+wave]);
        }
        line(pts,g,.82,step*.75,'~');
        const beard=[];
        for(let i=0;i<=16;i++){const q=i/16;beard.push([16-q*25+Math.sin(t+q*5)*3*q,38+q*32]);}
        line(beard,r,.62,step*.9,':');
      }
      ctx.restore();
    }
    function knight(t,r,g,a,dark,dt) {
      const breath=Math.sin(t*.8)*1.5, lean=dt>=.16&&dt<.5?Math.sin(clamp((dt-.16)/.34,0,1)*PI)*7:0;
      ctx.save();ctx.translate(868-lean,Math.sin(t*.9)*1.3);
      // Dark cloth behind the silhouette, with a ragged ASCII edge.
      polygon([[4,367],[38,386],[58,445+breath],[56,507],[20,491],[4,512],[-14,473],[-8,406]],r,.37,31);
      line([[33,385],[50,432],[55,491],[22,481],[5,506]],r,.53,step*.8,':');
      // Back leg, then foreleg in a guarded lunge.
      polygon([[3,435],[26,438],[34,480],[47,519],[29,525],[7,484],[-3,459]],a,.64,21);
      polygon([[29,516],[51,517],[67,529],[32,532],[25,525]],a,.87,34);
      polygon([[-17,435],[5,440],[-5,479],[-29,521],[-48,521],[-35,477],[-28,449]],a,.93,53);
      polygon([[-48,518],[-22,520],[-23,532],[-62,532],[-65,528]],a,.92,58);
      line([[-27,470],[-7,470],[-13,487],[-23,506]],g,.62,step*.82,'+');
      // Breastplate and segmented armored skirt.
      polygon([[-27,368],[6,364],[27,379],[17,421],[10,444],[-17,446],[-28,417],[-40,388]],a,.98,67);
      polygon([[-30,405],[-12,412],[12,402],[22,412],[14,425],[-26,427]],a,.70,78);
      polygon([[-18,427],[14,425],[26,445],[12,455],[-5,445],[-22,455],[-35,443]],a,.88,99);
      line([[-25,379],[-9,383],[4,379],[12,389]],g,.72,step*.75,'=');
      line([[-32,424],[-6,426],[18,424]],g,.85,step*.65,'#');
      // Helmet, nasal guard and narrow dark visor.
      polygon([[-28,347],[-21,325],[-4,316],[19,323],[25,349],[17,366],[-12,371],[-30,360]],a,1,111);
      polygon([[-33,348],[-14,337],[9,340],[8,350],[-11,353],[-27,358]],dark,.12,17);
      line([[-34,348],[-17,339],[9,341]],a,.84,step*.6,'=');
      line([[-12,321],[2,318],[17,325]],g,.84,step*.7,'+');
      line([[-24,363],[-7,367],[12,360]],a,.68,step*.75,'#');
      // Crest streams backward with the scene's wind.
      for(let i=0;i<6;i++){
        const pts=[[5,319-i*.8],[24+i*3,309-i*2],[39+i*4,312+i*2+Math.sin(t*1.8+i)*3]];
        line(pts,r,.72,step*.75,i%2?'~':'+');
      }
      // Guard arm and pointed, ridged shield on the forward side.
      polygon([[-37,372],[-16,377],[-24,397],[-43,415],[-58,407],[-53,390]],a,.87,121);
      const shield=[[-57,390],[-35,385],[-21,399],[-24,442],[-46,468],[-70,444],[-80,408]];
      polygon(shield,a,.68,143);
      polygon([[-57,393],[-40,399],[-40,444],[-47,460],[-65,439],[-73,410]],a,.93,144);
      line([...shield,shield[0]],g,.70,step*.75,'+');
      line([[-55,399],[-51,435],[-46,457]],g,.81,step*.78,'#');
      // Sword arm follows its own angular strike; metal blade is made of glyphs.
      const ang=attackAngle(dt)+(dt>.8||dt<0?Math.sin(t*.96)*.055:0),vx=Math.cos(ang),vy=Math.sin(ang),nx=-vy,ny=vx;
      const shoulder=[18,375], hand=[10+vx*22,399+vy*20];
      const elbow=[(shoulder[0]+hand[0])/2+13,(shoulder[1]+hand[1])/2+10];
      line([shoulder,elbow,hand],a,.95,step*.6,'#');
      circle(elbow[0],elbow[1],8,a,.81,16);
      circle(hand[0],hand[1],7,a,.9,45);
      const cross=[hand[0]+vx*11,hand[1]+vy*11], bladeRoot=[cross[0]+vx*9,cross[1]+vy*9],tip=[cross[0]+vx*126,cross[1]+vy*126];
      line([[cross[0]+nx*13,cross[1]+ny*13],[cross[0]-nx*13,cross[1]-ny*13]],g,.95,step*.53,'#');
      line([[hand[0]-vx*10,hand[1]-vy*10],cross],g,.86,step*.5,'+');
      polygon([[bladeRoot[0]+nx*4.5,bladeRoot[1]+ny*4.5],[tip[0],tip[1]],[bladeRoot[0]-nx*4.5,bladeRoot[1]-ny*4.5]],a,1.1,421,step*.7);
      line([bladeRoot,tip],g,.93,step*.62,'+');
      if(dt>=.18&&dt<.50){
        // A sparse curved trail, never a full-screen flash.
        const strength=Math.sin(clamp((dt-.18)/.32,0,1)*PI);
        const pts=[];
        for(let n=0;n<=18;n++){let q=n/18,theta=ang+q*.83;pts.push([hand[0]+132*Math.cos(theta),hand[1]+132*Math.sin(theta)]);}
        line(pts,g,.82*strength,step*.88,'·');
      }
      ctx.restore();
    }
    function render(t) {
      if(!Number.isFinite(t))t=0;
      const c=colors(t), dt=t-attackAt, recoil=dt>=.15&&dt<.7?Math.sin(clamp((dt-.15)/.55,0,1)*PI):0;
      const r=colorRamp(c.dragon),g=colorRamp(c.gold),a=colorRamp(c.armor),dark=colorRamp([7,10,15],.96),faint=colorRamp(c.air,.44);
      ctx.save();
      ambient(t,c);
      ctx.translate(W/2-535*scale,H/2-308*scale);
      ctx.scale(scale,scale);
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+(step*1.43)+'px monospace';
      // Ground reflection and the quiet horizon beneath the combatants.
      for(let i=0;i<160;i++){
        const x=50+rnd(i+811)*965,y=530+rnd(i+671)*35;
        glyph(x,y,.18+.13*rnd(i+5),faint,i+33,i%8===0?'_':'.');
      }
      line([[62,536],[260,534],[438,537],[675,534],[842,535],[1008,536]],faint,.48,step*1.6,'_');
      dragonBody(t,r,g,recoil);
      dragonHead(t,r,g,dark,recoil);
      knight(t,r,g,a,dark,dt);
      // Breath and sparks drift between the warriors.
      for(const p of embers){
        const q=(p.x+t*.14)%1, x=735+q*105,y=270+p.y*55-q*19+Math.sin(t*.8+p.f*TAU)*7;
        glyph(x,y,.12+.19*(1-q),g,p.f*1000,p.d>.8?':':'.');
      }
      if(dt>=.24&&dt<.70){
        const e=(dt-.24)/.46;
        for(let i=0;i<28;i++){
          const th=i*TAU/28+rnd(i+501)*.3,dist=e*(20+rnd(i+502)*64);
          glyph(757+Math.cos(th)*dist,313+Math.sin(th)*dist,.71*(1-e),g,i,'+');
        }
      }
      ctx.restore();
    }
    return {resize,render,point,interact};
  }
  global.KinDragon = { create, _math:{ sampleSpline, pointInPolygon, attackAngle } };
})(typeof window==='object'?window:globalThis);
