// Places on the big map and the minimap: categories, icons, filters, zoom.
const CATS={sight:['Sights','#b3541e','M12 2l3 6.6 7 .7-5.3 4.8 1.600 7L12 17.400 5.700 21l1.600-7L2 9.300l7-.7z'],
 cinema:['Cinemas','#c2185b','M3 9h12v10H3zM16 12.500l5-3v9l-5-3zM6.500 3a2.600 2.600 0 1 0 .01 0zM12 3a2.600 2.600 0 1 0 .01 0z'],
 temple:['Temples','#d8262c','M11 1h2v3h-2zM9 4h6l1 4H8zM7 8.500h10l1 4.500H6zM4 13.500h16V22h-5.500v-5h-5v5H4z'],
 church:['Churches','#27506b','M11 1h2v2h2v2h-2v3l6 5v9h-5v-5h-4v5H5v-9l6-5V5H9V3h2z'],
 mosque:['Mosques','#12775a','M12 2c1 2.500 6 4.500 6 9H6c0-4.500 5-6.500 6-9zM3 8h2v14H3zM19 8h2v14h-2zM6 12h12v10h-4v-4a2 2 0 0 0-4 0v4H6z'],
 transport:['Bus and train','#1746a2','M4 3h16v15H4zM6 5v6h12V5zM6 18.500h3V21H6zM15 18.500h3V21h-3z'],
 hospital:['Hospitals','#c81e1e','M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'],
 college:['Colleges','#5b3a9a','M12 4L1 9.500l11 5.500 11-5.500zM5 13v4.500c2 2 4.500 3 7 3s5-1 7-3V13l-7 3.500z'],
 school:['Schools','#a86a00','M3 4c3-1 6-.8 8.300 1v15C8.500 18.500 6 18.300 3 19zM21 4c-3-1-6-.8-8.300 1v15c2.800-1.500 5.300-1.700 8.300-1z'],
 sport:['Sports','#0f7f8a','M12 2a10 10 0 1 0 .01 0zM12 7l4.800 3.500-1.800 5.600H9l-1.800-5.600z'],
 food:['Restaurants','#c4621a','M5 2h1.500v6h1V2H9v6h1V2h1.500v7.500L9.500 11.500V22h-2V11.500L5 9.500zM15 2c3 1 4 4 4 8v3h-2v9h-2z'],
 hall:['Marriage halls','#b0174f','M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7.500-10 13z'],
 shop:['Shopping','#8e3a8e','M5 8h14l1 14H4zM8 8a4 4 0 0 1 8 0h-2a2 2 0 0 0-4 0z'],
 fuel:['Petrol','#3f4a50','M4 2h10v20H4zM6 4v5h6V4zM15 8h2.500v9a1 1 0 0 0 2 0V9l-3-3 1.300-1.300L21.500 8v9a3 3 0 0 1-6 0v-5H15z'],
 park:['Parks','#3d7a2a','M12 1l6 8h-3l4 6h-5.500v7h-3v-7H5l4-6H6z'],
 service:['Police and services','#31486b','M12 1l9 3.500v6c0 6-4 10-9 12.500-5-2.500-9-6.500-9-12.500v-6z'],
 stay:['Hotels','#6a5540','M2 5h2.500v8H22v7h-2.500v-3h-15v3H2zM6 8h7v4H6z']};
