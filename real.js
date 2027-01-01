// High graphics: real surface textures, painted building fronts, grown trees, softer light and haze.
// Tree shapes were grown with EZ-Tree by Daniel Greenheck (MIT); the surfaces were made for this game.
const TREES=[{"b":[0,4644],"l":[65016,4692]},{"b":[130704,5436],"l":[206808,4764]},{"b":[273504,1296],"l":[291648,1176]},{"b":[308112,540],"l":[315672,1224]},{"b":[332808,540],"l":[340368,1224]}];
const RL={on:true,T:{},u:{sd:{value:new THREE.Vector3(0,1,0)},sc:{value:new THREE.Color()},st:{value:new THREE.Color()},sh:{value:new THREE.Color()},lm:{value:0}},buf:null};
// Three levels: low, high and ultra. Everyone begins on high, and only the player's own choice is remembered.
// Closing the game is not a crash: only when the browser kills the page and it comes straight back, twice within ten minutes,
// does it open one level lower, and just until it has run well for two minutes.
const SMALL=matchMedia('(pointer:coarse)').matches;
const LV=(()=>{const L=['low','high','ultra'],g=k=>{try{return localStorage.getItem(k)}catch(e){return null}},p=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}},mem=/^vp:(\w+)/.exec(window.name||''),now=Date.now();
  p('vellore-level');p('vellore-gfx');
  const pick=g('vellore-pick')||mem?.[1]||null;let n=L.indexOf(pick);if(n<0)n=1;if(/low/.test(location.hash))n=0;
  const q={pick:L.includes(pick)?pick:null,weak:false,set(v){p('vellore-pick',v);p('vellore-ease');p('vellore-run');p('vellore-falls');try{window.name='vp:'+v}catch(e){}}};
  let[falls,when]=(g('vellore-falls')||'0,0').split(',').map(Number);if(!(now-when<6e5))falls=0;
  const run=+g('vellore-run');if(run&&now-run<2e4){falls++;p('vellore-falls',falls+','+now)}
  const down=falls>>1;if(down){q.fell=true;if(down>n)q.weak=true;n=Math.max(0,n-down)}
  q.n=n;q.name=['Low','High','Ultra'][n];q.next=L[(n+1)%3];q.under=L[Math.max(0,n-1)];q.id=L[n];
  const mark=()=>p('vellore-run',document.hidden?null:Date.now());mark();setInterval(mark,3000);setTimeout(()=>p('vellore-falls'),12e4);document.addEventListener('visibilitychange',mark);addEventListener('pagehide',()=>p('vellore-run'));addEventListener('pageshow',mark);return q})();
RL.on=LV.n>0;
function halve(i){const c=document.createElement('canvas');c.width=Math.max(1,i.width>>1);c.height=Math.max(1,i.height>>1);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return c}
// Once the city is built: smaller sign pictures on phones, and the page lets go of each shape and picture as soon as the graphics chip has it
function lean(){const pics=new Map(),gone=function(){this.array=null},seen=new Set();
  const pic=t=>{if(!t?.isCanvasTexture||seen.has(t))return;seen.add(t);const c=t.image;if(!c?.getContext||t.version>1)return;if(SMALL&&Math.max(c.width,c.height)>=1024&&c.width*c.height<4e6){let h=pics.get(c);if(!h){h=halve(c);pics.set(c,h)}t.image=h;t.wasBig=c}
    t.onUpdate=()=>{t.onUpdate=null;const i=t.image;queueMicrotask(()=>{t.image={width:i.width,height:i.height}})}};
  scene.traverse(o=>{for(const m of[].concat(o.material||[])){for(const k in m)if(m[k]?.isTexture)pic(m[k])}
    if(o.isMesh&&!o.isInstancedMesh&&o.parent==scene)letGo(o.geometry,gone)});
  for(const c of pics.keys())c.width=c.height=0;for(const t of seen)delete t.wasBig}
