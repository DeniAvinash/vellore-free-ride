// The main character: a full human body with a skeleton. He idles, walks, runs and rides.
// Body: MakeHuman base mesh and rig (CC0). Clothes, hair, skin and movement made for this game.
const HR={ok:false,ph:0,run:0,go:0,t:0,lean:0,look:0,lt:0};
const hcv=k=>{ // smooth closed curve through [place, value] pairs
  const n=k.length;return u=>{u-=Math.floor(u);let i=0;while(i<n-1&&k[i+1][0]<=u)i++;const a=k[(i-1+n)%n],b=k[i],c=k[(i+1)%n],d=k[(i+2)%n],w=i==n-1?1:0,x1=c[0]+w,x0=b[0],xa=a[0]-(i==0?1:0),xd=d[0]+(i>=n-2?1:0),h=x1-x0,s=(u-x0)/h,m0=(c[1]-a[1])/(x1-xa)*h,m1=(d[1]-b[1])/(xd-x0)*h,s2=s*s,s3=s2*s;return(2*s3-3*s2+1)*b[1]+(s3-2*s2+s)*m0+(3*s2-2*s3)*c[1]+(s3-s2)*m1}};
// degrees through one stride, heel down at 0
const GAIT={wh:hcv([[0,27],[.12,22],[.3,4],[.5,-13],[.62,-5],[.75,19],[.88,30]]),wk:hcv([[0,4],[.13,17],[.32,6],[.5,10],[.62,38],[.73,60],[.88,24]]),wa:hcv([[0,1],[.09,-6],[.3,8],[.48,12],[.62,-17],[.76,-2],[.9,2]]),
  rh:hcv([[0,34],[.16,16],[.36,-19],[.5,-6],[.68,36],[.84,50]]),rk:hcv([[0,20],[.14,42],[.34,18],[.5,66],[.66,104],[.84,58]]),ra:hcv([[0,3],[.15,20],[.36,-24],[.52,-12],[.7,2],[.88,5]])};
async function loadHero(url,tl){const b=await(await fetch(url+'hero.bin')).arrayBuffer(),n=new Uint32Array(b,0,1)[0],H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,A=(C,q)=>new C(b,o+q[0],q[1]);
  const pic=k=>new Promise((r,j)=>tl.load(url+'tex/hero_'+k+'.jpg',t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;r(t)},undefined,j)),[sk,cl]=await Promise.all([pic('skin'),pic('cloth')]);HR.H=H;
  HR.geo=H.parts.map(p=>{const g=new THREE.BufferGeometry(),P=A(Int16Array,p.pos),f=new Float32Array(P.length);for(let i=0;i<f.length;i++)f[i]=P[i]/16000;const nv=f.length/3,ao=A(Uint8Array,p.ao),c=new Uint8Array(nv*4);for(let i=0;i<nv;i++){const v=p.n=='hair'?255:Math.round(255*Math.pow(.46+.54*ao[i]/255,1.1));c[i*4]=c[i*4+1]=c[i*4+2]=v;c[i*4+3]=255}
    g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setAttribute('normal',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(A(Int8Array,p.nor),4),3,0,true));g.setAttribute('color',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(c,4),3,0,true));g.setAttribute('uv',new THREE.BufferAttribute(A(Uint16Array,p.uv),2,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(A(Uint8Array,p.si),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(A(Uint8Array,p.sw),4,true));g.setIndex(new THREE.BufferAttribute(A(Uint16Array,p.idx),1));
    if(p.hp){const h=A(Int16Array,p.hp),q=new Float32Array(h.length);for(let i=0;i<q.length;i++)q[i]=h[i]/16000;g.setAttribute('hp',new THREE.BufferAttribute(q,3));g.setAttribute('hs',new THREE.BufferAttribute(A(Uint8Array,p.hs),2,true))}g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.6);return g});
  const lam=o=>new THREE.MeshLambertMaterial({vertexColors:true,...o});HR.mat=[lam({map:sk,color:new THREE.Color(1.24,1.20,1.16)}),lam({map:cl,side:THREE.DoubleSide}),lam({color:'#1d1613',side:THREE.DoubleSide})];
  // hair: each fine layer keeps only the strands long enough to reach it
  HR.mat[2].onBeforeCompile=s=>{s.vertexShader='attribute vec3 hp;attribute vec2 hs;varying vec3 vHp;varying vec2 vHs;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHp=hp;vHs=hs;');
    s.fragmentShader='varying vec3 vHp;varying vec2 vHs;float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{vec3 q=vHp*820.,c=floor(q);float r=hh(c),w=length(fract(q)-.5);float len=.72+.28*r;if(vHs.x>.06&&(vHs.x>len*(.35+.65*vHs.y)||w>.98-.40*vHs.x||hh(c+7.)>vHs.y*1.15))discard;float cl=hh(floor(vHp*210.));diffuseColor.rgb*=(.30+1.05*vHs.x)*(.75+.5*cl);}')};
  HR.ok=true}
