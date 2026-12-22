// Все модели построены кодом. Перёд машины смотрит в -z, правая сторона дороги = +x.
const AT=document.createElement('canvas');AT.width=AT.height=2048;const atx=AT.getContext('2d'),RECT={};
function signArt(c,x,y,r,n){c.save();c.translate(x,y);c.fillStyle='#c4141c';c.beginPath();c.arc(0,0,r,0,7);c.fill();c.fillStyle='#ffd21a';c.beginPath();c.arc(0,0,r*.79,0,7);c.fill();c.fillStyle='#111';c.textAlign='center';c.textBaseline='middle';c.font=`800 ${r*(String(n).length>2?.74:.98)}px Montserrat,Inter,Arial`;c.fillText(n,0,r*.06);c.restore()}
(function(){let i=0;const cell=(name,w,h,fn)=>{const x=(i%4)*512,y=(i>>2)*512;i++;atx.save();atx.translate(x,y);fn(atx);atx.restore();RECT[name]=[(x+2)/2048,(y+2)/2048,(x+w-2)/2048,(y+h-2)/2048]};
 for(const n of[20,50,60,80,100,120])cell('s'+n,512,512,c=>signArt(c,256,256,250,n));
 cell('plate',512,116,c=>{c.fillStyle='#f4f4f0';c.fillRect(0,0,512,116);c.fillStyle='#1b3f9c';c.fillRect(0,0,54,116);c.fillStyle='#111';c.font='800 96px Montserrat,Inter';c.textAlign='center';c.textBaseline='middle';c.fillText('MÖK-120',284,64)});
 cell('plate2',512,116,c=>{c.fillStyle='#f4f4f0';c.fillRect(0,0,512,116);c.fillStyle='#1b3f9c';c.fillRect(0,0,54,116);c.fillStyle='#111';c.font='800 96px Montserrat,Inter';c.textAlign='center';c.textBaseline='middle';c.fillText('OHO-404',284,64)});
 cell('piha',400,512,c=>{c.fillStyle='#fff';c.fillRect(0,0,400,512);c.fillStyle='#1c57b5';c.fillRect(14,14,372,484);c.fillStyle='#fff';c.beginPath();c.moveTo(220,220);c.lineTo(220,120);c.lineTo(290,60);c.lineTo(360,120);c.lineTo(360,220);c.fill();c.fillStyle='#1c57b5';c.fillRect(272,150,40,70);c.fillStyle='#fff';
  const man=(x,y,s)=>{c.beginPath();c.arc(x,y,17*s,0,7);c.fill();c.lineWidth=17*s;c.strokeStyle='#fff';c.lineCap='round';c.beginPath();c.moveTo(x,y+30*s);c.lineTo(x,y+85*s);c.lineTo(x-24*s,y+140*s);c.moveTo(x,y+85*s);c.lineTo(x+26*s,y+138*s);c.moveTo(x-30*s,y+66*s);c.lineTo(x,y+38*s);c.lineTo(x+32*s,y+62*s);c.stroke()};man(110,110,1.25);man(200,320,.9);c.beginPath();c.arc(262,440,16,0,7);c.fill();c.fillRect(290,380,74,34);c.fillRect(302,356,46,30);c.beginPath();c.arc(306,418,11,0,7);c.arc(348,418,11,0,7);c.fill()});
 cell('moto',400,512,c=>{c.fillStyle='#fff';c.fillRect(0,0,400,512);c.fillStyle='#0b7a43';c.fillRect(14,14,372,484);c.fillStyle='#fff';c.beginPath();c.moveTo(70,470);c.lineTo(150,190);c.lineTo(188,190);c.lineTo(180,470);c.fill();c.beginPath();c.moveTo(330,470);c.lineTo(250,190);c.lineTo(212,190);c.lineTo(220,470);c.fill();c.fillRect(60,120,280,26);c.fillRect(120,120,18,60);c.fillRect(262,120,18,60)});
 cell('mokki',512,180,c=>{c.fillStyle='#7a5230';c.fillRect(0,0,512,180);c.fillStyle='#f7ead2';c.font='800 120px Montserrat,Inter';c.textAlign='center';c.textBaseline='middle';c.fillText('MÖKKI',256,96)});
 setAtlas(AT)})();
