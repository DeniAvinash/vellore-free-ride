// Weather: clear, gloomy, rain or snow. One button cycles through them and everything eases from one to the next.
const WX={k:0,g:{value:0},tm:{value:0},rain:0,snow:0,cover:0,puddle:0,dim:0,grip:1,brake:1,fl:0,nt:9,shade:1,
  u:{value:{x:0,y:0,z:0,w:0}}, // x wet ground, y snow on the ground
  noise:'float wxh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float wxn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wxh(i),wxh(i+vec2(1.,0.)),f.x),mix(wxh(i+vec2(0.,1.)),wxh(i+1.),f.x),f.y);}\n'};
const WXN=[['Clear','தெளிவான வானம்','<circle cx="12" cy="12" r="4.200"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700"/>'],
  ['Gloomy','மேகமூட்டம்','<path d="M7 18.500a4 4 0 0 1-.4-8A5.500 5.500 0 0 1 17.200 9.800a4.400 4.400 0 0 1 .3 8.700z"/>'],
  ['Rain','மழை','<path d="M7 14.500a4 4 0 0 1-.4-8A5.500 5.500 0 0 1 17.200 5.800a4.400 4.400 0 0 1 .3 8.700zM8 17.500l-1 3M12.500 17.500l-1 3M17 17.500l-1 3"/>'],
  ['Snow','பனிப்பொழிவு','<path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200 3.800 16.800M9.500 4 12 6.300 14.500 4M9.500 20l2.500-2.300 2.500 2.300"/>']];
// every lit surface that faces the sky gets wet, or gathers snow
{const L=THREE.ShaderLib.lambert;L.uniforms.wx=WX.u;L.vertexShader='varying vec3 vWx;\n'+L.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvec4 wxp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwxp=instanceMatrix*wxp;\n#endif\nvWx=(modelMatrix*wxp).xyz;');
 L.fragmentShader='varying vec3 vWx;uniform vec4 wx;\n'+WX.noise+L.fragmentShader.replace('#include <lights_lambert_fragment>',`
#ifndef WX_LAKE
if(wx.x+wx.y>.004){float up=dot(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)),lum=dot(diffuseColor.rgb,vec3(.3,.6,.1)),fr=1.-smoothstep(60.,260.,vViewPosition.z);
 float n=wxn(vWx.xz*.21)*.62+wxn(vWx.xz*.9)*.38*fr+.19*(1.-fr),road=
#ifdef WX_ROAD
WX_ROAD
#else
(1.-smoothstep(.085,.17,lum))
#endif
*step(.9,up);
 float flatUp=smoothstep(.45,.85,up),w=wx.x*flatUp,s=wx.y*smoothstep(.3,.62,up);
#ifdef WX_RIVER
 w*=0.;s*=1.-wet;
#endif
 float pud=smoothstep(.56,.68,n)*road*w*fr;diffuseColor.rgb*=1.-.38*w-.25*pud;
 // roads are driven clear in patches; everything else is covered
 s*=smoothstep(0.,.3,wx.y*1.25-n*.55)*mix(1.,.16+.62*smoothstep(.42,.66,n),road);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.66,.74),s*.95);
#ifdef USE_FOG
 float fz=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);totalEmissiveRadiance+=fogColor*(w*(.05+.33*fz)*(.35+.65*road)+pud*(.12+.4*fz))*(1.-wx.y);
#endif
}
#endif
#include <lights_lambert_fragment>`)}
// clouds take over the sky colours and soften the sun
const WXS=[null,['#76848e','#a9b4b9',.3,.86],['#56636c','#87949b',.12,.72],['#9aa7b4','#ccd6de',.42,.95]],wxC=new THREE.Color(),wxA=[new THREE.Color(),new THREE.Color()],wxR={c:wxC,s:0,h:0};let wxMix=[0,0,0,0];
function wxSky(u,s,h){wxC.copy(u.s.value);let g=0,ks=1,kh=1;const T_=wxA[0].setRGB(0,0,0),H_=wxA[1].setRGB(0,0,0);for(let i=1;i<4;i++){const m=wxMix[i];if(m<.001)continue;g+=m;ks+=m*(WXS[i][2]-1);kh+=m*(WXS[i][3]-1);const c=_a.set(WXS[i][0]);T_.r+=c.r*m;T_.g+=c.g*m;T_.b+=c.b*m;_a.set(WXS[i][1]);H_.r+=_a.r*m;H_.g+=_a.g*m;H_.b+=_a.b*m}
  if(g>.001){const day=clamp((s-.5)/2.4,0,1),dk=lerp(.075,1,day);T_.multiplyScalar(dk/g);H_.multiplyScalar(dk/g);if(WX.fl>0){const f=WX.fl*.5;T_.addScalar(f*.5);H_.addScalar(f)}const G=Math.min(1,g)*.96;u.t.value.lerp(T_,G);u.h.value.lerp(H_,G);u.s.value.multiplyScalar(1-G);wxC.lerp(_a.set('#dfe6ec'),g*.85)}
  wxR.s=s*ks;wxR.h=h*kh*(1+WX.fl*1.6);return wxR}
