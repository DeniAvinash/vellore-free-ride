// Smooth, detailed models for High graphics. The auto: a Tamil Nadu three-wheeler, built from curved panels.
// In these shapes the texture slots carry finish: x = shine (0 to 1), y = 1 for lamps.
Geo.prototype.tri2=function(P,N,k,gl,lamp){for(let i=0;i<3;i++){this.p.push(...P[i]);this.n.push(...N[i]);this.c.push(k[0],k[1],k[2]);this.u.push(gl,lamp)}};
// a sheet from a formula, with smooth shading; faces turn away from the point `ctr`
Geo.prototype.sheet=function(f,nu,nv,k,{gl=.004,lamp=0,ctr=[0,.9,-.2],inn=0}={}){if(typeof k=='string')k=C(k);const V=[],N=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){V.push(f(i/nu,j/nv));N.push([0,0,0])}const id=(i,j)=>i*(nv+1)+j,F=[];let s=0;
  const cr=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];return[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]};
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)for(const t of[[id(i,j),id(i+1,j),id(i+1,j+1)],[id(i,j),id(i+1,j+1),id(i,j+1)]]){const n=cr(V[t[0]],V[t[1]],V[t[2]]);if(Math.hypot(...n)<1e-10)continue;F.push([t,n]);const a=V[t[0]];s+=n[0]*(a[0]-ctr[0])+n[1]*(a[1]-ctr[1])+n[2]*(a[2]-ctr[2])}
  const w=(s<0)!=!!inn?-1:1;for(const[t,n]of F)for(const i of t)for(let q=0;q<3;q++)N[i][q]+=n[q]*w;
  // points that share a place share their shading, so closed shapes have no seam
  const M_=new Map();V.forEach((v,i)=>{const h=(Math.round(v[0]*2e3)+9e4)*4e10+(Math.round(v[1]*2e3)+9e4)*2e5+Math.round(v[2]*2e3)+9e4;const m=M_.get(h);m?m.push(i):M_.set(h,[i])});for(const l of M_.values())if(l.length>1){const t=[0,0,0];for(const i of l)for(let q=0;q<3;q++)t[q]+=N[i][q];for(const i of l)N[i]=[...t]}
  for(const n of N){const l=Math.hypot(...n)||1;n[0]/=l;n[1]/=l;n[2]/=l}for(const[t]of F){const o=w<0?[t[0],t[2],t[1]]:t;this.tri2(o.map(i=>V[i]),o.map(i=>N[i]),k,gl,lamp)}return this};
// a bent pipe through points
Geo.prototype.pipe=function(L,r,k,o={}){const n=RL.fine?o.n||6:4,P=L.map((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)];let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const l=Math.hypot(...d)||1;d=d.map(x=>x/l);const up=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];let s=[d[1]*up[2]-d[2]*up[1],d[2]*up[0]-d[0]*up[2],d[0]*up[1]-d[1]*up[0]];const q=Math.hypot(...s);s=s.map(x=>x/q);return{p,s,t:[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]]}});
  if(typeof k=='string')k=C(k);const V=(i,j)=>{const a=j/n*TAU,c=Math.cos(a),e=Math.sin(a),q=P[i],m=[q.s[0]*c+q.t[0]*e,q.s[1]*c+q.t[1]*e,q.s[2]*c+q.t[2]*e];return[[q.p[0]+m[0]*r,q.p[1]+m[1]*r,q.p[2]+m[2]*r],m]};
  for(let i=0;i<P.length-1;i++)for(let j=0;j<n;j++){const a=V(i,j),b=V(i+1,j),c=V(i+1,j+1),d=V(i,j+1);for(const t of[[a,b,c],[a,c,d]]){const[A,B,D]=t.map(x=>x[0]),u=B.map((x,q)=>x-A[q]),v=D.map((x,q)=>x-A[q]),z=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],f=z[0]*t[0][1][0]+z[1]*t[0][1][1]+z[2]*t[0][1][2]<0,o=f?[t[0],t[2],t[1]]:t;this.tri2(o.map(x=>x[0]),o.map(x=>x[1]),k,o.gl??.004,0)}}return this};
