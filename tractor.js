// A tractor pulling a water tanker. z runs forward; the hitch is at HITCH, and your own tanker swings on it.
const HITCH=.35;
function addTractor(){
wheels.tractor=[[-.6,.4,2.95,.4,.2],[.6,.4,2.95,.4,.2],[-.78,.74,1.15,.74,.38],[.78,.74,1.15,.74,.38],[-.98,.48,-1.95,.48,.28],[.98,.48,-1.95,.48,.28]];
SP.tractor={n:'Water tractor',s:'tractor',max:13,acc:3.4,turn:.95,grip:6.5,r:1,len:3.4,cam:[11,4.8],w:2};
body.tractor=g=>{tractorHead(g);tankerBody(g)};
KIND.push(['tractor',3])}
function tractorHead(g,drv=true){const r='#c4231f',k='#23262a',w='#f2efe6';g.box(0,.62,2.1,.42,.42,2.1,k);g.box(0,.98,2.45,.66,.56,1.55,r,{tx:.9,tz:.97});g.box(0,1.0,3.24,.56,.5,.06,k);for(const y of[1.08,1.2,1.32])g.box(0,y,3.28,.5,.04,.03,'#9aa0a4');g.box(0,1.545,2.45,.16,.02,1.4,w);
  for(const s of[-1,1]){g.box(s*.2,1.14,3.29,.15,.13,.04,'#fff6d5');g.box(s*.335,1.2,2.45,.02,.12,1.2,w);g.box(s*.78,1.5,1.12,.44,.07,1.25,r);g.box(s*.78,1.18,.5,.44,.36,.07,r);g.box(s*.78,1.18,1.75,.44,.36,.07,r);g.box(s*.98,1.3,.48,.1,.1,.05,'#ff9a2e');g.box(s*.5,.55,1.75,.34,.05,.5,k)}
  g.cyl(.24,1.5,2.75,.045,.85,k,8);g.cyl(.24,2.3,2.75,.06,.14,'#6b6e70',8);g.box(0,1.3,1.62,.4,.34,.1,k);g.cyl(0,1.55,1.5,.025,.2,k,6);g.cyl(0,1.74,1.44,.2,.03,'#111',12);g.box(0,1.1,.95,.5,.12,.46,k);g.box(0,1.2,.72,.5,.36,.08,k);g.box(0,.55,.62,.5,.16,.7,k);g.box(0,.5,HITCH,.14,.1,.4,'#777');
  for(const s of[-1,1]){g.box(s*.62,1.5,.55,.05,1.35,.05,k);g.box(s*.5,1.5,1.72,.045,1.35,.045,k)}g.box(0,2.84,1.12,1.5,.07,1.55,'#f2c230');g.box(0,2.91,1.12,1.3,.03,1.35,'#ffd95a');if(drv)man(g,0,.86,.98,'#4f86b8','#5e5038',1)}
