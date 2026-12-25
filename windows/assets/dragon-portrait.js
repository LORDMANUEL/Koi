/* KIN: detailed original illustrated dragon, animated with a continuous UV deformation.
   The old procedural renderer remains available if WebGL cannot be initialized. */
(function(){
'use strict';
const fallback=window.KinDragon;
if(!fallback)return;
const vertex='attribute vec2 p; varying vec2 uv; void main(){uv=vec2((p.x+1.0)*0.5,(1.0-p.y)*0.5);gl_Position=vec4(p,0.0,1.0);}';
const fragment=`
precision mediump float;
varying vec2 uv;
uniform sampler2D art;
uniform float time, strike, hue;
uniform vec2 gaze;
vec3 sampleArt(vec2 q){if(q.x<0.0||q.x>1.0||q.y<0.0||q.y>1.0)return vec3(0.0);return texture2D(art,q).rgb;}
float edge(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.0,1.0));}
vec3 tint(vec3 c,float a){
  float avg=dot(c,vec3(.299,.587,.114));
  vec3 rot=vec3(c.r*.299+c.g*.587+c.b*.114);
  vec3 k=normalize(vec3(1.0));
  return clamp(c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.0-cos(a)),0.0,1.0);
}
void main(){
  vec2 q=uv;
  float knight=(1.0-smoothstep(.23,.32,q.x))*smoothstep(.63,.77,q.y);
  float head=exp(-dot((q-vec2(.50,.30))*vec2(5.5,5.0),(q-vec2(.50,.30))*vec2(5.5,5.0)));
  float shadow=smoothstep(.77,.99,q.x)*(1.0-smoothstep(.39,.55,q.y));
  float pulse=(strike>=0.0 && strike<.85)?sin(3.14159*strike/.85):0.0;
  float body=(1.0-knight)*(1.0-.66*head);
  q.y+=body*(.012*sin(q.x*16.0-time*1.55)+.005*sin(q.x*29.0+time*.73)) + head*(.006*sin(time*1.1)+gaze.y*.005+pulse*.012);
  q.x+=body*.006*sin(q.y*21.0-time*1.3)+head*gaze.x*.009;
  q.y+=shadow*.008*sin(time*1.1+q.x*11.0);
  q.y+=knight*.002*sin(time*2.5+q.x*32.0);
  q.x+=knight*.004*sin(q.y*28.0-time*2.0);
  vec3 color=sampleArt(q);
  // The blade is isolated from the illustration and rotated around its hilt.
  vec2 pivot=vec2(.204,.818), tip=vec2(.257,.946);
  if(strike>=0.0&&strike<.82){
    float amount=sin(3.14159*clamp(strike/.82,0.0,1.0));
    float a=-1.8*amount;
    float asp=1.777;
    vec2 d=(q-pivot)*vec2(asp,1.0);
    vec2 old=mat2(cos(a),-sin(a),sin(a),cos(a))*d;
    vec2 source=pivot+old/vec2(asp,1.0);
    float original=edge(q*vec2(asp,1.0),pivot*vec2(asp,1.0),tip*vec2(asp,1.0));
    float rotated=edge(source*vec2(asp,1.0),pivot*vec2(asp,1.0),tip*vec2(asp,1.0));
    color*=smoothstep(.006,.017,original);
    vec3 sword=sampleArt(source)*(1.0-smoothstep(.008,.015,rotated));
    color=max(color,sword);
    float radial=length(d), theta=atan(d.y,d.x);
    float arc=exp(-pow((radial-.144)/.006,2.0))*(1.0-smoothstep(.18,.85,abs(theta-(.92+a))));
    color+=vec3(.42,.17,.035)*arc*amount;
  }
  float glow=1.0+.10*sin(time*2.25+q.x*18.0)+.22*pulse*head;
  color=tint(color,hue)*glow;
  gl_FragColor=vec4(color,1.0);
}`;
function create(ctx){
  const original=fallback.create(ctx),surface=document.createElement('canvas'),art=new Image();
  let imageReady=false;art.onload=()=>{imageReady=true;};art.src='dragon-reference.png';
  let gl,program,uniform,ready=false,W=1,H=1,mx=0,my=0,tap=-100,palette=0,currentHue=0;
  const hues=[0,1.9,3.9,.75,4.9];
  function init(){
    try{
      gl=surface.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!gl)return;
      const shader=(type,src)=>{const x=gl.createShader(type);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x;};
      program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const loc=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      uniform={};for(const k of ['art','time','strike','hue','gaze'])uniform[k]=gl.getUniformLocation(program,k);
      const img=new Image();img.onload=()=>{if(gl.isContextLost())return;gl.activeTexture(gl.TEXTURE0);const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);gl.uniform1i(uniform.art,0);ready=true;};img.src='dragon-reference.png';
      surface.addEventListener('webglcontextlost',()=>{ready=false});
    }catch(e){console.warn('KIN illustration fallback', e.message);ready=false;}
  }
  init();
  function resize(w,h){W=w;H=h;original.resize(w,h);let width=Math.min(1500,Math.max(1,Math.round(Math.min(w,h*1.777))));surface.width=width;surface.height=Math.max(1,Math.round(width/1.777));if(gl&&!gl.isContextLost())gl.viewport(0,0,surface.width,surface.height);}
  function point(x,y,t){mx=Math.max(-1,Math.min(1,(x-W/2)/(W/2)));my=Math.max(-1,Math.min(1,(y-H/2)/(H/2)));original.point(x,y,t);}
  function interact(x,y,t){point(x,y,t);tap=t;palette=(palette+1)%hues.length;original.interact(x,y,t);}
  function renderIllustration2D(t){
    const iw=art.naturalWidth,ih=art.naturalHeight,w=Math.min(W,H*iw/ih),h=w*ih/iw;
    ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
    ctx.save();ctx.translate((W-w)/2,(H-h)/2);ctx.scale(w/iw,h/ih);
    let d=hues[palette]-currentHue;currentHue+=d*.09;
    ctx.filter='hue-rotate('+currentHue*180/Math.PI+'deg)';
    // Continuous traveling waves through image columns, with a smaller head displacement.
    // Keep the knight planted and preserve all of the reference's original glyph texture.
    const dt=t-tap,pulse=dt>=0&&dt<.85?Math.sin(Math.PI*dt/.85):0;
    const step=25;
    for(let i=0;i<iw;i+=step){
      const chunk=Math.min(step+1,iw-i), u=(i+step*.5)/iw;
      const head=Math.exp(-Math.pow((u-.5)*8,2));
      const wave=(1-.67*head)*(9*Math.sin(u*17-t*1.6)+3*Math.sin(u*31+t*.8))+head*(my*4+Math.sin(t*1.4)*3+pulse*9);
      const top=u<.30?Math.round(ih*.63):ih;
      ctx.drawImage(art,i,0,chunk,top,i,wave,chunk,top);
      if(top<ih)ctx.drawImage(art,i,top,chunk,ih-top,i,top,chunk,ih-top);
    }
    if(pulse>.001){
      const x=343,y=768,tipX=431,tipY=891,angle=-1.65*pulse;
      // Remove the original blade against its black background, then rotate the
      // original illuminated blade around the knight's hand, without duplicating it.
      ctx.filter='none';ctx.strokeStyle='#000';ctx.lineWidth=22;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(x+7,y+8);ctx.lineTo(tipX,tipY);ctx.stroke();
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.translate(-x,-y);
      ctx.beginPath();ctx.moveTo(x-10,y-8);ctx.lineTo(x+13,y-13);ctx.lineTo(tipX+14,tipY+6);ctx.lineTo(tipX-8,tipY+8);ctx.closePath();ctx.clip();
      ctx.filter='hue-rotate('+currentHue*180/Math.PI+'deg)';ctx.drawImage(art,0,0);ctx.restore();
      ctx.filter='none';ctx.strokeStyle='rgba(245,171,69,'+(.22*pulse)+')';ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(x,y,142,.93+angle,.93+angle+.58);ctx.stroke();
    }
    ctx.restore();
  }
  function render(t){if(!ready||!gl||gl.isContextLost()){if(imageReady)renderIllustration2D(t);else original.render(t);return;}
    let diff=hues[palette]-currentHue;currentHue+=diff*.09;
    gl.uniform1f(uniform.time,t);gl.uniform1f(uniform.strike,t-tap);gl.uniform1f(uniform.hue,currentHue);gl.uniform2f(uniform.gaze,mx,my);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);let w=Math.min(W,H*1.777),h=w/1.777;ctx.drawImage(surface,(W-w)/2,(H-h)/2,w,h);
  }
  return {resize,point,interact,render};
}
window.KinDragon={...fallback,create};
})();