// a box with rounded edges
Geo.prototype.rbox=function(x,y,z,sx,sy,sz,r,k,o={}){const n=RL.fine?o.n||4:2,h=[sx/2,sy/2,sz/2],c=[x,y+sy/2,z],ax=[[0,1,2],[1,2,0],[2,0,1]],rx=o.rx||0,g=t=>{const s=t*2-1,m=Math.abs(s);return Math.sign(s)*(m<.5?m/.5:1)};
  for(const[a,b,d]of ax)for(const s of[-1,1])this.sheet((u,v)=>{const q=[0,0,0],e=[0,0,0];q[a]=s*h[a];const U=u*2-1,W=v*2-1;const pos=(t,H)=>{const m=Math.abs(t),i=H-r;return Math.sign(t)*(m<.5?m*2*i:i+(m-.5)*2*r)};q[b]=pos(U,h[b]);q[d]=pos(W,h[d]);const i=q.map((t,w)=>clamp(t,-h[w]+r,h[w]-r)),l=[q[0]-i[0],q[1]-i[1],q[2]-i[2]],L=Math.hypot(...l)||1;let p=[0,1,2].map(w=>i[w]+l[w]/L*r);if(rx){const C_=Math.cos(rx),S_=Math.sin(rx);p=[p[0],p[1]*C_-p[2]*S_,p[1]*S_+p[2]*C_]}return[p[0]+c[0],p[1]+c[1],p[2]+c[2]]},n,n,k,{gl:o.gl,lamp:o.lamp,ctr:c});return this};
Geo.prototype.ball=function(x,y,z,rx,ry,rz,k,o={}){const n=RL.fine?o.n||8:6;return this.sheet((u,v)=>{const a=u*TAU,b=(v-.5)*Math.PI*(o.part||1);return[x+Math.cos(b)*Math.cos(a)*rx,y+Math.sin(b)*ry,z+Math.cos(b)*Math.sin(a)*rz]},n,Math.ceil(n*.6),k,{gl:o.gl,lamp:o.lamp,ctr:[x,y,z]})};
// turned shapes round the x or z axis: list of [radius, along]
Geo.prototype.turn=function(x,y,z,L,k,o={}){const n=o.n||14,m=L.length-1;return this.sheet((u,v)=>{const a=u*TAU,q=Math.min(m-1,Math.floor(v*m+1e-6)),t=v*m-q,r=lerp(L[q][0],L[q+1][0],t),w=lerp(L[q][1],L[q+1][1],t);return o.z?[x+Math.cos(a)*r,y+Math.sin(a)*r,z+w]:[x+w,y+Math.sin(a)*r,z+Math.cos(a)*r]},n,m,k,{gl:o.gl,lamp:o.lamp,ctr:o.ctr||[x,y,z]})};
// ---- wheels: rounded tyre, tread shoulder, painted steel rim and hub
const flatWheel=Geo.prototype.wheel;
Geo.prototype.wheel=function(x,y,z,r,w,k){if(!RL.on)return flatWheel.call(this,x,y,z,r,w,k);const n=RL.fine?20:9,h=w/2;if(!RL.fine){this.turn(x,y,z,[[r*.62,-h*.8],[r*.93,-h],[r*.99,0],[r*.93,h],[r*.62,h*.8]],'#17171a',{n,gl:.05});for(const s of[-1,1])this.turn(x,y,z,[[r*.63,s*h*.8],[r*.3,s*h*.5],[.001,s*h*.95]],'#b9bab5',{n:7,gl:.5,ctr:[x-s*.2,y,z]});return}this.turn(x,y,z,[[r*.62,-h*.72],[r*.82,-h],[r*.95,-h*.86],[r,-h*.45],[r,h*.45],[r*.95,h*.86],[r*.82,h],[r*.62,h*.72]],'#17171a',{n,gl:.05});for(const s of[-1,1]){this.turn(x,y,z,[[r*.64,s*h*.74],[r*.58,s*h*.84],[r*.52,s*h*.45],[r*.24,s*h*.5],[r*.2,s*h*.95],[.001,s*h*1.0]],'#b9bab5',{n:Math.max(8,n-6),gl:.55,ctr:[x-s*.2,y,z]})}};
// ---- a seated driver with rounded limbs
function driver(g,x,y,z,sh='#b5a06a',pt='#5e5038',sk='#6f4630'){const n=RL.fine?10:6;g.sheet((u,v)=>{const a=u*TAU,w=lerp(.17,.215,Math.sin(v*2.2)),q=v>.86?(1-v)/.14*.75+.25:1;return[x+Math.cos(a)*w*q,y+.02+v*.54,z+Math.sin(a)*.125*q-.03+v*.03]},n,7,sh,{ctr:[x,y+.3,z]});
  g.pipe([[x,y+.52,z],[x,y+.64,z+.01]],.052,sk,{n});g.ball(x,y+.745,z+.02,.094,.122,.108,sk,{n:n+2});g.sheet((u,v)=>{const a=u*TAU,b=lerp(-.02,1.57,v),f=Math.sin(a)>.55?.55:0;return[x+Math.cos(b)*Math.cos(a)*.104,y+.77+Math.sin(b+f*(1-v))*.118,z+.008+Math.cos(b)*Math.sin(a)*(.112-f*.02)]},n+2,4,'#120d0b',{ctr:[x,y+.72,z],gl:.12});g.ball(x,y+.71,z+.125,.018,.026,.022,sk,{n:5});g.pipe([[x-.04,y+.675,z+.108],[x,y+.683,z+.121],[x+.04,y+.675,z+.108]],.011,'#17110f',{n:4});
  for(const s of[-1,1]){g.pipe([[x+s*.2,y+.47,z],[x+s*.265,y+.30,z+.12]],.052,sh,{n});g.pipe([[x+s*.265,y+.30,z+.12],[x+s*.25,y+.31,z+.30],[x+s*.215,y+.36,z+.43]],.034,sk,{n});g.ball(x+s*.21,y+.365,z+.45,.036,.034,.045,sk,{n:6});g.pipe([[x+s*.09,y+.06,z],[x+s*.13,y+.1,z+.22],[x+s*.13,y+.08,z+.36]],.075,pt,{n});g.pipe([[x+s*.13,y+.07,z+.36],[x+s*.12,y-.2,z+.42]],.058,pt,{n});g.rbox(x+s*.12,y-.29,z+.47,.08,.07,.2,.025,'#2a1c14')}}
