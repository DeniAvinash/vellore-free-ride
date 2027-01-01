// Anonymous play statistics and error reports, for the public site only.
// Nothing is stored on the player's device, and no names, cookies or exact locations are sent.
(()=>{const KEY='phc_wyu5RvXXg7Ch6HP2btWY5EJv6zTWubbmLtnYLzDCzGzs',HOST='https://us.i.posthog.com',LIVE=location.hostname=='deniavinash.github.io'||window.STATS_TEST;
const t0=performance.now(),secs=t=>Math.round((performance.now()-t)/1000),safe=(f,d=null)=>{try{return f()}catch(e){return d}};
let ph=null,q=[],began=0,ended=0,left=60,seen={},pend=null,j0=0,g0=0,lastV='',nErr=0,taps=0,far_=0,p0=null;addEventListener('pointerdown',()=>{if(began)taps++},true);
const doing=()=>safe(()=>GM?'game '+GM.k:TSK?'job '+TSK.k:FE?'festival '+FE.k:started?(P.foot?'walking':'riding'):'start screen','loading');
const ctx=()=>({doing:doing(),vehicle:safe(()=>P.foot?'on foot':P.type),near:safe(()=>$('road').textContent),graphics:safe(()=>RL.on?'high':'low'),weather:safe(()=>WX.k),minutes:began?+(secs(began)/60).toFixed(1):0});
const send=(n,p={})=>{if(!LIVE)return;ph?safe(()=>ph.capture(n,p)):q.push([n,p])};
const err=(e,where)=>{const m=String(e?.message||e||'unknown').slice(0,300),k=m+(e?.stack||'').split('\n')[1];seen[k]=(seen[k]||0)+1;if(seen[k]>2||nErr++>14||!LIVE)return;const x=e instanceof Error?e:new Error(m),p={...ctx(),where};ph?safe(()=>ph.captureException(x,p)):q.push(['!',x,p])};
addEventListener('error',e=>{if(e.target&&e.target!==window&&(e.target.src||e.target.href))return err(new Error('Could not load '+String(e.target.src||e.target.href).split('/').pop()),'file');err(e.error||new Error(e.message),'game')},true);
addEventListener('unhandledrejection',e=>err(e.reason,'promise'));
window.onPay=n=>{if(!(n>0))return;if(pend){const j=pend;pend=null;return send('job_finished',{job:j.k,pay:n,seconds:secs(j0)})}safe(()=>{if(!GM&&!TSK&&job&&job.fare)send('fare_finished',{vehicle:P.type,pay:n})})};
window.onLoadFail=e=>{err(e,'loading');send('load_failed',{message:String(e?.message||e).slice(0,200)})};
const wrap=(n,f)=>{const o=window[n];if(typeof o=='function')window[n]=function(...a){return f(()=>o.apply(this,a),a)}};
function hook(){
  wrap('go',(run)=>{const was=safe(()=>started);run();if(!was){began=performance.now();send('ride_started',{seconds_on_start_screen:secs(t0)})}});
  wrap('enter',(run,[r])=>{run();if(began&&r&&r.type!=lastV){lastV=r.type;send('vehicle_used',{vehicle:r.type})}});
  wrap('startJob',(run,[k])=>{run();j0=performance.now();send('job_started',{job:k})});
  wrap('endJob',run=>{const T_=safe(()=>TSK);run();if(T_){const j=pend={k:T_.k};setTimeout(()=>{if(pend==j){pend=null;send('job_not_finished',{job:j.k,seconds:secs(j0)})}},0)}});
  wrap('startGame',(run,[k])=>{run();g0=performance.now();send('game_started',{game:k})});
  wrap('doneGame',(run,a)=>{const k=safe(()=>GM.k);run();send('game_finished',{game:k,result:String(a[0]).slice(0,60),pay:a[1],best:!!a[2],seconds:secs(g0)})});
  wrap('leaveGame',run=>{const g=safe(()=>GM);if(g&&!g.over)send('game_left',{game:g.k,seconds:secs(g0)});run()});
  wrap('festival',(run,[k,quiet])=>{run();if(!quiet)send('festival_chosen',{festival:k||'none'})});
  document.getElementById('go').onclick=()=>window.go();document.getElementById('gx').onclick=()=>window.leaveGame();
  const on=(id,f)=>document.getElementById(id)?.addEventListener('click',f);
  on('jump',()=>send('jumped_to_place',{place:safe(()=>[...document.querySelectorAll('.pin.sel')].map(p=>p.getAttribute('aria-label')||p.textContent)[0]||document.getElementById('mi').textContent.split(' chosen')[0].replace('Route set to ',''))}));
  on('mini',()=>send('map_opened'));for(const[id,n]of[['bcam','view'],['bsky','time'],['bwx','weather'],['brad','radio'],['bsfx','sfx']])on(id,()=>setTimeout(()=>send('setting_changed',{setting:n,value:safe(()=>n=='weather'?WXN[WX.k][0]:document.getElementById(id).textContent)}),0));
  on('gfx',()=>send('setting_changed',{setting:'graphics'}));
  // a light check now and then: places found, an empty tank, and how smoothly it runs
  let nf=safe(()=>found.size,0),dry=0,fr=0,ft=0,sent=0;const tickF=()=>{fr++;requestAnimationFrame(tickF)};requestAnimationFrame(tickF);
  setInterval(()=>{if(!began||document.hidden){fr=0;ft=performance.now();return}safe(()=>{p0??=[P.x,P.z];far_=Math.max(far_,Math.round(Math.hypot(P.x-p0[0],P.z-p0[1])));if(found.size>nf){nf=found.size;send('place_found',{place:[...found].pop(),found:nf})}const d=me.fuel===0;if(d&&!dry)send('petrol_empty',{vehicle:me.type});dry=d});
    const s=(performance.now()-ft)/1000,m=secs(began);if(ft&&(sent==0&&m>=8||sent==1&&m>=45||sent==2&&m>=300)){sent++;send('performance',{fps:Math.round(fr/s*10)/10,taps,furthest_metres:far_,frame_ms:window.SPEED?.ms,sharpness:safe(()=>PR),shadows:safe(()=>rn.shadowMap.enabled),graphics:safe(()=>RL.on?'high':'low'),after_seconds:m})}fr=0;ft=performance.now()},3000);
  report()}
let zm=0;window.onZoom=()=>{if(!zm++)send('page_zoomed',ctx())};
window.onLost=()=>send('graphics_lost',ctx());
const bye=()=>{if(ended)return;ended=1;const p={minutes:began?+(secs(began)/60).toFixed(1):0,started:!!began,...ctx(),taps,furthest_metres:far_,frame_ms:window.SPEED?.ms,sharpness:safe(()=>PR),cash:safe(()=>cash),places_found:safe(()=>found.size)};if(ph)safe(()=>ph.capture('session_ended',p,{transport:'sendBeacon',send_instantly:true}))};
document.addEventListener('visibilitychange',()=>{if(document.hidden)bye();else ended=0});addEventListener('pagehide',bye);
// a way for players to tell us about things that go wrong without an error
function report(){const t=document.getElementById('tools');if(!t)return;const b=document.createElement('button');b.className='t';b.id='brep';b.textContent='Report a problem';t.append(b);
  const s=document.createElement('section');s.id='rep';s.hidden=true;s.setAttribute('role','dialog');s.setAttribute('aria-labelledby','rph');s.innerHTML='<form><h2 id="rph">Report a problem</h2><label for="rpt">What went wrong?</label><textarea id="rpt" rows="4" maxlength="500" required placeholder="For example: my auto got stuck near the bridge"></textarea><p>No personal details needed. Your vehicle and spot on the game map are sent too, so the problem can be found.</p><div><button type="button" id="rpx">Cancel</button><button type="submit">Send</button></div></form>';document.body.append(s);
  const c=document.createElement('style');c.textContent='#brep{grid-column:1/-1}#rep{position:fixed;inset:0;z-index:7;background:#24110fb0;display:flex;align-items:center;justify-content:center;padding:16px}#rep form{width:min(100%,400px);background:#fff4d9;color:#24110f;border-radius:20px;padding:16px;touch-action:auto}#rep h2{margin:0 0 8px;font-size:22px;line-height:1.1}#rep label{font-weight:700;font-size:15px}#rep textarea{display:block;width:100%;margin:6px 0;padding:10px;font:500 16px/1.35 inherit;font-family:inherit;color:#24110f;background:#fff;border:2px solid #24110f40;border-radius:12px;resize:none;user-select:text;-webkit-user-select:text;touch-action:auto}#rep p{margin:0 0 12px;font-size:13px;line-height:1.35;color:#4a332e}#rep div{display:flex;gap:10px;justify-content:flex-end}#rep div button{height:46px;padding:0 20px;border-radius:14px;font-weight:800;font-size:16px;background:#24110f1f}#rep div button[type=submit]{background:#ffc527;box-shadow:0 3px 0 #a86d00}';document.head.append(c);
  const box=s.querySelector('textarea'),shut_=()=>{s.hidden=true;box.blur();safe(()=>{paused=false;AC?.resume()})};for(const k of['keydown','keyup','pointerdown'])s.addEventListener(k,e=>{e.stopPropagation();if(k=='keydown'&&e.key=='Escape')shut_()});
  b.onclick=()=>{safe(()=>menuOpen(false));safe(()=>{paused=true;AC?.suspend()});s.hidden=false;box.value='';box.focus()};s.querySelector('#rpx').onclick=shut_;
  s.querySelector('form').onsubmit=e=>{e.preventDefault();const v=box.value.trim();if(!v)return;send('problem_reported',{message:v.replace(/\S+@\S+\.\S+/g,'[email removed]').replace(/\+?\d(?:[\s().-]*\d){7,}/g,'[number removed]'),...ctx(),x:safe(()=>Math.round(P.x)),z:safe(()=>Math.round(P.z)),screen:innerWidth+'x'+innerHeight});shut_();safe(()=>say('Thank you!','Your report has been sent',2400))}}
function lib(){if(!LIVE)return;const s=document.createElement('script');s.src='lib/posthog.js';s.async=true;window.posthog=Object.assign([],{__SV:1,_i:[[KEY,{api_host:HOST,cookieless_mode:'always',person_profiles:'never',respect_dnt:true,opt_out_useragent_filter:!!window.STATS_TEST,autocapture:false,rageclick:false,capture_pageview:true,capture_pageleave:false,capture_heatmaps:false,capture_dead_clicks:false,capture_performance:false,capture_exceptions:false,disable_session_recording:true,disable_surveys:true,advanced_disable_flags:true,disable_external_dependency_loading:true,loaded(p){ph=p;p.register&&p.register({game_version:window.GAME_VERSION||'?'});for(const a of q)a[0]=='!'?safe(()=>p.captureException(a[1],a[2])):safe(()=>p.capture(a[0],a[1]));q=[]}},undefined]]});document.head.append(s)}
// wait for the game to finish loading, so this never slows it down
const b=document.getElementById('go');let n=0;const w=setInterval(()=>{n++;const t=b.textContent;if(t=='Start riding'||began){clearInterval(w);hook();send('game_loaded',{frame_ms:window.SPEED?.ms,frame_ms_after:window.SPEED?.eased,seconds:secs(t0),graphics:safe(()=>RL.on?'high':'low'),touch:matchMedia('(pointer:coarse)').matches,installed:matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||!!navigator.standalone});lib()}
  else if(t=='Could not load'||n==40&&!safe(()=>rn)){clearInterval(w);if(t!='Could not load'){const gl=safe(()=>!!document.createElement('canvas').getContext('webgl2'));b.textContent='Could not start';document.getElementById('intro').textContent=gl?'Something went wrong. Reload the page to try again.':'This browser cannot show 3D graphics. Try another browser or device.';send('load_failed',{message:gl?'game script stopped':'no 3D graphics'})}lib()}
  else if(n==360)send('load_slow',{stage:t})},250);
})();