// from the map export: name, category, x, z
const MORE=`Government Museum|sight|-2433|2785;Victoria Memorial Pillar|sight|-2169|3114;Muthu Mandapam|sight|-1996|1077;Sepoy Mutiny Pillar|sight|-2327|2309;Periyar Statue|sight|-1173|-594;Thiruvalluvar Statue|sight|483|-3006
Sevur Station|transport|4093|-3001
Naruvi Hospitals|hospital|-1198|1165;Govt Pentland Hospital|hospital|-1923|3208;Schell Eye Hospital|hospital|-2053|3495;Gita Mathai Hospital|hospital|-1340|3179;Fathima Hospital|hospital|-1459|3060;Kumaran Hospital|hospital|-1626|-141;Sakthi Amma Hospital|hospital|1295|951;Lakshmi Hospital|hospital|-1669|-2635;Jansi Hospital|hospital|-4301|2528;Sandhya Hospital|hospital|1747|705;Nalam Hospital|hospital|143|1104;Sarada Hospital|hospital|482|1358;VIT Health Centre|hospital|246|-2749
Fire Station|service|-2292|3378;Head Post Office|service|-2178|3222;Gandhi Nagar Post Office|service|-1165|-1162;District Central Library|service|-2256|3369
GRT Jewellers|shop|-1553|1250;Jos Alukkas|shop|-2081|1893;Ramanas Mall|shop|-1537|-606;More Supermarket|shop|-1160|-1252
Fort Park|park|-2260|2660;Children's Park|park|-2304|2449;Periyar Park|park|-2557|3021;Kalpana Chawla Ground|park|454|-2627;Greenos|park|655|-2738
Benzz Park|stay|-2058|1738;Hotel Grand Krishna|stay|2544|501;SMS Grand Inn|stay|-47|1054;C.M. Guest House|stay|-1394|1272;M Square|stay|-2076|1921;Mount Paradise|stay|-369|1024`;
const CAT_OF={'Jalakandeswarar Temple':'temple','CMC Hospital':'hospital','Old Bus Stand':'transport','New Bus Stand':'transport','Katpadi Junction':'transport','Town Station':'transport','Anna Bazaar':'shop','Velocity Cinema':'cinema','VIT Main Gate':'college'};
let POI=[],catOn='all',zoomI=1;const ZW=[1100,1750,2800,4400],svg=c=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${CATS[c][2]}"/></svg>`;
function initPOI(){const add=(n,c,x,z,o={})=>{if(Math.abs(x)>W.hx||z<-W.hz||z>W.hs)return;const r=nearRoad(x,z,e=>e.ok&&!e.el);if(r)POI.push({n,c,x,z,rx:r.x,rz:r.z,...o})};
  for(const p of PLACES)if(p.rx!=null)POI.push({n:p.en,ta:p.ta,c:CAT_OF[p.en]||'sight',x:p.x,z:p.z,rx:p.rx,rz:p.rz,big:1,lab:p.en=='VIT Main Gate'?'VIT':''});
  const has=(n)=>POI.some(p=>p.big&&p.n==n);for(const[L,c]of[[CIN,'cinema'],[TEM,'temple'],[CHU,'church'],[MOS,'mosque'],[STAD,'sport'],[CRICK,'sport'],[MKT,'shop'],[CLO,'shop'],[JWL.filter(s=>!s.hot),'shop'],[JWL.filter(s=>s.hot),'food'],[FOOD,'food'],[WED,'hall'],[DLR,'shop'],[POL,'service'],[CRT,'service'],[BUNK,'fuel'],[COL,'college'],[SCHOOLS,'school']])for(const s of L)if(s.ok&&!has(s.n))add(s.n,c,s.cx,s.cz,s.key?{key:1}:{});
  for(const l of MORE.split(/[;\n]/)){let[n,c,x,z]=l.split('|');const own=W.named.find(o=>o.n==n&&o.P);if(own)[x,z]=own.c;add(n,c,+x,+z);if(own)continue;
    // spots with no building of their own still get a floating name when you pass
    if(!W.named.some(o=>Math.hypot(o.c[0]-x,o.c[1]-z)<30))W.named.push({n,c:[+x,+z],lv:1})}
  const rank=Object.keys(CATS);POI.sort((a,b)=>(b.big||0)-(a.big||0)||(b.key||0)-(a.key||0)||rank.indexOf(a.c)-rank.indexOf(b.c));for(const c in CATS)CATS[c].p2=new Path2D(CATS[c][2]);
  $('cats').replaceChildren(...['all',...rank].filter(c=>c=='all'||POI.some(p=>p.c==c)).map(c=>{const b=document.createElement('button');b.dataset.c=c;if(c!='all'){b.innerHTML=svg(c);b.style.setProperty('--k',CATS[c][1])}b.append(c=='all'?'All':CATS[c][0]);b.onclick=()=>{catOn=c;listPlaces();if(c!='all')fitPins();layPins()};return b}));
  const pins=$('pins');for(const p of POI){const b=p.el=document.createElement('button');b.className='pin'+(p.big?' big':'');b.style.cssText=`left:${(p.x+W.hx)/W.hx/2*100}%;top:${(p.z+W.hz)/(W.hz+W.hs)*100}%;--k:${CATS[p.c][1]}`;b.innerHTML=svg(p.c);const s=document.createElement('span');s.textContent=p.lab||p.n;if(p.lab)s.className='nm';b.append(s);b.setAttribute('aria-label',p.n);b.onclick=e=>{e.stopPropagation();pickPOI(p)};pins.append(b)}}
const shown=()=>POI.filter(p=>catOn=='all'||p.c==catOn);
function listPlaces(){for(const b of $('cats').children)b.classList.toggle('on',b.dataset.c==catOn);const D=p=>Math.hypot(p.x-P.x,p.z-P.z),L=shown();if(catOn=='all')L.splice(0,L.length,...L.filter(p=>p.big));L.sort((a,b)=>D(a)-D(b));$('pl').scrollLeft=0;
  $('pl').replaceChildren(...L.map(p=>{const b=document.createElement('button'),s=document.createElement('small'),d=D(p);b.textContent=p.n;s.textContent=(d>950?(d/1000).toFixed(1)+' km':Math.round(d/10)*10+' m')+(p.big&&found.has(p.n)?', found':'');b.append(s);b.classList.toggle('on',sel?.poi==p);b.onclick=()=>{pickPOI(p);centre(p.x,p.z,true)};p.li=b;return b}))}
