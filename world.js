// World: turns map.json (made from OpenStreetMap) into 3D, one 240 m chunk at a time.
const CS=240, TAU=Math.PI*2, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
let seed=1; const srnd=s=>{seed=(s*2654435761)>>>0||1}, rnd=()=>{seed^=seed<<13;seed>>>=0;seed^=seed>>>17;seed^=seed<<5;seed>>>=0;return seed/4294967296};
const pick=a=>a[Math.random()*a.length|0], rpick=a=>a[rnd()*a.length|0];
const cc={}, C=h=>cc[h]||(cc[h]=(c=>[c.r,c.g,c.b])(new THREE.Color(h)));
const dec=p=>{const o=[];let a=0,b=0;for(let i=0;i<p.length;i+=2){a+=p[i];b+=p[i+1];o.push([a/10,b/10])}return o};

// ---- mesh builder: flat-shaded quads with vertex colour
class Geo{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[]}
  tri(a,b,c,k,u){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;
    this.p.push(...a,...b,...c);for(let i=0;i<3;i++){this.n.push(x,y,z);this.c.push(k[0],k[1],k[2])}
    u?this.u.push(...u):this.u.push(.004,.004,.004,.004,.004,.004)}
  quad(a,b,c,d,k,u){this.tri(a,b,c,k,u&&[u[0],u[1],u[2],u[3],u[4],u[5]]);this.tri(a,c,d,k,u&&[u[0],u[1],u[4],u[5],u[6],u[7]])}
  // box with optional taper: tx,tz top scale; ox,oz top offset; r yaw
  box(x,y,z,sx,sy,sz,k,o={}){if(typeof k=='string')k=C(k);const {tx=1,tz=1,ox=0,oz=0,r=0,bot}=o,c=Math.cos(r),s=Math.sin(r);
    const f=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[a*sx/2,b*sz/2]),R=(a,b,h)=>[x+a*c+b*s,h,z-a*s+b*c];
    const B=f.map(q=>R(q[0],q[1],y)),T=f.map(q=>R(q[0]*tx+ox,q[1]*tz+oz,y+sy));
    for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(T[i],B[i],B[j],T[j],k)}
    this.quad(...T,k);if(bot)this.quad(B[3],B[2],B[1],B[0],k)}
  cyl(x,y,z,r,h,k,n=6,r2=r){if(typeof k=='string')k=C(k);for(let i=0;i<n;i++){const a=-i/n*TAU,b=-(i+1)/n*TAU,A=[Math.cos(a),Math.sin(a)],B=[Math.cos(b),Math.sin(b)];
      this.quad([x+A[0]*r2,y+h,z+A[1]*r2],[x+A[0]*r,y,z+A[1]*r],[x+B[0]*r,y,z+B[1]*r],[x+B[0]*r2,y+h,z+B[1]*r2],k);
      if(r2>.01)this.tri([x,y+h,z],[x+A[0]*r2,y+h,z+A[1]*r2],[x+B[0]*r2,y+h,z+B[1]*r2],k)}}
  wheel(x,y,z,r,w,k='#1b1a1c'){k=C(k);const g=C('#a9a9a4');for(let i=0;i<10;i++){const a=i/10*TAU,b=(i+1)/10*TAU,p=(t,q,xx)=>[x+xx,y+Math.sin(t)*q,z+Math.cos(t)*q];
      this.quad(p(a,r,w/2),p(b,r,w/2),p(b,r,-w/2),p(a,r,-w/2),k);
      for(const s of[1,-1]){const o=s*w/2;s>0?this.tri([x+o,y,z],p(b,r,o),p(a,r,o),k):this.tri([x+o,y,z],p(a,r,o),p(b,r,o),k);
        const q=o+s*.01;s>0?this.tri([x+q,y,z],p(b,r*.5,q),p(a,r*.5,q),g):this.tri([x+q,y,z],p(a,r*.5,q),p(b,r*.5,q),g)}}}
  blob(x,y,z,rx,ry,k){k=typeof k=='string'?C(k):k;const n=7,ring=(r,h,o)=>Array.from({length:n},(_,i)=>{const a=(i+o)/n*TAU+x,q=r*(1+.13*Math.sin(i*4.7+z));return[x+Math.cos(a)*q,y+h*ry,z+Math.sin(a)*q]});
    const u=ring(rx*.66,.62,.5),v=ring(rx,.02,0),w=ring(rx*.62,-.48,.5),t=[x,y+ry,z],s=m=>[k[0]*m,k[1]*m,k[2]*m],A=s(1.18),B=s(1),D=s(.78),E=s(.58);
    for(let i=0;i<n;i++){const j=(i+1)%n;this.tri(t,u[j],u[i],A);this.tri(u[i],v[j],v[i],B);this.tri(u[i],u[j],v[j],A);this.tri(v[i],v[j],w[i],D);this.tri(v[j],w[j],w[i],E)}}
  // ribbon along a line, flat on the ground
  ribbon(L,w,k,y=0,uvLen=0){let d=0,pr=null;for(let i=0;i<L.length;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],p=L[i];let x,z,m=1;
      if(i&&i<L.length-1){let ax=p[0]-a[0],az=p[1]-a[1],bx=b[0]-p[0],bz=b[1]-p[1],al=Math.hypot(ax,az)||1,bl=Math.hypot(bx,bz)||1;ax/=al;az/=al;bx/=bl;bz/=bl;x=ax+bx;z=az+bz;const l=Math.hypot(x,z)||1;x/=l;z/=l;m=1/Math.max(.55,x*ax+z*az)}
      else{x=b[0]-a[0];z=b[1]-a[1];const l=Math.hypot(x,z)||1;x/=l;z/=l}
      if(i)d+=Math.hypot(p[0]-L[i-1][0],p[1]-L[i-1][1]);const o=w/2*m,l=[p[0]+z*o,y,p[1]-x*o],r=[p[0]-z*o,y,p[1]+x*o];
      if(pr){const u=uvLen?[0,pr.d/uvLen,1,pr.d/uvLen,1,d/uvLen,0,d/uvLen]:[pr.l[0]/24,pr.l[2]/24,pr.r[0]/24,pr.r[2]/24,r[0]/24,r[2]/24,l[0]/24,l[2]/24];this.quad(pr.l,pr.r,r,l,k,u)}pr={l,r,d}}}
  poly(P,H,k,y=0,s=24){const v=P.map(p=>new THREE.Vector2(p[0],p[1])),h=(H||[]).map(a=>a.map(p=>new THREE.Vector2(p[0],p[1])));let f;try{f=THREE.ShapeUtils.triangulateShape(v,h)}catch(e){return}
    const A=v.concat(...h);for(const t of f){let[a,b,c]=t.map(i=>[A[i].x,y,A[i].y]);const cr=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);if(cr<0)[b,c]=[c,b];this.tri(a,b,c,k,s?[a[0]/s,a[2]/s,b[0]/s,b[2]/s,c[0]/s,c[2]/s]:null)}}
  // Packed small: corners shared by neighbouring triangles are kept once, and normals, colours and picture positions use short numbers.
  // raw keeps one corner per triangle point, for callers that add their own data in the same order
  make(raw){const g=new THREE.BufferGeometry(),{p,n,u,c,L}=this,N=p.length/3,id=new Uint32Array(N),keep=new Uint32Array(N);let m=0,big=1,um=0,uM=1;
    for(let i=0;i<N;i++){const a=i*3,b=i*2;let h=-1;if(!raw)for(let j=m-1,e=Math.max(0,m-10);j>=e;j--){const k=keep[j],q=k*3,r=k*2;if(p[a]===p[q]&&p[a+1]===p[q+1]&&p[a+2]===p[q+2]&&u[b]===u[r]&&u[b+1]===u[r+1]&&c[a]===c[q]&&c[a+1]===c[q+1]&&c[a+2]===c[q+2]&&Math.abs(n[a]-n[q])+Math.abs(n[a+1]-n[q+1])+Math.abs(n[a+2]-n[q+2])<.004&&(!L||!L.length||L[b]===L[r]&&L[b+1]===L[r+1])){h=j;break}}
      if(h<0){h=m;keep[m++]=i;for(let k=0;k<3;k++)if(c[a+k]>big)big=c[a+k];for(let k=0;k<2;k++){const v=u[b+k];if(v<um)um=v;if(v>uM)uM=v}}id[i]=h}
    const P=new Float32Array(m*3),Q=new Int8Array(m*4),C=big>1.0001?new Float32Array(m*3):new Uint16Array(m*4),U=um<0||uM>1?new Float32Array(m*2):new Uint16Array(m*2),fl=C instanceof Float32Array,uf=U instanceof Float32Array;
    for(let j=0;j<m;j++){const i=keep[j],a=i*3,b=i*2;for(let k=0;k<3;k++){P[j*3+k]=p[a+k];Q[j*4+k]=Math.round(n[a+k]*127);if(fl)C[j*3+k]=c[a+k];else C[j*4+k]=Math.round(Math.max(0,c[a+k])*65535)}for(let k=0;k<2;k++)U[j*2+k]=uf?u[b+k]:Math.round(u[b+k]*65535)}
    const il=(A,s)=>new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(A,4),s,0,true);
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',il(Q,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2,!uf));g.setAttribute('color',fl?new THREE.BufferAttribute(C,3):il(C,3));
    if(!raw)g.setIndex(new THREE.BufferAttribute(m<65536?new Uint16Array(id):id,1));if(L&&L.length){const l=new Float32Array(m*2);for(let j=0;j<m;j++){l[j*2]=L[keep[j]*2];l[j*2+1]=L[keep[j]*2+1]}g.limb=l}return g}
}
const area=P=>{let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=P[j][0]*P[i][1]-P[i][0]*P[j][1];return a/2};
const inPoly=(P,x,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])r=!r}return r};