function heroBody(){const o=new THREE.Group(),B=HR.H.bones.map(([n,p,q])=>{const b=new THREE.Bone();b.name=n;b.userData={p,q};return b}),b={};B.forEach((x,i)=>{const{p,q}=x.userData,r=p<0?[0,0,0]:B[p].userData.q;x.position.set(q[0]-r[0],q[1]-r[1],q[2]-r[2]);b[x.name]=x;(p<0?o:B[p]).add(x)});o.updateMatrixWorld(true);const S=new THREE.Skeleton(B);
  o.meshes=HR.geo.map((g,i)=>{const m=new THREE.SkinnedMesh(g,HR.mat[i]);m.castShadow=i<2;m.receiveShadow=true;m.bind(S,new THREE.Matrix4());m.frustumCulled=false;o.add(m);return m});o.b=b;o.q={};for(const x of B)o.q[x.name]=x.userData.q;
  // how far the resting legs stand apart
  o.sp=Math.atan2(o.q.footL[0]-o.q.ulegL[0]*.93,o.q.ulegL[1]-o.q.footL[1]);return o}
const D2=Math.PI/180;
// one frame of standing, walking or running; v in m/s
function heroStep(o,dt,v,turn=0){const b=o.b,G=GAIT,h=HR;h.t+=dt;h.go+=(Math.min(1,v/.9)-h.go)*(1-Math.exp(-dt*9));h.run+=((v<=2.1?0:Math.min(1,(v-2.1)/1.7))-h.run)*(1-Math.exp(-dt*7));h.lean+=(turn-h.lean)*(1-Math.exp(-dt*6));
  const cyc=v<2.1?.72+.50*v:1.25+.36*v,amp=Math.min(1,.42+.42*v),r=h.run,g=h.go,i=1-g;h.ph=(h.ph+v*dt/cyc)%1;const T=h.t,br=Math.sin(T*1.7),sw=Math.sin(T*.42);
  const e=(x,a,y=0,z=0)=>x.rotation.set(a*D2,y*D2,z*D2);
  const c1=Math.cos(h.ph*2*Math.PI),c2=Math.cos(h.ph*4*Math.PI),yaw=(4.5+3*r)*c1*g*amp;
  e(b.hips,(1.5+5*r)*g,-yaw,-(2.2*Math.sin(h.ph*2*Math.PI))*g*(1-.4*r)+i*sw*1.1+h.lean*3*g);
  e(b.spine,(1+3.5*r)*g+i*(.6+br*.35),yaw*.6,2*Math.sin(h.ph*2*Math.PI)*g*(1-.4*r)-i*sw*.8+h.lean*2*g);e(b.chest,(.5+3*r)*g+i*br*.7,yaw*1.35,0);
  h.lt-=dt;if(h.lt<0){h.lt=2.5+Math.random()*4;h.lk=(Math.random()-.5)*50}h.look+=((h.lk||0)*i-h.look)*(1-Math.exp(-dt*2.2));
  e(b.neck,-(1+5*r)*g,-yaw*.4+h.look*.4,0);e(b.head,-(1.5+5*r)*g+1.2*c2*g+i*Math.sin(T*.6)*1.5,-yaw*.5+h.look*.6,-h.lean*3*g);
  for(const[s,k,u]of[['L',1,h.ph],['R',-1,h.ph+.5]]){const m=(f,q)=>G['w'+f](q)*(1-r)*amp+G['r'+f](q)*r,hip=m('h',u)*g+i*(k*sw>0?2.5:0)*Math.abs(sw),kn=m('k',u)*g+i*(k*sw>0?6:1)*Math.abs(sw),an=m('a',u)*g,sp=o.sp/D2*(.80+.2*g);
    e(b['uleg'+s],-hip,k*(i*7),-k*sp);e(b['lleg'+s],kn,0,0);e(b['foot'+s],-an-(kn-hip)*0-i*(kn-hip),k*i*3,k*sp*.9);e(b['toe'+s],-Math.max(0,(u-Math.floor(u)>.36&&u-Math.floor(u)<.66?1:0)*Math.sin((u-Math.floor(u)-.36)/.3*Math.PI)*24)*g,0,0);
    const sa=Math.cos((u+.5)*2*Math.PI),fl=(sa*(23*amp*(1-r)+34*r)+(4-10*r))*g,el=(16+9*Math.max(0,sa))*(1-r)*g+(84+16*sa)*r*g+i*(12+br*.8);
    e(b['clav'+s],0,-k*sa*3*g,k*(i*br*.7));e(b['uarm'+s],-fl,0,-k*(2-5*r*g-1*i));e(b['larm'+s],-el,-k*22*r*g,0);e(b['hand'+s],-4,0,0);e(b['finA'+s],0,0,-k*(18+38*r*g));e(b['finB'+s],0,0,-k*(22+45*r*g));e(b['thumb'+s],0,k*(6+20*r*g),0)}
  heroFeet(o,r*g*Math.max(0,-c2)*.045)}
