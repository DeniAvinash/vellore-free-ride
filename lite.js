// Keeping the ride smooth: only what the camera can see is drawn, far vehicles use a plain model, far-off details rest,
// obstacles are looked up by place instead of one by one, and new city blocks are built a little at a time.
const LT={near:SMALL?36:58,pools:[],stat:[],n:0,F:new THREE.Frustum(),m:new THREE.Matrix4(),s:new THREE.Sphere(new THREE.Vector3(),7),v:new THREE.Vector3()};

// ---- obstacles by 40 m square
const SG={c:40,m:new Map(),n:-1,a:null,z:null};
const boxOf=Q=>{if(!Q.bb){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of Q){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}Q.bb=[a,b,c,d]}return Q.bb};
const SG0=[];
function solidPut(q){const b=boxOf(q),c=SG.c;for(let i=Math.floor((b[0]-3)/c);i<=Math.floor((b[2]+3)/c);i++)for(let j=Math.floor((b[1]-3)/c);j<=Math.floor((b[3]+3)/c);j++){const k=i*4096+j,l=SG.m.get(k);l?l.push(q):SG.m.set(k,[q])}}
function solidsAt(x,z){const S=W.solid,n=S.length;if(SG.n!=n||SG.a!==S[0]||SG.z!==S[n-1]){const more=SG.n>0&&n>SG.n&&SG.a===S[0]&&SG.z===S[SG.n-1];if(!more)SG.m.clear();for(let i=more?SG.n:0;i<n;i++)solidPut(S[i]);SG.n=n;SG.a=S[0];SG.z=S[n-1]}return SG.m.get(Math.floor(x/SG.c)*4096+Math.floor(z/SG.c))||SG0}
function solidHit(x,z){for(const q of solidsAt(x,z)){const b=q.bb;if(x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]&&inPoly(q,x,z))return true}return false}

// ---- moving and parked vehicles, dogs, cows: the full list stays hidden, two short lists are drawn
function litePool(im,lo){const n=im.instanceMatrix.count,make=(g,src,mat)=>{if(src.gait){const q=new THREE.BufferGeometry();for(const k in g.attributes)if(k!='gait')q.setAttribute(k,g.attributes[k]);q.setIndex(g.index);g=q}
    const o=new THREE.InstancedMesh(g,mat||src.material,n);if(src.gait){o.gait=new THREE.InstancedBufferAttribute(new Float32Array(n*2),2);g.setAttribute('gait',o.gait)}if(src.instanceColor)o.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);
    o.castShadow=src.castShadow;o.receiveShadow=src.receiveShadow;o.renderOrder=src.renderOrder;o.frustumCulled=false;o.matrixAutoUpdate=false;o.count=0;o.visible=false;scene.add(o);return o};
  const p={im,hi:make(im.geometry,im,lo&&lo==im.geometry.far&&melting(im.material,LT.near)),lo:lo&&make(lo,im),sub:(im.sub||[]).map(s=>[s,make(s.geometry,s)])};im.layers.disableAll();for(const[s]of p.sub)s.layers.disableAll();LT.pools.push(p)}
const loOld=key=>{const t=/^[a-z]+/.exec(key)[0],lv=+key.slice(t.length)||0;if(!body[t]||!wheels[t])return null;const on=RL.on;RL.on=false;try{return mk(q=>{t=='bus'?busBody(q,...LIV[lv]):body[t](q);for(const w of wheels[t])q.wheel(w[0],w[1],w[2],w[3],w[4])})}catch(e){return null}finally{RL.on=on}};
const CELLS=[.09,.12,.155,.2,.26],loVeh=g=>simpler(g,SMALL?700:950,CELLS);
function initLite(){const far=new Map();if(RL.on)for(const k in FARV){const g=loVeh(FARV[k])||loOld(k);if(g&&(g.index.count<FARV[k].index.count*.7))far.set(FARV[k],g)}
  const seen=new Set();for(const a of[...cars,...dogs])if(a.im&&!seen.has(a.im)){seen.add(a.im);litePool(a.im,far.get(a.im.geometry))}
  for(const o of scene.children.slice())if(o.isInstancedMesh&&!seen.has(o)&&far.has(o.geometry)&&!LT.pools.some(p=>p.hi==o||p.lo==o)){seen.add(o);litePool(o,far.get(o.geometry))}
  if(RL.on)for(const o of scene.children.slice())if(o.shp&&!seen.has(o)){seen.add(o);let g=loVeh(o.geometry);if(!g){RL.on=false;try{g=mk(o.shp)}catch(e){}finally{RL.on=true}}litePool(o,g&&g.index.count<o.geometry.index.count*.7?g:null)}
  for(const o of scene.children)if(o.isMesh&&!o.isInstancedMesh&&o.frustumCulled&&o.geometry&&o.layers.mask==1){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius<130)LT.stat.push(o)}LT.on=true;fadeReady()}