// ---- textures drawn in code
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
function tex(c,rep){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
const FONT='"Baloo Thambi 2","Noto Sans Tamil",sans-serif';
let M={};
function materials(){
  const W=[];srnd(99);
  for(let i=0;i<16;i++)W.push({x:i%4,y:i>>2,t:rnd()*4|0,l:rnd()<.5,c:rpick(['#ffd27a','#ffe9b8','#bfe4ff','#ffc05a'])});
  const wall=cv(512,512,g=>{g.fillStyle='#fff';g.fillRect(0,0,512,512);for(const w of W){const x=w.x*128,y=w.y*128;
    g.fillStyle='#e9e4dc';g.fillRect(x,y+116,128,12);g.fillStyle='#d8d2c8';g.fillRect(x,y+126,128,2);
    if(w.t<3){const a=w.t==1?26:36,b=128-2*a;g.fillStyle='#fffdf6';g.fillRect(x+a-5,y+27,b+10,66);g.fillStyle='#39505c';g.fillRect(x+a,y+32,b,56);g.fillStyle='#6f8f9c';g.fillRect(x+a,y+32,b/2-2,26);g.fillStyle='#fffdf6';g.fillRect(x+62,y+32,4,56);
      g.strokeStyle='#22303a';g.lineWidth=1.5;for(let q=y+42;q<y+88;q+=11){g.beginPath();g.moveTo(x+a,q);g.lineTo(x+a+b,q);g.stroke()}g.fillStyle='#c9c2b6';g.fillRect(x+a-10,y+18,b+20,8);g.fillStyle='#0002';g.fillRect(x+a-8,y+26,b+16,5)}
    else{g.fillStyle='#a9a196';g.fillRect(x+20,y+30,88,86);g.fillStyle='#4c4038';g.fillRect(x+50,y+36,30,80);g.fillStyle='#e6dfd2';for(let q=x+20;q<x+108;q+=11)g.fillRect(q,y+80,4,36);g.fillRect(x+16,y+76,96,5)}}});
  const lit=cv(512,512,g=>{g.fillStyle='#000';g.fillRect(0,0,512,512);for(const w of W)if(w.l&&w.t<3){const a=w.t==1?26:36;g.fillStyle=w.c;g.fillRect(w.x*128+a,w.y*128+32,128-2*a,56)}});
  const noise=cv(256,256,(g)=>{const d=g.createImageData(256,256);for(let i=0;i<65536;i++){const x=i%256,y=i>>8,v=225+18*Math.sin(x/256*TAU*2+Math.sin(y/256*TAU)*2)*Math.sin(y/256*TAU*3)+rnd()*26-13;d.data.set([v,v,v,255],i*4)}g.putImageData(d,0,0);for(let i=0;i<260;i++){g.fillStyle=rnd()<.5?'#00000014':'#ffffff22';g.beginPath();g.arc(rnd()*256,rnd()*256,1+rnd()*5,0,7);g.fill()}});
  const rail=cv(64,64,g=>{g.fillStyle='#8a7c6c';g.fillRect(0,0,64,64);for(let i=0;i<220;i++){g.fillStyle=rnd()<.5?'#6f6356':'#a39583';g.fillRect(rnd()*64,rnd()*64,3,3)}g.fillStyle='#5d5148';for(const y of[8,40])g.fillRect(8,y,48,11);g.fillStyle='#d5d0c8';g.fillRect(17,0,4,64);g.fillRect(43,0,4,64)});
  const stone=cv(256,256,g=>{g.fillStyle='#fff';g.fillRect(0,0,256,256);for(let y=0;y<8;y++)for(let x=-1;x<4;x++){const v=205+rnd()*46|0;g.fillStyle=`rgb(${v},${v-3},${v-9})`;g.fillRect(x*64+(y%2)*32+2,y*32+2,60,28)}});
  const S=['டீ கடை|TEA STALL|#c62828|#fff','பிரியாணி|BIRYANI|#0b6b3a|#ffe14d','மெடிக்கல்ஸ்|MEDICALS|#fff|#0a7d33','மொபைல்ஸ்|MOBILES|#1746a2|#fff','ஜவுளிக்கடை|TEXTILES|#8e1b6a|#ffe9a8','ஜூஸ் கடை|FRESH JUICE|#f39c12|#3b1200','ஸ்வீட்ஸ்|SWEETS|#ffd23f|#a3111a','டிபன் சென்டர்|TIFFIN CENTRE|#0c5d66|#fff','சலூன்|SALOON|#222|#ff6b6b','ஹார்டுவேர்|HARDWARE|#e85d04|#fff','மளிகை கடை|PROVISIONS|#14532d|#fff','புத்தக கடை|BOOKS|#fdf0d5|#7a1020','எலக்ட்ரிக்கல்ஸ்|ELECTRICALS|#003f88|#ffd500','பேக்கரி|BAKERY|#6f1d1b|#ffe6a7','காலணிகள்|FOOTWEAR|#f1f1f1|#1d3557','பூக்கடை|FLOWERS|#d81159|#fff'];
  const signs=cv(1024,512,g=>S.forEach((s,i)=>{const[a,b,k,f]=s.split('|'),x=(i%4)*256,y=(i>>2)*128;g.fillStyle=k;g.fillRect(x,y,256,128);g.strokeStyle=f;g.lineWidth=5;g.strokeRect(x+6,y+6,244,116);g.fillStyle=f;g.textAlign='center';g.font='800 44px '+FONT;g.fillText(a,x+128,y+58,226);g.font='700 32px '+FONT;g.fillText(b,x+128,y+100,226)}));
  const L=(o)=>new THREE.MeshLambertMaterial({vertexColors:true,...o}),flat=o=>L({depthTest:false,depthWrite:false,...o});
  const nt=tex(noise,1);
  M={wall:L({map:tex(wall,1),emissiveMap:tex(lit,1),emissive:0xffffff,emissiveIntensity:0,side:THREE.DoubleSide}),plain:L({side:THREE.DoubleSide}),inst:L({side:THREE.DoubleSide}),
    shop:(t=>new THREE.MeshLambertMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.1}))(tex(shopArt())),sign:new THREE.MeshLambertMaterial({map:tex(signs),emissiveMap:tex(signs),emissive:0xffffff,emissiveIntensity:0}),flat:flat({map:nt}),water:flat({defines:{WX_LAKE:1}}),rail:flat({map:tex(rail,1)}),line:RL.on?new THREE.MeshLambertMaterial({color:0xd8d0ba,depthTest:false,depthWrite:false}):new THREE.MeshBasicMaterial({color:0xf6ecd0,depthTest:false,depthWrite:false}),stone:L({map:tex(stone,1),emissive:0xffffff,emissiveIntensity:0,...(RL.on?{}:{emissive:0x5a4424}),side:THREE.DoubleSide}),
    hill:L({map:nt}),glow:new THREE.PointsMaterial({size:7,map:tex(cv(64,64,g=>{const r=g.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,'#fff6d8');r.addColorStop(.18,'#ffd98acc');r.addColorStop(1,'#ffb84000');g.fillStyle=r;g.fillRect(0,0,64,64)})),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0})};
  M.hill.onBeforeCompile=s=>{if(RL.on)s.fragmentShader=s.fragmentShader.replace('smoothstep(fogNear*.25,fogFar,vFogDepth);ff=1.-(1.-ff)*exp(-vFogDepth*.0009)','smoothstep(fogNear,fogFar*3.2,vFogDepth)*.86').replace('#ifndef WX_LAKE','diffuseColor.rgb*=vec3(.8,.8,.62)*(.45+1.1*(wxn(vWx.xz*.09)*.5+wxn(vWx.xz*.6)*.5));\n#ifndef WX_LAKE');else s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>','float ff=smoothstep(fogNear,fogFar*3.2,vFogDepth)*.82;gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff);')};
}