function letGo(g,f=function(){this.array=null}){if(!g?.attributes.normal?.isInterleavedBufferAttribute||g.let)return;g.let=1;g.boundingSphere||g.computeBoundingSphere();for(const k in g.attributes){const a=g.attributes[k];(a.isInterleavedBufferAttribute?a.data:a).onUpload(f)}g.index?.onUpload(f)}
async function loadReal(){if(!RL.on)return;const L=new THREE.TextureLoader(),q=(n,f,o={})=>L.loadAsync('tex/'+f).then(t=>{t.wrapS=t.wrapT=o.clamp?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.flipY=!!o.flip;if(SMALL&&t.image.width>1024)t.image=halve(t.image);t.anisotropy=SMALL?2:o.an||4;if(o.srgb)t.colorSpace=THREE.SRGBColorSpace;RL.T[n]=t});
  try{await Promise.all([q('road','road.jpg',{an:8}),q('dirt','dirt.jpg',{an:8}),q('grass','grass.jpg',{an:8}),q('pave','pave.jpg',{an:8}),q('plas','plaster.jpg'),q('stone','stone.jpg'),q('wc','wall_c.jpg',{flip:1,srgb:1,an:8}),q('wm','wall_m.jpg',{flip:1}),q('wn','wall_n.jpg',{flip:1}),q('leaf','leaf.webp',{flip:1,srgb:1,clamp:1}),q('bark','bark.jpg',{flip:1,srgb:1}),q('far','trees.webp',{flip:1,srgb:1,clamp:1}),fetch('tex/trees.json').then(r=>r.ok?r.json():Promise.reject(r.status)).then(t=>{const s=atob(t),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);RL.buf=b.buffer})])}catch(e){console.warn('High graphics files did not load',e);RL.on=false}}
