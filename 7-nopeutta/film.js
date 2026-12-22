// Сценарий ролика. Меняй тексты и длительности здесь.
const LINES=[ // [начало, конец, текст диктора/субтитр]. Цифра звучит ровно тогда, когда вылетает знак.
 [0.2,3.7,'Seitsemän nopeutta, jotka pitää osata ennen teoriakoetta.'],
 [4.3,7.0,'Pihakadulla mummo menee ensin.'],[8.6,10.2,'Enintään kaksikymppiä.'],
 [10.8,13.8,'Taajamassa, ellei merkki kerro muuta,'],[14.6,16.2,'viisikymppiä.'],
 [16.8,18.6,'Kaverin auto hyytyi.'],[19.0,20.6,'Onneksi on hinausköysi.'],[21.3,23.6,'Hinatessa enintään kuusikymppiä.'],
 [24.2,27.6,'Taajaman ulkopuolella, ellei merkki kerro muuta,'],[28.6,30.2,'kahdeksankymppiä.'],
 [30.8,32.4,'Halot mökille!'],[33.0,35.2,'Kevytperävaunun kanssa saa ajaa'],[35.6,37.2,'enintään satasta.'],
 [37.8,40.6,'Kesällä moottoritiellä saa ajaa'],[41.5,43.2,'jopa satakaksikymppiä.'],
 [43.8,47.0,'Talvella moottoritien rajoitus laskee'],[48.1,49.6,'sataseen.'],
 [50.8,53.6,'Tallenna tämä ennen koetta!']];
const SLOTS=[[20,'PIHAKATU',9],[50,'TAAJAMA',15],[60,'HINAUS',22],[80,'MAANTIE',29],[100,'PERÄKÄRRY',36],[120,'MOOTTORITIE\nKESÄLLÄ',42],[100,'MOOTTORITIE\nTALVELLA',48.5]];
const e3=t=>1-Math.pow(1-Math.min(1,Math.max(0,t)),3),cl=(t,a=0,b=1)=>Math.min(b,Math.max(a,t)),sm=t=>{t=cl(t);return t*t*(3-2*t)},lp=(a,b,t)=>a+(b-a)*t,
 back=t=>{t=cl(t)-1;return 1+2.7*t*t*t+1.7*t*t};