const bil=(q,u,v)=>V.mix(V.mix(q[0],q[1],u),V.mix(q[3],q[2],u),v);
function carMesh(col,plate){const b=new B(),k=hex(col),dk=hex('#15171a'),gl_=hex('#0b1218'),w=.88;
 const st=[[-2.22,.42,.60,.80],[-2.17,.30,.68,.90],[-1.95,.24,.76,.965],[-1.4,.22,.84,1],[-.82,.22,.92,1],[.2,.22,.94,1],[1.3,.22,.95,1],[1.95,.25,.95,.985],[2.14,.30,.93,.95],[2.19,.42,.88,.90]];
 const P=st.map(([z,y0,y1,s])=>{const h=y1-y0,r=[[.90,0],[.985,.22],[1,.5],[.985,.80],[.93,.96],[.72,1.0]].map(([x,t])=>[x*w*s,y0+h*t,z]);const L=r.map(p=>[-p[0],p[1],p[2]]);return[...r,...L.reverse()]});
 b.grid(P,k,7);for(const e of[0,P.length-1]){const q=P[e],c=[0,(st[e][1]+st[e][2])/2,st[e][0]];for(let i=0;i<q.length;i++)b.tri(c,q[i],q[(i+1)%q.length],k,7)}
 b.box(0,.22,0,1.5,.12,4.1,dk);
 // салон
 const g=[[-.95,.90,.80],[2.06,.92,.80]],T=[[-.12,1.40,.60],[1.78,1.42,.60]];
 const A=s=>[[s*g[0][2],g[0][1],g[0][0]],[s*g[1][2],g[1][1],g[1][0]],[s*T[1][2],T[1][1],T[1][0]],[s*T[0][2],T[0][1],T[0][0]]];
 const sR=A(1),sL=A(-1),fr=[sL[0],sR[0],sR[3],sL[3]],re=[sR[1],sL[1],sL[2],sR[2]];
 const rf=[];for(let i=0;i<=6;i++){const z=T[0][0]+(T[1][0]-T[0][0])*i/6,r=[];for(let j=-4;j<=4;j++){const x=j/4;r.push([x*.60,1.40+.055*(1-x*x)*Math.sin(Math.PI*(.12+.76*i/6))+.02*(i/6),z])}rf.push(r)}b.grid(rf,k,7);
 [sR,sL,fr,re].forEach(q=>b.quad(...q,k,7));
 const pane=(q,u0,u1,v0,v1,o,c=gl_,m=4,u2=u0,u3=u1)=>{const n=V.norm(V.cross(V.sub(q[1],q[0]),V.sub(q[3],q[0]))),s=V.dot(n,V.sub(q[0],[0,1,.5]))>0?1:-1,O=V.mul(n,s*o);b.quad(...[[u0,v0],[u1,v0],[u3,v1],[u2,v1]].map(([u,v])=>V.add(bil(q,u,v),O)),c,m)};
 pane(fr,.05,.95,.05,.95,.012);pane(re,.08,.92,.12,.92,.012);
 for(const s of[sR,sL]){pane(s,.07,.36,.08,.9,.012,gl_,4,.04,.36);pane(s,.39,.66,.08,.9,.012);pane(s,.69,.93,.08,.9,.012,gl_,4,.69,.95)}
 for(const s of[1,-1]){b.box(s*.52,1.475,.85,.035,.03,1.6,dk);b.box(s*.93,.98,-.62,.16,.12,.10,k,7);b.box(s*.93,.98,-.565,.13,.09,.012,gl_,4);
  for(const z of[-.72,.30,1.18])b.box(s*.882,.62,z,.008,.5,.012,dk);for(const z of[.12,1.0])b.box(s*.888,.80,z,.02,.03,.16,dk);b.box(s*.885,.44,.1,.02,.05,2.0,dk);
  for(const z of[-1.38,1.32]){for(let i=0;i<14;i++){const a=i/14*Math.PI,c=(i+1)/14*Math.PI;b.quad([s*.888,.33,z],[s*.888,.33+Math.sin(a)*.385,z+Math.cos(a)*.385],[s*.888,.33+Math.sin(c)*.385,z+Math.cos(c)*.385],[s*.888,.33,z],dk)}b.quad([s*.888,.2,z-.385],[s*.888,.2,z+.385],[s*.888,.335,z+.385],[s*.888,.335,z-.385],dk)}
  b.box(s*.57,.635,-2.19,.40,.15,.10,hex('#dfe9f2'),4);b.box(s*.57,.635,-2.245,.32,.10,.02,hex('#fff6dc'),5);b.box(s*.80,.63,-2.13,.07,.13,.16,hex('#ff9a1f'));
  b.box(s*.70,.78,2.165,.17,.34,.07,hex('#a30c12'));b.box(s*.70,.70,2.205,.13,.10,.01,hex('#ff3a2c'),5);b.box(s*.70,.86,2.205,.13,.07,.01,hex('#e8e0d8'));b.box(s*.45,.40,-2.25,.18,.07,.02,hex('#e8edf2'),4)}
 b.box(0,.62,-2.235,.66,.13,.03,dk);for(let i=-3;i<4;i++)b.box(i*.09,.62,-2.255,.018,.11,.01,hex('#9aa3aa'));b.box(0,.40,-2.23,1.52,.13,.10,dk);b.box(0,.42,2.18,1.56,.15,.12,dk);
 const pl=(z,s,y)=>{const q=[[-.26*s,y-.06,z],[.26*s,y-.06,z],[.26*s,y+.06,z],[-.26*s,y+.06,z]];b.tex(...q,RECT[plate])};pl(2.245,1,.60);pl(-2.285,-1,.40);b.box(0,.60,2.21,.56,.15,.05,dk);b.box(0,.30,2.28,.05,.05,.2,hex('#777777'));b.ball([0,.36,2.36],.035,.035,.035,hex('#c8ccd0'),6,7);
 b.cyl([.5,.25,2.1],[.5,.25,2.27],.035,.035,8,hex('#888888'));
 // водитель
 b.ball([-.36,1.14,.25],.11,.14,.12,hex('#d9a47c'),8);b.box(-.36,.95,.32,.42,.25,.2,hex('#30414f'));
 return mesh(b)}