// ---- landmarks: [english, tamil, x, z, short passenger line]
const PLACES=[
['Vellore Fort','வேலூர் கோட்டை',-2330,2598],['Jalakandeswarar Temple','ஜலகண்டேஸ்வரர் கோயில்',-2526,2550],['CMC Hospital','சி.எம்.சி மருத்துவமனை',-1990,2187],
['Old Bus Stand','பழைய பேருந்து நிலையம்',-2156,2485],['New Bus Stand','புதிய பேருந்து நிலையம்',-1690,1160],['Anna Bazaar','அண்ணா பஜார்',-2150,2850],
['Palar Bridge','பாலாறு பாலம்',-1516,700],['Gandhi Nagar','காந்தி நகர்',-1158,-977],['Velocity Cinema','சினிமா',-1610,-578],['Katpadi Junction','காட்பாடி சந்திப்பு',-1640,-2960],
['VIT Main Gate','வி.ஐ.டி',358,-2575],['VIT Lake','வி.ஐ.டி ஏரி',900,-2690],['Science Centre','அறிவியல் மையம்',1174,860],['Sathuvachari','சத்துவாச்சாரி',372,948],['Kalinjur Lake','கழிஞ்சூர் ஏரி',-2640,-1400],['Town Station','வேலூர் டவுன் நிலையம்',-2960,2386],['Green Circle','பசுமை வட்டம்',-1566,1374],['Collector Office','ஆட்சியர் அலுவலகம்',-169,988],['Clock Tower','மணிக்கூண்டு',-2076,2720]
].map(p=>({en:p[0],ta:p[1],x:p[2],z:p[3]}));