// what each kind of surface does with its texture. Runs just before the weather, so rain and snow lie on top
const SURF={
 // open ground: earth and grit, with dry grass creeping in; lawns where the map says so
 ground:['sDirt','sGrass',`
  float gr=smoothstep(.0,.05,vColor.g-vColor.r),m1=wxn(vWx.xz*.021),m2=wxn(vWx.xz*.11+9.),gm=max(gr,smoothstep(.55,.74,m1*.62+m2*.38)*.8*step(.06,vColor.r));
  vec2 g1=vWx.xz/3.,g2=mat2(.8,.6,-.6,.8)*vWx.xz/7.3;vec3 d=mix(texture2D(sDirt,g1).xyz,texture2D(sDirt,g2).xyz,.45);vec2 g3=mat2(.6,-.8,.8,.6)*vWx.xz/5.1;vec3 g=mix(texture2D(sGrass,vWx.xz/2.4).xyz,texture2D(sGrass,g3).xyz,.4);
  gm*=smoothstep(.25,.6,g.b+gm*.35);vec3 e=mix(d,g,gm);vec3 dry=mix(vec3(.30,.27,.10),vec3(.19,.235,.065),m2);
  diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(.62,.60,.58),vec3(.86,.87,.90),m1),mix(dry,mix(diffuseColor.rgb*vec3(.78,.60,.50),vec3(.27,.25,.085),smoothstep(.42,.75,m1*.7+m2*.3)*.62),gr),gm)*(.25+1.5*e.b);
  vec3 N=normalize(vec3((e.x-.5)*1.5,1.,(e.y-.5)*1.5));normal=normalize((viewMatrix*vec4(N,0.)).xyz);vec3 o_=mix(orm_(1,g1),orm_(2,vWx.xz/2.4),gm);gAo=o_.g;gRf=o_.r;gF0=.03;`],
 // tarmac: stones, patches, worn wheel tracks, dust along the edges
 road:['sRoad','sDirt',`
  vec2 g1=vWx.xz/4.;float m1=wxn(vWx.xz*.07),m2=wxn(vWx.xz*.55+4.),ax=abs(vS.x*2.-1.),df=smoothstep(130.,30.,vViewPosition.z);if(vColor.r>.125&&ax+(wxn(vWx.xz*1.15)-.5)*.17+(wxn(vWx.xz*.31+7.)-.5)*.09>.95)discard;vec3 a=texture2D(sRoad,g1).xyz,b=texture2D(sRoad,mat2(.8,.6,-.6,.8)*vWx.xz/9.7).xyz,e=mix(a,b,.3+.3*m1);float pv=step(vColor.r,.125);e=mix(e,texture2D(sRoad,g1,7.).xyz+(texture2D(sRoad,vWx.xz/1.7).xyz-texture2D(sRoad,vWx.xz/1.7,7.).xyz)*.35,pv*.88);
  float wh=exp(-pow((ax-.46)*6.5,2.)),dust=smoothstep(.72,1.02,ax+(m2-.5)*.34)*mix(1.,.16,pv);float patchy=smoothstep(.60,.615,wxn(floor(vWx.xz*vec2(.16,.11)+m2*.05)*3.7))*.0;
  vec3 k=vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(1.12,1.13,1.2)*(-.12+2.75*e.b)*mix(.84+.42*m1,.80+.12*m1,pv)*(1.-.12*wh);k=mix(k,vec3(.235,.175,.115)*(.4+1.2*texture2D(sDirt,vWx.xz/3.).b),dust*.6*step(.001,ax));diffuseColor.rgb=k;
  vec3 N=normalize(vec3((e.x-.5)*1.7,1.,(e.y-.5)*1.7));normal=normalize((viewMatrix*vec4(N,0.)).xyz);
  vec3 o_=mix(orm_(0,g1),orm_(0,vWx.xz/9.7),.3);gAo=o_.g;gRf=mix(clamp(o_.r-.17*wh-.10*pv,.3,1.),.95,dust);gF0=.045;`],
 // brick footpaths
 pave:['sPave','sDirt',`
  float m1=wxn(vWx.xz*.09),m2=wxn(vWx.xz*.7);vec3 e=texture2D(sPave,vWx.xz/2.).xyz;float dust=smoothstep(.52,.86,m1*.7+m2*.3);vec3 k=mix(vec3(.30,.155,.105),vec3(.27,.235,.20),smoothstep(.35,.6,wxn(vWx.xz*.012)));
  k*=(.2+1.7*e.b);k=mix(k,vec3(.31,.235,.155)*(.4+1.2*texture2D(sDirt,vWx.xz/3.).b),dust*.75);diffuseColor.rgb=k;
  vec3 N=normalize(vec3((e.x-.5)*1.3,1.,(e.y-.5)*1.3));normal=normalize((viewMatrix*vec4(N,0.)).xyz);vec3 o_=orm_(3,vWx.xz/2.);gAo=o_.g;gRf=mix(o_.r,.95,dust);gF0=.04;`],
 // buildings: painted fronts with real windows, plastered sides, stained roofs, tiled slopes
 wall:['sPlas','sWc','sWm','sWn',`
  vec3 N=wn_();float up=N.y,ver=step(abs(up),.5);gF0=.04;vec2 tg=normalize(vec2(-N.z,N.x)+1e-5);float m1=wxn(vWx.xz*.23+vWx.y*.2);
  bool fr=ver>.5&&(abs(dFdx(vS.x))+abs(dFdy(vS.x))+abs(dFdx(vS.y))+abs(dFdy(vS.y)))>1e-7;
  if(ver>.5){vec2 q=vec2(dot(vWx.xz,tg),vWx.y);vec3 e=texture2D(sPlas,q/3.1).xyz,o_=orm_(4,q/3.1);float gl=0.;gRf=o_.r;gAo=o_.g*mix(.55,1.,smoothstep(0.,.9,vWx.y));
   if(fr){vec4 c=texture2D(sWc,vS);vec3 k=texture2D(sWm,vS).xyz,n=texture2D(sWn,vS).xyz-.5;vec3 pt=pow(vColor,vec3(1.12));diffuseColor.rgb=mix(c.rgb,c.rgb*pt*1.12,k.r);gl=smoothstep(.5,.9,k.b);n*=1.-.9*gl;N=normalize(N+vec3(tg.x,0.,tg.y)*n.x*2.2-vec3(0.,1.,0.)*n.y*2.2);totalEmissiveRadiance=emissive*k.g*c.rgb*vec3(4.2,3.1,1.7);}
   else{diffuseColor.rgb*=(.32+1.3*e.b);N=normalize(N+vec3(tg.x,0.,tg.y)*(e.x-.5)*.8-vec3(0.,1.,0.)*(e.y-.5)*.8);totalEmissiveRadiance*=0.;}
   float y=vWx.y;diffuseColor.rgb*=mix(vec3(.60,.53,.45),vec3(1.),smoothstep(-.1,1.1+m1*.9,y)*(1.-gl)+gl);diffuseColor.rgb*=.90+.2*wxn(q*.35);
   if(gl>0.){vec3 V=normalize(vWx-cameraPosition),R=reflect(V,N);float f=.10+.75*pow(1.-max(dot(-V,N),0.),4.);vec3 sk=mix(uSh,uSt,clamp(R.y*1.6,0.,1.))*mix(.25,1.,smoothstep(-.22,.14,R.y));totalEmissiveRadiance+=gl*sk*f*.9;gRf=mix(gRf,.09,gl);gF0=mix(gF0,.08,gl);}
  }else{vec3 e=texture2D(sPlas,vWx.xz/2.7).xyz,o_=orm_(4,vWx.xz/2.7);gRf=o_.r;gAo=o_.g;totalEmissiveRadiance*=0.;
   if(up<.955){gRf=.58;float t=dot(vWx.xz,tg)*3.1,r=vWx.y*4.6,w=abs(sin(t*3.1416)),st=fract(r);diffuseColor.rgb*=(.5+.62*w)*(.62+.45*st)*(.75+.5*wxh(floor(vec2(t,r))));N=normalize(N+vec3(tg.x,0.,tg.y)*cos(t*3.1416)*sign(sin(t*3.1416))*.45);}
   else{float d=wxn(vWx.xz*.34);diffuseColor.rgb*=(.42+.95*e.b)*mix(vec3(.66,.63,.58),vec3(1.04,1.,.94),d);N=normalize(N+vec3(e.x-.5,0.,e.y-.5)*.7);}}
  normal=normalize((viewMatrix*vec4(N,0.)).xyz);`],
 stone:['sStone',`
  vec3 N=wn_();vec2 tg=normalize(vec2(-N.z,N.x)+1e-5);vec2 q=abs(N.y)>.5?vWx.xz:vec2(dot(vWx.xz,tg),vWx.y);vec3 e=texture2D(sStone,q/5.).xyz;float m1=wxn(q*.16),m2=wxn(q*vec2(1.3,.12));
  vec3 o_=orm_(5,q/5.);gAo=o_.g;gRf=o_.r;gF0=.04;diffuseColor.rgb=mix(vec3(.30,.255,.20),vec3(.40,.35,.285),m1)*(.12+1.75*e.b);diffuseColor.rgb*=mix(1.,.55+.45*m2,smoothstep(2.,8.5,vWx.y)*step(abs(N.y),.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.115,.045),smoothstep(.62,.8,m1*.6+wxn(q*.9)*.4)*.55*smoothstep(3.,.0,vWx.y));
  if(abs(N.y)<.5)totalEmissiveRadiance=emissive*diffuseColor.rgb*vec3(2.3,1.55,.72)*exp(-vWx.y*.13)*(.45+.55*pow(.5+.5*cos(q.x*.52),1.5));else totalEmissiveRadiance=vec3(0.);
  N=abs(N.y)>.5?normalize(N+vec3(e.x-.5,0.,e.y-.5)*1.4):normalize(N+vec3(tg.x,0.,tg.y)*(e.x-.5)*1.6-vec3(0.,1.,0.)*(e.y-.5)*1.6);normal=normalize((viewMatrix*vec4(N,0.)).xyz);`],
 // still water: the moat and lakes mirror the sky, with small ripples
 lake:['sPlas','sDirt',`
  vec2 p=vWx.xz;float near=smoothstep(170.,8.,vViewPosition.z);vec3 a=texture2D(sDirt,p/5.2+vec2(uTm*.021,uTm*.013)).xyz,b=texture2D(sDirt,mat2(.8,.6,-.6,.8)*p/3.1-vec2(uTm*.017,-uTm*.026)).xyz;vec2 r=(a.xy+b.xy-1.)*(.10+.34*near);
  vec3 N=normalize(vec3(r.x,1.,r.y)),V=normalize(vWx-cameraPosition),R=reflect(V,N);R.y=abs(R.y);float f=.05+.95*pow(1.-max(dot(-V,N),0.),4.2),m=wxn(p*.05);vec3 sk=mix(uSh,uSt,pow(clamp(R.y*1.5,0.,1.),.6));
#ifdef FX_REFL
sk=mix(sk,fxR(r*vec2(.16,.30)*(.35+.65*near)),uRo*.96);f=mix(f,max(f,.30+.7*f),uRo);gF0=.03;gRf=.13;
#endif
  
  diffuseColor.rgb=mix(vec3(.030,.062,.040),vec3(.060,.085,.045),m)*(1.-f);totalEmissiveRadiance+=sk*f*.92+uSc*pow(max(dot(R,uSd),0.),220.)*2.2;normal=normalize((viewMatrix*vec4(N,0.)).xyz);`],
 // paint, glass, chrome and lamps on vehicles: x holds the shine, y marks a lamp
 paint:['sPlas',`
  if(vS.x>.01){float gz=min(vS.x,1.);vec3 N=wn_(),V=normalize(vWx-cameraPosition),R=reflect(V,N);float nv=max(dot(-V,N),0.),f=.045+.8*pow(1.-nv,4.5);vec3 sk=mix(uSh,uSt,clamp(R.y*1.5,0.,1.)),en=mix(uSh*vec3(.26,.24,.22),sk,smoothstep(-.06,.10,R.y));
   totalEmissiveRadiance+=en*(f*gz+.10*gz*gz);gRf=mix(.62,.17,gz)+.10*(wxn(vWx.xz*.7+vWx.y)-.5);gF0=.05;if(vS.x>1.2){gMt=.85;gF0=.6;}diffuseColor.rgb*=1.-.25*gz*f;}else{gRf=.78;gF0=.035;}
  if(vS.y>.5)totalEmissiveRadiance+=vColor*uLm*1.7;`],
 // plain concrete and painted structures
 conc:['sPlas',`
  vec3 N=wn_();vec2 tg=normalize(vec2(-N.z,N.x)+1e-5);bool v=abs(N.y)<.5;vec2 q=v?vec2(dot(vWx.xz,tg),vWx.y):vWx.xz;vec3 e=texture2D(sPlas,q/2.9).xyz,o_=orm_(4,q/2.9);gAo=o_.g;gRf=o_.r;gF0=.04;diffuseColor.rgb*=(.30+1.32*e.b)*(.86+.24*wxn(q*.4));
  if(v)N=normalize(N+vec3(tg.x,0.,tg.y)*(e.x-.5)*.8-vec3(0.,1.,0.)*(e.y-.5)*.8);else N=normalize(N+vec3(e.x-.5,0.,e.y-.5)*.8);normal=normalize((viewMatrix*vec4(N,0.)).xyz);`]};
