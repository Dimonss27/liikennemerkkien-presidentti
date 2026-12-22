// Мини 3D-движок: WebGL2, тени, туман, снег. Без библиотек.
const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 norm:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)};
const M={id:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
 mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 chain:(...m)=>m.reduce(M.mul),
 t:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],s:(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],
 rx(a){const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},
 ry(a){const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},
 rz(a){const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},
 persp(f,a,n,r){const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]},
 ortho(s,n,f){return[1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]},
 look(e,a,u=[0,1,0]){const z=V.norm(V.sub(e,a)),x=V.norm(V.cross(u,z)),y=V.cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1]},
 pt:(m,p)=>[0,1,2,3].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r]),
 dir:(m,p)=>[0,1,2].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2])};
const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.substr(i,2),16)/255,2.2));
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// материалы: 0 матовый 1 асфальт 2 трава 3 гравий 4 стекло 5 светится 6 текстура 7 краска авто 8 без света/тумана 9 вода 10 разметка
class B{constructor(){this.d=[]}
 v(p,n,c,m,u=0,w=0){this.d.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m,u,w)}
 tri(a,b,c,k,m=0,ns){const n=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));[a,b,c].forEach((p,i)=>this.v(p,ns?ns[i]:n,k,m));return this}
 quad(a,b,c,d,k,m=0){return this.tri(a,b,c,k,m).tri(a,c,d,k,m)}
 tex(a,b,c,d,r){const n=V.norm(V.cross(V.sub(b,a),V.sub(c,a))),q=[[a,r[0],r[3]],[b,r[2],r[3]],[c,r[2],r[1]],[a,r[0],r[3]],[c,r[2],r[1]],[d,r[0],r[1]]];q.forEach(e=>this.v(e[0],n,[1,1,1],6,e[1],e[2]));return this}
 box(x,y,z,w,h,l,k,m=0){const a=x-w/2,b=x+w/2,c=y-h/2,d=y+h/2,e=z-l/2,f=z+l/2;
  this.quad([a,c,f],[b,c,f],[b,d,f],[a,d,f],k,m).quad([b,c,e],[a,c,e],[a,d,e],[b,d,e],k,m).quad([b,c,f],[b,c,e],[b,d,e],[b,d,f],k,m).quad([a,c,e],[a,c,f],[a,d,f],[a,d,e],k,m).quad([a,d,f],[b,d,f],[b,d,e],[a,d,e],k,m).quad([a,c,e],[b,c,e],[b,c,f],[a,c,f],k,m);return this}
 cyl(p,q,r0,r1,n,k,m=0,cap=true){const ax=V.norm(V.sub(q,p)),u=V.norm(V.cross(ax,Math.abs(ax[1])>.9?[1,0,0]:[0,1,0])),w=V.cross(ax,u);
  const at=(c,r,i)=>{const t=i/n*6.28318;return V.add(c,V.add(V.mul(u,Math.cos(t)*r),V.mul(w,Math.sin(t)*r)))},nn=i=>{const t=i/n*6.28318;return V.add(V.mul(u,Math.cos(t)),V.mul(w,Math.sin(t)))};
  for(let i=0;i<n;i++){const a=at(p,r0,i),b=at(p,r0,i+1),c=at(q,r1,i+1),d=at(q,r1,i),x=nn(i),y=nn(i+1);this.tri(a,b,c,k,m,[x,y,y]).tri(a,c,d,k,m,[x,y,x]);if(cap){this.tri(q,d,c,k,m).tri(p,b,a,k,m)}}return this}
 ball(c,rx,ry,rz,k,n=10,m=0,jit=0,seed=1,flat=false){const R=rng(seed),P=[];for(let i=0;i<=n;i++){P[i]=[];for(let j=0;j<n*2;j++){const a=i/n*Math.PI,b=j/n*Math.PI,s=1+(R()-.5)*jit*(i>0&&i<n?1:0);P[i][j]=[c[0]+Math.sin(a)*Math.cos(b)*rx*s,c[1]+Math.cos(a)*ry*s,c[2]+Math.sin(a)*Math.sin(b)*rz*s]}P[i][n*2]=P[i][0]}
  const N=p=>V.norm([(p[0]-c[0])/rx/rx,(p[1]-c[1])/ry/ry,(p[2]-c[2])/rz/rz]);
  for(let i=0;i<n;i++)for(let j=0;j<n*2;j++){const a=P[i][j],b=P[i][j+1],d=P[i+1][j],e=P[i+1][j+1];if(flat){if(i)this.tri(a,b,e,k,m);if(i<n-1)this.tri(a,e,d,k,m)}else{if(i)this.tri(a,b,e,k,m,[N(a),N(b),N(e)]);if(i<n-1)this.tri(a,e,d,k,m,[N(a),N(e),N(d)])}}return this}
 lathe(pr,k,n=16,m=0){for(let i=0;i<pr.length-1;i++){this.cyl([0,pr[i][1],0],[0,pr[i+1][1],0],pr[i][0],pr[i+1][0],n,k,m,false)}return this}
 grid(P,k,m){const h=P.length,w=P[0].length,N=P.map(r=>r.map(()=>[0,0,0]));const f=(a,b,c)=>{const p=a=>P[a[0]][a[1]],n=V.cross(V.sub(p(b),p(a)),V.sub(p(c),p(a)));[a,b,c].forEach(q=>N[q[0]][q[1]]=V.add(N[q[0]][q[1]],n))};
  const T=[];for(let i=0;i<h-1;i++)for(let j=0;j<w-1;j++)T.push([[i,j],[i,j+1],[i+1,j+1]],[[i,j],[i+1,j+1],[i+1,j]]);T.forEach(t=>f(...t));T.forEach(t=>this.tri(...t.map(q=>P[q[0]][q[1]]),k,m,t.map(q=>V.norm(N[q[0]][q[1]]))));return this}
 add(o,m){const d=o.d;for(let i=0;i<d.length;i+=12){const p=M.pt(m,[d[i],d[i+1],d[i+2]]),n=V.norm(M.dir(m,[d[i+3],d[i+4],d[i+5]]));this.d.push(p[0],p[1],p[2],n[0],n[1],n[2],d[i+6],d[i+7],d[i+8],d[i+9],d[i+10],d[i+11])}return this}
}
const W=1080,H=1920,SM=2048;
const glc=document.createElement('canvas');glc.width=W;glc.height=H;
const gl=glc.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true,alpha:false});
const SKY=`uniform vec3 uZen,uHor,uSun,uSunC;vec3 sky(vec3 d){float h=clamp(d.y,0.,1.);vec3 c=mix(uHor,uZen,pow(h,.55));return c+uSunC*.25*pow(max(dot(d,uSun),0.),24.);}`;
function prog(v,f){const p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([t,s])=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)});
 ['aP','aN','aC','aM','aU'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}}