const wheelB=(()=>{const b=new B(),t=hex('#17181a'),r=hex('#c3c9ce');b.cyl([-.1,0,0],[.1,0,0],.315,.315,28,t);for(const s of[1,-1]){b.cyl([s*.1,0,0],[s*.106,0,0],.225,.225,24,hex('#2c2f33'));b.cyl([s*.106,0,0],[s*.115,0,0],.06,.05,12,r);for(let i=0;i<7;i++){const q=new B().box(s*.112,.135,0,.012,.17,.055,r);b.add(q,M.rx(i/7*6.2832))}for(let i=0;i<24;i++){const a=i/24*6.2832,c=(i+1)/24*6.2832,f=(a,R)=>[s*.111,Math.sin(a)*R,Math.cos(a)*R];b.quad(f(a,.20),f(c,.20),f(c,.232),f(a,.232),r)}}return b})();
const WH=mesh(wheelB);
function car(m,x,z,ry=0,roll=0,pitch=0){const T=M.chain(M.t(x,0,z),M.ry(ry)),o=[[m,M.chain(T,M.t(0,.33,0),M.rx(pitch),M.t(0,-.33,0))]];for(const s of[1,-1])for(const q of[-1.38,1.32])o.push([WH,M.chain(T,M.t(s*.80,.315,q),M.rx(-roll/.315))]);return o}
const trailerM=(()=>{const b=new B(),k=hex('#8f959a'),d=hex('#24272a'),w=hex('#b98a55');b.box(0,.52,0,1.35,.05,2.1,d);for(const s of[1,-1]){b.box(s*.68,.72,0,.04,.40,2.1,k);b.box(s*.82,.62,.15,.24,.03,.72,d);b.box(s*.5,.62,1.075,.16,.10,.02,hex('#ff3a2c'),5)}for(const z of[-1.05,1.05])b.box(0,.72,z,1.4,.40,.04,k);
 b.cyl([0,.45,-1],[0,.40,-2.0],.04,.04,8,d);b.box(0,.40,-2.02,.09,.09,.2,hex('#b02a20'));const q=[[-.26,.52,1.08],[.26,.52,1.08],[.26,.64,1.08],[-.26,.64,1.08]];b.tex(...q,RECT.plate);
 const R=rng(5);for(let l=0;l<4;l++)for(let i=0;i<8-l;i++)for(let j=0;j<3;j++){const x=-.55+l*.07+i*.155,y=.62+l*.14,z=-.68+j*.68;b.cyl([x,y,z-.3],[x+R()*.03,y+R()*.02,z+.3],.075,.075,8,hex(['#7a5230','#d8cdb8','#6b4a2e'][R()*3|0]));b.cyl([x,y,z+.3],[x,y,z+.305],.066,.066,8,hex('#e2bd84'))}return mesh(b)})();