// ---- the auto
function autoReal(g,drv){const F=RL.fine,Y=C('#f5aa00'),K=C('#141616'),S_=C('#c9cbc8'),n=F?14:6,sg=(v,p)=>Math.sign(v)*Math.abs(v)**p;
  // front cowl: one curved panel, narrow at the mudguard and wide under the windscreen
  const cowl=(u,v)=>{const a=(u*2-1)*Math.PI/2,w=lerp(.40,.64,Math.sin(v*1.45)),zf=v<.55?lerp(1.25,1.31,v/.55):lerp(1.31,1.13,((v-.55)/.45)**1.5),z0=.62;return[sg(Math.sin(a),.86)*w,.40+v*.72,z0+(zf-z0)*Math.abs(Math.cos(a))**.52]};g.sheet(cowl,F?20:9,F?12:4,Y,{gl:.85,ctr:[0,.75,.55]});
  g.sheet((u,v)=>{const p=cowl(u,1);return[p[0]*lerp(1,.0,v),1.12+Math.sin(v*1.57)*.03,lerp(p[2],.74,v)]},n,3,'#202323',{ctr:[0,.6,.8],gl:.15});
  g.pipe(Array.from({length:n+1},(_,i)=>{const p=cowl(i/n,1);return[p[0],p[1]+.006,p[2]]}),.014,K,{gl:.2});
  if(F){// raised centre panel and badge
  g.sheet((u,v)=>{const p=cowl(.5+(u-.5)*.26,.10+v*.78);return[p[0],p[1],p[2]+.02*Math.min(1,Math.min(u,1-u)*9)*Math.min(1,Math.min(v,1-v)*12)]},F?8:4,F?8:4,Y,{gl:.9,ctr:[0,.75,.55]});g.rbox(0,1.0,1.215,.12,.035,.015,.006,S_,{gl:.9,n:3,rx:-.35})}
  // headlamp in a chrome ring, indicators, horn grille
  g.turn(0,.80,1.325,[[.118,-.03],[.128,.01],[.118,.032],[.102,.03]],S_,{z:1,n:n+4,gl:1,ctr:[0,.8,1.2]});g.turn(0,.80,1.325,[[.104,.022],[.07,.042],[.001,.05]],C('#f4f1df'),{z:1,n:n+2,gl:.9,lamp:1,ctr:[0,.8,1.1]});
  for(const s of[-1,1]){g.ball(s*.33,.86,1.235,.045,.045,.035,'#e8790c',{gl:.8,n:8});g.ball(s*.33,.86,1.225,.054,.054,.03,'#1a1a1a',{n:8})}
  if(F)for(let i=0;i<4;i++)g.rbox(0,.50+i*.032,1.268,.26,.012,.03,.005,K,{n:3});
  // front mudguard and fork
  g.sheet((u,v)=>{const a=lerp(-.35,2.75,u),r=.315,e=(v-.5)*2;return[e*.10,.24+Math.sin(a)*(r-.03*e*e),1.12+Math.cos(a)*(r-.03*e*e)]},n,4,Y,{gl:.8,ctr:[0,.24,1.12]});if(F)for(const s of[-1,1])g.pipe([[s*.09,.24,1.12],[s*.09,.5,1.02]],.018,'#2a2b2c',{gl:.3});
  // floor, sills and the rounded tub round the passenger seat
  g.rbox(0,.33,.18,1.16,.05,1.15,.02,'#26282a',{n:3});for(const s of[-1,1]){g.rbox(s*.615,.34,.2,.085,.12,1.02,.03,Y,{gl:.8});g.pipe([[s*.64,.47,.68],[s*.645,.47,-.3]],.013,S_,{gl:.9})}
  const plan=t=>{const L=[[-.665,-.24],[-.68,-1.0],[-.60,-1.215],[-.40,-1.27],[.40,-1.27],[.60,-1.215],[.68,-1.0],[.665,-.24]],q=t*(L.length-1),i=Math.min(L.length-2,Math.floor(q)),f=q-i,at=k=>L[clamp(k,0,L.length-1)],h=c=>{const a=at(i-1)[c],b=at(i)[c],d=at(i+1)[c],e=at(i+2)[c];return .5*(2*b+(d-a)*f+(2*a-5*b+4*d-e)*f*f+(3*b-a-3*d+e)*f*f*f)};return[h(0),h(1)]};
  const top=t=>{const e=Math.min(t,1-t);return .90+.06*Math.min(1,e*5)};
  g.sheet((u,v)=>{const p=plan(u),b=.035*Math.sin(v*Math.PI),y=lerp(.32,top(u),v),l=Math.hypot(p[0],p[1]+.7)||1;return[p[0]*(1+b*.7),y,p[1]+(p[1]+.7)/l*b]},F?42:21,F?8:4,Y,{gl:.85,ctr:[0,.6,-.65]});
  const rim_=Array.from({length:n*2+1},(_,i)=>{const p=plan(i/(n*2));return[p[0],top(i/(n*2)),p[1]]});g.pipe(rim_,.02,K,{gl:.25});if(F)g.pipe(rim_.map(p=>[p[0]*1.035,.565,p[2]*1.028+.012]),.011,C('#101010'),{gl:.3,n:5}); // rubber strip
  g.sheet((u,v)=>[lerp(-.62,.62,u),.34,lerp(-.26,-1.2,v)],2,2,'#1c1d1e',{ctr:[0,2,0]});
  // rear wheel arches
  for(const s of[-1,1]){g.sheet((u,v)=>{const a=u*Math.PI,r=lerp(.275,.325,v);return[s*(.672+.035*v),.26+Math.sin(a)*r,-.72+Math.cos(a)*r*1.04]},n,2,Y,{gl:.8,ctr:[0,.3,-.72]});g.sheet((u,v)=>{const a=u*Math.PI;return[s*.699,.26+Math.sin(a)*.272*v,-.72+Math.cos(a)*.28*v]},n,1,'#0d0d0e',{ctr:[0,.3,-.72]})}
  // back: engine louvres, lamps, bumper
  if(!F)g.rbox(0,.40,-1.30,.66,.19,.025,.007,'#1a1b1c');else for(let i=0;i<5;i++)g.rbox(0,.40+i*.042,-1.305,.66,.018,.03,.007,'#1a1b1c',{gl:.25,n:3});for(const s of[-1,1]){g.rbox(s*.50,.60,-1.288,.14,.17,.06,.022,'#1b1b1c',{n:3});g.rbox(s*.50,.685,-1.31,.115,.07,.04,.018,'#c01717',{gl:.9,lamp:1,n:3});g.rbox(s*.50,.612,-1.31,.115,.06,.04,.018,'#e07d10',{gl:.9,n:3})}
  g.pipe([[-.60,.36,-1.24],[-.52,.335,-1.36],[.52,.335,-1.36],[.60,.36,-1.24]],.026,'#202122',{gl:.4});if(F)for(const s of[-1,1])g.pipe([[s*.36,.335,-1.36],[s*.36,.40,-1.25]],.018,'#202122');g.rbox(0,.625,-1.302,.42,.115,.02,.008,'#f2c21a',{gl:.3,n:3});
  // rexine hood: drawn over hoops, closed at the back
  const hood=(u,v)=>{const a=(u*2-1),z=lerp(.86,-1.10,v),bow=Math.abs(Math.sin(v*Math.PI*4)),crown=1.955+.035*Math.sin(v*2.6)-.018*bow-(v<.08?(.08-v)*.9:0),w=.70-.008*bow,e=Math.abs(a),lo=v>.62?lerp(1.52,.955,Math.min(1,(v-.62)/.16)):1.52;let x,y;if(e<.52){x=a/.52*(w-.17);y=crown-.055*(a/.52)**2}else if(e<.74){const q=(e-.52)/.22*Math.PI/2;x=Math.sign(a)*(w-.17+Math.sin(q)*.17);y=crown-.055-.15*(1-Math.cos(q))}else{const q=(e-.74)/.26;x=Math.sign(a)*(w-.02*q*(1-q));y=lerp(crown-.205,lo,q)}return[x,y,z]};
  g.sheet(hood,F?30:12,F?34:9,K,{gl:.22,ctr:[0,1.4,-.2]});
  // the back wall falls from the last hoop to the tub
  g.sheet((u,v)=>{const x=lerp(-.70,.70,u),e=Math.abs(u*2-1),ax=Math.abs(x),yt=.018+(ax<.53?1.955-.055*(ax/.53)**2:1.90-.15*(1-Math.sqrt(Math.max(0,1-((ax-.53)/.17)**2)))),y=lerp(yt,.955,v),r=e>.8?((e-.8)/.2)**2*.10:0;return[x,y,-1.095-.145*Math.sin(Math.min(1,v*2.6)*1.57)*(1-.0*v)-.03*v+r]},F?20:10,F?12:6,K,{gl:.2,ctr:[0,1.4,-.4]});
  // yellow piping along the hood edge, front visor
  for(const s of[0,1])g.pipe(Array.from({length:F?12:4},(_,i)=>{const p=hood(s,i/(F?11:3)*.62);return[p[0]*1.004,p[1]+.012,p[2]]}),.012,Y,{gl:.6,n:5});g.sheet((u,v)=>{const p=hood(lerp(.13,.87,u),0);return[p[0],lerp(p[1]+.01,1.745,v),p[2]+.02+.085*Math.sin(v*2.2)]},n,3,K,{gl:.2,ctr:[0,1.6,0]});
  // windscreen frame, pillars and rails
  const ws=(u,v)=>{const a=u*2-1;return[a*lerp(.585,.60,v),lerp(1.13,1.76,v),lerp(1.085,.875,v)-.10*a*a*(1-.4*v)]};g.pipe([...Array.from({length:F?7:3},(_,i)=>ws(0,i/(F?6:2))),...Array.from({length:F?7:3},(_,i)=>ws((i+1)/(F?7:3),1)),...Array.from({length:F?7:3},(_,i)=>ws(1,1-(i+1)/(F?7:3)))],.02,K,{gl:.3});if(F)g.pipe([ws(.38,.03).map((x,i)=>x+(i==2?.02:0)),ws(.62,.42).map((x,i)=>x+(i==2?.022:0))],.007,'#0d0d0d',{n:4});
  for(const s of[-1,1]){g.pipe([[s*.655,.45,-.24],[s*.672,1.54,-.26]],.017,K,{gl:.4});g.pipe([[s*.648,.80,-.24],[s*.655,.80,.30],[s*.64,.52,.42]],.015,Y,{gl:.7});g.sheet((u,v)=>[s*.692,lerp(1.56,1.22,v)-.03*Math.sin(u*Math.PI*3)*v,lerp(-.40,-.82,u)],6,2,K,{gl:.15,ctr:[0,1.4,-.6]});
    // mirrors
    if(F)g.pipe([[s*.60,1.16,.93],[s*.76,1.30,.98]],.009,K,{n:5});g.rbox(s*.79,1.26,.985,.10,.15,.035,.016,K,{gl:.35,n:3});if(F)g.rbox(s*.79,1.275,.966,.078,.12,.008,.003,'#aebcc4',{gl:1,n:2})}
  // inside: seats, handlebar, meter, a marigold garland
  const M_=C('#6d1620');g.rbox(0,.50,.02,.66,.13,.36,.05,M_,{gl:.3});if(F)g.rbox(0,.38,.02,.5,.14,.3,.02,'#202122',{n:3});g.rbox(0,.60,-.86,1.16,.15,.46,.06,M_,{gl:.3});g.rbox(0,.74,-1.085,1.14,.44,.11,.045,M_,{gl:.3,rx:0});g.pipe([[0,.62,.98],[0,1.06,.70]],.028,'#232425');g.pipe([[-.30,1.05,.60],[-.12,1.07,.69],[.12,1.07,.69],[.30,1.05,.60]],.015,S_,{gl:.8});for(const s of[-1,1])g.pipe([[s*.23,1.055,.625],[s*.33,1.045,.585]],.022,'#111');
  if(F)g.rbox(-.47,1.13,.80,.11,.15,.08,.015,'#a11c1c',{gl:.4,n:3});if(F)g.rbox(-.47,1.20,.758,.08,.045,.008,.003,'#ffb636',{lamp:1,n:2});
  if(F)for(let i=0;i<15;i++){const u=i/14,p=ws(u,.93);g.ball(p[0]*.95,p[1]-.10*Math.sin(u*Math.PI)-.005,p[2]-.045,.024,.022,.024,i%3==1?'#fff3da':i%2?'#ff8a12':'#ffb51f',{n:6})}
  if(drv)driver(g,0,.60,.03)}