// falling rain and snow live in a box that follows the camera and wraps round
let wxRain=null,wxSnow=null,wxSpl=null,wxUmb=null;
function initWeather(k){let s=k;if(s==null)try{s=+localStorage.getItem('vellore-wx')||0}catch(e){s=0}
  const U={tm:WX.tm,am:{value:0},c:{value:new THREE.Color()},cp:{value:new THREE.Vector3()},px:{value:1},gy:{value:0}},B='vec3 B=vec3(44.,24.,44.);',mk_=(vs,fs,am)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,am:{value:0}},vertexShader:'uniform float tm,am,px,gy;uniform vec3 cp;varying float a;varying vec2 q;'+vs,fragmentShader:'uniform vec3 c;uniform float am;varying float a;varying vec2 q;'+fs});
  const cloud=(n,rep)=>{const p=new Float32Array(n*rep*3),e=new Float32Array(n*rep);for(let i=0;i<n;i++){const v=[Math.random()*44,Math.random()*24,Math.random()*44];for(let r=0;r<rep;r++){p.set(v,(i*rep+r)*3);e[i*rep+r]=rep>1?r:Math.random()}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('e',new THREE.BufferAttribute(e,1));return g};
  const add=(o)=>{o.frustumCulled=false;o.visible=false;o.renderOrder=60;scene.add(o);return o};
  wxRain=add(new THREE.LineSegments(cloud(1500,2),mk_('attribute float e;void main(){'+B+'vec3 v=vec3(1.6,-23.,.9),p=mod(position+v*tm-cp+B*.5,B)-B*.5;float d=length(p.xz);a=smoothstep(1.3,3.,d)*smoothstep(22.,12.,d)*(.35+.65*(1.-e));q=vec2(0.);p+=cp-v*.034*e;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}','void main(){gl_FragColor=vec4(c,a*am);\n#include <colorspace_fragment>\n}')));
  wxSnow=add(new THREE.Points(cloud(2400,1),mk_('attribute float e;void main(){'+B+'vec3 o=vec3(sin(tm*.9+e*40.)*.7,0.,cos(tm*.7+e*60.)*.7),p=mod(position+vec3(.7,-1.5-e*.9,.4)*tm+o-cp+B*.5,B)-B*.5;float d=length(p);a=smoothstep(1.2,2.6,d)*smoothstep(22.,14.,d);q=vec2(0.);gl_Position=projectionMatrix*viewMatrix*vec4(p+cp,1.);gl_PointSize=px*(.045+e*.05)/max(.5,gl_Position.w);}','void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(c,a*am*smoothstep(.5,.2,r));\n#include <colorspace_fragment>\n}')));
  wxSpl=add(new THREE.Points(cloud(420,1),mk_('attribute float e;void main(){float t=tm*1.9+e*17.,l=fract(t),k=floor(t);vec2 z=fract(position.xz/44.+vec2(k*.618,k*.387))*34.;vec2 r=mod(z-cp.xz+17.,34.)-17.;a=(1.-l)*smoothstep(17.,9.,length(r));q=vec2(l,0.);gl_Position=projectionMatrix*viewMatrix*vec4(r.x+cp.x,gy+.05,r.y+cp.z,1.);gl_PointSize=px*(.08+l*.3)/max(.5,gl_Position.w);}','void main(){vec2 p=(gl_PointCoord-.5)*vec2(1.,2.6);float r=length(p);gl_FragColor=vec4(c,a*am*smoothstep(.5,.43,r)*smoothstep(.26,.42,r));\n#include <colorspace_fragment>\n}')));
  // umbrellas for the people out in the rain
  const G=new Geo(),N=9;for(let i=0;i<N;i++){const a=i/N*TAU,b=(i+1)/N*TAU,o=.78;G.tri([0,.34,0],[Math.sin(a)*o,0,Math.cos(a)*o],[Math.sin(b)*o,0,Math.cos(b)*o],[1,1,1])}G.box(0,-.95,0,.03,1.3,.03,[.25,.22,.2]);wxUmb=new THREE.InstancedMesh(G.make(),M.inst,70);wxUmb.frustumCulled=false;wxUmb.castShadow=true;wxUmb.count=0;const cs=['#17181c','#1f2f52','#a51c28','#17181c','#0c6b5a','#d99a12','#6d2a86'];for(let i=0;i<70;i++)wxUmb.setColorAt(i,new THREE.Color(cs[i%cs.length]));scene.add(wxUmb);
  WX.U=U;$('bwx').onclick=()=>{audio();setWx((WX.k+1)%4)};setWx(clamp(s|0,0,3),true)}