// the dissolving versions are prepared while the game loads, so the first one seen does not cause a stutter
function fadeReady(){const G=new THREE.Group(),seen=new Set(),add=o=>{const m=o.material;if(!m||Array.isArray(m))return;const k=[m.type,m.customProgramCacheKey(),!!m.map,!!m.emissiveMap,m.transparent,m.alphaTest,m.vertexColors,m.side,o.type,!!o.isInstancedMesh,!!o.instanceColor,o.receiveShadow].join();if(seen.has(k))return;seen.add(k);const c=o.clone(false);c.material=faded(m,4);G.add(c)};
  for(const o of LT.stat)add(o);for(const c of W.chunks.values())if(c.g)for(const o of c.g.children)if(edgeOnly(o))add(o);for(const s of CARE)if(s.g)for(const o of s.g.children)add(o);try{rn.compile(G,cam,scene)}catch(e){}}
const edgeOnly=o=>o.isInstancedMesh||o.isLineSegments||(o.fd0||o.material)==M.shop;
const dwarf=(T,t,f)=>{f=f*(2-f);for(let c=0;c<11;c++)T[t+c]*=f};
const cp16=(T,t,S,s)=>{for(let c=0;c<16;c++)T[t+c]=S[s+c]};
function liteStep(){if(!LT.on)return;cam.updateMatrixWorld();LT.F.setFromProjectionMatrix(LT.m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const cx=cam.position.x,cz=cam.position.z,near=LT.near,n2=near*near,fr=SMALL?300:330,f2=fr*fr,f1=(fr*.84)**2,s=LT.s;
  for(const p of LT.pools){const im=p.im,S=im.instanceMatrix.array,C=im.instanceColor?.array;let a=0,b=0,w=0;if(im.visible)for(let i=0;i<im.count;i++){const o=i*16,y=S[o+13];if(y<-40)continue;const dx=S[o+12]-cx,dz=S[o+14]-cz,d=dx*dx+dz*dz;if(d>f2)continue;if(d>400){s.center.set(S[o+12],y+1,S[o+14]);s.radius=d<3600?11:7;if(!LT.F.intersectsSphere(s))continue}
      const hi=!p.lo||d<n2,T=hi?p.hi:p.lo,k=hi?a++:b++;cp16(T.instanceMatrix.array,k*16,S,o);if(d>f1)dwarf(T.instanceMatrix.array,k*16,(fr-Math.sqrt(d))/(fr*.16));if(C){const c=T.instanceColor.array;c[k*3]=C[i*3];c[k*3+1]=C[i*3+1];c[k*3+2]=C[i*3+2]}if(im.gait){T.gait.array[k*2]=im.gait.array[i*2];T.gait.array[k*2+1]=im.gait.array[i*2+1]}
      if(d<32400&&p.sub.length){for(const[q,t]of p.sub)cp16(t.instanceMatrix.array,w*16,q.instanceMatrix.array,o);w++}}
    for(const[T,k]of[[p.hi,a],[p.lo,b]]){if(!T)continue;T.count=k;T.visible=k>0;if(k){T.instanceMatrix.needsUpdate=true;if(C)T.instanceColor.needsUpdate=true;if(im.gait)T.gait.needsUpdate=true}}
    for(const[q,t]of p.sub){t.count=w;t.visible=w>0&&q.visible;if(w)t.instanceMatrix.needsUpdate=true}}
  // still things: rest when too far off to make out, checked a tenth at a time
  const g=LT.n=(LT.n+1)%10,mul=SMALL?.8:1;for(let i=g;i<LT.stat.length;i+=10){const o=LT.stat[i],b=o.geometry.boundingSphere,v=LT.v.copy(b.center).applyMatrix4(o.matrixWorld),r=b.radius;const R=clamp(r*30,240,1000)*mul;setFade(o,(R-Math.hypot(v.x-cx,v.z-cz)+r)/(R*.16))}
  if(!(g%5)){if(!g)fadeSync();const R=SMALL?250:380,H=CS/2;for(const c of W.chunks.values())if(c.g){const f=(R-Math.hypot(Math.max(0,Math.abs(c.x-cx)-H),Math.max(0,Math.abs(c.z-cz)-H)))/(R*.2);if(c.fd===f||c.fd>=1&&f>=1||c.fd<=0&&f<=0)continue;c.fd=f;for(const o of c.g.children)if(edgeOnly(o))setFade(o,f)}}}

// ---- city blocks, a few milliseconds per frame
let CG=null;
function chunkSome(ms){if(!CG){if(!queue.length)return;const[,i,j,k]=queue.shift();if(W.chunks.has(k))return;CG={g:chunkGen(i,j),k,seed:1}}
  const t=performance.now(),s=seed;seed=CG.seed;let r;do r=CG.g.next();while(!r.done&&performance.now()-t<ms);CG.seed=seed;seed=s;if(r.done){const k=CG.k;CG=null;putChunk(k,r.value)}}
function putChunk(k,c){W.chunks.set(k,c);if(c.g){scene.add(c.g);c.g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh)letGo(o.geometry)})}}
function buildChunk(i,j){const g=chunkGen(i,j);let r;do r=g.next();while(!r.done);return r.value}
