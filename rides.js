// Getting in: your own ride, parked rides, any standing vehicle, or a slow one in traffic.
const STILL=[];
const zeroM=new THREE.Matrix4().makeScale(0,0,0);
function still(type,list,ims,liv){list.forEach((p,i)=>STILL.push({type,liv,x:p.x,z:p.z,h:p.h,ims,i}))}
function parkPlain(t,L,liv){const o=new THREE.Object3D(),shp=g=>{t=='bike'?bikeBody(g,'#1b1b1d',false):t=='auto'?autoBody(g,false):body[t](g);for(const w of wheels[t])g.wheel(w[0],w[1],w[2],w[3],w[4])},im=new THREE.InstancedMesh(mk(shp),M.inst,L.length);im.shp=shp;L.forEach((p,j)=>{o.position.set(p.x,HH(p.x,p.z),p.z);o.rotation.y=p.h;o.updateMatrix();im.setMatrixAt(j,o.matrix)});im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();scene.add(im);still(t,L,[im],liv)}
// distance from the walker to the side of a vehicle
const gapTo=(v,t)=>{const s=SP[t],dx=P.x-v.x,dz=P.z-v.z,f=Math.abs(dx*Math.sin(v.h)+dz*Math.cos(v.h)),c=Math.abs(dx*Math.cos(v.h)-dz*Math.sin(v.h));return Math.hypot(Math.max(0,f-s.len-.3),Math.max(0,c-s.r))};
function closest(){let b=null,d=3.4;const t=(v,k,o)=>{if(Math.abs(v.x-P.x)>14||Math.abs(v.z-P.z)>14||Math.abs((v.y??HH(v.x,v.z))-P.y)>2.2)return;const q=gapTo(v,k)+(o.own?-.6:o.car?.5:0);if(q<d){d=q;b={v,type:k,...o}}};for(const r of rides)t(r,r.type,{ride:r,own:r==me});for(const s of STILL)if(!s.gone)t(s,s.type,{still:s});for(const a of cars)if(!a.dead&&SP[a.t]&&a.v<4)t(a,a.t,{car:a});return b}
function board_(n){if(n.ride)return enter(n.ride);const v=n.v;let col=null,liv=0;
  if(n.car){const a=n.car;if(a.t=='car'||a.t=='bike'){const c=new THREE.Color();a.im.getColorAt(a.i,c);col=a.t=='car'?'#'+c.getHexString():'#b3141c'}liv=a.lv||0;a.dead=1}
  else{v.gone=1;for(const m of v.ims){m.setMatrixAt(v.i,zeroM);m.instanceMatrix.needsUpdate=true}liv=v.liv||0;const i=W.solid.findIndex(q=>q.length==4&&-1<2&&Math.abs(area(q))<40&&inPoly(q,v.x,v.z));if(i>=0)W.solid.splice(i,1)}
  const r=ride(n.type,col,liv);Object.assign(r,{x:v.x,z:v.z,h:v.h,y:v.y??HH(v.x,v.z)});place(r);if(n.car){v.x=0;v.z=-1e5}
  // keep the world light: forget far-off vehicles you left behind
  if(rides.length>70){const k=rides.findIndex(q=>q!=me&&Math.hypot(q.x-P.x,q.z-P.z)>500);if(k>=0){scene.remove(rides[k].o);rides.splice(k,1)}}
  rides.push(r);enter(r)}
