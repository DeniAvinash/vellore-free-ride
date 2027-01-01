// No sudden changes: a detailed model melts into its own simpler copy before the two are exchanged, and things at the
// edge of sight dissolve in and out instead of blinking.
const FD={n:8,map:new Map(),noise:'fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))'};

// ---- a simpler copy of a model: corners that sit close together are pulled onto one of them, and what collapses is dropped.
// The detailed model remembers where each corner goes ('snap'), so it can slide there while it recedes
const rawOf=(a,i,c)=>a.isInterleavedBufferAttribute?a.data.array[i*a.data.stride+a.offset+c]:a.array[i*a.itemSize+c];
function simpler(g,want,cells){const P_=g.attributes.position,X=g.index;if(!P_?.array||!X?.array||g.attributes.snap)return g.far||null;const n=P_.count,p=P_.array,ix=X.array,lb=g.attributes.limb?.array;let cy=0,far=0;for(let i=0;i<n*3;i++)far=Math.max(far,Math.abs(p[i]));if(far>32)return null;for(let i=0;i<n;i++)cy+=p[i*3+1]/n;
  const id=new Int32Array(n);let best=null,rep=null;
  for(const c of cells){const M_=new Map(),R=[],S=[];for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],l=lb?(lb[i*2]<0?1:lb[i*2]>0?2:0)+(lb[i*2+1]>1?3:lb[i*2+1]>.1?6:0):0,k=((Math.floor(x/c+.5)+512)*1024+Math.floor(z/c+.5)+512)*1024*12+(Math.floor(y/c+.5)+256)*12+l,s=x*x+(y-cy)**2+z*z;let q=M_.get(k);if(q===undefined){M_.set(k,q=R.length);R.push(i);S.push(s)}else if(s>S[q]){S[q]=s;R[q]=i}id[i]=q}
    const out=[],seen=new Set(),m=R.length;for(let t=0;t<ix.length;t+=3){const a=id[ix[t]],b=id[ix[t+1]],d=id[ix[t+2]];if(a==b||b==d||a==d)continue;const lo=Math.min(a,b,d),hi=Math.max(a,b,d),k=(lo*m+(a+b+d-lo-hi))*m+hi;if(seen.has(k))continue;seen.add(k);out.push(ix[t],ix[t+1],ix[t+2])}
    best=out;rep=R;if(out.length/3<=want)break}
  if(best.length>ix.length*.75)return null;
  const sn=new Int16Array(n*4);for(let i=0;i<n;i++){const r=rep[id[i]];for(let c=0;c<3;c++)sn[i*4+c]=Math.round(p[r*3+c]*1000)}
  const to=new Int32Array(n).fill(-1),keep=[];const nx=new Uint16Array(best.length);if(best.length>65535*3)return null;for(let i=0;i<best.length;i++){const v=best[i];if(to[v]<0){to[v]=keep.length;keep.push(v)}nx[i]=to[v]}
  const o=new THREE.BufferGeometry(),bufs=new Map(),m=keep.length;for(const k in g.attributes){const a=g.attributes[k];if(k=='gait')continue;
    if(a.isInterleavedBufferAttribute){let b=bufs.get(a.data);if(!b){const s=a.data.stride,A=new a.data.array.constructor(m*s);for(let i=0;i<m;i++)for(let c=0;c<s;c++)A[i*s+c]=a.data.array[keep[i]*s+c];bufs.set(a.data,b=new THREE.InterleavedBuffer(A,s))}o.setAttribute(k,new THREE.InterleavedBufferAttribute(b,a.itemSize,a.offset,a.normalized))}
    else{const s=a.itemSize,A=new a.array.constructor(m*s);for(let i=0;i<m;i++)for(let c=0;c<s;c++)A[i*s+c]=k=='position'?sn[keep[i]*4+c]/1000:a.array[keep[i]*s+c];o.setAttribute(k,new THREE.BufferAttribute(A,s,a.normalized))}}
  o.setIndex(new THREE.BufferAttribute(nx,1));g.setAttribute('snap',new THREE.BufferAttribute(sn,4));g.far=o;return o}
// the detailed model's material: sliding starts at 55% of the exchange distance and is complete just before it
const MELT=new Map();
function melting(m,near){let c=MELT.get(m);if(c)return c;c=m.clone();const key=m.customProgramCacheKey();c.onBeforeCompile=(s,r)=>{m.onBeforeCompile(s,r);s.uniforms.uNr={value:near};s.vertexShader='attribute vec4 snap;uniform float uNr;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=mix(position,snap.xyz*.001,smoothstep(uNr*.55,uNr*.94,distance((modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xz,cameraPosition.xz)));').replace('vO=position;','vO=transformed;')};c.customProgramCacheKey=()=>'melt-'+key;MELT.set(m,c);return c}

// ---- dissolving: a few ready steps of each material, from nearly gone to nearly whole
function faded(m,l){let a=FD.map.get(m);if(!a)FD.map.set(m,a=[]);if(a[l])return a[l];const c=m.clone(),key=m.customProgramCacheKey();c.onBeforeCompile=(s,r)=>{m.onBeforeCompile(s,r);s.uniforms.uFd={value:l/FD.n};s.fragmentShader='uniform float uFd;\n'+s.fragmentShader.replace('void main() {','void main() {\nif('+FD.noise+'>uFd)discard;')};c.customProgramCacheKey=()=>'fade-'+key;return a[l]=c}
function setFade(o,f){if(o.fdm!==o.material)o.fd0=o.material;const l=f<=0?0:f>=1?FD.n:Math.max(1,Math.min(FD.n-1,Math.round(f*FD.n)));o.layers.mask=l?1:0;if(l)o.fdm=o.material=l==FD.n?o.fd0:faded(o.fd0,l)}
// lamps and signs brighten at dusk: the steps follow their original
function fadeSync(){for(const[m,a]of FD.map)for(const c of a)if(c){if(c.emissiveIntensity!==undefined)c.emissiveIntensity=m.emissiveIntensity;c.opacity=m.opacity;if(m.color)c.color.copy(m.color)}}