const S2T={sDirt:'dirt',sGrass:'grass',sRoad:'road',sPave:'pave',sPlas:'plas',sWc:'wc',sWm:'wm',sWn:'wn',sStone:'stone'};
// swap a plain material for a textured one, keeping its other settings
function surf(m,kind){if(!RL.on)return m;const c=m.clone(),d=SURF[kind],g=d[d.length-1],n=d.slice(0,-1);c.map=null;c.emissiveMap=null;c.onBeforeCompile=s=>{for(const k of n)s.uniforms[k]={value:RL.T[S2T[k]]};s.uniforms.uSd=RL.u.sd;s.uniforms.uSc=RL.u.sc;s.uniforms.uSt=RL.u.st;s.uniforms.uSh=RL.u.sh;s.uniforms.uTm=WX.tm;s.uniforms.uLm=RL.u.lm;const F_=FX.on;if(F_){s.uniforms.uOrm=FX.u.orm;s.uniforms.uRt=FX.u.rt;s.uniforms.uRm=FX.u.rm;s.uniforms.uRo=FX.u.on}const mir=F_&&/ground|road|pave|lake/.test(kind);
    s.vertexShader='varying vec2 vS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=uv;');
    s.fragmentShader=(mir?'#define FX_REFL\n':'')+(F_?FXG.orm:'#define orm_(l,u) vec3(.8,1.,.5)\n')+(FX.lam?'':'float gRf=.85,gMt=0.,gAo=1.,gF0=0.;\n')+'varying vec2 vS;uniform sampler2D '+n.join(',')+';uniform vec3 uSd,uSc,uSt,uSh;uniform float uTm,uLm;\n'+s.fragmentShader.replace('void main() {',(mir?FXG.refl:'')+'void main() {').replace('#ifndef WX_LAKE',(kind=='wall'||kind=='stone'||kind=='conc'||kind=='paint'?'#define wn_() normalize((vec4(normal,0.)*viewMatrix).xyz)\n':'')+(kind=='paint'?'':'#define WX_ROAD '+(kind=='road'?'1.':'0.'))+'\n{'+g+'}\n#ifndef WX_LAKE')};
  c.customProgramCacheKey=()=>'surf-'+kind;return c}