function trailer(x,z,roll,ry=0){const T=M.chain(M.t(x,0,z),M.ry(ry));return[[trailerM,T],[WH,M.chain(T,M.t(.82,.315,.15),M.rx(-roll/.315))],[WH,M.chain(T,M.t(-.82,.315,.15),M.rx(-roll/.315))]]}
// люди
function person(o){const b=new B(),sk=hex('#e2b18c'),c=hex(o.coat),p=hex(o.pants);
 if(o.dress){b.lathe([[.27,.42],[.30,.5],[.25,.9],[.23,1.12],[.19,1.33],[.07,1.42]],c,20);for(let i=0;i<4;i++)b.ball([0,.68+i*.17,-.262+i*.012],.018,.018,.018,hex('#e8d9b0'),6)}else{b.lathe([[.17,.80],[.20,.95],[.225,1.2],[.19,1.40],[.07,1.47]],c,18)}
 for(const s of[1,-1]){b.cyl([s*.10,.08,0],[s*.10,.85,0],.075,.10,12,p);b.ball([s*.10,.05,-.05],.075,.06,.15,hex('#2a2320'),8)}
 const hy=o.dress?1.56:1.63;b.cyl([0,hy-.2,0],[0,hy-.05,0],.055,.055,10,sk);b.ball([0,hy,0],.115,.14,.125,sk,14);b.ball([0,hy-.015,-.128],.022,.03,.028,hex('#d99a76'),8);
 for(const s of[1,-1]){b.ball([s*.042,hy+.025,-.108],.02,.022,.014,hex('#ffffff'),8);b.ball([s*.042,hy+.023,-.121],.010,.012,.008,hex('#1c2a38'),6);b.ball([s*.07,hy-.03,-.09],.026,.022,.02,hex('#e59a83'),6);b.add(new B().box(0,0,0,.05,.012,.012,hex(o.brow)),M.chain(M.t(s*.043,hy+.065,-.112),M.rz(s*-.12)))}
 b.box(0,hy-.062,-.110,.055,.012,.014,hex('#9c4a44'));
 if(o.scarf){const h=hex(o.scarf);b.ball([0,hy+.035,.035],.142,.148,.13,h,14);b.ball([0,hy-.14,-.03],.085,.06,.09,h,10);b.ball([0,hy-.14,-.12],.03,.03,.025,h,8);const g=hex('#cfd3d6');b.ball([0,hy+.095,-.085],.085,.035,.035,g,8)}
 if(o.beanie){const h=hex(o.beanie);b.ball([0,hy+.065,.012],.126,.115,.132,h,14);b.cyl([0,hy+.04,.012],[0,hy+.09,.012],.136,.132,18,hex(o.beanie2));b.ball([0,hy+.19,.012],.04,.04,.04,hex('#ffffff'),8)}
 return b}