function setWx(k,now){WX.k=k;const b=$('bwx');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+WXN[k][2]+'</svg>';b.setAttribute('aria-label','Weather: '+WXN[k][0].toLowerCase());b.title=WXN[k][0];if(now){wxMix=[0,0,0,0];wxMix[k]=1;WX.puddle=k==2?1:0;WX.cover=k==3?1:0}else{try{localStorage.setItem('vellore-wx',k)}catch(e){}say(WXN[k][1],WXN[k][0]+(k==2?': roads are slippery':k==3?' in Vellore! Roads are icy':''),1900);rj.wx=1}WX.nt=6+Math.random()*8}
const calm=matchMedia('(prefers-reduced-motion:reduce)');
function wxStep(dt){const k=WX.k,e=1-Math.exp(-dt*1.1);for(let i=0;i<4;i++){wxMix[i]=lerp(wxMix[i],i==k?1:0,e);if(Math.abs(wxMix[i]-(i==k?1:0))<.002)wxMix[i]=i==k?1:0}
  const[,gl,rn_,sn]=wxMix;WX.g.value=gl+rn_+sn*.8;WX.tm.value=(WX.tm.value+dt)%3000;
  // the ground takes a little longer than the sky
  const to=(v,t,up,dn)=>v<t?Math.min(t,v+dt/up):Math.max(t,v-dt/dn);WX.puddle=to(WX.puddle,k==2?1:0,5,14);WX.cover=to(WX.cover,k==3?1:0,9,7);WX.u.value.x=Math.max(WX.puddle,WX.cover>0&&k!=3?WX.cover*.8:0);WX.u.value.y=WX.cover;WX.u.value.w=WX.rain;
  WX.dim=gl*.12+rn_*.5+sn*.12;WX.grip=1-.45*WX.puddle-.62*WX.cover;WX.brake=1-.25*WX.puddle-.45*WX.cover;WX.grip=Math.max(.36,WX.grip);
  scene.fog.near=140-gl*50-rn_*110-sn*105;scene.fog.far=1150-gl*250-rn_*600-sn*560;
  // dry under a flyover
  const roof=deckH(P.x,P.z)>3&&P.y<1.5?1:0;WX.shade=lerp(WX.shade,roof?.12:1,1-Math.exp(-dt*6));
  WX.fl=Math.max(0,WX.fl-dt*2.6);if(k==2&&started&&!paused){WX.nt-=dt;if(WX.nt<0){WX.nt=16+Math.random()*24;if(!calm.matches)WX.fl=.8;thunder(.8+Math.random()*1.7)}}
  const U=WX.U;if(!U)return;U.cp.value.copy(cam.position);U.px.value=rn.domElement.height*.9;U.gy.value=P.y;U.c.value.copy(scene.fog.color).lerp(_a.set('#ffffff'),.55);const ra=rn_>.5?(rn_-.5)*2:0,sa=sn>.4?(sn-.4)/.6:0;
  wxRain.visible=wxSpl.visible=ra>.01;wxSnow.visible=sa>.01;wxRain.material.uniforms.am.value=ra*.62*WX.shade;wxSpl.material.uniforms.am.value=ra*.6*WX.shade;wxSnow.material.uniforms.am.value=sa*.95*WX.shade;
  let n=0;if(ra>.2)for(let i=0;i<peds.length&&n<70;i++){const a=peds[i];if(a.dead||i%5==2||Math.abs(a.x-P.x)>95||Math.abs(a.z-P.z)>95)continue;_o.position.set(a.x+Math.cos(a.h)*.16,(a.y||0)+1.93*(a.sc||1),a.z-Math.sin(a.h)*.16);_o.rotation.set(.08,a.h,0,'YXZ');_o.scale.setScalar(ra);_o.updateMatrix();wxUmb.setMatrixAt(n++,_o.matrix)}
  _o.scale.setScalar(1);_o.rotation.set(0,0,0,'XYZ');if(n||wxUmb.count){wxUmb.count=n;wxUmb.instanceMatrix.needsUpdate=true}wxSound(ra)}