// number plate and the line you see on the back of autos all over Tamil Nadu
function autoSigns(){const t=tex(cv(512,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#17120a';g.font='800 74px Arial,sans-serif';g.fillText('TN 23 AV 2026',256,58,470);g.fillStyle='#ffd23a';g.font='800 62px '+FONT;g.fillText('பிரசவத்திற்கு இலவசம்',256,190,480);g.fillStyle='#fff6e0';g.font='700 46px '+FONT;g.fillText('வேலூர்',256,264);g.fillStyle='#17120a';g.font='800 80px '+FONT;g.fillText('ஆட்டோ',256,400,460)})),p=new Geo(),R=(w,yc,h,z,y0,y1)=>{const a=1-y0/512,b=1-y1/512;p.quad([w/2,yc+h/2,z],[w/2,yc-h/2,z],[-w/2,yc-h/2,z],[-w/2,yc+h/2,z],[1,1,1],[0,a,0,b,1,b,1,a])};R(.41,.683,.09,-1.3155,4,112);R(.96,1.42,.29,-1.283,146,300);
  const m=new THREE.MeshLambertMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false});return new THREE.Mesh(p.make(),m)}
function autoGlass(){const g=new Geo(),ws=(u,v)=>{const a=u*2-1;return[a*lerp(.58,.595,v),lerp(1.14,1.75,v),lerp(1.085,.875,v)-.10*a*a*(1-.4*v)]};g.sheet(ws,10,4,'#a9c4c8',{gl:1,ctr:[0,1.3,0]});const m=surf(M.plain,'paint');m.transparent=true;m.opacity=.20;m.depthWrite=false;return new THREE.Mesh(g.make(),m)}