function arm(b,s,sh,el,ha,c,r=.055){b.cyl(sh,el,r*1.1,r,10,c);b.ball(el,r,r,r,c,8);b.cyl(el,ha,r,r*.85,10,c);b.ball(ha,.05,.055,.05,hex('#e2b18c'),8)}
const MUMMO=(()=>{const b=person({dress:1,coat:'#7b2f6b',pants:'#cbb094',brow:'#c9c9c9',scarf:'#e8b23a'}),c=hex('#7b2f6b');arm(b,1,[.22,1.27,0],[.27,1.02,-.10],[.24,.96,-.36],c);arm(b,-1,[-.22,1.27,0],[-.27,1.02,-.10],[-.24,.96,-.36],c);
 const m=hex('#c33227'),d=hex('#1b1d20');for(const s of[1,-1]){b.cyl([s*.24,.95,-.34],[s*.24,.12,-.62],.018,.018,8,m);b.cyl([s*.24,.80,-.40],[s*.24,.12,-.18],.018,.018,8,m);b.cyl([s*.24,.95,-.42],[s*.24,.95,-.28],.025,.025,8,d);for(const z of[-.62,-.18])b.cyl([s*.24-.02,.09,z],[s*.24+.02,.09,z],.09,.09,14,d)}b.box(0,.60,-.42,.46,.04,.24,d);b.box(0,.48,-.52,.36,.22,.2,hex('#2c6e8f'));b.cyl([.05,.55,-.5],[.12,.86,-.52],.03,.025,8,hex('#d9a45c'));b.ball([-.08,.64,-.52],.08,.07,.07,hex('#5aa84a'),8);return mesh(b)})();
