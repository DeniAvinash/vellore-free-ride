// Flyovers: roads that the map marks as bridges over the railway are lifted on real decks, with ramps on both sides.
const DK={H:7.3,D:135,el:new Map(),seg:new Map(),edge:new Map(),list:[],n:0},KP=p=>Math.round(p[0]*10)+','+Math.round(p[1]*10),dcell=(x,z)=>Math.floor(x/20)*9973+Math.floor(z/20);
const crossSeg=(a,b,c,d)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0};
// The way in to Katpadi station: off the main road before the ramp, under the flyover, and round to the forecourt
const UND=[[-1719.9,-2957.1],[-1719,-2968],[-1715.5,-2981],[-1709.5,-2992],[-1701,-3000],[-1691,-3004],[-1680,-3003.5],[-1670,-2998.5],[-1662.5,-2989.5],[-1657.5,-2978],[-1653.5,-2965],[-1649.5,-2955],[-1646,-2950.3]];
function underRoad(){const at=(r,x,z)=>r.L.findIndex(p=>Math.hypot(p[0]-x,p[1]-z)<1.2),J=UND[UND.length-1],S=[-1644,-2940.9];
  for(const r of W.roads){if(r.c!=2)continue;let i;
    // the old ends of the forecourt road stopped at the flyover's wall
    if((i=at(r,-1656.9,-2946))>0&&at(r,-1668.3,-2941.4)==0)r.L.splice(0,i+1,J);
    else if((i=at(r,-1651.2,-2938.3))>0&&at(r,-1665.2,-2933.4)>0)r.L.splice(i,9,S,[-1646.8,-2944.2],J);
    else if(at(r,-1719.9,-2957.1)>=0||at(r,-1683.8,-2845.8)>=0&&(at(r,-1720.5,-2842.6)>=0||at(r,-1649.8,-2850.1)>=0)){r.c=1;r.w=7}}
  W.roads.push({c:1,w:7,ow:0,br:0,n:'',L:UND.map(p=>[...p])});
  const near=(x,z)=>UND.some((p,i)=>i&&segGap({a:UND[i-1],b:p},x,z)<6);for(const b of W.bins.values()){if(!b.p.length&&!b.e.length)continue;b.p=b.p.filter(p=>!near(p[0],p[1]));b.e=b.e.filter(e=>!near(e[1]/10,e[2]/10))}
  // open the boundary wall where the way out crosses it
  const gate=p=>p[0]<-1636&&p[0]>-1670&&p[1]<-2934&&p[1]>-2956,cut=([a,b])=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])),o=[];let c=null;for(let i=0;i<=n;i++){const p=[lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)];if(gate(p)){if(c&&c[1])o.push(c);c=null}else if(!c)c=[p];else c[1]=p}if(c&&c[1])o.push(c);return o};
  for(let i=-1680;i<=-1560;i+=60)for(let j=-2990;j<=-2930;j+=30){const b=W.bins.get(key(Math.floor(i/CS)+2000,Math.floor(j/CS)+2000));if(b&&!b.gate){b.gate=1;for(const k of['f','q','b'])b[k]=b[k].flatMap(s=>Math.abs(s[0][0]+1650)<130&&Math.abs(s[0][1]+2945)<90?cut(s):[s])}}}
function underSigns(scene){const x=-1645.9,z=-2806,r=.09,G=new Geo(),q=(u,v)=>[x+Math.cos(r)*u+Math.sin(r)*v,z-Math.sin(r)*u+Math.cos(r)*v];
  // a gantry over the main road, just before the turn
  for(const s of[-1,1]){const p=q(s*7.4,-.25);G.box(p[0],0,p[1],.32,8.2,.32,'#7b7b78',{r});(DK.sol??=[]).push(rectAt(p[0],p[1],0,.5,.5))}const c=q(0,-.25);G.box(c[0],7.9,c[1],15.1,.3,.3,'#7b7b78',{r});G.box(c[0],5.3,c[1],13.6,2.4,.14,'#8d9390',{r});const m=new THREE.Mesh(G.make(),M.plain);m.castShadow=true;scene.add(m);
  const a=q(-3.45,0),b=q(3.45,0);board(scene,['← காட்பாடி சந்திப்பு','← KATPADI JN','Below flyover'],a[0],5.3,a[1],r,6.7,2.4,'#0b6b3a','#fff',false);board(scene,['வி.ஐ.டி ↑','VIT, CHITTOOR ↑','Over flyover'],b[0],5.3,b[1],r,6.7,2.4,'#0b6b3a','#fff',false);
  board(scene,['காட்பாடி சந்திப்பு ↑','KATPADI JN ↑'],-1743.5,2.6,-2925,0,4,1.7,'#0b6b3a','#fff')}