// set the hips so that the lower foot is on the ground
const _hv=new THREE.Vector3();function heroFeet(o,up=0){const b=o.b,q=o.q;b.hips.position.y=q.hips[1];o.updateMatrixWorld(true);const y0=o.matrixWorld.elements[13],sc=o.matrixWorld.elements[5];let m=9;for(const s of'LR'){for(const[n,z,y]of[['foot',-.055,0],['toe',.0,0],['toe',.065,.006]]){const p=q[n+s];_hv.set(0,y-p[1],z).applyMatrix4(b[n+s].matrixWorld);m=Math.min(m,(_hv.y-y0)/sc)}}b.hips.position.y=q.hips[1]-m+up}

// ---- on the motorbike: hips on the seat, hands on the grips, feet on the pegs, helmet on
const _ha=new THREE.Vector3(),_hb=new THREE.Vector3(),_hc=new THREE.Vector3(),_hq=new THREE.Quaternion(),_hp=new THREE.Quaternion();
function limbTo(o,U,L,E,to,pole){const b=o.b,q=o.q,v=n=>new THREE.Vector3(...q[n]),inv=o.matrixWorld.clone().invert(),A=_ha.setFromMatrixPosition(b[U].matrixWorld).applyMatrix4(inv).clone(),l1=v(L).distanceTo(v(U)),l2=v(E).distanceTo(v(L)),d=new THREE.Vector3(...to).sub(A),D=Math.min(d.length(),(l1+l2)*.998);d.normalize();const p=new THREE.Vector3(...pole);p.addScaledVector(d,-p.dot(d)).normalize();const a=(l1*l1-l2*l2+D*D)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-a*a)),K=A.clone().addScaledVector(d,a).addScaledVector(p,h),T=A.clone().addScaledVector(d,D);
  const set=(n,from,dir)=>{_hq.setFromUnitVectors(from.normalize(),dir.normalize());_hp.setFromRotationMatrix(new THREE.Matrix4().extractRotation(inv.clone().multiply(b[n].parent.matrixWorld))).invert();b[n].quaternion.copy(_hp.multiply(_hq));b[n].updateMatrixWorld(true)};
  set(U,v(L).sub(v(U)),K.clone().sub(A));set(L,v(E).sub(v(L)),T.sub(K))}