// ---- data index
const W={bins:new Map(),chunks:new Map(),segs:new Map(),nodes:[],edges:[],roads:[],mapRoads:[],water:[],river:[],green:[],named:[]};
const key=(i,j)=>i*4096+j, bin=(x,z)=>{const k=key(Math.floor(x/CS)+2000,Math.floor(z/CS)+2000);let b=W.bins.get(k);if(!b)W.bins.set(k,b={h:[],e:[],p:[],f:[],q:[],b:[],lamp:[]});return b};
const HH=(x,z)=>(PITS.length?pitGround(x,z):null)??(HFS&&hfY(x,z))??HH0(x,z),HH0=(x,z)=>x>-3100&&x<4300&&(z<-2900||z>2200&&x<-2850)&&platAt(x,z)||hillAt(x,z);
const hillAt=(x,z)=>{const y=W.hy;if(!y)return 0;const a=(x-y.x)/y.s,b=(z-y.z)/y.s,i=Math.floor(a),j=Math.floor(b);if(i<0||j<0||i>=y.w-1||j>=y.h-1)return 0;const u=a-i,v=b-j,g=y.d,o=j*y.w+i;const s=g[o]+g[o+1]+g[o+y.w]+g[o+y.w+1];if(!s)return 0;const A=g[o]||-1.5,B=g[o+y.w]||-1.5,E=g[o+y.w+1]||-1.5,D=g[o+1]||-1.5;return Math.max(0,v>u?A+v*(B-A)+u*(E-B):A+u*(D-A)+v*(E-D))};
const cen=P=>{let x=0,z=0;for(const p of P){x+=p[0];z+=p[1]}return[x/P.length,z/P.length]};

function indexData(D){
  const rail=[],flats={g:[],w:[],v:[],s:[]};
  for(const r of D)switch(r[0]){
    case'm':W.hx=r[1]/10;W.hz=r[2]/10;W.hs=(r[3]||r[2])/10;break;
    case'r':W.roads.push({c:r[1],w:r[2]/10,ow:r[3],br:r[4],n:r[5],L:dec(r[6])});break;
    case'g':flats.g.push({k:r[1],P:dec(r[2]),H:r[3].map(dec)});break;
    case'w':case'v':flats[r[0]].push({P:dec(r[1]),H:r[2].map(dec)});break;
    case's':flats.s.push({k:r[1],L:dec(r[2])});break;
    case'l':rail.push(dec(r[1]));break;
    case't':W.train=dec(r[1]);break;
    case'h':{const P=dec(r[5]);if(area(P)>0)P.reverse();const c=cen(P),o={lv:r[1],k:r[2],rf:r[3],n:r[4],P,H:r[6].map(dec),c};if(-area(P)>8000&&inBox(...c,STANDS[0].b)){o.rf=1;o.stand=1}if(o.rf==1)(W.stops??=[]).push(o);bin(...c).h.push(o);if(o.n)W.named.push(o);break}
    case'e':bin(r[1]/10,r[2]/10).e.push(r);break;
    case'p':for(const p of dec(r[1]))bin(...p).p.push(p);break;
    case'f':case'q':case'b':{const L=dec(r[1]);for(let i=1;i<L.length;i++){let a=L[i-1],b=L[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/60);for(let j=0;j<n;j++){const p=[lerp(a[0],b[0],j/n),lerp(a[1],b[1],j/n)],q=[lerp(a[0],b[0],(j+1)/n),lerp(a[1],b[1],(j+1)/n)];bin((p[0]+q[0])/2,(p[1]+q[1])/2)[r[0]].push([p,q])}}break}
    case'y':{const d=new Float32Array(r[2]*r[3]);let o=0;for(let i=0;i<r[6].length;i+=2){d.fill(r[6][i],o,o+=r[6][i+1])}W.hy={s:r[1],w:r[2],h:r[3],x:r[4]/10+r[1]/2,z:r[5]/10+r[1]/2,d};break}
  }
  Object.assign(W,{rail,flats});hillFort();planDecks();graph();
}
function graph(){
  const use=new Map(),K=(p,r)=>KP(p)+(r.c==2&&(DK.el.get(KP(p))||0)>.9?'g':''),R=W.roads.filter(r=>r.c<=2);
  for(const r of R)r.L.forEach((p,i)=>use.set(K(p,r),(use.get(K(p,r))||0)+(i&&i<r.L.length-1?1:2)));
  const ids=new Map(),node=(p,r)=>{const k=K(p,r);let i=ids.get(k);if(i==null){ids.set(k,i=W.nodes.length);W.nodes.push({x:p[0],z:p[1],e:[]})}return i};
  for(const r of R){let c=[r.L[0]];for(let i=1;i<r.L.length;i++){c.push(r.L[i]);if(i==r.L.length-1||use.get(K(r.L[i],r))>1){let len=0,cum=[0];for(let j=1;j<c.length;j++)cum.push(len+=Math.hypot(c[j][0]-c[j-1][0],c[j][1]-c[j-1][1]));
      if(len>.3){const e={i:W.edges.length,a:node(c[0],r),b:node(c[c.length-1],r),L:c,cum,len,c:r.c,w:r.w,ow:r.ow,n:r.n};if(r.c<2&&DK.el.size){const h=c.map(p=>DK.el.get(KP(p))||0);if(h.some(v=>v>.02)){e.H=h;e.el=h.some(v=>v>.9)}}W.edges.push(e);W.nodes[e.a].e.push(e);if(e.b!=e.a)W.nodes[e.b].e.push(e)}c=[r.L[i]]}}}
  // main connected component, so routes always exist
  const comp=new Int32Array(W.nodes.length).fill(-1);let best=0,bs=0;for(let i=0;i<comp.length;i++)if(comp[i]<0){const st=[i];comp[i]=i;let n=0;while(st.length){const u=st.pop();n++;for(const e of W.nodes[u].e){const v=e.a==u?e.b:e.a;if(comp[v]<0){comp[v]=i;st.push(v)}}}if(n>bs){bs=n;best=i}}
  W.nodes.forEach((n,i)=>n.ok=comp[i]==best);
  for(const e of W.edges)e.ok=W.nodes[e.a].ok;
  const add=(o,L)=>{for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/50)),done=new Set();for(let j=0;j<=n;j++){const k=key(Math.floor(lerp(a[0],b[0],j/n)/100)+2000,Math.floor(lerp(a[1],b[1],j/n)/100)+2000);if(done.has(k))continue;done.add(k);let s=W.segs.get(k);if(!s)W.segs.set(k,s=[]);s.push({e:o,i:i-1,a,b})}}};
  for(const e of W.edges)add(e,e.L);
}
function segsNear(x,z,r,f){const i0=Math.floor((x-r)/100)+2000,i1=Math.floor((x+r)/100)+2000,j0=Math.floor((z-r)/100)+2000,j1=Math.floor((z+r)/100)+2000;for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const s=W.segs.get(key(i,j));if(s)for(const q of s)f(q)}}
function nearRoad(x,z,ok=e=>true){for(const r of[60,200,600,1500]){let b=null;segsNear(x,z,r,q=>{if(!ok(q.e))return;const dx=q.b[0]-q.a[0],dz=q.b[1]-q.a[1],l=dx*dx+dz*dz||1,t=clamp(((x-q.a[0])*dx+(z-q.a[1])*dz)/l,0,1),px=q.a[0]+dx*t,pz=q.a[1]+dz*t,d=Math.hypot(px-x,pz-z);if(!b||d<b.d)b={d,x:px,z:pz,e:q.e,s:q.e.cum[q.i]+t*Math.sqrt(l),h:Math.atan2(dx,dz)}});if(b&&b.d<=r)return b}return null}
function route(x0,z0,x1,z1){const A=nearRoad(x0,z0,e=>e.ok),B=nearRoad(x1,z1,e=>e.ok);if(!A||!B)return null;
  const D=new Map(),pr=new Map(),h=[];const push=(d,u)=>{let i=h.push([d,u])-1;while(i){const p=i-1>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},pop=()=>{const r=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let a=2*i+1;if(a>=h.length)break;if(a+1<h.length&&h[a+1][0]<h[a][0])a++;if(h[a][0]>=h[i][0])break;[h[a],h[i]]=[h[i],h[a]];i=a}}return r};
  const f=[1,1.05,1.35];const st=(n,d)=>{D.set(n,d);push(d,n)};st(A.e.a,A.s*f[A.e.c]);if(A.e.b!=A.e.a)st(A.e.b,(A.e.len-A.s)*f[A.e.c]);
  let end=null;while(h.length){const[d,u]=pop();if(d>D.get(u))continue;if(u==B.e.a||u==B.e.b){end=u;break}for(const e of W.nodes[u].e){const v=e.a==u?e.b:e.a,c=d+e.len*f[e.c];if(c<(D.get(v)??1e18)){D.set(v,c);pr.set(v,[u,e]);push(c,v)}}}
  if(end==null)return null;const part=(e,s,n)=>{const o=[];e.L.forEach((p,i)=>{if(n==e.a?e.cum[i]<s:e.cum[i]>s)o.push(p)});return n==e.a?o.reverse():o}; // from a point on an edge out to node n
  let L=[[B.x,B.z],...part(B.e,B.s,end)],u=end;while(pr.has(u)){const[p,e]=pr.get(u);const q=e.a==p?e.L:[...e.L].reverse();for(let i=q.length-1;i>=0;i--)L.push(q[i]);u=p}L.push(...part(A.e,A.s,u).reverse(),[A.x,A.z]);L.reverse();let len=0;for(let i=1;i<L.length;i++)len+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);return{L,len}}

