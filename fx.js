// The picture pipeline for High graphics. The world is drawn in high dynamic range, then finished in passes:
//   1 planar reflections  a mirrored view of the street for wet roads, the moat and the river
//   2 physically based shading  GGX highlights with roughness and occlusion sheets, under sun, street lamps and headlights
//   3 volumetric light  the air is marched through the sun's shadow map, with the glow of lamps and headlights worked out exactly
//   4 bloom  bright and lit things spill light, over six sizes
//   5 film curve and colour grading that follows the time of day and the weather
const FX={on:LV.n>1,tier:matchMedia('(pointer:coarse)').matches?1:2,n:0,u:{rt:{value:null},rm:{value:new THREE.Matrix4()},on:{value:0},orm:{value:null}},lp:new Float32Array(32),lc:{x:1,y:.74,z:.42,w:0},em:{x:1}};
try{const q=+localStorage.getItem('vellore-ease');if(q>=0&&q<3&&localStorage.getItem('vellore-ease')!=null)FX.tier=Math.min(FX.tier,q)}catch(e){}
if(FX.on){FX.lam=true;const L=THREE.ShaderLib.lambert;L.uniforms.uLp={value:FX.lp};L.uniforms.uLc={value:FX.lc};
  L.fragmentShader='uniform vec4 uLp[8];uniform vec4 uLc;float gRf=.85,gMt=0.,gAo=1.,gF0=0.;\n'+L.fragmentShader
   .replace('#include <lights_lambert_pars_fragment>',THREE.ShaderChunk.lights_lambert_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',`reflectedLight.directDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor)*(1.-gMt);
    if(gF0>0.){vec3 H=normalize(directLight.direction+geometryViewDir);float nh=saturate(dot(geometryNormal,H)),nv=max(dot(geometryNormal,geometryViewDir),.04),vh=saturate(dot(geometryViewDir,H)),a=gRf*gRf,a2=a*a,q=nh*nh*(a2-1.)+1.,D=a2/(PI*q*q+1e-5),V=.5/(dotNL*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(dotNL*dotNL*(1.-a2)+a2)+1e-4);
     vec3 F=mix(vec3(gF0),material.diffuseColor*1.4,gMt);F+=(1.-F)*pow(1.-vh,5.);reflectedLight.directSpecular+=irradiance*F*min(D*V,24.);}`))
   .replace('#include <aomap_fragment>',`#include <aomap_fragment>
    reflectedLight.indirectDiffuse*=gAo;
    if(uLc.w>.01){for(int i=0;i<8;i++){vec3 l=uLp[i].xyz-vWx;float d2=dot(l,l);if(d2<800.&&uLp[i].w>0.){float dl=sqrt(d2),k=1.-d2/800.;directLight.color=uLc.rgb*(uLc.w*uLp[i].w*k*k/(1.+d2*.05)*smoothstep(-.15,.45,l.y/dl)*min(1.,d2*.03+.25));directLight.direction=(viewMatrix*vec4(l/dl,0.)).xyz;RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}}}`)
   .replace('reflectedLight.indirectDiffuse + totalEmissiveRadiance;','reflectedLight.indirectDiffuse + min(max(reflectedLight.directSpecular,0.),vec3(9.)) + totalEmissiveRadiance;\n outgoingLight=clamp(outgoingLight,0.,30.);')
   // standing water and wet tar mirror the street; raindrops break the mirror with rings
   .replace('#ifdef USE_FOG\n float fz=',`#ifdef FX_REFL
 {vec3 V=normalize(vWx-cameraPosition);float c=max(-V.y,0.),fz=pow(1.-c,4.5);vec2 rp=vec2(0.);if(wx.w>.05&&pud>.02){for(int k=0;k<2;k++){vec2 q=vWx.xz*(k==0?2.1:3.3),id=floor(q);float h=wxh(id+float(k)*17.),t=fract(h*7.+uTm*(.9+h*.5));vec2 e=fract(q)-.5-(vec2(h,wxh(id+3.))-.5)*.4;float r=length(e);rp+=e/(r+1e-3)*sin((r-t*.5)*46.)*smoothstep(.09,.0,abs(r-t*.5))*(1.-t);}}
  vec2 o=rp*.012*wx.w+(vec2(wxn(vWx.xz*3.),wxn(vWx.xz*3.+5.))-.5)*mix(.018,.004,pud)*min(1.,9./length(vWx-cameraPosition)+.25);
  vec3 rf=fxR(o)*.6+fxR(o*2.2+vec2(0.,.004))*.4;float film=w*(.03+.55*fz)*(.25+.75*road)*(1.-pud)+pud*(.10+.86*fz);film=clamp(film,0.,.95)*(1.-wx.y);
  diffuseColor.rgb*=1.-film;totalEmissiveRadiance+=rf*film;gRf=mix(gRf,.16,max(w*.6*road,pud));}
#elif defined(USE_FOG)
 float fz=`);
  // things that are lamps, screens or signs burn brighter after dark
  const B=THREE.ShaderLib.basic;B.uniforms.uEm={value:FX.em};FX.em.y=FX.em.z=FX.em.w=0;B.fragmentShader='uniform vec4 uEm;\n'+B.fragmentShader.replace('#include <envmap_fragment>','#include <envmap_fragment>\noutgoingLight*=uEm.x;')}
const FXG={refl:'uniform sampler2D uRt;uniform mat4 uRm;uniform float uRo;\nvec3 fxR(vec2 o){vec4 q=uRm*vec4(vWx.x,0.,vWx.z,1.);vec3 c=texture2D(uRt,clamp(q.xy/q.w+o,.002,.998)).rgb;return mix(fogColor,c,uRo*step(abs(vWx.y),.4));}\n',orm:'uniform mediump sampler2DArray uOrm;\n#define orm_(l,u) texture(uOrm,vec3(u,float(l))).rgb\n',
  // inverse of the film curve, for the sky, which is painted in finished colours
  inv:'vec3 fxI(vec3 y){y=clamp(y,0.,.985);vec3 A=1.-.983729*y,B=.0245786-.4329510*y,C=.000090537+.238081*y;return(-B+sqrt(B*B+4.*A*C))/(2.*A)*.6/1.12;}\n'};
// ---- the occlusion/roughness/height sheets load as one tall picture and become six layers
async function loadOrm(){if(!FX.on)return;const i=new Image();i.src='tex/orm.jpg';await i.decode();const s=i.width,n=Math.round(i.height/s),c=document.createElement('canvas');c.width=s;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const t=new THREE.DataArrayTexture(new Uint8Array(g.getImageData(0,0,s,s*n).data.buffer),s,s,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;FX.u.orm.value=t}
const fxQuad=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));const s=new THREE.Scene(),m=new THREE.Mesh(g),c=new THREE.Camera();m.frustumCulled=false;s.add(m);return(mat,rt)=>{m.material=mat;rn.setRenderTarget(rt);rn.render(s,c)}})();
const fxMat=(u,f,o={})=>{for(const k in u)if(!u[k]||!('value'in Object(u[k])))u[k]={value:u[k]};return new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;\n'+f,...o})};
function fxInit(){const X=rn.extensions;if(!rn.capabilities.isWebGL2||!(X.has('EXT_color_buffer_float')||X.has('EXT_color_buffer_half_float'))){FX.on=false;return}
  const V2=()=>new THREE.Vector2(),V3=()=>new THREE.Vector3();FX.v=new THREE.PerspectiveCamera();
  FX.m={
   pre:fxMat({t:null,p:V2(),th:1},`uniform sampler2D t;uniform vec2 p;uniform float th;vec3 s(vec2 o){vec3 c=clamp(texture2D(t,v+o*p).rgb,0.,24.);return c/(1.+max(c.r,max(c.g,c.b))*.35);}
     void main(){vec3 c=(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.25;float m=max(c.r,max(c.g,c.b));c/=max(1.-m*.35,.05);m=max(c.r,max(c.g,c.b));float k=max(m-th,0.);k=k*k/(k+.35);gl_FragColor=vec4(c*k/max(m,1e-4),1.);}`),
   down:fxMat({t:null,p:V2()},`uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,v).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,v+o*p).rgb;}gl_FragColor=vec4(c/8.,1.);}`),
   up:fxMat({t:null,b:null,p:V2(),k:.8},`uniform sampler2D t,b;uniform vec2 p;uniform float k;void main(){vec3 c=vec3(0.);c+=texture2D(t,v+vec2(-2.,0.)*p).rgb+texture2D(t,v+vec2(2.,0.)*p).rgb+texture2D(t,v+vec2(0.,2.)*p).rgb+texture2D(t,v+vec2(0.,-2.)*p).rgb;c+=2.*(texture2D(t,v+vec2(-1.,1.)*p).rgb+texture2D(t,v+vec2(1.,1.)*p).rgb+texture2D(t,v+vec2(1.,-1.)*p).rgb+texture2D(t,v+vec2(-1.,-1.)*p).rgb);gl_FragColor=vec4(texture2D(b,v).rgb+c/12.*k,1.);}`),
   blur:fxMat({t:null,d:V2()},`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.29;c+=(texture2D(t,v+d*1.4).rgb+texture2D(t,v-d*1.4).rgb)*.24;c+=(texture2D(t,v+d*3.3).rgb+texture2D(t,v-d*3.3).rgb)*.115;gl_FragColor=vec4(c,1.);}`),
   vol:fxMat({tD:null,ip:new THREE.Matrix4(),cp:V3(),sd:V3(),sc:V3(),ha:V3(),sm:null,sM:new THREE.Matrix4(),so:0,dn:0,uLp:FX.lp,uLc:FX.lc,hp:V3(),hd:V3(),hi:0,tm:0},`#include <packing>
     #define N 14
     uniform sampler2D tD,sm;uniform mat4 ip,sM;uniform vec3 cp,sd,sc,ha,hp,hd;uniform float so,dn,hi,tm;uniform vec4 uLp[8],uLc;
     float nh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(nh(i),nh(i+vec3(1,0,0)),f.x),mix(nh(i+vec3(0,1,0)),nh(i+vec3(1,1,0)),f.x),f.y),mix(mix(nh(i+vec3(0,0,1)),nh(i+vec3(1,0,1)),f.x),mix(nh(i+vec3(0,1,1)),nh(i+vec3(1,1,1)),f.x),f.y),f.z);}
     void main(){float z=texture2D(tD,v).x;vec4 w=ip*vec4(v*2.-1.,min(z,.99999)*2.-1.,1.);vec3 r=w.xyz/w.w-cp;float L=length(r);vec3 d=r/L;if(z>=.99999)L=900.;if(cp.y>0.&&d.y<-.0005)L=min(L,-cp.y/d.y);
      float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c=vec3(0.);
      if(dn>0.){float D=min(L,78.),st=D/float(N),a=0.;for(int i=0;i<N;i++){float t=(float(i)+j)*st;vec3 p=cp+d*t;float lit=1.;if(so>.5){vec3 q=(sM*vec4(p,1.)).xyz;if(q.x>.01&&q.x<.99&&q.y>.01&&q.y<.99&&q.z<1.)lit=step(q.z-.0012,unpackRGBAToDepth(texture2D(sm,q.xy)));}
        a+=lit*exp(-max(p.y,0.)*.045)*(.55+.9*ns(p*vec3(.11,.16,.11)+vec3(tm*.12,0.,tm*.07)));}
       float m=dot(d,sd),g=.74,ph=.10+.13*(1.-g*g)/pow(1.+g*g-2.*g*m,1.5);c+=sc*a*st*dn*ph;}
      if(uLc.w>.01){for(int i=0;i<8;i++){if(uLp[i].w<=0.)continue;vec3 q=cp-uLp[i].xyz;float b=dot(d,q),s=1./sqrt(max(dot(q,q)-b*b,.02)),I=s*(atan((min(L,260.)+b)*s)-atan(b*s));c+=uLc.rgb*uLc.w*uLp[i].w*I*.0085*exp(-dot(q,q)*.00006);}}
      if(hi>0.){float D=min(L,46.),st=D/10.,a=0.;for(int i=0;i<10;i++){vec3 p=cp+d*(float(i)+j)*st-hp;float l=length(p),k=dot(p/l,hd);a+=smoothstep(.80,.97,k)/(1.+l*l*.035)*exp(-l*.04);}c+=vec3(1.,.9,.68)*a*st*hi;}
      gl_FragColor=vec4(min(c+ha*(1.-exp(-min(L,500.)*.0011)),vec3(8.)),1.);}`),
   out:fxMat({t:null,b:null,vl:null,bk:.1,vk:0,ex:1.12,li:V3(),ga:V3(),gn:V3(),st:1,ct:1,vg:.2,as:1,tm:0},`uniform sampler2D t,b,vl;uniform float bk,vk,ex,st,ct,vg,as,tm;uniform vec3 li,ga,gn;
     vec3 film(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;c=a/b;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
     void main(){vec3 c=texture2D(t,v).rgb+texture2D(vl,v).rgb*vk+texture2D(b,v).rgb*bk;vec2 e=(v-.5)*vec2(mix(1.,as,.45),1.);c*=1.-vg*smoothstep(.12,.72,dot(e,e)*1.6);
      c=film(max(c,0.)*ex/.6);c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(.41666))-.055,step(.0031308,c));
      c=pow(max(c*gn+li*(1.-c),0.),1./ga);float l=dot(c,vec3(.2126,.7152,.0722));float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c=mix(vec3(l),c,st+(1.-s)*.10);c=mix(c,c*c*(3.-2.*c),ct);
      c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`)};
  const q=new Uint8Array([0,0,0,255]),k=new THREE.DataTexture(q,1,1);k.needsUpdate=true;FX.black=k;FX.u.rt.value=k}
function fxSize(){const s=rn.getDrawingBufferSize(new THREE.Vector2()),w=Math.max(2,s.x),h=Math.max(2,s.y),k=w+'x'+h+'x'+FX.tier;if(FX.k==k)return;FX.k=k;for(const r of FX.all||[]){r.depthTexture?.dispose();r.dispose()}const o={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,generateMipmaps:false},mk=(d,e={})=>{const r=new THREE.WebGLRenderTarget(Math.max(1,w/d|0),Math.max(1,h/d|0),{...o,...e});FX.all.push(r);return r};
  FX.all=[];const dt=new THREE.DepthTexture(w,h);dt.minFilter=dt.magFilter=THREE.NearestFilter;FX.A=mk(1,{depthBuffer:true,depthTexture:dt,samples:FX.tier>1?4:FX.tier?2:0});FX.R=FX.tier?mk(FX.tier>1?2:3,{depthBuffer:true}):null;const vd=FX.tier>1?3:4;FX.V=FX.tier?[mk(vd),mk(vd)]:null;const n=FX.tier?6:4;FX.D=[];FX.U=[];for(let i=0;i<n;i++){FX.D.push(mk(2<<i));FX.U.push(mk(2<<i))}}
// is any water, or wet ground, worth mirroring from here?
function fxWet(){if(WX.u.value.x>.03&&WX.u.value.y<.9)return true;if(T-(FX.wt||-9)<.6)return FX.wq;FX.wt=T;const c=cam.position;FX.wq=(FX.wb??=[...W.flats.w,...W.flats.v].map(p=>{let a=1e9,b=1e9,x=-1e9,z=-1e9;for(const q of p.P){a=Math.min(a,q[0]);x=Math.max(x,q[0]);b=Math.min(b,q[1]);z=Math.max(z,q[1])}return[a,b,x,z]})).some(q=>c.x>q[0]-170&&c.x<q[2]+170&&c.z>q[1]-170&&c.z<q[3]+170);return FX.wq}
const _fv=new THREE.Vector3(),_fw=new THREE.Vector3(),_fm=new THREE.Matrix4();
function fxReflect(){const v=FX.v,c=cam;c.updateMatrixWorld();if(!FX.tier||c.position.y<.15||!fxWet()){FX.u.on.value=0;return}if(FX.tier<2&&FX.n%2&&FX.u.on.value)return;
  FX.flat??=[M.ground,M.road,M.pave,M.water,M.line,M.rail,M.flat].concat(scene.children.filter(o=>o.material&&!Array.isArray(o.material)&&o!=dome&&o.material.depthTest===false&&o.renderOrder<0).map(o=>o.material)).filter((m,i,a)=>m&&a.indexOf(m)==i);
  c.getWorldDirection(_fv);const p=c.position;v.position.set(p.x,-p.y,p.z);v.up.set(0,1,0).applyQuaternion(c.quaternion);v.up.y*=-1;v.lookAt(_fw.set(p.x+_fv.x,-p.y-_fv.y,p.z+_fv.z));v.fov=c.fov;v.aspect=c.aspect;v.near=.3;v.far=FX.tier>1?520:300;v.updateProjectionMatrix();v.updateMatrixWorld();
  FX.u.rm.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
  const vis=FX.flat.map(m=>m.visible);for(const m of FX.flat)m.visible=false;FX.hide?.forEach(o=>o.visible=false);dome.position.copy(v.position);dome.scale.setScalar(v.far/5200);const sh=rn.shadowMap.autoUpdate;rn.shadowMap.autoUpdate=false;FX.u.rt.value=FX.black;rn.setRenderTarget(FX.R);rn.clear();rn.render(scene,v);rn.shadowMap.autoUpdate=sh;FX.flat.forEach((m,i)=>m.visible=vis[i]);FX.hide?.forEach(o=>o.visible=true);dome.scale.setScalar(1);dome.position.copy(c.position);FX.u.rt.value=FX.R.texture;FX.u.on.value=1}
// lamps close to the camera light the street and the air
function fxLamps(){const a=Math.max(night,WX.dim*.75);FX.lc.w=a*5.2;FX.em.x=1+a*1.5;if(a<.02)return;const x=P.x+Math.sin(P.foot?yawT:P.h)*14,z=P.z+Math.cos(P.foot?yawT:P.h)*14;if(T-(FX.lt||-9)>.25||T<FX.lt){FX.lt=T;const i=Math.floor(x/CS)+2000,j=Math.floor(z/CS)+2000,L=[];for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const[lx,lz,h,y=0]of W.bins.get(key(a,b))?.lamp||[]){const d=Math.hypot(lx-x,lz-z);if(d<130)L.push([d,lx+Math.sin(h)*1.9,y+7,lz+Math.cos(h)*1.9])}FX.ll=L.sort((a,b)=>a[0]-b[0]).slice(0,8)}
  FX.lp.fill(0);FX.ll?.forEach((l,i)=>{FX.lp.set([l[1],l[2],l[3],clamp((130-Math.hypot(l[1]-x,l[3]-z))/40,0,1)],i*4)})}
const GR=[// lift, gamma, gain, saturation, contrast
 {li:[.004,.006,.012],ga:[1.02,1.02,1.01],gn:[1.025,1.005,.975],st:1.10,ct:.26},  // day
 {li:[.016,.004,.026],ga:[1.03,1.0,.99],gn:[1.075,1.0,.925],st:1.16,ct:.30},     // golden hour
 {li:[.004,.010,.030],ga:[1.06,1.05,1.07],gn:[1.03,1.0,1.02],st:1.12,ct:.22},    // night
 {li:[.004,.010,.016],ga:[1.02,1.02,1.03],gn:[.975,1.0,1.03],st:1.04,ct:.22}];   // rain, cloud and snow
function fxGrade(){const u=FX.m.out.uniforms,h=tod,gold=clamp(1-Math.abs(h-17.7)/1.5,0,1)+clamp(1-Math.abs(h-6.7)/1.1,0,1),g=clamp(WX.g.value,0,1),w=[0,0,night,0];w[1]=Math.min(1,gold)*(1-night)*(1-g*.8);w[3]=g*(1-night*.5)*(1-w[1]);w[2]*=1-w[3];w[0]=Math.max(0,1-w[1]-w[2]-w[3]);const s=w[0]+w[1]+w[2]+w[3];
  for(const k of['li','ga','gn'])u[k].value.set(...[0,1,2].map(i=>w.reduce((a,q,j)=>a+q*GR[j][k][i],0)/s));u.st.value=w.reduce((a,q,j)=>a+q*GR[j].st,0)/s-.05;u.ct.value=w.reduce((a,q,j)=>a+q*GR[j].ct,0)/s;u.ex.value=1.12*(1+.26*night);u.vg.value=.16+.16*night;u.as.value=cam.aspect;u.bk.value=.085+.07*Math.max(night,WX.dim)+.03*w[1];FX.m.pre.uniforms.th.value=lerp(1.15,.72,Math.max(night,WX.dim));FX.gold=w[1]}
function draw(){if(SMALL){rn.shadowMap.autoUpdate=false;if((draw.k=(draw.k|0)+1)%2)rn.shadowMap.needsUpdate=true}if(!FX.on)return rn.render(scene,cam);if(!FX.m){fxInit();if(!FX.on)return draw()}FX.n++;fxSize();fxLamps();fxGrade();const M_=FX.m,ts=(m,t)=>m.uniforms.p?.value.set(1/t.width,1/t.height);const tm=rn.toneMapping;
  fxReflect();rn.setRenderTarget(FX.A);rn.render(scene,cam);const au=rn.shadowMap.autoUpdate;rn.shadowMap.autoUpdate=false;
  const o=M_.out.uniforms;o.vk.value=0;o.vl.value=FX.black;
  if(FX.tier){const u=M_.vol.uniforms,k=1-night,ld=sun.position,sm=sun.shadow.map;u.tD.value=FX.A.depthTexture;u.ip.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert();u.cp.value.copy(cam.position);u.sd.value.copy(dome.material.uniforms.d.value);u.sc.value.set(sun.color.r,sun.color.g,sun.color.b).multiplyScalar(sun.intensity);u.sm.value=sm?sm.texture:FX.black;u.so.value=sm&&rn.shadowMap.enabled?1:0;u.sM.value.copy(sun.shadow.matrix);u.dn.value=(.0014+.0027*FX.gold)*(k*.94+.06+night*.15)*(1-.75*WX.g.value);u.tm.value=T;u.ha.value.setScalar(0);
    const a=Math.max(night,WX.dim*.8);u.hi.value=P.foot||!started?0:a*.05*(1+.8*WX.rain);u.hp.value.copy(head.position);u.hd.value.copy(head.target.position).sub(head.position);u.hd.value.y-=1.2;u.hd.value.normalize();
    fxQuad(M_.vol,FX.V[0]);for(let i=0;i<2;i++){M_.blur.uniforms.t.value=FX.V[0].texture;M_.blur.uniforms.d.value.set((1+i)/FX.V[0].width,0);fxQuad(M_.blur,FX.V[1]);M_.blur.uniforms.t.value=FX.V[1].texture;M_.blur.uniforms.d.value.set(0,(1+i)/FX.V[0].height);fxQuad(M_.blur,FX.V[0])}o.vk.value=1;o.vl.value=FX.V[0].texture}
  M_.pre.uniforms.t.value=FX.A.texture;ts(M_.pre,FX.A);fxQuad(M_.pre,FX.D[0]);const n=FX.D.length;for(let i=1;i<n;i++){M_.down.uniforms.t.value=FX.D[i-1].texture;ts(M_.down,FX.D[i-1]);fxQuad(M_.down,FX.D[i])}
  let c=FX.D[n-1];for(let i=n-2;i>=0;i--){const u=M_.up.uniforms;u.t.value=c.texture;u.b.value=FX.D[i].texture;ts(M_.up,c);u.k.value=.92;fxQuad(M_.up,FX.U[i]);c=FX.U[i]}
  o.t.value=FX.A.texture;o.b.value=c.texture;fxQuad(M_.out,null);rn.shadowMap.autoUpdate=au;rn.setRenderTarget(null)}
// drop one step of finish when a device cannot keep up; true if there was a step to drop
function fxEase(){if(!FX.on||!FX.tier)return false;FX.tier--;try{localStorage.setItem('vellore-ease',FX.tier)}catch(e){}if(typeof SC_!='undefined')SC_.fit();return true}