function planDecks(){underRoad();const hits=[];for(const r of W.roads){if(!r.br||r.c>1)continue;let x=0;for(let i=1;i<r.L.length&&!x;i++)for(const l of W.rail){for(let j=1;j<l.length;j++)if(crossSeg(r.L[i-1],r.L[i],l[j-1],l[j])){x=1;break}if(x)break}if(!x&&r.L.some((p,i)=>i&&segGap({a:r.L[i-1],b:p},-1566,1374)<34)&&r.L.reduce((s,p,i)=>s+(i?Math.hypot(p[0]-r.L[i-1][0],p[1]-r.L[i-1][1]):0),0)>300)x=1;if(x){r.over=1;hits.push(r)}}
  // the Katpadi bridge carries both directions, though it is drawn as one line
  for(const r of hits)if(Math.hypot(r.L[0][0]+1677,r.L[0][1]+3135)<40){r.ow=0;r.w=11}
  // finer points near the bridges, so ramps curve smoothly
  for(const r of W.roads){if(r.c>1||!hits.some(h=>h.L.some(p=>r.L.some((q,i)=>Math.hypot(p[0]-q[0],p[1]-q[1])<500))))continue;const N=[r.L[0]];for(let i=1;i<r.L.length;i++){const a=r.L[i-1],b=r.L[i],n=Math.min(200,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6));for(let k=1;k<n;k++)N.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)]);N.push(b)}r.L=N}
  // height falls with distance along the road from the ends of the bridge
  const G=new Map(),add=(a,b,l)=>{let g=G.get(a);if(!g)G.set(a,g=[]);g.push([b,l])};for(const r of W.roads)if(r.c<2)for(let i=1;i<r.L.length;i++){const a=KP(r.L[i-1]),b=KP(r.L[i]),l=Math.hypot(r.L[i][0]-r.L[i-1][0],r.L[i][1]-r.L[i-1][1]);add(a,b,l);add(b,a,l)}
  const D=new Map(),q=[];for(const r of hits)for(const p of r.L){D.set(KP(p),0);q.push([0,KP(p)])}while(q.length){let m=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[m][0])m=i;const[d,u]=q.splice(m,1)[0];if(d>D.get(u))continue;for(const[v,l]of G.get(u)||[]){const e=d+l;if(e<DK.D&&e<(D.get(v)??1e9)){D.set(v,e);q.push([e,v])}}}
  for(const[k,d]of D){const t=d/DK.D;DK.el.set(k,DK.H*(1-t*t*(3-2*t)))}
  const put=(M_,a,b,o)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8)+1,s=new Set();for(let i=0;i<=n;i++)for(const[x,z]of[[0,0],[9,0],[-9,0],[0,9],[0,-9]])s.add(dcell(lerp(a[0],b[0],i/n)+x,lerp(a[1],b[1],i/n)+z));for(const k of s){let l=M_.get(k);if(!l)M_.set(k,l=[]);l.push(o)}};DK.put=put;
  W.roads.forEach((r,ri)=>{if(r.c>1)return;r.E=r.L.map(p=>DK.el.get(KP(p))||0);if(!r.E.some(h=>h>.05))return;for(let i=1;i<r.L.length;i++)if(r.E[i-1]>.03||r.E[i]>.03){const o={a:r.L[i-1],b:r.L[i],ha:r.E[i-1],hb:r.E[i],w:r.w/2+2.3,r};DK.list.push(o);put(DK.seg,o.a,o.b,o)}});
  // edges: a parapet above, and a retaining wall below until the deck is high enough to pass under
  for(const o of DK.list){const l=Math.hypot(o.b[0]-o.a[0],o.b[1]-o.a[1])||1,nx=-(o.b[1]-o.a[1])/l,nz=(o.b[0]-o.a[0])/l;o.s=[];for(const s of[1,-1]){const p=[o.a[0]+nx*o.w*s,o.a[1]+nz*o.w*s],q=[o.b[0]+nx*o.w*s,o.b[1]+nz*o.w*s],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];let open=0;for(const k of DK.seg.get(dcell(...m))||[])if(k!=o&&segGap(k,...m)<k.w-.35){open=1;break}o.s.push([p,q,open]);if(!open&&Math.max(o.ha,o.hb)>.9)put(DK.edge,p,q,{a:p,b:q,h:(o.ha+o.hb)/2})}
    if((o.ha-4.7)*(o.hb-4.7)<0){const t=(4.7-o.ha)/(o.hb-o.ha),c=[lerp(o.a[0],o.b[0],t),lerp(o.a[1],o.b[1],t)],p=[c[0]+nx*o.w,c[1]+nz*o.w],q=[c[0]-nx*o.w,c[1]-nz*o.w];o.ab=[p,q];put(DK.edge,p,q,{a:p,b:q,h:4.7,low:1})}}
  // nothing generated may stand in the way of a ramp
  for(const o of DK.list){const m=[(o.a[0]+o.b[0])/2,(o.a[1]+o.b[1])/2],i0=Math.floor(m[0]/CS)+2000,j0=Math.floor(m[1]/CS)+2000;for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const b=W.bins.get(key(i,j));if(!b)continue;b.p=b.p.filter(p=>segGap(o,p[0],p[1])>o.w+1.5);b.e=b.e.filter(e=>segGap(o,e[1]/10,e[2]/10)>o.w+Math.min(e[3],e[4])/20+.5)}}}