// ---- ground: painted in order, so layers never flicker
function buildGround(scene){
  const put=(g,m,o)=>{if(!g.p.length)return;const x=new THREE.Mesh(g.make(),m);x.renderOrder=o;x.receiveShadow=true;x.matrixAutoUpdate=false;scene.add(x);return x};
  const R=9000,g=new Geo(),s=R/24;g.quad([-R,0,-R],[-R,0,R],[R,0,R],[R,0,-R],C('#c9a877'),[-s,-s,-s,s,s,s,s,-s]);put(g,M.ground||M.flat,-60).frustumCulled=false;
  const F=W.flats,big={},B=(l,x,z)=>big[l+'_'+Math.floor(x/1200)+'_'+Math.floor(z/1200)]??=(()=>{const q=new Geo();q.l=l;return q})();
  let q=new Geo();for(const p of F.v)q.poly(p.P,p.H,C('#ecd3a0'));put(q,M.ground||M.flat,-55);
  q=new Geo();const gc={1:'#7f9a49',2:'#8d9150',3:'#93a352',4:'#b5653a',5:'#c0a98a'};for(const p of F.g)q.poly(p.P,p.H,C(p.k==5&&!p.yard&&inBox(...cen(p.P),STANDS[0].b)?'#8f867b':p.col||gc[p.k]));q.poly([[-2176,2434],[-2176,2546],[-2149,2546],[-2149,2434]],[],C('#8f867b'));put(q,M.ground||M.flat,-54);
  q=new Geo();for(const p of F.w)q.poly(p.P,p.H,C('#3f8f97'));for(const l of F.s)if(!l.k)q.ribbon(l.L,3,C('#5f8f86'));put(q,M.water,-53);
  const rc=['#58534f','#58534f','#6b635c','#b9a587','#b08a5c'];
  // the parts of a road that are lifted onto a flyover are drawn by buildDecks instead
  const flatRuns=r=>{if(!r.E||!r.E.some(h=>h>.05))return[r];const out=[];let c=[];r.L.forEach((p,i)=>{if(r.E[i]<=.05)c.push(p);else{if(c.length>1)out.push({...r,L:c});c=[]}});if(c.length>1)out.push({...r,L:c});return out};
  const sorted=W.roads.flatMap(flatRuns).sort((a,b)=>b.c-a.c);
  for(const r of sorted){const L=r.L,lay=-50+(4-r.c)*2;for(let i=0;i<L.length;i+=24){const P=L.slice(i,i+25);if(P.length<2)break;const c=P[0],G=B(lay,c[0],c[1]);
      if(r.br)B(-51,c[0],c[1]).ribbon(P,r.w+(r.riv?4.7:1.6),C('#cfc6b4'));else if(r.c<2||r.pv)B(-51,c[0],c[1]).ribbon(P,r.w+(r.pv?2:2.4),C('#b89a6d'));
      G.ribbon(P,r.w+(RL.on&&r.c==2&&!r.pv?.7:0),C(rc[r.pv?1:r.c]),0,RL.on&&r.c<3?1:0)}
    for(const p of[L[0],L[L.length-1]]){const G=B(lay,p[0],p[1]),k=C(rc[r.pv?1:r.c]),n=8;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,o=r.w/2*(RL.on&&r.c==2&&!r.pv?.94:1);G.tri([p[0],0,p[1]],[p[0]+Math.sin(a)*o,0,p[1]+Math.cos(a)*o],[p[0]+Math.sin(b)*o,0,p[1]+Math.cos(b)*o],k,RL.on?[.5,0,.5,1,.5,2]:[p[0]/24,p[1]/24,p[0]/24+.1,p[1]/24,p[0]/24,p[1]/24+.1])}}
  }
  edgeLines(B);q=new Geo();for(const l of W.rail)q.ribbon(l,3.4,[1,1,1],0,1.7);const rm=put(q,M.rail,-39);
  for(const k in big)put(big[k],big[k].l==-40?M.line:!RL.on?M.flat:big[k].l%2?M.pave:big[k].l>-48?M.road:M.ground,big[k].l);
  // hills
  const y=W.hy,hg=new Geo(),ck=(h,a)=>{const n=((a*7919)%13)/13;return h<3?C('#b99f68'):n<.25&&h>25?C('#a08a72'):n<.6?C('#8a8a4c'):C('#767f45')};
  const at=(i,j)=>[y.x+i*y.s,y.d[j*y.w+i]||-1.5,y.z+j*y.s];
  for(let j=0;j<y.h-1;j++)for(let i=0;i<y.w-1;i++){const o=j*y.w+i,m=Math.max(y.d[o],y.d[o+1],y.d[o+y.w],y.d[o+y.w+1]);if(!m)continue;const a=at(i,j),b=at(i,j+1),c=at(i+1,j+1),d=at(i+1,j),u=[a,b,c,d].flatMap(p=>[p[0]/24,p[2]/24]);hg.quad(a,b,c,d,ck(m,o),u)}
  const hm=new THREE.Mesh(hg.make(),M.hill);hm.receiveShadow=true;scene.add(hm);
}