function pickPOI(p){choose(p.rx,p.rz,p.n);sel.poi=p;for(const q of POI)q.li?.classList.toggle('on',q==p);p.li?.scrollIntoView?.({block:'nearest',inline:'center'});layPins()}
// a tap that just misses an icon or its name still counts
function pinNear(cx,cy){let b=null,d=26;for(const p of POI){if(p.el.hidden)continue;const r=p.el.getBoundingClientRect(),q=Math.hypot(r.left+r.width/2-cx,r.top+r.height/2-cy);if(q<d){d=q;b=p}}return b}
const mapW=()=>Math.max(innerWidth,ZW[zoomI]);
function centre(x,z,smooth){const m=$('ms'),k=mapW()/W.hx/2;m.scrollTo({left:(x+W.hx)*k-m.clientWidth/2,top:(z+W.hz)*k-m.clientHeight/2,behavior:smooth?'smooth':'instant'})}
function setZoom(i,x,z){const m=$('ms'),k=mapW()/W.hx/2;x??=(m.scrollLeft+m.clientWidth/2)/k-W.hx;z??=(m.scrollTop+m.clientHeight/2)/k-W.hz;zoomI=clamp(i,0,ZW.length-1);const w=mapW();$('mc').style.width=w+'px';$('mc').style.height=w*(W.hz+W.hs)/W.hx/2+'px';$('zi').disabled=zoomI==ZW.length-1;$('zo').disabled=zoomI==0;centre(x,z);paintMap();layPins()}
// after choosing a category, zoom out only as far as needed to bring one into view
function fitPins(){const m=$('ms'),L=shown();if(!L.length)return;const n=L.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0],k=mapW()/W.hx/2,vis=p=>{const x=(p.x+W.hx)*k-m.scrollLeft,z=(p.z+W.hz)*k-m.scrollTop;return x>20&&z>20&&x<m.clientWidth-20&&z<m.clientHeight-20};if(!L.some(vis))centre(n.x,n.z,true)}
// biggest places first; anything that would overlap waits for a closer zoom
function layPins(){const k=mapW()/W.hx/2,I=[],L=[],hit=(A,b)=>A.some(a=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3]),on=new Set(shown());let hid=0;const vis=[],order=sel?.poi?[sel.poi,...POI.filter(p=>p!=sel.poi)]:POI;
  for(const p of order){const e=p.el,x=(p.x+W.hx)*k,y=(p.z+W.hz)*k,r=p.big?15:13,b=[x-r,y-r,x+r,y+r];e.className='pin'+(p.big?' big':'')+(sel?.poi==p?' sel':'')+(p.big&&found.has(p.n)?' got':'');e.style.translate='';if(on.has(p)&&hit(I,b)&&(zoomI==ZW.length-1||sel?.poi==p)){ // at full zoom nothing stays hidden: slide it to the nearest gap
      for(let q=1;q<40;q++){const a=q*2.4,d=9+q*2.1,dx=Math.cos(a)*d,dy=Math.sin(a)*d,m=[x+dx-r,y+dy-r,x+dx+r,y+dy+r];if(!hit(I,m)){e.hidden=false;e.style.translate=dx.toFixed(0)+'px '+dy.toFixed(0)+'px';I.push(m);vis.push([p,x+dx,y+dy,r]);break}}continue}
    if(!on.has(p)||hit(I,b)){e.hidden=true;if(on.has(p))hid++;continue}e.hidden=false;I.push(b);vis.push([p,x,y,r])}
  // a place with a short bold name of its own is named first, and always
  vis.sort((a,b)=>(b[0].lab?1:0)-(a[0].lab?1:0));
  for(const[p,x,y,r]of vis){const w=p.lab?p.lab.length*12+6:p.n.length*6.7+6,h=p.lab?21:15;let ok='';for(const[c,a]of[['lb',[x-w/2,y+r,x+w/2,y+r+h]],['lr',[x+r,y-h/2,x+r+w,y+h/2]],['ll',[x-r-w,y-h/2,x-r,y+h/2]],['lt',[x-w/2,y-r-h,x+w/2,y-r]]]){if(I.some(q=>q[0]!=x-r&&hit([q],a))||hit(L,a))continue;L.push(a);ok=c;break}if(!ok&&p.lab){ok='lt';L.push([x-w/2,y-r-h,x+w/2,y-r])}if(ok)p.el.classList.add(ok)}
  $('mh').textContent=hid&&zoomI<ZW.length-1?hid+' more when you zoom in':''}
// the same icons on the small map, kept upright
function miniPOI(g,S){for(const p of POI){const dx=p.x-P.x,dz=p.z-P.z,d=dx*dx+dz*dz;if(d>200*200)continue;g.save();g.translate(p.x,p.z);g.rotate(-(Math.PI+yawT));g.scale(1/S,1/S);g.fillStyle='#fff4d9';g.beginPath();g.arc(0,0,14,0,7);g.fill();g.fillStyle=CATS[p.c][1];g.beginPath();g.arc(0,0,12,0,7);g.fill();g.fillStyle='#fff';g.scale(.62,.62);g.translate(-12,-12);g.fill(CATS[p.c].p2,'evenodd');g.restore()}}