const KAVERI=(()=>{const b=person({coat:'#e06a1b',pants:'#2c3d55',brow:'#5b3a22',beanie:'#1f5fa8',beanie2:'#f2f2f2'}),c=hex('#e06a1b');for(const s of[1,-1])arm(b,s,[s*.20,1.34,0],[s*.40,1.52,-.02],[s*.12,1.76,-.04],c);return mesh(b)})();
const PAPPA=(()=>{const b=person({coat:'#3c6b3a',pants:'#3a3f46',brow:'#d0d0d0',beanie:'#8c2f26',beanie2:'#e8dcc0'}),c=hex('#3c6b3a');arm(b,1,[.20,1.34,0],[.36,1.52,-.02],[.40,1.80,-.06],c);arm(b,-1,[-.20,1.34,0],[-.28,1.08,.02],[-.22,.86,-.06],c);b.ball([0,1.55,-.10],.085,.09,.06,hex('#dcdcdc'),10);return mesh(b)})();
const BALL=(()=>{const b=new B().ball([0,0,0],.12,.12,.12,hex('#f5f5f5'),14);const g=(1+5**.5)/2;[[0,1,g],[0,-1,g],[0,1,-g],[0,-1,-g],[1,g,0],[-1,g,0],[1,-g,0],[-1,-g,0],[g,0,1],[-g,0,1],[g,0,-1],[-g,0,-1]].forEach(p=>{const n=V.norm(p);b.cyl(V.mul(n,.1),V.mul(n,.1215),.04,.034,5,hex('#17181a'))});return mesh(b)})();
const ROD=mesh(new B().cyl([0,0,0],[0,0,-1],1,1,8,hex('#f2c21a')));
function rod(a,b,r){const d=V.sub(b,a),l=Math.hypot(...d),y=Math.atan2(-d[0],-d[2]),p=Math.asin(d[1]/l);return[ROD,M.chain(M.t(...a),M.ry(y),M.rx(p),M.s(r,r,l))]}
// природа
const spruce=(s,c='#1f4a33')=>{const b=new B(),R=rng(s);b.cyl([0,0,0],[0,1.2,0],.16,.12,7,hex('#4b3626'));const n=6;for(let i=0;i<n;i++){const y=.8+i*1.15,r=1.75*(1-i/(n+.6)),k=V.mul(hex(c),.8+.12*i*.5+R()*.15),m=9;for(let j=0;j<m;j++){const a=j/m*6.283+i,q=(j+1)/m*6.283+i,e=(a+q)/2,r1=r*(.9+R()*.25);const A=[Math.cos(a)*r*.72,y+.12,Math.sin(a)*r*.72],C=[Math.cos(q)*r*.72,y+.12,Math.sin(q)*r*.72],E=[Math.cos(e)*r1,y-.18,Math.sin(e)*r1],T=[0,y+1.75,0];b.tri(A,T,E,k).tri(E,T,C,k)}}return b};
const birch=s=>{const b=new B(),R=rng(s);b.cyl([0,0,0],[.1,4.2,0],.13,.07,8,hex('#e8e6df'));for(let i=0;i<7;i++){const y=.4+i*.5;b.box(.1*y/4.2+(R()-.5)*.1,y,.11,.09,.04,.05,hex('#2a2a28'))}for(let i=0;i<5;i++)b.ball([(R()-.5)*1.1+.1,3.3+R()*2.1,(R()-.5)*1.1],.95+R()*.4,.9+R()*.4,.95+R()*.4,V.mul(hex('#6fa03a'),.85+R()*.35),6,0,.22,s*9+i,true);return b};
const bush=s=>new B().ball([0,.35,0],.7,.5,.6,hex('#4f7f35'),6,0,.3,s,true);
const TR=[spruce(1),spruce(2,'#28583a'),spruce(3,'#1b4030')],BR=[birch(4),birch(5)];
function plant(b,x,z,R,p=.72,sc=1){const t=R()<p?TR[R()*3|0]:BR[R()*2|0],s=(.75+R()*.6)*sc;b.add(t,M.chain(M.t(x,0,z),M.ry(R()*6),M.s(s)))}
const sign=(b,x,z,name,h=2.35,r=.45,ry=0)=>{const q=new B();q.cyl([0,0,0],[0,h+.3,0],.035,.035,8,hex('#8d9398'));const R=RECT[name],w=name[0]=='s'?r:r*.78;q.tex([-w,h-r,.045],[w,h-r,.045],[w,h+r,.045],[-w,h+r,.045],R);if(name[0]=='s')q.cyl([0,h,.03],[0,h,.04],r*.98,r*.98,28,hex('#6d7276'));else q.box(0,h,.03,w*2,r*2,.015,hex('#6d7276'));b.add(q,M.chain(M.t(x,0,z),M.ry(ry)))};
const post=(b,x,z)=>{b.box(x,.5,z,.11,1,.06,hex('#f0f0ee'));b.box(x,.8,z,.115,.2,.065,hex('#17181a'));b.box(x,.8,z+.034,.05,.12,.01,hex('#ffd27a'),5)};
function block(w,d,fl,col,seed){const b=new B(),R=rng(seed),h=fl*2.9+.6,k=hex(col),win=hex('#16232f'),fr=hex('#f3f3ef');b.box(0,h/2,0,w,h,d,k);b.box(0,h+.12,0,w+.4,.24,d+.4,hex('#3c4046'));b.box(0,.3,0,w+.06,.6,d+.06,hex('#7c7f80'));
 const face=(L,ori,off)=>{const n=Math.floor(L/2.9);for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const u=(i-(n-1)/2)*2.9,y=f*2.9+2.1,q=new B();const bal=ori<2&&(i%3==1)&&f>0;if(bal){q.box(0,-.05,.02,1.0,2.0,.05,win,4);q.box(0,-1.1,.55,2.2,.10,1.1,hex('#d6d6d2'));q.box(0,-.62,1.07,2.2,.85,.05,hex(['#c8553d','#3f7fa6','#d9a441'][seed%3]));}else if(f==0&&i==(n>>1)&&ori<2){q.box(0,-.95,.03,1.2,2.2,.06,hex('#5b3b26'));q.box(0,.35,.5,1.9,.1,1.1,hex('#3c4046'))}else{q.box(0,0,.02,1.36,1.46,.05,fr);const lit=R()<.13;q.box(-.32,0,.05,.58,1.3,.02,lit?hex('#e9c57d'):win,lit?0:4);q.box(.32,0,.05,.58,1.3,.02,win,4)}
  const T=[M.chain(M.t(u,y,off)),M.chain(M.t(u,y,-off),M.ry(Math.PI)),M.chain(M.t(off,y,u),M.ry(Math.PI/2)),M.chain(M.t(-off,y,u),M.ry(-Math.PI/2))][ori];b.add(q,T)}};
 face(w,0,d/2);face(w,1,d/2);face(d,2,w/2);face(d,3,w/2);return b}