// haze glows towards the sun, and distance softens gradually
if(RL.on){const L=THREE.ShaderLib.lambert;L.uniforms.uSd2=RL.u.sd;L.uniforms.uSc2={value:{r:0,g:0,b:0}};RL.hz=L.uniforms.uSc2;
  L.fragmentShader='uniform vec3 uSd2,uSc2;\n'+L.fragmentShader.replace('#include <fog_fragment>',`#ifdef USE_FOG
   {float ff=smoothstep(fogNear*.25,fogFar,vFogDepth);ff=1.-(1.-ff)*exp(-vFogDepth*.0009);vec3 vd=normalize(vWx-cameraPosition);float g=pow(max(dot(vd,uSd2),0.),5.);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+uSc2*g,clamp(ff,0.,1.));}
   #endif`)}
function realMaterials(){if(!RL.on)return;rn.toneMapping=THREE.ACESFilmicToneMapping;rn.toneMappingExposure=1.12;rn.shadowMap.type=SMALL?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;if(SMALL)sun.shadow.mapSize.set(1024,1024);else sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=1.6;
  M.ground=surf(M.flat,'ground');M.road=surf(M.flat,'road');M.pave=surf(M.flat,'pave');M.water=surf(M.water,'lake');M.wall=surf(M.wall,'wall');M.stone=surf(M.stone,'stone');M.conc=surf(M.plain,'conc');M.plain=surf(M.plain,'paint');M.inst=surf(M.inst,'paint');M.line.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#ifndef WX_LAKE','diffuseColor.rgb*=.92+.12*wxn(vWx.xz*1.3);\n#define WX_ROAD 1.\n#ifndef WX_LAKE')};initTrees()}
// sky() hands over the light each frame
function realSky(u,d){if(!RL.on)return;RL.u.sd.value.copy(d);const k=1-night;RL.u.sc.value.copy(u.s.value).multiplyScalar(sun.intensity*.3*k);RL.u.st.value.copy(u.t.value);RL.u.sh.value.copy(u.h.value);RL.u.lm.value=.12+1.9*Math.max(night,WX.dim);const h=RL.hz.value,g=Math.min(1,sun.intensity/3)*k;h.r=.30*g;h.g=.17*g;h.b=.04*g;hemi.intensity*=.86;sun.intensity*=1.22}
// ---- trees: detailed ones close by, flat pictures of the same trees further off
const TK=[{w:1.08,h:[7.5,10.5]},{w:1.34,h:[8,11]},{w:1.27,h:[2,3.4]},{w:.72,h:[9,13]},{w:.72,h:[8,12]}],TR_={R:{value:[0,0,0,0,0]},goal:[0,0,0,0,0],at:{value:new THREE.Vector2()},near:[],far:null,k:'',x:1e9,z:1e9};
function treeGeo(buf,m){const g=new THREE.BufferGeometry(),[o,n]=m,v=new DataView(buf,o,n*14),p=new Float32Array(n*3),nn=new Float32Array(n*3),c=new Float32Array(n*3),u=new Float32Array(n*2);for(let i=0;i<n;i++){const q=i*14;for(let k=0;k<3;k++){p[i*3+k]=v.getInt16(q+k*2,true)/16000;nn[i*3+k]=v.getInt8(q+6+k)/127;c[i*3+k]=v.getUint8(q+9)/220}u[i*2]=v.getInt16(q+10,true)/3000;u[i*2+1]=v.getInt16(q+12,true)/3000}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g}
// a tree dissolves from its picture into the real one over some metres; the two share out the pixels between them
const TRB=SMALL?11:16,TRN='fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))';
function treeMix(s,k){s.uniforms.uR=TR_.R;s.uniforms.uAt=TR_.at;s.vertexShader='uniform float uR[5];uniform vec2 uAt;varying float vTr;\n'+s.vertexShader.replace('#include <begin_vertex>','vTr=clamp((uR['+(k<0?'int(cell+.5)':k)+']-distance(instanceMatrix[3].xz,uAt))/'+TRB.toFixed(1)+',0.,1.);\n#include <begin_vertex>'+(k<0?'\nif(vTr>=1.)transformed*=0.;':''));
  s.fragmentShader='varying float vTr;\n'+s.fragmentShader.replace('void main() {','void main() {\nif('+TRN+(k<0?'<':'>=')+'vTr)discard;')}
function initTrees(){const L_=[],B_=[],fm=new THREE.MeshLambertMaterial({map:RL.T.far,side:THREE.DoubleSide,alphaTest:.45});
  const sway='float sw=transformed.y*transformed.y*.020;transformed.x+=sin(uTm*1.3+instanceMatrix[3].x+transformed.y*3.)*sw;transformed.z+=cos(uTm*1.05+instanceMatrix[3].z+transformed.x*4.)*sw;';
  for(let k=0;k<5;k++){const lm=L_[k]=new THREE.MeshLambertMaterial({map:RL.T.leaf,vertexColors:true,side:THREE.DoubleSide,alphaTest:.42}),bm=B_[k]=new THREE.MeshLambertMaterial({map:RL.T.bark,vertexColors:true,color:0xd8cbb8});lm.customProgramCacheKey=()=>'leaf'+k;bm.customProgramCacheKey=()=>'bark'+k;
  lm.onBeforeCompile=s=>{s.uniforms.uTm=WX.tm;s.uniforms.uSd=RL.u.sd;s.uniforms.uSc=RL.u.sc;s.vertexShader='uniform float uTm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+sway);s.fragmentShader='uniform vec3 uSd,uSc;\n'+s.fragmentShader.replace('#ifndef WX_LAKE',`normal=normalize(vNormal);{vec3 sv=(viewMatrix*vec4(uSd,0.)).xyz;totalEmissiveRadiance+=diffuseColor.rgb*uSc*(.10+.55*pow(max(dot(normalize(vViewPosition),-sv),0.),2.));}\n#ifndef WX_LAKE`);treeMix(s,k)};
  bm.onBeforeCompile=s=>{s.uniforms.uTm=WX.tm;s.vertexShader='uniform float uTm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+sway);treeMix(s,k)}}
  fm.onBeforeCompile=s=>{s.uniforms.uSd=RL.u.sd;s.uniforms.uSc=RL.u.sc;s.vertexShader='attribute float cell;varying vec3 vR;varying float vX;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2((uv.x+cell)/5.,uv.y);').replace('#include <begin_vertex>','vec3 tc=cameraPosition-instanceMatrix[3].xyz;tc.y=0.;tc=normalize(tc);vR=vec3(tc.z,0.,-tc.x);vX=position.x;vec3 transformed=vR*position.x+vec3(0.,position.y,0.);');
    s.fragmentShader='uniform vec3 uSd,uSc;varying vec3 vR;varying float vX;\n'+s.fragmentShader.replace('#ifndef WX_LAKE',`{vec3 f=vec3(-vR.z,0.,vR.x);normal=normalize((viewMatrix*vec4(vR*vX*1.7+f*.55+vec3(0.,.55,0.),0.)).xyz);totalEmissiveRadiance+=diffuseColor.rgb*uSc*.10;}\n#ifndef WX_LAKE`)};{const o=fm.onBeforeCompile;fm.onBeforeCompile=s=>{treeMix(s,-1);o(s)};fm.customProgramCacheKey=()=>'treefar'}
  TREES.forEach((t,k)=>{const cap=(k==2?60:k<2?46:34)*(SMALL?.5:1)|0,A=new THREE.InstancedMesh(treeGeo(RL.buf,t.b),B_[k],cap),B=new THREE.InstancedMesh(treeGeo(RL.buf,t.l),L_[k],cap);for(const m of[A,B]){m.castShadow=k!=2;m.receiveShadow=true;m.frustumCulled=false;m.count=0;for(let i=0;i<cap;i++)m.setColorAt(i,new THREE.Color(1,1,1));scene.add(m)}TR_.near.push([A,B,cap])});
  const g=new THREE.PlaneGeometry(1.5,1.5);g.translate(0,.75-.02,0);const N=6000;TR_.cell=new THREE.InstancedBufferAttribute(new Float32Array(N),1);g.setAttribute('cell',TR_.cell);const f=TR_.far=new THREE.InstancedMesh(g,fm,N);f.count=0;f.frustumCulled=false;f.setColorAt(0,new THREE.Color(1,1,1));scene.add(f)}
const TO=new THREE.Object3D(),TC=new THREE.Color();
function plantTree(ch,x,z,G){const y=HH(x,z)-.1;let k,s=rnd();if(y>4){if(rnd()<.35){const q=.7+rnd()*1.1;G.blob(x,y+.1,z,1.1*q,1.2*q,'#8f8272');return}k=2}else k=rnd()<.30?3+(rnd()*2|0):rnd()<.42?1:rnd()<.8?0:2;let h=lerp(TK[k].h[0],TK[k].h[1],s);{ // keep crowns clear of the traffic
   const e=nearRoad(x,z);if(e&&k<2){const room=e.d-e.e.w/2+2.2;h=Math.min(h,Math.max(5.2,room/TK[k].w*2.1))}}ch.tr.push([x,y,z,h,rnd()*TAU,k,.82+rnd()*.34,rnd()])}
function treesStep(){if(!RL.on||!TR_.far)return;const cx=P.x,cz=P.z,k=W.chunks.size+'|'+chunks.k,R=TR_.R.value;TR_.at.value.set(cx,cz);for(let i=0;i<5;i++)R[i]+=clamp(TR_.goal[i]-R[i],-.5,.3);if(k==TR_.k&&Math.hypot(cx-TR_.x,cz-TR_.z)<7)return;const jump=Math.hypot(cx-TR_.x,cz-TR_.z)>60;TR_.k=k;TR_.x=cx;TR_.z=cz;const near=TREES.map(()=>[]),f=TR_.far;let n=0;
  const put=(m,i,t,yaw)=>{TO.position.set(t[0],t[1],t[2]);TO.rotation.y=yaw?t[4]:0;TO.scale.setScalar(t[3]);TO.updateMatrix();m.setMatrixAt(i,TO.matrix)},tint=t=>TC.setRGB(t[6]*(1+.16*t[7]),t[6],t[6]*(.92-.2*t[7]));
  const base=k=>(k==2?50:90)*(SMALL?.68:1),far=t=>{if(n<6000){put(f,n,t);f.setColorAt(n,tint(t));TR_.cell.array[n++]=t[5]}};
  for(const c of W.chunks.values()){if(!c.tr)continue;for(const t of c.tr){const d=Math.hypot(t[0]-cx,t[2]-cz);if(d<base(t[5])+9)near[t[5]].push([d,t]);else far(t)}}
  near.forEach((l,k)=>{const[A,B,cap]=TR_.near[k];l.sort((a,b)=>a[0]-b[0]);let D=base(k)+9;if(l.length>cap){D=l[cap][0];for(const q of l.splice(cap))far(q[1])}TR_.goal[k]=Math.min(base(k),D-10);R[k]=jump?TR_.goal[k]:Math.min(R[k],D-7.2);{const a=Math.min(R[k],TR_.goal[k])-TRB-8;for(const q of l)if(q[0]>a)far(q[1])}l.forEach(([,t],i)=>{put(A,i,t,1);put(B,i,t,1);B.setColorAt(i,tint(t))});for(const m of[A,B]){m.count=l.length;m.instanceMatrix.needsUpdate=true}B.instanceColor.needsUpdate=true});
  f.count=n;f.instanceMatrix.needsUpdate=f.instanceColor.needsUpdate=TR_.cell.needsUpdate=true}