// ---- rain on the street, thunder, and a soft wind for the snow
let wxr=null,wxw=null;function wxSound(ra){if(!AC)return;const t=AC.currentTime,sn=wxMix[3];if(ra>.01)load('rain');if(!wxr&&BUF.rain){const s=AC.createBufferSource();s.buffer=BUF.rain;s.loop=true;s.loopStart=.05;s.loopEnd=BUF.rain.duration-.1;wxr=AC.createGain();wxr.gain.value=0;s.connect(wxr).connect(SFX);s.start()}
  if(wxr)wxr.gain.setTargetAtTime(paused||!started?0:ra*(P.foot?.5:.4)*(.45+.55*WX.shade)*(radio&&!P.foot?.5:1),t,.3);
  if(!wxw&&sn>.1){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),l=AC.createOscillator(),lg=AC.createGain();s.buffer=hiss();s.loop=true;f.type='bandpass';f.frequency.value=430;f.Q.value=1.4;l.frequency.value=.13;lg.gain.value=190;l.connect(lg).connect(f.frequency);wxw=AC.createGain();wxw.gain.value=0;s.connect(f).connect(wxw).connect(SFX);s.start();l.start()}
  if(wxw)wxw.gain.setTargetAtTime(paused||!started?0:sn*.22*(radio&&!P.foot?.5:1),t,.5)}
function thunder(at){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),v=.5+Math.random()*.5;s.buffer=hiss();s.playbackRate.value=.35;f.type='lowpass';f.frequency.setValueAtTime(620*v,t);f.frequency.exponentialRampToValueAtTime(90,t+3.2);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(1.5*v,t+.07);g.gain.exponentialRampToValueAtTime(.5*v,t+.5);g.gain.exponentialRampToValueAtTime(.9*v,t+.85);g.gain.exponentialRampToValueAtTime(.001,t+4);s.connect(f).connect(g).connect(SFX);s.start(t,0,4.2)}