const cabin=(()=>{const b=new B(),k=hex('#8e2a1e'),w=hex('#f4f1ea');b.box(0,1.35,0,6,2.7,4.6,k);for(let i=0;i<20;i++){b.box(-2.9+i*.305,1.35,2.31,.03,2.7,.03,hex('#74201a'))}for(const s of[1,-1])b.quad([-3.4,2.55,s*2.85],[3.4,2.55,s*2.85],[3.4,4.5,0],[-3.4,4.5,0],hex('#2e3236'));for(const s of[1,-1]){b.tri([s*3,2.7,-2.3],[s*3,2.7,2.3],[s*3,4.35,0],k);b.box(s*3.02,1.35,2.32,.16,2.7,.1,w)}
 for(const x of[-1.7,1.7]){b.box(x,1.55,2.33,1.3,1.2,.06,w);b.box(x,1.55,2.37,1.08,.98,.02,hex('#e8bd6a'),5);b.box(x,1.55,2.39,.06,1,.02,w);b.box(x,1.55,2.39,1.1,.06,.02,w)}b.box(0,1.1,2.33,1.0,2.1,.06,w);b.box(0,1.08,2.37,.82,1.95,.04,hex('#2f5d4a'));b.box(0,.12,3.2,6.6,.16,1.9,hex('#a5794c'));b.box(1.8,4.6,-.6,.6,1.3,.6,hex('#7d5a4a'));b.tex([-.8,2.35,2.42],[.8,2.35,2.42],[.8,2.9,2.42],[-.8,2.9,2.42],RECT.mokki);return b})();
// миры
const AS=hex('#4a4e55'),GR=hex('#5f8a3c'),GV=hex('#8d8272'),WHt=hex('#eceff0');
const HILLS=(()=>{const b=new B(),R=rng(77);[[430,30,'#8fb0c4'],[330,22,'#6d95a0'],[250,15,'#4d7a72']].forEach(([r,h,c],l)=>{const n=90;let y=[];for(let i=0;i<n;i++)y.push(h*(.45+.55*Math.abs(Math.sin(i*.31+l*2)*Math.sin(i*.13+l)))+R()*h*.12);for(let i=0;i<n;i++){const a=i/n*6.2832,q=(i+1)/n*6.2832,A=[Math.cos(a)*r,-3,Math.sin(a)*r],C=[Math.cos(q)*r,-3,Math.sin(q)*r];b.quad(A,C,[C[0],y[(i+1)%n],C[2]],[A[0],y[i],A[2]],hex(c),8)}});return mesh(b)})();
function strip(b,x0,x1,z0,z1,y,k,m){b.quad([x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0],k,m)}
function dashes(b,x,z0,z1,w=.14,l=3,g=9){for(let z=z0;z>z1;z-=l+g)strip(b,x-w/2,x+w/2,z-l,z,.022,WHt,10)}
const COUNTRY=(()=>{const b=new B(),R=rng(11);strip(b,-400,400,-900,120,-.05,GR,2);strip(b,-5.6,5.6,-900,120,0,GV,3);strip(b,-3.9,3.9,-900,120,.012,AS,1);dashes(b,0,60,-880);for(const s of[1,-1]){strip(b,s*3.5-.06,s*3.5+.06,-900,120,.022,WHt,10);for(let z=40;z>-860;z-=30)post(b,s*5.1,z)}
 strip(b,14,140,-470,-330,.0,hex('#3d7fae'),9);
 for(let i=0;i<520;i++){const s=R()<.5?1:-1,z=110-R()*960,x=s*(8.5+Math.pow(R(),1.5)*60);if(s>0&&z<-318&&z>-482&&x<142)continue;if(s>0&&z<-222&&z>-270&&x<32)continue;plant(b,x,z,R)}for(let i=0;i<120;i++){const s=R()<.5?1:-1,z=100-R()*900;if(s>0&&z<-222&&z>-270)continue;b.add(bush(i),M.chain(M.t(s*(7+R()*4),0,z),M.s(.5+R()*.6)))}
 b.add(cabin,M.chain(M.t(17,0,-250),M.ry(-1.1)));strip(b,5,16,-254,-243,.006,GV,3);for(let i=0;i<9;i++)plant(b,24+R()*8,-268+i*5,R,.6);
 b.add(cabin,M.chain(M.t(20,0,-322),M.ry(-1.5)));return mesh(b)})();