function flat(o,n,x=0,y=0,z=0){const inv=o.matrixWorld.clone().invert(),b=o.b[n];_hp.setFromRotationMatrix(new THREE.Matrix4().extractRotation(inv.multiply(b.parent.matrixWorld))).invert();b.quaternion.copy(_hp).multiply(_hq.setFromEuler(new THREE.Euler(x*D2,y*D2,z*D2)));b.updateMatrixWorld(true)}
function heroRider(){const o=heroBody(),b=o.b,q=o.q,e=(n,x,y=0,z=0)=>b[n].rotation.set(x*D2,y*D2,z*D2);b.hips.position.set(0,.93,-.36);e('hips',6);e('spine',8);e('chest',8);e('neck',-6);e('head',-14);o.updateMatrixWorld(true);
  for(const[s,k]of[['L',1],['R',-1]]){limbTo(o,'uleg'+s,'lleg'+s,'foot'+s,[k*.185,.425,-.045],[k*.35,.35,1]);flat(o,'foot'+s,6,k*6);limbTo(o,'uarm'+s,'larm'+s,'hand'+s,[k*.335,1.115,.165],[k*.9,-.5,-.45]);flat(o,'hand'+s,-78,0,k*8);e('finA'+s,0,0,-k*50);e('finB'+s,0,0,-k*70);e('thumb'+s,0,k*25,0)}
  RL.fine=true;const g=mk(g=>{const hl='#b3141c';g.sheet((u,v)=>{const a=u*TAU,b=(v-.5)*Math.PI,y=Math.sin(b),q=Math.cos(b)**.85;return[Math.cos(a)*q*.122,y*(y<0?.130:.142),Math.sin(a)*q*(Math.sin(a)>0&&y<0?.168:.150)]},22,14,hl,{gl:1,ctr:[0,0,0]});
    g.sheet((u,v)=>{const a=lerp(.48,2.66,u),b=lerp(-.10,.52,v),q=Math.cos(b)**.85;return[Math.cos(a)*q*.127,Math.sin(b)*.145,Math.sin(a)*q*.160]},14,5,'#0d1114',{gl:1,ctr:[0,0,0]});g.sheet((u,v)=>{const a=u*TAU,b=lerp(.86,1.02,v),q=Math.cos(b)**.85;return[Math.cos(a)*q*.125,Math.sin(b)*.144,Math.sin(a)*q*.153]},22,2,'#f2f2ee',{gl:1,ctr:[0,0,0]})});RL.fine=false;
  const h=new THREE.Mesh(g,M.plain);h.castShadow=true;h.position.set(0,1.652-q.head[1],.070-q.head[2]);b.head.add(h);o.meshes[2].visible=false;return o}
// the player's own bike carries him instead of the plain rider
function heroRide(){if(!HR.ok)return;const on=me&&!P.foot&&me.type=='bike'&&!(typeof GM!='undefined'&&GM);if(HR.bike&&(!on||HR.bike!=me)){HR.bike.on.layers.mask=1;HR.bike.bare.visible=false;HR.seat.visible=false;HR.bike=null}
  if(on&&!HR.bike){HR.seat??=heroRider();me.b.add(HR.seat);HR.seat.visible=true;if(!me.bare){RL.fine=true;me.bare=new THREE.Mesh(mk(g=>bikeBody(g,me.col||'#1b1b1d',2)),M.plain);RL.fine=false;me.bare.castShadow=me.bare.receiveShadow=true;me.b.add(me.bare)}me.on.layers.mask=0;HR.bike=me}
  if(on){HR.lr=lerp(HR.lr||0,clamp(inp.s||0,-1,1),.12);HR.seat.b.neck.rotation.y=-HR.lr*.22;HR.seat.b.head.rotation.y=-HR.lr*.28;HR.seat.visible=me.bare.visible=me.on.visible}}