const main=prog(`in vec3 aP,aN,aC;in float aM;in vec2 aU;uniform mat4 uVP,uMo,uL;out vec3 P,N,C;out vec4 S;out vec2 U,G;flat out float Mt;
void main(){vec4 w=uMo*vec4(aP,1.);P=w.xyz;N=mat3(uMo)*aN;C=aC;Mt=aM;U=aU;S=uL*vec4(P+normalize(N)*.03,1.);gl_Position=uVP*w;}`,
`in vec3 P,N,C;in vec4 S;in vec2 U;flat in float Mt;out vec4 o;uniform vec3 uEye;uniform float uSnow,uFog;uniform sampler2DShadow uSh;uniform sampler2D uTx;${SKY}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){int m=int(Mt+.5);vec3 b=C,n=normalize(N),d=P-uEye;float ds=length(d);vec3 v=d/ds;if(dot(n,v)>0.)n=-n;
 if(m==6){vec4 t=texture(uTx,U);if(t.a<.5)discard;b=pow(t.rgb,vec3(2.2));}
 if(m==8){o=vec4(pow(mix(b,vec3(.78,.84,.9),uSnow*.65),vec3(1./2.2)),1);return;}
 float fd=1.-smoothstep(12.,60.,ds);
 if(m==1)b*=.86+.18*n2(P.xz*.35)+fd*.35*(h(floor(P.xz*28.))-.5);
 if(m==2)b*=.72+.36*n2(P.xz*.22)+.25*n2(P.xz*1.7)+fd*.3*(h(floor(P.xz*16.))-.5);
 if(m==3)b*=.8+.25*n2(P.xz*.8)+fd*.5*(h(floor(P.xz*34.))-.5);
 if(uSnow>0.&&m!=4&&m!=5&&m!=6&&m!=7){float a=smoothstep(.25,.7,n.y+.25*(n2(P.xz*2.)-.5));if(m==1)a*=.25+.45*smoothstep(.45,.75,n2(vec2(P.x*1.6,P.z*.12)));if(m==10)a*=.35;b=mix(b,vec3(.86,.9,.97),a*uSnow);}
 vec3 c=S.xyz/S.w*.5+.5;float s=1.;if(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.&&c.z<1.){s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uSh,vec3(c.xy+vec2(i,j)*1.1/${SM}.,c.z-.0009));s/=9.;}
 float l=max(dot(n,uSun),0.)*s;vec3 amb=mix(vec3(.20,.21,.20),mix(uHor,uZen,.45)*.95,n.y*.5+.5);vec3 r=b*(amb*.75+uSunC*l*1.05);
 if(m==7||m==4||m==9){vec3 q=reflect(v,n);float f=pow(1.-max(dot(-v,n),0.),4.);vec3 e=q.y>0.?sky(q):vec3(.05,.055,.06);float k=m==7?.07+.5*f:(m==4?.14+.34*f:.35+.6*f);r=mix(r,e,k);r+=uSunC*s*pow(max(dot(q,uSun),0.),m==9?60.:140.)*(m==9?.5:m==4?.35:1.4);}
 if(m==5)r=b*1.6;
 r=mix(r,uHor*1.02,1.-exp(-pow(ds*uFog,1.6)));
 r=r*(1.+r*.18)/(1.+r*.55);o=vec4(pow(r*1.16,vec3(1./2.2)),1);}`);