// ---- chunks
const PAINT=['#f2d8b0','#f6e7c8','#e9b59a','#cfe0d2','#f3c5a5','#bfd6e2','#f7e08e','#e6a6a0','#d9cbe6','#fff3dc','#a9cfc4','#f0b56a','#ece4d4','#e2937a','#c7d99a','#7fb6c4','#f5a9b8'];
const TREE=['#5d7a34','#6e8b3a','#4c6b33','#7c9440'];
function facade(G,P,y0,h,k,closed=true){const n=P.length;for(let i=0;i<(closed?n:n-1);i++){const a=P[i],b=P[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)continue;const u=l<1.8?0:Math.max(1,Math.round(l/3.1))/4,v=h/12.4,o=(i*3%4)/4;
    G.quad([a[0],y0+h,a[1]],[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y0+h,b[1]],k,u?[o,v,o,0,o+u,0,o+u,v]:null)}}
function rim(G,P,y,h,k){for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];G.quad([a[0],y+h,a[1]],[a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+h,b[1]],k)}}
function palm(G,x,y,z){const h=6+rnd()*5,lx=(rnd()-.5)*1.6,lz=(rnd()-.5)*1.6,k=C('#8a6f52');G.box(x,y,z,.42,h,.42,k,{tx:.55,tz:.55,ox:lx,oz:lz});const g=C(rpick(['#5f8a36','#6f9a3c','#52802f']));for(let i=0;i<8;i++){const a=i/8*TAU+x,c=Math.cos(a),s=Math.sin(a),X=x+lx,Z=z+lz,Y=y+h,r=1.6,q=3.1,w=.42;G.quad([X,Y,Z],[X+c*r-s*w,Y+.55,Z+s*r+c*w],[X+c*q,Y-.7-(i%2)*.5,Z+s*q],[X+c*r+s*w,Y+.55,Z+s*r-c*w],i%2?g:[g[0]*.8,g[1]*.8,g[2]*.8])}}
function tree(G,x,z,hill){const y=HH(x,z)-.2;if(y>4||hill){const s=.7+rnd()*1.1;if(rnd()<.35){G.blob(x,y+.3,z,1.1*s,1.2*s,'#a3917c');return}G.blob(x,y+1.1*s,z,1.7*s,1.5*s,rpick(TREE));return}
  if(rnd()<.36)return palm(G,x,y,z);const s=.8+rnd()*.7;G.box(x,y,z,.4*s,2.6*s,.4*s,'#6b5038',{tx:.7,tz:.7});const k=rpick(TREE);G.blob(x,y+3.7*s,z,2.3*s,1.9*s,k);G.blob(x+1.1*s,y+3.1*s,z+.7*s,1.5*s,1.2*s,rpick(TREE))}
function sideWall(G,a,b,y,h,t,k,uv=0){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*t/2,nz=dx/l*t/2,A=[a[0]+nx,a[1]+nz],B=[b[0]+nx,b[1]+nz],D=[a[0]-nx,a[1]-nz],E=[b[0]-nx,b[1]-nz],s=5,u=uv?[0,h/s,0,0,l/s,0,l/s,h/s]:null;
  G.quad([A[0],y+h,A[1]],[A[0],y,A[1]],[B[0],y,B[1]],[B[0],y+h,B[1]],k,u);G.quad([E[0],y+h,E[1]],[E[0],y,E[1]],[D[0],y,D[1]],[D[0],y+h,D[1]],k,u);
  G.quad([D[0],y+h,D[1]],[A[0],y+h,A[1]],[B[0],y+h,B[1]],[E[0],y+h,E[1]],k,uv?[0,0,0,t/s,l/s,t/s,l/s,0]:null);
  G.quad([A[0],y+h,A[1]],[D[0],y+h,D[1]],[D[0],y,D[1]],[A[0],y,A[1]],k);G.quad([E[0],y+h,E[1]],[B[0],y+h,B[1]],[B[0],y,B[1]],[E[0],y,E[1]],k)}
// whitewashed nave with tall windows and a tiled gable, fitted to the mapped footprint
function church(G,P){const w=C('#f7f3e8'),H=6.4;let b=0,ux=1,uz=0;P.forEach((a,i)=>{const e=P[(i+1)%P.length],l=Math.hypot(e[0]-a[0],e[1]-a[1]);if(l>b){b=l;ux=(e[0]-a[0])/l;uz=(e[1]-a[1])/l}});rim(G,P,0,H,w);
  P.forEach((a,i)=>{const e=P[(i+1)%P.length],l=Math.hypot(e[0]-a[0],e[1]-a[1]);if(l<3.4)return;const n=Math.floor(l/3.2),dx=(e[0]-a[0])/l,dz=(e[1]-a[1])/l,r=-Math.atan2(dz,dx);for(let k=0;k<n;k++){const t=(k+.5)*l/n,x=a[0]+dx*t-dz*.05,z=a[1]+dz*t+dx*.05;G.box(x,1.5,z,1.25,2.5,.14,'#d8cfba',{r});G.box(x,1.65,z,.9,2.2,.22,'#3d6277',{r});G.box(x,3.85,z,.9,.8,.22,'#3d6277',{r,tx:.05})}});
  let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of P){const u=p[0]*ux+p[1]*uz,v=-p[0]*uz+p[1]*ux;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const q=(u,v,y)=>[u*ux-v*uz,y,u*uz+v*ux],m=(v0+v1)/2,e=.6,y=H-.15,Y=H+Math.min(5.5,(v1-v0)*.36),t=C('#a4482b');u0-=e;u1+=e;v0-=e;v1+=e;G.quad(q(u1,m,Y),q(u1,v0,y),q(u0,v0,y),q(u0,m,Y),t);G.quad(q(u0,m,Y),q(u0,v1,y),q(u1,v1,y),q(u1,m,Y),t);G.tri(q(u0+e,m,Y),q(u0+e,v0,y),q(u0+e,v1,y),w);G.tri(q(u1-e,m,Y),q(u1-e,v1,y),q(u1-e,v0,y),w);
  for(const u of[u0+e,u1-e]){const p=q(u,m,0);G.box(p[0],Y-.1,p[2],.16,1.7,.16,'#ffffff');G.box(p[0],Y+.9,p[2],.9,.16,.16,'#ffffff',{r:Math.atan2(-ux,-uz)})}}