function tankerBody(g){const b='#1f6fb0',d='#165384',k='#3a3d40',n=18,Y=1.62,Z0=-3.45,Z1=-.2,at=(a,q=1)=>[Math.cos(a)*.98*q,Y+Math.sin(a)*.72*q];const B=C(b),D=C(d),W_=C('#e9edf0');
  for(let i=0;i<n;i++){const p=at(i/n*TAU),q=at((i+1)/n*TAU);g.quad([p[0],p[1],Z1],[p[0],p[1],Z0],[q[0],q[1],Z0],[q[0],q[1],Z1],B);for(const z of[-.5,-1.82,-3.1]){const P=at(i/n*TAU,1.018),Q=at((i+1)/n*TAU,1.018);g.quad([P[0],P[1],z+.05],[P[0],P[1],z-.05],[Q[0],Q[1],z-.05],[Q[0],Q[1],z+.05],W_)}
    const e=.62,p2=at(i/n*TAU,e),q2=at((i+1)/n*TAU,e);g.quad([p[0],p[1],Z1],[q[0],q[1],Z1],[q2[0],q2[1],Z1+.16],[p2[0],p2[1],Z1+.16],B);g.tri([0,Y,Z1+.19],[p2[0],p2[1],Z1+.16],[q2[0],q2[1],Z1+.16],B);g.quad([q[0],q[1],Z0],[p[0],p[1],Z0],[p2[0],p2[1],Z0-.16],[q2[0],q2[1],Z0-.16],D);g.tri([0,Y,Z0-.19],[q2[0],q2[1],Z0-.16],[p2[0],p2[1],Z0-.16],D)}
  g.cyl(0,2.3,-1.82,.27,.18,d,14);g.cyl(0,2.48,-1.82,.3,.05,'#e9edf0',14);for(const s of[-1,1]){g.box(s*.5,.72,-1.75,.12,.18,3.5,k);g.box(s*.55,.88,-.7,.12,.22,.16,k);g.box(s*.55,.88,-2.9,.12,.22,.16,k);g.box(s*.98,1.0,-1.95,.36,.05,1.15,d);g.box(s*.72,.8,-3.55,.18,.13,.05,'#c81e1e')}
  g.box(0,.72,-3.5,1.5,.12,.1,k);g.box(0,.72,-1.95,1.8,.1,.12,k);for(const s of[-1,1])g.box(s*.14,.58,.02,.08,.1,.75,k,{r:-s*.35});g.box(0,.55,HITCH-.08,.16,.14,.2,k);
  // outlet, valve and a rolled hose
  g.box(0,.86,-3.62,.12,.12,.26,'#b0843a');g.box(0,.98,-3.68,.24,.04,.05,'#c81e1e');g.cyl(.62,2.18,-3,.2,.12,'#2e7d4a',12);for(let i=0;i<5;i++)g.box(-.72,.9+i*.32,-3.66,.34,.04,.05,'#cfd4d8');for(const s of[-1,1])g.box(-.72+s*.17,.82,-3.66,.04,1.55,.05,'#cfd4d8')}
ENG.tractor={fire:[8,27],res:[[62,1.3,.06],[118,1,.045],[240,.8,.024],[520,1,.015],[1150,.6,.007]],kn:.5,ns:.14,lope:.26,gr:[2.4,5,8.5,14],v:.44};
HORN.tractor={n:[[0,.5,[277]]],fm:[[520,260,1],[1100,380,.9],[2100,650,.5]],at:.012,br:.05,bz:[277,.2],v:.5};
const BIG={bus:1,lorry:1,tractor:1};
// the name on both sides of the tank
let tkM=null;const tankSign=()=>{tkM??=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,map:tex(cv(512,128,g=>{g.fillStyle='#1f6fb0';g.fillRect(0,0,512,128);g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';g.font='800 50px "Baloo Thambi 2",sans-serif';g.fillText('குடிநீர்',140,68);g.fillText('WATER',375,68)}))});const G=new THREE.BufferGeometry(),p=[],n=[],u=[];for(const s of[-1,1])for(const[z,v,a,b]of[[-1,0,0,0],[1,0,1,0],[1,1,1,1],[-1,0,0,0],[1,1,1,1],[-1,1,0,1]]){const y=b?1.86:1.4,x=.98*Math.sqrt(1-((y-1.62)/.72)**2)+.09;p.push(s*x,y,-1.82+s*-z*.98);n.push(s,0,0);u.push(a,b)}G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return new THREE.Mesh(G,tkM)};
// your own: the tanker gets its own group, turning about the hitch
function hitchUp(r){const t=new THREE.Group(),m=new THREE.Mesh(mk(tankerBody),M.plain);m.castShadow=m.receiveShadow=true;m.position.z=-HITCH;const s=tankSign();s.position.z=-HITCH;t.add(m,s);t.position.z=HITCH;r.o.add(t);for(const w of r.wh.slice(4)){t.add(w);w.position.z-=HITCH}r.tr=t;r.th=null}
function towStep(r,dt){if(!r.tr)return;if(r.th==null)r.th=r.h;const d=angd(r.h,r.th);r.th+=Math.sin(d)*r.v0*dt/2.35;const e=clamp(angd(r.th,r.h),-1.05,1.05);r.th=r.h+e;r.tr.rotation.y=e;r.tr.rotation.z=r.b.rotation.z*-.5}