const shp=prog(`in vec3 aP;uniform mat4 uMo,uL;void main(){gl_Position=uL*uMo*vec4(aP,1.);}`,`void main(){}`);
const skp=prog(`in vec3 aP;out vec2 q;void main(){q=aP.xy;gl_Position=vec4(aP.xy,.99999,1.);}`,`in vec2 q;out vec4 o;uniform vec3 uR,uUp,uF;uniform float uA,uT,uSnow;${SKY}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(uF+uR*q.x*uT*uA+uUp*q.y*uT);vec3 c=sky(d);if(d.y>.02){vec2 p=d.xz/(d.y+.12)*1.3;float f=n2(p)*.5+n2(p*2.1)*.28+n2(p*4.3)*.15+n2(p*9.)*.07;c=mix(c,vec3(1.,.99,.97),smoothstep(.52,.78,f)*.75*smoothstep(.02,.25,d.y)*(1.-.3*uSnow));}c=c*(1.+c*.18)/(1.+c*.55);o=vec4(pow(c*1.16,vec3(1./2.2)),1);}`);
const smt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,smt);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(a=>gl.texParameteri(gl.TEXTURE_2D,...a));
const sfb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,sfb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,smt,0);gl.drawBuffers([gl.NONE]);
function mesh(b){const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.d),gl.STATIC_DRAW);[3,3,3,1,2].reduce((o,n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,48,o*4);return o+n},0);return{a,n:b.d.length/12}}
const fsq=mesh(new B().quad([-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0],[0,0,0]));
let atlasTex=null;function setAtlas(c){atlasTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
const SUMMER={zen:hex('#2f74c4'),hor:hex('#bcd8ee'),sun:V.norm([-.55,.62,.42]),sunC:[1.75,1.55,1.25],fog:.0021,snow:0};
const WINTER={zen:hex('#7d9dc0'),hor:hex('#dbe3ec'),sun:V.norm([-.6,.33,.45]),sunC:[1.15,.98,.85],fog:.0062,snow:1};
let VP=null;
function project(p){const c=M.pt(VP,p);return c[3]<=0?null:[(c[0]/c[3]*.5+.5)*W,(.5-c[1]/c[3]*.5)*H,c[3]]}
function renderGL(cam,items,env,focus,ss=26){
 const L=M.mul(M.ortho(ss,1,160),M.look(V.add(focus,V.mul(env.sun,80)),focus));
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,sfb);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(shp.p);gl.uniformMatrix4fv(shp.u.uL,false,L);
 for(const[m,x,ns]of items){if(ns)continue;gl.bindVertexArray(m.a);gl.uniformMatrix4fv(shp.u.uMo,false,x);gl.drawArrays(gl.TRIANGLES,0,m.n)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
 const f=(cam.fov||50)*Math.PI/180,vw=M.look(cam.eye,cam.at,cam.up);VP=M.mul(M.persp(f,W/H,.08,900),vw);
 const env3=u=>{gl.uniform3fv(u.uZen,env.zen);gl.uniform3fv(u.uHor,env.hor);gl.uniform3fv(u.uSun,env.sun);gl.uniform3fv(u.uSunC,env.sunC);gl.uniform1f(u.uSnow,env.snow)};
 gl.useProgram(main.p);const u=main.u;env3(u);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniformMatrix4fv(u.uL,false,L);gl.uniform3fv(u.uEye,cam.eye);gl.uniform1f(u.uFog,env.fog);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,smt);gl.uniform1i(u.uSh,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,atlasTex);gl.uniform1i(u.uTx,1);gl.activeTexture(gl.TEXTURE0);
 for(const[m,x]of items){gl.bindVertexArray(m.a);gl.uniformMatrix4fv(u.uMo,false,x);gl.drawArrays(gl.TRIANGLES,0,m.n)}
 gl.useProgram(skp.p);env3(skp.u);gl.uniform3f(skp.u.uR,vw[0],vw[4],vw[8]);gl.uniform3f(skp.u.uUp,vw[1],vw[5],vw[9]);gl.uniform3f(skp.u.uF,-vw[2],-vw[6],-vw[10]);gl.uniform1f(skp.u.uA,W/H);gl.uniform1f(skp.u.uT,Math.tan(f/2));gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(fsq.a);gl.drawArrays(gl.TRIANGLES,0,fsq.n);gl.depthFunc(gl.LESS);
}