const cl_=()=>false;
function*chunkGen(i,j){
  const b=W.bins.get(key(i+2000,j+2000)),ch={g:null,col:[],seg:[],tr:[],x:(i+.5)*CS,z:(j+.5)*CS};if(!b)return ch;
  srnd(i*7349+j*911+17);const G=new Geo(),S=new Geo(),T=new Geo(),lamps=[];
  for(const r of b.e){yield;const x=r[1]/10,z=r[2]/10,w=r[3]/10,d=r[4]/10,a=r[5]/1000,lv=r[6],f=-r[7],cl=r[8],c=Math.cos(a),s=Math.sin(a),at=(p,q)=>[x+c*p-s*q,z+s*p+c*q];
    let P=[at(-w/2,-d/2),at(w/2,-d/2),at(w/2,d/2),at(-w/2,d/2)].reverse();ch.col.push(P);const k=C(rpick(PAINT)),h=lv*3.1;
    if(lv==1&&rnd()<.3){ // tiled roof house
      facade(G,P,0,3,k);const t=C(rpick(['#b5532f','#a4482b','#c2683d'])),e=.5,q=[at(-w/2-e,-d/2-e),at(w/2+e,-d/2-e),at(w/2+e,d/2+e),at(-w/2-e,d/2+e)],m=[at(-w/2-e,0),at(w/2+e,0)],y=2.8,Y=4.7;
      const v=(p,h)=>[p[0],h,p[1]];G.quad(v(m[1],Y),v(q[1],y),v(q[0],y),v(m[0],Y),t);G.quad(v(m[0],Y),v(q[3],y),v(q[2],y),v(m[1],Y),t);G.tri(v(m[0],Y),v(q[0],y),v(q[3],y),k);G.tri(v(m[1],Y),v(q[2],y),v(q[1],y),k)}
    else{facade(G,P,0,h,k);rim(G,P,h,.75,k);const y=h+.02,g=C('#cbbfae');G.quad(...[...P].map(p=>[p[0],y,p[1]]),g);
      if(rnd()<.6){const p=at((rnd()-.5)*w*.6,(rnd()-.5)*d*.5);rnd()<.6?G.cyl(p[0],y+.5,p[1],.65,1.25,'#1d1d20',7,.58):G.box(p[0],y,p[1],2.4,2.3,2.4,k,{r:-a})}
      if(cl<2||rnd()<.12||r[9]!=null){const n=cl<2?Math.max(1,w/5|0):1;for(let q=0;q<n;q++){const sw=Math.min(w/n-.3,5.4),o=(q+.5)*w/n-w/2,F=f*(d/2+.18),si=rnd()*16|0,u=(si%4)/4,v=1-(si>>2)/4,A=at(o-sw/2,F),B=at(o+sw/2,F),y0=2.75,y1=y0+sw*.24,L=f>0?[A,B]:[B,A];
          const U=[u,v,u,v-.25,u+.25,v-.25,u+.25,v];const fm=q==(n>>1)?r[9]:null;if(fm!=null)firmSign(ch,L,y0,y1,fm);else S.quad([L[0][0],y1,L[0][1]],[L[0][0],y0,L[0][1]],[L[1][0],y0,L[1][1]],[L[1][0],y1,L[1][1]],[1,1,1],U);
          const D0=at(o-sw/2,f*(d/2+.05)),D1=at(o+sw/2,f*(d/2+.05)),dk=C(rpick(['#3c3532','#51606b','#5a4334']));L.length;const z0=f>0?[D0,D1]:[D1,D0];shopFront(ch,z0,2.6,si,rnd(),fm!=null?KART[CITY.firms[fm][1]]??0:-1);if(rnd()<.6&&fm==null)shopGoods(G,at,o,f*d/2,f,si,a);if(rnd()<.45&&(ch.bk??=[]).length<8){const p=at(o+(rnd()-.5)*sw*.6,f*(d/2+2.2)),q=at(o+(rnd()-.5)*sw*.5,f*(d/2+1.35));if(offRoadBy(...p)>.8)ch.bk.push([...p,-a+(f>0?Math.PI:0)+(rnd()-.5)*.3]);else if(offRoadBy(...q)>.3)ch.bk.push([...q,-a+Math.PI/2])}
          const E0=at(o-sw/2,f*(d/2+1.5)),E1=at(o+sw/2,f*(d/2+1.5)),ak=C(rpick(['#d8262c','#1f7a8c','#f4a900','#2f8f4e','#e4e0d4']));G.quad([D0[0],2.72,D0[1]],[E0[0],2.3,E0[1]],[E1[0],2.3,E1[1]],[D1[0],2.72,D1[1]],ak)}}}}
  for(const o of b.h){yield;const P=o.P,k=C(o.hue?o.hue:o.white?'#fbf8ef':o.k==1?rpick(['#f3e3cf','#e9c9ac','#e7d6bd','#d98f6c']):o.k==2?'#f4ead8':rpick(PAINT)),h=o.lv*3.1;
    if(o.rf==1){const t=C('#8fa7ad');G.poly(P,o.H,t,3.9,0);rim(G,P,3.5,.42,t);for(let i=0;i<P.length;i+=o.stand?2:Math.max(1,P.length>>2))G.box(P[i][0],0,P[i][1],.25,3.6,.25,'#8b8b88');continue}
    if(o.mine){ch.col.push(P);continue}
    if(o.church){ch.col.push(P);church(G,P);continue}
    if(o.rf!=2){ch.col.push(P);if(o.H.length)P.holes=o.H}
    const y=o.rf==2?5:0,H=Math.max(h,y+3.1);const fac=o.st&&!o.st.shop?(g,p,a,b,c)=>plainWalls(ch.pg??=new Geo(),p,a,b,o):facade;fac(G,P,y,H-y,k);rim(G,P,H,.8,k);for(const q of o.H){const Q=area(q)<0?[...q].reverse():q;fac(G,Q,y,H-y,k)}G.poly(P,o.H,C('#cfc3b2'),H,0);if(o.rf==2){G.poly(P,o.H,C('#a99c8c'),5,0)}
    if(o.st)(ch.ad??=[]).push(o);
    if(o.k==3){rim(G,P.map(p=>[lerp(p[0],o.c[0],-.01),lerp(p[1],o.c[1],-.01)]),3.1,.9,C(rpick(['#d8262c','#0c4f55','#f4a900','#8e1b6a'])))}}
  yield;for(const p of b.p)RL.on?plantTree(ch,p[0],p[1],G):tree(G,p[0],p[1]);
  for(const[a,c]of b.f){fortWall(T,a,c);ch.seg.push([a,c,2.6])}
  for(const[a,c]of b.q){sideWall(G,a,c,0,1.9,.3,C('#dccbb0'));ch.seg.push([a,c,.25])}
  for(const[a,c]of b.k||[]){sideWall(G,a,c,-.2,1.15,.28,C('#e6ddca'));ch.seg.push([a,c,.2])}
  for(const[a,c]of b.b){ch.seg.push([a,c,.5]);sideWall(G,a,c,-.2,.5,.8,C('#a99a80'))}
  for(const[x,z,h,y=0]of b.lamp){const dx=Math.sin(h),dz=Math.cos(h);G.box(x,y,z,.2,7.4,.2,'#8f8f8a',{tx:.6,tz:.6});G.box(x+dx*.9,y+7.3,z+dz*.9,.14,.12,2,'#8f8f8a',{r:h});lamps.push(x+dx*1.9,y+7.1,z+dz*1.9)}
  const g=new THREE.Group(),add=(q,m,sh)=>{if(q.p.length){const x=new THREE.Mesh(q.make(),m);x.castShadow=sh;x.receiveShadow=true;x.matrixAutoUpdate=false;g.add(x)}};
  if(!cl_(ch))for(const r of b.e)if(r[8]>1&&rnd()<.10&&(ch.bk??=[]).length<7){const a=r[5]/1000,w=r[3]/20,d=r[4]/20,f=-r[7],u=(rnd()-.5)*w,v=f*(d+1),p=[r[1]/10+Math.cos(a)*u-Math.sin(a)*v,r[2]/10+Math.sin(a)*u+Math.cos(a)*v];if(offRoadBy(...p)>.7)ch.bk.push([...p,-a+Math.PI/2])}
  yield;const wire=b.pole&&buildPoles(ch,b.pole,G);if(wire)g.add(wire);yield;if(ch.bk)parkBikes(ch,ch.bk,g);yield;if(ch.sh)add(ch.sh,M.shop,false);if(ch.fm)add(ch.fm,M.firm,false);yield;
  add(G,M.wall,true);yield;add(S,M.sign,false);add(T,M.stone,true);yield;
  if(lamps.length){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(lamps,3));const p=new THREE.Points(q,M.glow);p.isLamp=true;g.add(p)}
  if(ch.ad||ch.pg){const q=ch.pg||new Geo();ch.ad??=[];for(const o of ch.ad){yield;adorn(o,q,g)}yield;add(q,M.plain,true)}
  ch.g=g;return ch}