const segGap=(o,x,z)=>{const dx=o.b[0]-o.a[0],dz=o.b[1]-o.a[1],t=clamp(((x-o.a[0])*dx+(z-o.a[1])*dz)/(dx*dx+dz*dz||1),0,1);segGap.t=t;return Math.hypot(x-o.a[0]-dx*t,z-o.a[1]-dz*t)};
function deckH(x,z){const L=DK.seg.get(dcell(x,z));if(!L)return 0;let h=0;for(const o of L)if(segGap(o,x,z)<=o.w)h=Math.max(h,lerp(o.ha,o.hb,segGap.t));return h}
// ground height for something already at height y: on the deck if it came up the ramp, otherwise underneath
const HY=(x,z,y=0)=>{const d=deckH(x,z);return d>0&&y>d-1.7?Math.max(d,0):HH(x,z)};
const onDeck=(x,z,y)=>{const d=deckH(x,z);return d>.6&&y>d-1.7};
const eH=(e,s)=>{if(!e.H)return null;s=clamp(s,0,e.len);let i=1;while(i<e.cum.length-1&&e.cum[i]<s)i++;return lerp(e.H[i-1],e.H[i],(s-e.cum[i-1])/(e.cum[i]-e.cum[i-1]||1))};
const roadY=(e,s,x,z)=>{const h=eH(e,s);return h>.02?h:HH(x,z)};
function deckPush(x,z,r,on){let hit=null;const L=DK.edge.get(dcell(x,z));if(L)for(const e of L){if(on?e.low:e.h>4.7&&!e.low)continue;const dx=e.b[0]-e.a[0],dz=e.b[1]-e.a[1],t=clamp(((x-e.a[0])*dx+(z-e.a[1])*dz)/(dx*dx+dz*dz||1),0,1),ex=x-e.a[0]-dx*t,ez=z-e.a[1]-dz*t,d=Math.hypot(ex,ez),R=r+.18;if(d<R&&d>1e-4){x+=ex/d*(R-d);z+=ez/d*(R-d);hit=[ex/d,ez/d]}}return{x,z,hit}}
function buildDecks(){const T_=new Geo(),FP=RL.on?new Geo():T_,G=new Geo(),L=new Geo(),as=C('#5a5553'),fp=C('#cbbfaa'),cn=C('#d6ccba'),wl=C('#c2b59f'),ua=C('#8f8779');
  const railGap=(x,z)=>{let m=99;for(const l of W.rail)for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i];if(Math.min(a[0],b[0])-9>x||Math.max(a[0],b[0])+9<x||Math.min(a[1],b[1])-9>z||Math.max(a[1],b[1])+9<z)continue;m=Math.min(m,segGap({a,b},x,z))}return m};
  const dir=(r,i)=>{const a=r.L[Math.max(0,i-1)],b=r.L[Math.min(r.L.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]};
  W.roads.forEach((r,ri)=>{if(!r.E||r.c>1)return;let dist=0,pil=0,up=(ri%7)*.008;for(let i=1;i<r.L.length;i++){const a=r.L[i-1],b=r.L[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ha=r.E[i-1],hb=r.E[i];dist+=l;pil+=l;if(ha<=.03&&hb<=.03)continue;const na=dir(r,i-1),nb=dir(r,i),P_=(p,n,o,h)=>[p[0]+n[0]*o,h,p[1]+n[1]*o],W2=r.w/2,F=W2+2.3,q=(o1,o2,k,g,dy=0)=>{const A=P_(a,na,o1,ha+dy+up),B=P_(b,nb,o1,hb+dy+up),c=P_(b,nb,o2,hb+dy+up),d=P_(a,na,o2,ha+dy+up),u=RL.on?[o1/W2/2+.5,0,o1/W2/2+.5,1,o2/W2/2+.5,1,o2/W2/2+.5,0]:[A[0]/24,A[2]/24,B[0]/24,B[2]/24,c[0]/24,c[2]/24,d[0]/24,d[2]/24];const up_=(B[2]-A[2])*(d[0]-A[0])-(B[0]-A[0])*(d[2]-A[2]);up_>0?g.quad(A,B,c,d,k,u):g.quad(d,c,B,A,k,[u[6],u[7],u[4],u[5],u[2],u[3],u[0],u[1]])};
      q(W2,-W2,as,T_);q(F,W2,fp,FP,Math.min(.12,ha*.1));q(-W2,-F,fp,FP,Math.min(.12,ha*.1));if(!r.ow&&r.w>9&&Math.floor(dist/9)!=Math.floor((dist-l)/9))q(.09,-.09,[1,1,1],L,.03);
      const o=DK.list.find(k=>k.r==r&&k.a==a);const hi=(ha+hb)/2>4.7;for(const s of[0,1]){const sg=s?-1:1,op=o&&o.s[s][2];const A=P_(a,na,F*sg,0),B=P_(b,nb,F*sg,0),v=(p,y)=>[p[0],y,p[2]];if(!op){const pr=Math.max(ha,hb)>.9?1:.02;G.quad(v(A,ha+pr),v(A,hi?ha-1:0),v(B,hi?hb-1:0),v(B,hb+pr),wl);
            if(pr>.5){const A2=P_(a,na,(F-.26)*sg,0),B2=P_(b,nb,(F-.26)*sg,0);G.quad(v(B2,hb+pr),v(B2,hb),v(A2,ha),v(A2,ha+pr),cn);G.quad(v(A,ha+pr),v(B,hb+pr),v(B2,hb+pr),v(A2,ha+pr),cn)}}}
      if(hi){const A=P_(a,na,F,ha-1),B=P_(b,nb,F,hb-1),c=P_(b,nb,-F,hb-1),d=P_(a,na,-F,ha-1);G.quad(A,B,c,d,ua);
        if(pil>13){const rot=Math.atan2(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(railGap(...m)>2.6&&Math.min(...[-1,1].map(s=>railGap(m[0]+na[0]*s*W2*.55,m[1]+na[1]*s*W2*.55)))>2.4&&offLow(...m)){pil=0;const h=(ha+hb)/2-1;for(const s of[-1,1]){const x=m[0]+na[0]*s*W2*.55,z=m[1]+na[1]*s*W2*.55;G.box(x,0,z,1.3,h-.9,1.3,'#c9bfac',{r:rot});(DK.sol??=[]).push(rectAt(x,z,rot,1.4,1.4))}G.box(m[0],h-.9,m[1],F*2-1,.9,1.6,'#d6ccba',{r:rot})}}}
      if(o&&o.ab){const[p,q_]=o.ab;G.quad([p[0],4.7,p[1]],[p[0],0,p[1]],[q_[0],0,q_[1]],[q_[0],4.7,q_[1]],wl)}}
    // round off the joins between separate stretches of road
    for(const i of[0,r.L.length-1]){const h=r.E[i];if(h<.05)continue;const p=r.L[i],o=r.w/2;for(let k=0;k<10;k++){const a=k/10*TAU,b=(k+1)/10*TAU;T_.tri([p[0],h+.004,p[1]],[p[0]+Math.sin(a)*o,h+.004,p[1]+Math.cos(a)*o],[p[0]+Math.sin(b)*o,h+.004,p[1]+Math.cos(b)*o],as,RL.on?[.5,0,.5,1,.5,2]:[p[0]/24,p[1]/24,p[0]/24+.1,p[1]/24,p[0]/24,p[1]/24+.1])}}});
  const add=(g,m)=>{if(!g.p.length)return;const o=new THREE.Mesh(g.make(),m);o.castShadow=o.receiveShadow=true;scene.add(o)};const lift=k=>{const m=k?surf(M.flat,k):M.flat.clone();m.depthTest=m.depthWrite=true;m.side=THREE.DoubleSide;return m};add(T_,lift(RL.on&&'road'));if(RL.on)add(FP,lift('pave'));add(G,M.conc||M.plain);const lm=new THREE.MeshBasicMaterial({color:0xf6ecd0,side:THREE.DoubleSide});add(L,lm)}
// pillars must not land on a road that runs underneath
const offLow=(x,z)=>{let ok=true;segsNear(x,z,14,q=>{if(q.e.el)return;if(segGap({a:q.a,b:q.b},x,z)<q.e.w/2+4.5)ok=false});return ok};