const I=M.id(),C1=carMesh('#138a9e','plate'),C2=carMesh('#c9b79a','plate2'),C3=carMesh('#8c2430','plate2'),C4=carMesh('#dfe3e6','plate2');
const shake=(t,a)=>[Math.sin(t*31)*a+Math.sin(t*17.3)*a,Math.sin(t*37+1)*a,0];
const puffs=[];
function hills(cam){return[HILLS,M.t(cam.eye[0],0,cam.eye[2]),1]}
const SH=[
// 0 крючок
{d:4,env:SUMMER,w:COUNTRY,f:t=>{const z=3-t*13;const k=sm(t/4);return{cam:{eye:[lp(3.2,1.2,k),lp(1.5,3.0,k),lp(6,-3,k)],at:[lp(4.2,1.2,k),lp(2.1,1.6,k),lp(-14,-40,k)],fov:58},it:[[HOOK,I],...car(C1,1.85,z,0,t*13)],foc:[2,0,z-3]}}},
// 1 двор
{d:2,env:SUMMER,w:YARD,label:'PIHAKATU',f:t=>{const z=30-t*3.4;return{cam:{eye:[7.4,8.5,lp(33,30,t/2)],at:[1.0,.2,lp(20,16,t/2)],fov:50},it:[...car(C1,1.6,z,0,t*3.4),[MUMMO,M.chain(M.t(lp(-3.4,-2.6,t/2),0,13),M.ry(-Math.PI/2))]],foc:[1,0,20]}}},
{d:1.5,env:SUMMER,w:YARD,tag:['MUMMO',[-.4,2.05,13]],f:t=>{const z=20-t*1.6,x=lp(-.75,-.1,t/1.5);return{cam:{eye:[lp(-1.6,-1.5,t),1.45,9.3],at:[.1,1.1,14.5],fov:44},it:[...car(C1,1.4,z,Math.PI*0,t),[MUMMO,M.chain(M.t(x,Math.abs(Math.sin(t*7))*.02,13),M.ry(-Math.PI/2+1.15),M.rz(Math.sin(t*7)*.02))]],foc:[0,0,15],ss:16}}},
{d:2,env:SUMMER,w:YARD,f:t=>{const bx=lp(3.6,-1.3,t/2);return{cam:{eye:[4.6,.42,10.2],at:[.9,.72,13.9],fov:46},it:[...car(C1,1.0,15.6-.25*e3(t),0,.2*t),[BALL,M.chain(M.t(bx,.12+Math.abs(Math.sin(t*4.2))*.16*(1-t/2),12.5),M.rz(-bx*8))]],foc:[1,0,14],ss:14}}},
{d:1,env:SUMMER,w:YARD,f:t=>({cam:{eye:[2.3,1.5,20.2],at:[5.2,2.1,14],fov:40},it:[...car(C1,1.6,24-t*4,0,t)],foc:[4,0,15],ss:14})},
// 2 город
{d:2.5,env:SUMMER,w:TOWN,label:'TAAJAMA',f:t=>{const z=-8-t*13;return{cam:{eye:[-1.2,1.0,z-9.5+t*1.2],at:[1.3,1.7,z],fov:54},it:[...car(C1,1.85,z,0,t*13),...car(C4,-1.9,-60+t*12,Math.PI,t*12),...car(C3,1.85,z+22,0,t*13)],foc:[0,0,z-2],ss:30}}},
{d:2,env:SUMMER,w:TOWN,f:t=>{const z=-36-t*13;return{cam:{eye:[-3.2,.55,z-2.2],at:[1.9,1.0,z+.2],fov:52},it:car(C1,1.85,z,0,t*13),foc:[0,0,z],ss:20}}},
{d:1.5,env:SUMMER,w:TOWN,f:t=>{const z=-84-t*13;return{cam:{eye:[lp(6.4,6,t),6.4,z+11],at:[1.2,.6,z-7],fov:52},it:[...car(C1,1.85,z,0,t*13),...car(C3,-1.9,-128+t*12,Math.PI,t*12)],foc:[1,0,z-6],ss:30}}},
// 3 буксир
{d:2.5,env:SUMMER,w:COUNTRY,label:'KAVERIN AUTO HYYTYI',haz:1,f:t=>{const z=lp(-92,-117,e3(t/2.3));return{cam:{eye:[lp(0,.4,t/2.5),1.55,-135.5],at:[3.6,1.15,-126.5],fov:60},it:[...car(C2,3.1,-126.5),[KAVERI,M.chain(M.t(4.35,0,-129.7),M.ry(.55),M.rz(Math.sin(t*5)*.03))],...car(C1,1.75,z,0,z)],foc:[3,0,-126],ss:18,smoke:[3.1,.95,-128.3]}}},
{d:1.5,env:SUMMER,w:COUNTRY,label:'HINAUS',f:t=>{const z=-150-t*4,g=lp(3.4,4.6,e3(t/1.2));return{cam:{eye:[lp(3.7,3.4,t),1.15,z+4.6],at:[1.6,.45,z+2.2],fov:50},it:[...car(C1,1.85,z,0,t*4),...car(C2,1.85,z+4.45+g,0,t*4),...ropeIt(1.85,z+2.38,z+4.45+g-2.28,lp(.24,.03,e3(t)))],foc:[1.8,0,z+3],ss:14}}},
{d:3.5,env:SUMMER,w:COUNTRY,f:t=>{const z=-165-t*13,s=Math.sin(t*1.4)*.12;return{cam:{eye:[lp(-3.6,-2.6,t/3.5),lp(4.6,3.5,t/3.5),z+15.5],at:[1.5,.6,z+1],fov:46},it:[...car(C1,1.85,z,0,t*13),...car(C2,1.85+s,z+9.05,s*.12,t*13),...ropeIt(1.85,z+2.38,z+6.77,.03,s)],foc:[1,0,z+3],ss:22}}},
// 4 трасса
{d:2.5,env:SUMMER,w:COUNTRY,label:'TAAJAMAN ULKOPUOLELLA',f:t=>{const z=-262-lp(-14,34,t/2.5);return{cam:{eye:[4.3,.62,-262],at:[2.3,1.2,-280],fov:58},it:car(C1,1.85,z,0,t*19),foc:[2,0,z-4],ss:26}}},
{d:4,env:SUMMER,w:COUNTRY,f:t=>{const z=-316-t*20;const k=t/4;return{cam:{eye:[lp(-4.6,-5.4,k),lp(1.5,2.7,k),z-lp(5.4,3.4,k)],at:[2.4,.95,z-.2],fov:50},it:[...car(C1,1.85,z,0,t*20),...(t>1.2&&t<3?[]:[])],foc:[1,0,z],ss:24}}},
// 5 прицеп
{d:2.5,env:SUMMER,w:COUNTRY,label:'KEVYTPERÄVAUNU',tag:['PAPPA',[8.2,2.25,-247.4]],f:t=>({cam:{eye:[lp(3.0,3.6,t/2.5),1.65,-239.2],at:[9.3,1.25,-249],fov:52},it:[...trailer(9.6,-246.6,0,.55),[PAPPA,M.chain(M.t(8.2,0,-247.4),M.ry(2.6),M.rz(Math.sin(t*6)*.03))]],foc:[9,0,-247],ss:16})},
{d:1,env:SUMMER,w:COUNTRY,f:t=>{const g=.42*(1-e3(t/.7));return{cam:{eye:[4.1,1.15,-239.2],at:[1.8,.5,-238.2],fov:44},it:[...car(C1,1.85,-240.9),...trailer(1.85,-236.5+g,0)],foc:[2,0,-238],ss:10}}},
{d:3.5,env:SUMMER,w:MOTOR,sub:'enintään 750 kg, ellei merkki kerro muuta',f:t=>{const z=-66-t*25,k=t/3.5;return{cam:{eye:[lp(2.6,3.4,k),lp(3.4,2.7,k),z+lp(11,9,k)],at:[5.7,.9,z-3],fov:54},it:[...car(C1,5.6,z,0,t*25),...trailer(5.6,z+4.42,t*25),...car(C4,1.9,z-30-t*6,0,t*30),...car(C3,-6.8,z-150+t*60,Math.PI,t*28)],foc:[5,0,z],ss:26}}},
// 6 лето 120
{d:1.5,env:SUMMER,w:MOTOR,label:'MOOTTORITIE KESÄLLÄ',f:t=>{const z=-200-t*30;return{cam:{eye:[4.7,.62,z+lp(4.1,5.2,t/1.5)],at:[5.7,.92,z],fov:52},it:car(C1,5.6,z,0,t*30),foc:[5,0,z],ss:14}}},
{d:4.5,env:SUMMER,w:MOTOR,speed:1,f:t=>{const z=-250-t*34,k=sm(t/4.5),s=shake(t,.012);return{cam:{eye:V.add([lp(1.6,2.9,k),lp(.7,1.0,k),z-lp(6.6,4.6,k)],s),at:V.add([5.4,.85,z],s),fov:lp(50,60,k)},it:[...car(C1,5.6,z,0,t*34,-.006),...car(C4,5.6,z+34+t*2,0,t*32)],foc:[4,0,z],ss:20}}},
// 7 зима
{d:2.5,env:WINTER,w:MOTOR,label:'TALVI TULI',snow:1,f:t=>{const z=-520-t*27;return{cam:{eye:[4.0,2.5,z+9.2],at:[5.2,1.0,z-6],fov:54},it:[...car(C1,5.6,z,0,t*27),...car(C3,1.9,z-46,0,t*27)],foc:[5,0,z],ss:24}}},
{d:4,env:WINTER,w:MOTOR,snow:1,f:t=>{const z=-640-t*27,k=t/4;return{cam:{eye:[lp(1.3,.6,k),lp(.9,2.0,k),z-lp(4.8,5.6,k)],at:[5.3,.85,z+.3],fov:50},it:[...car(C1,5.6,z,0,t*27)],foc:[4,0,z],ss:20}}},
// 8 шпаргалка
{d:5.5,env:WINTER,w:MOTOR,snow:1,board:1,f:t=>{const z=-800-t*27;return{cam:{eye:[2.2,lp(4.5,8.5,sm(t/3)),z+lp(10,15,sm(t/3))],at:[4.6,-1.2,z-7],fov:52},it:[...car(C1,5.6,z,0,t*27)],foc:[5,0,z],ss:26}}}];
let acc=0;SH.forEach(s=>{s.t0=acc;acc+=s.d});const DUR=acc;
function ropeIt(x,z0,z1,sag,dx=0){const o=[],n=8,p=i=>[x+dx*i/n,.42-sag*4*(i/n)*(1-i/n),z0+(z1-z0)*i/n];for(let i=0;i<n;i++)o.push(rod(p(i),p(i+1),.022));return o}
// ---------- 2D поверх
const out=document.getElementById('c'),x=out.getContext('2d');
const F=(w,s)=>`${w} ${s}px Montserrat`;
function rr(a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function txt(s,cx,cy,size,col,o={}){x.save();x.translate(cx,cy);if(o.sc)x.scale(o.sc,o.sc);x.globalAlpha=o.al??1;x.font=F(o.w||900,size);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';if(o.st!==0){x.strokeStyle=o.sc2||'rgba(6,20,34,.92)';x.lineWidth=o.st||size*.2;x.strokeText(s,0,size*.06)}x.fillStyle=col;x.fillText(s,0,size*.06);x.restore()}
function pill(s,cx,cy,size,al=1,sc=1,yel=false){x.save();x.globalAlpha=al;x.translate(cx,cy);x.scale(sc,sc);x.font=F(900,size);const w=x.measureText(s).width+size*1.1,h=size*1.55;x.fillStyle=yel?'#ffd21a':'#0b2b45';rr(-w/2,-h/2,w,h,size*.32);x.fill();x.lineWidth=5;x.strokeStyle=yel?'#0b2b45':'#fff';x.stroke();x.fillStyle=yel?'#0b2b45':'#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(s,0,size*.07);x.restore()}
function snow2D(T){x.save();x.fillStyle='#fff';for(let i=0;i<230;i++){const R=rng(i*97+5),a=R(),b=R(),d=R(),ph=(b+T*(.35+d*.9))%1,ang=a*6.283,r=40+ph*ph*1500,cx=560+Math.cos(ang)*r,cy=760+Math.sin(ang)*r*1.1+ph*160,s=1.5+ph*ph*(6+d*10);x.globalAlpha=Math.min(1,ph*2.4)*.8;x.beginPath();x.ellipse(cx,cy,s,s*(1+ph*.9),ang-1.57,0,7);x.fill()}x.restore()}
function speed2D(T,k){x.save();x.strokeStyle='#fff';x.lineCap='round';for(let i=0;i<64;i++){const R=rng(i*31+((T*15)|0)*977),a=R()*6.283,r0=620+R()*340,l=160+R()*420;x.globalAlpha=k*(.12+R()*.4);x.lineWidth=2+R()*4;x.beginPath();x.moveTo(540+Math.cos(a)*r0,900+Math.sin(a)*r0*1.35);x.lineTo(540+Math.cos(a)*(r0+l),900+Math.sin(a)*(r0+l)*1.35);x.stroke()}x.restore()}
function smoke2D(p,T){for(let i=0;i<16;i++){const ph=(T*.55+i/16)%1,q=project([p[0]+Math.sin(i*2.4)*.25+ph*.5,p[1]+ph*1.9,p[2]]);if(!q)continue;const r=(.12+ph*.55)*1500/q[2];const g=x.createRadialGradient(q[0],q[1],0,q[0],q[1],r);g.addColorStop(0,`rgba(245,247,250,${.5*(1-ph)*Math.min(1,ph*6)})`);g.addColorStop(1,'rgba(245,247,250,0)');x.fillStyle=g;x.fillRect(q[0]-r,q[1]-r,2*r,2*r)}}
const slotX=i=>540+(i-3)*118,SY=300;
function hud(T){const a=cl((T-3.4)/.4);if(a<=0||T>=50)return;x.save();x.globalAlpha=a;const s=Math.max(0,T-4),ts=`0:${String(Math.floor(s)).padStart(2,'0')}.${String(Math.floor(s%1*100)).padStart(2,'0')}`;x.fillStyle='rgba(11,43,69,.92)';rr(430,168,220,58,29);x.fill();x.strokeStyle='#fff';x.lineWidth=4;x.stroke();x.lineWidth=5;x.beginPath();x.arc(466,198,14,0,7);x.stroke();x.beginPath();x.moveTo(466,198);x.lineTo(466+Math.sin(s*6.283)*10,198-Math.cos(s*6.283)*10);x.moveTo(466,184);x.lineTo(466,178);x.stroke();x.fillStyle='#fff';x.font=F(800,36);x.textAlign='left';x.textBaseline='middle';x.fillText(ts,494,200);
 SLOTS.forEach(([n,,at],i)=>{const X=slotX(i);const g=T-at-.62;if(g>=0){const p=1+.35*Math.exp(-g*7)*Math.cos(g*16);signArt(x,X,SY,49*p,n);if(g<.5){x.strokeStyle='#ffd21a';x.lineWidth=8*(1-g*2);x.globalAlpha=a*(1-g*2);x.beginPath();x.arc(X,SY,52+g*110,0,7);x.stroke();x.globalAlpha=a}}else{x.fillStyle='rgba(11,43,69,.72)';x.beginPath();x.arc(X,SY,45,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=4;x.stroke();x.fillStyle='#fff';x.font=F(800,46);x.textAlign='center';x.fillText('?',X,SY+3)}});x.restore();
 SLOTS.forEach(([n,,at],i)=>{const g=T-at;if(g<0||g>.66)return;const inn=back(g/.22),m=sm((g-.4)/.24);signArt(x,lp(540,slotX(i),m),lp(690,SY,m),lp(205,49,m)*Math.max(.01,inn),n)})}
function subs(T){for(const[a,b,s]of LINES){if(T<a||T>b+.15)continue;const w=s.split(' '),ch=[];let cur=[],len=0;w.forEach(k=>{if(cur.length&&(len+k.length>19||cur.length>=3||/[.!,]$/.test(cur[cur.length-1]))){ch.push(cur);cur=[];len=0}cur.push(k);len+=k.length+1});ch.push(cur);const tot=w.reduce((n,k)=>n+k.length+2.5,0);let t=a;for(const c of ch){const d=c.reduce((n,k)=>n+k.length+2.5,0)/tot*(b-a);if(T>=t&&(T<t+d||c===ch[ch.length-1])){let size=74;x.font=F(900,size);let ws=c.map(k=>x.measureText(k).width),sp=22,W0=ws.reduce((p,q)=>p+q,0)+sp*(c.length-1);if(W0>880){const f=880/W0;size*=f;ws=ws.map(v=>v*f);sp*=f;W0=880}let X=540-W0/2,tt=t;c.forEach((k,i)=>{const dd=(k.length+2.5)/tot*(b-a),on=T>=tt&&T<tt+dd,p=T>=tt?1+.10*Math.exp(-(T-tt)*9):1;txt(k,X+ws[i]/2,1395,size,on?'#ffd21a':'#fff',{sc:p});X+=ws[i]+sp;tt+=dd});return}t+=d}}}
function draw(T){T=Math.min(T,DUR-1e-4);let s=SH.find(s=>T<s.t0+s.d-1e-6)||SH[SH.length-1];const t=T-s.t0,r=s.f(t);
 const items=[[s.w,I],...r.it];if(s.haz&&(T*2.4%1)<.5)items.push([HAZ,M.t(3.1,0,-126.5)]);renderGL(r.cam,[...items,hills(r.cam)],s.env,r.foc,r.ss);x.drawImage(glc,0,0);
 if(r.smoke)smoke2D(r.smoke,T);if(s.snow)snow2D(T);if(s.speed)speed2D(T,sm(t/1.5));
 let g=x.createLinearGradient(0,0,0,520);g.addColorStop(0,'rgba(8,26,44,.45)');g.addColorStop(1,'rgba(8,26,44,0)');x.fillStyle=g;x.fillRect(0,0,W,520);g=x.createLinearGradient(0,1200,0,1920);g.addColorStop(0,'rgba(8,20,32,0)');g.addColorStop(1,'rgba(8,20,32,.5)');x.fillStyle=g;x.fillRect(0,1200,W,720);
 if(T<4){const L=[['MUISTA NÄMÄ',0,84,560,'#fff'],['7 NOPEUTTA',.7,132,690,'#ffd21a'],['MINUUTISSA',1.5,112,830,'#fff']];const o=1-cl((T-3.65)/.3);L.forEach(([k,at,z,y,c])=>{const q=T-at;if(q>=0||at==0)txt(k,540,y-40*(1-o),z,c,{sc:at==0?1:Math.max(.01,back(q/.25)),al:o})})}
 if(s.label){const a=e3(t/.2)*(1-cl((t-s.d+.12)/.12));pill(s.label,540,445,s.label.length>16?54:64,a,lp(.7,1,back(t/.25)))}
 if(s.sub&&t>.3)pill(s.sub,540,445,38,e3((t-.3)/.2)*(1-cl((t-1.75)/.2)));
 if(s.tag){const p=project(s.tag[1]);if(p)pill(s.tag[0],cl(p[0],170,910),Math.max(560,p[1]-30),44,e3((t-.15)/.2),back((t-.15)/.25),true)}
 hud(T);
 if(s.board){x.fillStyle=`rgba(8,30,50,${.62*e3(t/.4)})`;x.fillRect(0,0,W,H);txt('TALLENNA ENNEN KOETTA',540,390,62,'#ffd21a',{al:e3((t-.2)/.3)});SLOTS.forEach(([n,l],i)=>{const row=i<4?0:1,c=row?i-4:i,X=row?540+(c-1)*300:540+(c-1.5)*236,Y=row?960:620,m=e3((t-.1*i)/.45),r0=row?116:104;signArt(x,lp(slotX(i),X,m),lp(SY,Y,m),lp(49,r0,m),n);if(t>.5+.1*i)l.split('\n').forEach((q,j)=>txt(q,X,Y+r0+42+j*42,l.includes('\n')?37:38,'#fff',{al:e3((t-.5-.1*i)/.25),st:7}))})}
 subs(T);
 // короткая вспышка на смене сцены
 if(t<.1&&T>.2&&[4,10.5,16.5,24,30.5,37.5,43.5,50].some(q=>Math.abs(q-s.t0)<.02)){x.fillStyle=`rgba(255,255,255,${.75*(1-t/.1)})`;x.fillRect(0,0,W,H)}}
const HAZ=(()=>{const b=new B();for(const s of[1,-1]){b.ball([s*.80,.63,-2.22],.07,.07,.05,hex('#ffae2b'),8,5);b.ball([s*.78,.80,2.2],.07,.07,.05,hex('#ffae2b'),8,5)}return mesh(b)})();
window.ready=document.fonts.load('900 40px Montserrat').then(()=>document.fonts.load('800 40px Montserrat')).then(()=>{window.DUR=DUR;return DUR});