function placeLamps(){for(const e of W.edges){if(e.c>1)continue;for(let s=20;s<e.len;s+=42){let p,o=e.w/2+1;for(const k of[0,5,-5,10,-10]){p=along(e,s+k);if(kerbGap(p.x+p.fz*o,p.z-p.fx*o)>.4)break}if((!e.H||eH(e,s)<2.5)&&kerbGap(p.x+p.fz*o,p.z-p.fx*o)<=.4)continue;if(!e.H&&deckH(p.x+p.fz*o,p.z-p.fx*o)>.6||Math.hypot(p.x+1896,p.z-2286)<10)continue;bin(p.x+p.fz*o,p.z-p.fx*o).lamp.push([p.x+p.fz*o,p.z-p.fx*o,Math.atan2(-p.fz,p.fx),e.H?eH(e,s):0])}}}
function along(e,s){s=clamp(s,0,e.len);let i=1;while(i<e.cum.length-1&&e.cum[i]<s)i++;const a=e.L[i-1],b=e.L[i],l=e.cum[i]-e.cum[i-1]||1,t=(s-e.cum[i-1])/l;return{x:lerp(a[0],b[0],t),z:lerp(a[1],b[1],t),fx:(b[0]-a[0])/l,fz:(b[1]-a[1])/l}}

// ---- hand-built landmarks
function board(scene,lines,x,y,z,r,w,h,bg,fg,posts=true){const t=tex(cv(512,Math.round(512*h/w),(g,W_,H_)=>{g.fillStyle=bg;g.fillRect(0,0,W_,H_);g.strokeStyle=fg;g.lineWidth=8;g.strokeRect(10,10,W_-20,H_-20);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const n=lines.length,s=(H_-44)/n;lines.forEach((l,i)=>{let q=Math.min(s*.8,84);g.font='800 '+q+'px '+FONT;const m=g.measureText(l).width,M_=W_-104;if(m>M_)g.font='800 '+q*M_/m+'px '+FONT;g.fillText(l,W_/2,24+s*(i+.52),W_-60)})}));
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.12,side:THREE.DoubleSide})),o=new THREE.Group();m.position.y=y+h/2;m.castShadow=true;o.add(m);
  const b=m.clone();b.rotation.y=Math.PI;b.position.z=-.12;m.position.z=.02;o.add(b);
  if(posts){const G=new Geo();for(const s of[-1,1])G.box(s*w*.42,0,-.05,.22,y+h,.22,'#7b7b78');o.add(new THREE.Mesh(G.make(),M.plain))}o.position.set(x,0,z);o.rotation.y=r;scene.add(o);return o}
function landmarks(scene){
  const add=(G,x,z,r=0,m=M.conc||M.plain)=>{const o=new THREE.Mesh(G.make(),m);o.position.set(x,0,z);o.rotation.y=r;o.castShadow=o.receiveShadow=true;scene.add(o);return o};
  W.solid=[];const solid=(x,z,w,d)=>W.solid.push([[x-w/2,z-d/2],[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2]]);
  // name boards by the nearest road
  for(const p of PLACES){if(p.en=='Hill Fort'){p.rx=p.x;p.rz=p.z;p.rh=0;continue}const n=nearRoad(p.x,p.z,e=>e.ok&&!e.el);if(!n)continue;p.rx=n.x;p.rz=n.z;p.rh=n.h;if(p.en[0]=='J'||p.en=='CMC Hospital'||p.en=='VIT Main Gate'||p.en=='Green Circle'||p.en=='Collector Office'||p.en=='Clock Tower'||p.en=='Science Centre'||p.en=='Vellore Fort')continue;const o=n.e.w/2+2.2,s=p.en[0]=='J'?-1:1;board(scene,[p.ta,p.en],n.x+Math.cos(n.h)*o*s,2.6,n.z-Math.sin(n.h)*o*s,n.h+Math.PI,4.2,1.7,'#0b6b3a','#fff')}
}