const HOOK=(()=>{const b=new B();[20,50,60,80,100,120].forEach((n,i)=>sign(b,5.0,-6-i*7,'s'+n,2.3,.55));return mesh(b)})();
const MOTOR=(()=>{const b=new B(),R=rng(21);strip(b,-400,400,-1500,150,-.05,GR,2);for(const c of[0,-13]){strip(b,c-1.2,c+9.6,-1500,150,0,GV,3);strip(b,c-.6,c+8.8,-1500,150,.012,AS,1);dashes(b,c+3.75,60,-1400,.15);for(const x of[c+.05,c+7.45])strip(b,x-.1,x+.1,-1500,150,.022,WHt,10)}
 const rail=x=>{b.box(x,.68,-675,.06,.3,1650,hex('#aab2b8'));for(let z=140;z>-1500;z-=4)b.box(x,.35,z,.1,.7,.1,hex('#8d969c'))};rail(9.4);rail(-1.7);rail(-3.0);
 for(let i=0;i<760;i++){const s=R()<.5?1:-1,z=140-R()*1600,x=s>0?14+Math.pow(R(),1.4)*70:-19-Math.pow(R(),1.4)*70;plant(b,x,z,R,.8)}for(let z=100;z>-1450;z-=50){post(b,8.9,z)}
 sign(b,10.4,-95,'moto',3.2,1.15);return mesh(b)})();
const TOWN=(()=>{const b=new B(),R=rng(31);strip(b,-300,300,-600,120,-.05,GR,2);strip(b,-3.9,3.9,-600,120,.012,AS,1);dashes(b,0,60,-580,.13,2,4);for(const s of[1,-1]){b.box(s*4.05,.04,-240,.3,.2,720,hex('#b8b8b4'));strip(b,s>0?4.2:-7.6,s>0?7.6:-4.2,-600,120,.13,hex('#a9a59d'),3);const c=['#e6d3a8','#d9b79a','#cfd8d6','#e2c178','#c98d6e'];for(let i=0;i<13;i++){const z=70-i*44;b.add(block(12,30,[4,5,4,6,5][i%5],c[(i+(s>0?0:2))%5],i+(s>0?1:4)),M.t(s*17,0,z))}for(let i=0;i<38;i++){const z=80-i*15;if(Math.abs(z+62)>6)b.add(BR[i%2],M.chain(M.t(s*8.7,0,z),M.ry(i),M.s(.82)))}for(let i=0;i<20;i++){const z=84-i*30;b.cyl([s*4.7,0,z],[s*4.7,6.4,z],.07,.05,8,hex('#3c4348'));b.box(s*4.1,6.4,z,1.3,.08,.16,hex('#3c4348'))}}
 for(let i=-6;i<=6;i++)strip(b,i*.58-.25,i*.58+.25,-64,-60.5,.024,WHt,10);return mesh(b)})();
const YARD=(()=>{const b=new B(),R=rng(41);strip(b,-200,200,-200,200,-.05,GR,2);strip(b,-5,5,-60,60,.01,hex('#70737a'),1);strip(b,-13,13,-32,-12,.012,hex('#70737a'),1);for(const s of[1,-1])b.box(s*5.1,.05,20,.2,.16,64,hex('#c4c4be'));
 b.add(block(34,11,4,'#e8d6ae',3),M.t(0,0,-40));b.add(block(11,34,4,'#d8b394',2),M.t(-20,0,2));b.add(block(11,34,4,'#cdd7d5',4),M.t(20,0,6));for(let i=0;i<7;i++){b.add(BR[i%2],M.chain(M.t(-8.5-R()*2,0,24-i*8),M.ry(i),M.s(.8)));b.add(BR[(i+1)%2],M.chain(M.t(8.5+R()*2,0,26-i*8),M.ry(i*2),M.s(.85)))}for(let i=0;i<14;i++)b.add(bush(i),M.chain(M.t((i%2?1:-1)*(6.6+R()),0,24-i*4),M.s(.7)));
 // качели и песочница
 const f=hex('#c33227');for(const x of[-9,-6.4])for(const s of[1,-1])b.cyl([x,0,6+s*.9],[x,2.3,6],.05,.05,8,f);b.cyl([-9,2.3,6],[-6.4,2.3,6],.05,.05,8,f);for(const x of[-8.3,-7.1]){for(const s of[.2,-.2])b.cyl([x+s,.6,6],[x+s,2.3,6],.012,.012,5,hex('#555555'));b.box(x,.58,6,.5,.05,.22,hex('#e0a92e'))}
 b.box(7.4,.25,4,.9,.5,2,hex('#a5794c'));sign(b,5.7,14,'piha',2.3,.72);return mesh(b)})();
