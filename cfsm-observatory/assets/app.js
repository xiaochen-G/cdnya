'use strict';
/* Observatory — original CF-Server-Monitor theme.
   Public API only: /api/config, /api/servers, /api/server,
   /api/history/all and WS /api/ws (see upstream theme-develop.md). */
const $=(s,el)=>(el||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const num=v=>{const n=Number(v);return isFinite(n)?n:0;};
function fmtBytes(v){v=Math.max(0,num(v));if(v<1024)return v.toFixed(0)+' B';const u=['KB','MB','GB','TB','PB'];let i=-1;do{v/=1024;i++;}while(v>=1024&&i<u.length-1);return v.toFixed(v>=100?0:1)+' '+u[i];}
const fmtSpeed=v=>fmtBytes(v)+'/s';
function fmtMB(mb){const v=num(mb);return v>=1024?(v/1024).toFixed(v>=10240?0:2)+' GB':v.toFixed(0)+' MB';}
function pct(used,total){return num(total)?clamp(num(used)/num(total)*100,0,100):0;}
function isOnline(s){if(!s)return false;if(typeof s.is_online==='boolean')return s.is_online;const t=num(s.last_updated);return !!t&&Date.now()-t<5*60*1000;}
function fmtUptime(boot){const b=num(boot);if(!b)return '—';let s=Math.max(0,Math.floor((Date.now()-b)/1000));const d=Math.floor(s/86400);s-=d*86400;const h=Math.floor(s/3600);const m=Math.floor(s%3600/60);return d?d+'d '+h+'h':h?h+'h '+m+'m':m+'m';}
function expireDays(s){const raw=s&&s.expire_date;if(raw==null||raw==='')return null;let ms=Number(raw);if(!isFinite(ms)||ms<=0)ms=Date.parse(String(raw));if(!isFinite(ms))return null;if(ms<1e12)ms*=1000;const n=new Date();return Math.ceil((ms-new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime())/86400000);}
/* traffic_limit: doc shows strings like "1TB"; this panel stores GB numbers. Accept both. */
function limitBytes(s){const raw=s&&s.traffic_limit;if(raw==null||raw==='')return 0;if(typeof raw==='number'||/^\d+(\.\d+)?$/.test(String(raw).trim()))return num(raw)*1024*1024*1024;const m=String(raw).trim().match(/^([\d.]+)\s*([KMGT]B?|B)$/i);if(!m)return 0;const mult={B:1,K:1024,KB:1024,M:1024**2,MB:1024**2,G:1024**3,GB:1024**3,T:1024**4,TB:1024**4};return parseFloat(m[1])*(mult[m[2].toUpperCase()]||0);}
function flagHTML(code){const c=String(code||'').trim().toUpperCase();if(!/^[A-Z]{2}$/.test(c))return '';return '<img class="flag" src="/flags/'+c.toLowerCase()+'.svg" alt="'+c+'" loading="lazy" onerror="this.remove()">';}

/* ---------- API base (same-origin unless meta apiBase says otherwise) ---------- */
function apiBase(){const meta=document.querySelector('meta[name="apiBase"]');if(meta&&meta.content){const first=meta.content.split(',').map(s=>s.trim()).filter(Boolean)[0];if(first)return first.replace(/\/+$/,'');}return location.origin;}
const API=apiBase();
const SAME_ORIGIN=(()=>{try{return new URL(API).origin===location.origin;}catch(_){return true;}})();
let config=null,turnstileToken=null,turnstilePromise=null;
function headers(){const h={'Content-Type':'application/json'};const jwt=localStorage.getItem('jwt_token');if(jwt)h.Authorization='Bearer '+jwt;const v=localStorage.getItem('cfsm_turnstile_verified');if(v)h['X-Turnstile-Verified']=v;else if(turnstileToken)h['X-Turnstile-Token']=turnstileToken;return h;}
function ensureTurnstile(){
  if(!config||config.turnstile_enabled!==true||!config.turnstile_site_key)return Promise.resolve(true);
  if(localStorage.getItem('cfsm_turnstile_verified')||turnstileToken)return Promise.resolve(true);
  if(turnstilePromise)return turnstilePromise;
  turnstilePromise=new Promise(resolve=>{
    const box=$('#turnstileBox');box.hidden=false;box.textContent='人机验证…';
    const done=t=>{if(t){turnstileToken=t;box.hidden=true;}turnstilePromise=null;resolve(!!t);};
    const render=()=>{try{window.turnstile.render(box,{sitekey:config.turnstile_site_key,callback:done,'error-callback':()=>done(null),'expired-callback':()=>{turnstileToken=null;done(null);}});}catch(_){done(null);}};
    if(window.turnstile){render();return;}
    const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js';s.async=true;s.defer=true;
    s.onload=()=>window.turnstile?render():done(null);s.onerror=()=>done(null);document.head.appendChild(s);
  });
  return turnstilePromise;
}
async function api(path,opts){
  opts=opts||{};await ensureTurnstile();
  const res=await fetch(API+path,{method:opts.method||'GET',headers:headers(),body:opts.body?JSON.stringify(opts.body):undefined});
  let data=null;try{data=await res.json();}catch(_){}
  if(data&&data.turnstile_verified)localStorage.setItem('cfsm_turnstile_verified',data.turnstile_verified);
  if(!res.ok){const e=new Error((data&&(data.error||data.message))||('HTTP '+res.status));e.status=res.status;throw e;}
  return data;
}

/* ---------- state ---------- */
const byId=new Map();let order=[];let stats=null,sysConfig=null,regionStats={};
let route={name:'home',id:null};let detail=null,history=[],hours=24,rangeNote='';
let histCache=new Map(),histLoading=new Set(),rateSamples=new Map();
let groupFilter='',query='',statusFilter='',sortBy='',dutyGroup='',dutySel='',pokeCount=0,motionOn=true,animKey='',prevNums={},chartTicker=null,billSort='expire',billCur='¥',trafficRange='6H',trafficQuery='',trafficGroup='',trafficSort='quota',stabTarget='ct',stabRange='24H',mapZoom=1;
function upsert(p){if(!p||!p.id)return;byId.set(p.id,Object.assign({},byId.get(p.id)||{},p));}
function list(){const rank=new Map(order.map((id,i)=>[id,i]));return [...byId.values()].sort((a,b)=>(rank.has(a.id)?rank.get(a.id):1e9)-(rank.has(b.id)?rank.get(b.id):1e9)||String(a.name||'').localeCompare(String(b.name||'')));}
const groupOf=s=>String(s.server_group||'').trim()||'未分组';

/* ---------- WebSocket ---------- */
let ws=null,wsMode='home',wsTimer=null,wsRetry=0,wsDeadline=null,wsPaused=false;
function setSignal(state){const el=$('#wsState');el.className='signal '+(state==='on'?'on':state==='off'?'off':'');el.querySelector('span').textContent=state==='on'?'SIGNAL · LISTENING':state==='off'?'正在重连':'CONNECTING';}
function closeWS(){if(wsTimer){clearTimeout(wsTimer);wsTimer=null;}if(wsDeadline){clearTimeout(wsDeadline);wsDeadline=null;}if(ws){try{ws.close();}catch(_){}ws=null;}}
function connectWS(mode,ids){
  closeWS();wsMode=mode;wsPaused=false;
  const sub=mode==='detail'?route.id:'all';if(!sub)return;
  const u=new URL(API.replace(/^http/,'ws')+'/api/ws');u.searchParams.set('subscribe',sub);
  if(!SAME_ORIGIN){const jwt=localStorage.getItem('jwt_token');if(jwt)u.searchParams.set('token',jwt);}
  let sock;try{sock=new WebSocket(u.toString());}catch(_){scheduleReconnect(ids);return;}
  ws=sock;setSignal('idle');
  const mins=config?num(config.frontend_ws_timeout_minutes):0;
  if(mins>0)wsDeadline=setTimeout(()=>{wsPaused=true;closeWS();setSignal('off');},mins*60000);
  sock.onopen=()=>{wsRetry=0;setSignal('on');if(mode==='home')try{sock.send(JSON.stringify({type:'subscribe',scope:'all',ids:ids||[]}));}catch(_){}};
  sock.onmessage=ev=>{
    let msg;try{msg=JSON.parse(ev.data);}catch(_){return;}
    if(msg.type==='ping'){try{sock.send(JSON.stringify({type:'pong',ts:Date.now()}));}catch(_){}return;}
    if(msg.type!=='batchUpdate'||!Array.isArray(msg.updates))return;
    for(const u2 of msg.updates){if(!u2||!u2.serverId)continue;for(const s of u2.samples||[]){const p=Object.assign({},s.data||s.payload||s.metrics||{});p.id=u2.serverId;if(s.ts)p.timestamp=s.ts;upsert(p);pushRateSample(u2.serverId,p,s.ts);if(route.name==='detail'&&u2.serverId===route.id&&detail){Object.assign(detail,p);appendHistory(p,s.ts);}}}
    scheduleRender();
  };
  sock.onclose=()=>{if(ws===sock)ws=null;setSignal('off');if(!document.hidden&&!wsPaused)scheduleReconnect(ids);};
  sock.onerror=()=>{};
}
function scheduleReconnect(ids){if(wsTimer||document.hidden||wsPaused)return;const delay=Math.min(1000*Math.pow(2,wsRetry++),30000);wsTimer=setTimeout(()=>{wsTimer=null;if(!document.hidden&&!wsPaused)connectWS(wsMode,ids);},delay);}
function appendHistory(p,ts){const row=Object.assign({},detail||{},p);row.timestamp=num(ts)||Date.now();const last=history[history.length-1];if(last&&row.timestamp<=last.timestamp)return;history.push(row);const cut=Date.now()-hours*3600000;while(history.length>2&&history[0].timestamp<cut)history.shift();}
let renderTimer=null,lastScrollAt=0,scrollTouching=false;
document.addEventListener('scroll',()=>{lastScrollAt=Date.now();},true);
document.addEventListener('touchstart',e=>{if(e.target.closest&&e.target.closest('.scene-scroll,.cal2,.matrix,.mainnav,.event-list'))scrollTouching=true;},{passive:true});
document.addEventListener('touchend',()=>{scrollTouching=false;lastScrollAt=Date.now();},{passive:true});
document.addEventListener('touchcancel',()=>{scrollTouching=false;lastScrollAt=Date.now();},{passive:true});
function scheduleRender(){if(renderTimer)return;renderTimer=setTimeout(()=>{renderTimer=null;
  /* do not rebuild DOM mid-swipe/momentum: that killed the gesture and snapped scroll back */
  if(scrollTouching||Date.now()-lastScrollAt<1600){scheduleRender();return;}
  renderRoute();},1000);}
document.addEventListener('visibilitychange',()=>{if(document.hidden){closeWS();setSignal('off');}else refresh();});
$('#wsState').addEventListener('click',()=>{wsPaused=false;wsRetry=0;refresh();});
function refresh(){if(route.name==='detail'&&route.id)loadDetail(route.id,true);else loadData(true);}

/* ---------- derived ---------- */
function watchList(all){return all.filter(s=>{if(!isOnline(s))return true;if(num(s.cpu)>=90)return true;if(pct(s.ram_used,s.ram_total)>=90||pct(s.disk_used,s.disk_total)>=90)return true;const d=expireDays(s);return d!=null&&d<=30;});}
function monthlyFee(all){let total=0,other=false;for(const s of all){const p=Number(s.price);if(!isFinite(p)||p<=0)continue;const cur=String(s.currency||'¥').trim();if(cur&&cur!=='¥'){other=true;continue;}const cycle=String(s.billing_cycle||'month').toLowerCase();if(cycle==='year')total+=p/12;else if(cycle==='month'||cycle==='')total+=p;}return{total,other};}
function bar(p){const v=clamp(p,0,100);return '<div class="bar"><i class="'+(v>=90?'bad':v>=75?'warn':'')+'" style="width:'+v.toFixed(1)+'%"></i></div>';}
function meter(label,p,sub){return '<div class="meter"><label><span>'+label+'</span><b>'+p.toFixed(1)+'%</b></label>'+bar(p)+(sub?'<div class="sub">'+esc(sub)+'</div>':'')+'</div>';}

/* ---------- shared render helpers ---------- */
function pageHead(title,en,sub){return '<div class="page-head"><h1>'+title+'</h1><span class="en">'+en+'</span>'+(sub?'<span class="sub">'+sub+'</span>':'')+'</div>';}
function statCard(label,en,value,sub,cls){return '<div class="stat'+(cls?' '+cls:'')+'"><label>'+label+(en?' <span class="en">'+en+'</span>':'')+'</label><div class="v">'+value+'</div>'+(sub?'<div class="s">'+sub+'</div>':'')+'</div>';}
function groupsOf(all){const g=[],c=new Map();all.forEach(s=>{const k=groupOf(s);if(!c.has(k)){c.set(k,0);g.push(k);}c.set(k,c.get(k)+1);});return{groups:g,counts:c};}
function trafficUsed(s){return num(s.net_rx_monthly)+num(s.net_tx_monthly);}
function healthScore(s){if(!isOnline(s))return 0;const loss=Math.max(num(s.loss_ct),num(s.loss_cu),num(s.loss_cm));return Math.max(0,Math.min(100,Math.round(100-num(s.cpu)*.25-pct(s.ram_used,s.ram_total)*.3-pct(s.disk_used,s.disk_total)*.2-Math.min(25,loss))));}

/* v8 real history: per-node /api/history/all, cached, shared by traffic/stability */
async function fetchHistories(hours){
  const key='h'+hours,hit=histCache.get(key);
  if(hit&&Date.now()-hit.at<5*60*1000)return hit.data;
  if(histLoading.has(key))return hit?hit.data:null;
  histLoading.add(key);
  const ids=list().map(s=>s.id),out=new Map();let i=0;
  async function worker(){while(i<ids.length){const id=ids[i++];try{const rows=await api('/api/history/all?id='+encodeURIComponent(id)+'&hours='+hours);out.set(id,Array.isArray(rows)?rows:[]);}catch(e){out.set(id,[]);}}}
  await Promise.all([worker(),worker(),worker(),worker(),worker(),worker()]);
  histLoading.delete(key);histCache.set(key,{at:Date.now(),data:out});return out;
}
function ensureHistories(hours,rerender){
  const key='h'+hours,hit=histCache.get(key);
  if(hit&&Date.now()-hit.at<5*60*1000)return hit.data;
  if(!histLoading.has(key))fetchHistories(hours).then(()=>{if(rerender)rerender();});
  return hit?hit.data:null;
}
function latVal(v){return v===false||v==null?null:(isFinite(Number(v))?Number(v):null);}
/* Rolling real rate samples per node. latestReportUpdates carries only
   ONE sample per server, so the queue must accumulate: seeded from the
   1h history endpoint, then appended on every WS batch / reload. */
function pushRateSample(id,data,ts){
  if(!id||!data)return;
  const t=num(ts)||num(data.timestamp)||num(data.last_updated)||Date.now();
  const row={ts:t<1e12?t*1000:t,net_in_speed:num(data.net_in_speed),net_out_speed:num(data.net_out_speed)};
  const q=rateSamples.get(id)||[];
  const last=q[q.length-1];
  if(last&&row.ts<=last.ts)return;
  q.push(row);while(q.length>60)q.shift();
  rateSamples.set(id,q);
}
function mergeRateSamples(id,rows){
  if(!id||!Array.isArray(rows))return;
  const byTs=new Map((rateSamples.get(id)||[]).map(r=>[r.ts,r]));
  for(const r of rows){
    const data=r&&(r.data||r.payload||r.metrics||r);if(!data)continue;
    let t=num(r.ts)||num(data.timestamp)||num(data.last_updated);if(!t)continue;if(t<1e12)t*=1000;
    byTs.set(t,{ts:t,net_in_speed:num(data.net_in_speed),net_out_speed:num(data.net_out_speed)});
  }
  rateSamples.set(id,[...byTs.values()].sort((a,b)=>a.ts-b.ts).slice(-60));
}
let sparkHistAt=0;
function seedSparkHistory(){
  const hit=histCache.get('h1');
  if(hit){
    if(hit.at!==sparkHistAt){sparkHistAt=hit.at;hit.data.forEach((rows,id)=>mergeRateSamples(id,rows));}
    return;
  }
  if(!histLoading.has('h1'))fetchHistories(1).then(()=>{seedSparkHistory();if(route.name==='home')renderHome();});
}
function spark(id,key,base,color){
  const vals=(rateSamples.get(id)||[]).map(p=>num(p[key])).filter(v=>isFinite(v));
  if(vals.length<2){
    const v=vals.length?vals[0]:base;
    return '<svg class="spark" viewBox="0 0 150 22" preserveAspectRatio="none"><circle cx="148" cy="'+(v>0?6:18)+'" r="2.4" fill="'+color+'"/></svg>';
  }
  const max=Math.max(1,...vals);
  /* log peak-normalisation keeps small fluctuations visible next to spikes */
  const denom=Math.log1p(max)||1;
  const pts=vals.map((v,i)=>(i*(150/(vals.length-1))).toFixed(1)+','+(20-Math.log1p(v)/denom*16).toFixed(1));
  return '<svg class="spark" viewBox="0 0 150 22" preserveAspectRatio="none"><polyline points="'+pts.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>';
}function cycleLabel(s){const c=String(s.billing_cycle||'month').toLowerCase();if(c.includes('3')&&c.includes('year'))return '三年付';if(c.includes('year')||c==='annual'||c==='yr')return '年付';if(c.includes('quarter'))return '季付';return '月付';}
function cycleMonths(s){const c=String(s.billing_cycle||'month').toLowerCase();if(c.includes('3')&&c.includes('year'))return 36;if(c.includes('year')||c==='annual')return 12;if(c.includes('quarter'))return 3;return 1;}
function cycleDays(s){const c=String(s.billing_cycle||'month').toLowerCase();if(c.includes('3')&&c.includes('year'))return 1095;if(c.includes('year')||c==='annual')return 365;if(c.includes('quarter'))return 92;return 30;}
function priceText(s){if(!(Number(s.price)>0))return '';const p=Number(s.price);return esc(s.currency||'¥')+(Number.isInteger(p)?p:p.toFixed(2).replace(/0+$/,'').replace(/\.$/,''));}
function carrierRows(s){
  return carriers().map(c=>{
    const raw=s['ping_'+c[0]],ping=latVal(raw),loss=latVal(s['loss_'+c[0]]);
    if(raw===false)return '';
    const win=Array.isArray(s.ping)?s.ping:[],lwin=Array.isArray(s.loss)?s.loss:[];
    let squares='';
    if(win.length){
      squares=win.slice(-30).map((p,i)=>{
        const pv=latVal(p[c[0]]),lv=latVal((lwin[lwin.length-win.length+i]||{})[c[0]]);
        let cls='sq';if(pv==null)cls+=' bad';else if(lv!=null&&lv>=5)cls+=' bad';else if(lv!=null&&lv>0)cls+=' warn';
        return '<i class="'+cls+'"></i>';
      }).join('');
    }
    const pingTxt=ping!=null?(ping>=100?ping.toFixed(0):ping.toFixed(1))+' ms':'超时';
    return '<div class="carrier"><span class="cn">'+esc(c[1])+'</span><span class="cp'+(ping==null?' timeout':'')+'">'+pingTxt+'</span><span class="cl">'+(ping!=null?(loss||0).toFixed(1)+'%':'100%')+'</span>'+(ping!=null?(squares?'<span class="sqs">'+squares+'</span>':'<span class="carrier-wait">等待任务信息</span>'):'<span class="timeout-line"></span>')+'</div>';
  }).join('');
}
function healthTicks(){let t='';for(let i=0;i<36;i++){const a=i/36*Math.PI*2,r1=i%3?37:35.5,r2=40;t+='<line x1="'+(42+Math.cos(a)*r1).toFixed(1)+'" y1="'+(42+Math.sin(a)*r1).toFixed(1)+'" x2="'+(42+Math.cos(a)*r2).toFixed(1)+'" y2="'+(42+Math.sin(a)*r2).toFixed(1)+'" stroke="var(--cyan)" stroke-width="1.4" opacity=".55"/>';}return t;}
function nodeHTML(s){
  const on=isOnline(s),cpu=clamp(num(s.cpu),0,100),mem=pct(s.ram_used,s.ram_total),disk=pct(s.disk_used,s.disk_total);
  const exp=expireDays(s),score=healthScore(s),limit=limitBytes(s);
  const spec=[s.os,s.cpu_info].filter(Boolean).join(' · ');
  const plan=Number(s.price)>0
    ? '<span class="plan-tag">'+esc(s.bandwidth||s.network_bandwidth||cycleLabel(s))+'</span><span class="plan-r">'+priceText(s)+' / '+cycleDays(s)+'天'+(exp!=null?' <em>余 '+exp+' 天</em>':'')+'</span>'
    : '<span class="plan-none">未填写套餐</span>'+(exp!=null?'<span class="plan-r"><em>余 '+exp+' 天</em></span>':'');
  const meterRow=(label,p,val,spec2)=>'<div class="mrow"><span class="ml">'+label+'</span><span class="mbar"><i style="width:'+clamp(p,0,100).toFixed(1)+'%"></i></span><span class="mv">'+val+'</span><span class="ms">'+spec2+'</span></div>';
  const uptime=fmtUptime(s.boot_time).replace('d ','d ');
  const reported=s.last_updated?new Date(num(s.last_updated)<1e12?num(s.last_updated)*1000:num(s.last_updated)):null;
  const repTxt=reported&&isFinite(reported)?String(reported.getHours()).padStart(2,'0')+':'+String(reported.getMinutes()).padStart(2,'0')+':'+String(reported.getSeconds()).padStart(2,'0'):'—';
  return '<article class="node'+(on?'':' off')+'" data-server="'+esc(s.id)+'" tabindex="0" role="link">'
    +'<div class="node-status"><span class="sq-dot"></span>'+(on?'在线 · 链路正常':'离线 · 链路中断')+'<span class="online-box">'+(on?'ONLINE':'OFFLINE')+'</span></div>'
    +'<div class="node-title">'+(s.region?'<span class="code-box">'+esc(String(s.region).toUpperCase())+'</span>':'')+'<span class="node-name2">'+esc(s.name||s.id)+'</span>'+(groupOf(s)==='未分组'?'':'<span class="group-box">'+esc(groupOf(s))+'</span>')+'<span class="go">↗</span></div>'
    +(spec?'<div class="node-spec">'+esc(spec)+'</div>':'')
    +'<div class="plan-strip">'+plan+'</div>'
    +'<div class="health-row"><div class="health"><svg viewBox="0 0 84 84">'+healthTicks()+'<g class="hr-rot"><circle cx="42" cy="42" r="31" class="hr-bg"/><circle cx="42" cy="42" r="31" class="hr-fg" stroke-dasharray="'+(2*Math.PI*31).toFixed(1)+'" stroke-dashoffset="'+(2*Math.PI*31*(1-score/100)).toFixed(1)+'"/></g></svg><div class="health-num">'+score+'<small>健康</small></div></div>'
    +'<div class="mrows">'
    +meterRow('CPU',cpu,cpu.toFixed(0)+'%',s.cpu_cores?esc(s.cpu_cores)+' 核':'')
    +meterRow('内存',mem,mem.toFixed(0)+'%',fmtMB(s.ram_total))
    +meterRow('磁盘',disk,disk.toFixed(0)+'%',fmtMB(s.disk_total))
    +'</div></div>'
    +'<div class="rate-box"><div class="rate-main"><div class="rate-head"><span>实时速率</span><span class="rate-meta">TCP '+num(s.tcp_conn)+' · UDP '+num(s.udp_conn)+' · 进程 '+num(s.processes)+'</span></div>'
    +'<div class="rate-line"><span class="up">↑</span>'+spark(s.id,'net_out_speed',num(s.net_out_speed),'#6a48f5')+'<b class="up">'+fmtSpeed(s.net_out_speed)+'</b></div>'
    +'<div class="rate-line"><span class="dn">↓</span>'+spark(s.id,'net_in_speed',num(s.net_in_speed),'#0aa5c8')+'<b class="dn">'+fmtSpeed(s.net_in_speed)+'</b></div></div>'
    +'<div class="rate-total"><span>累计流量</span><b>↑ '+fmtBytes(s.net_tx_monthly)+'</b><b>↓ '+fmtBytes(s.net_rx_monthly)+'</b></div></div>'
    +(limit?'<div class="quota-line'+(trafficUsed(s)/limit>=1?' over':'')+'">配额 '+fmtBytes(trafficUsed(s))+' / '+fmtBytes(limit)+' · '+(trafficUsed(s)/limit*100).toFixed(0)+'%</div>':'')
    +'<div class="carriers">'+carrierRows(s)+'</div>'
    +'<div class="node-foot2"><span>UP '+uptime+'</span><span class="load-span">负载 '+esc(s.load_avg||'—')+'</span><span>上报 '+repTxt+'</span></div></article>';
}
/* CPU ring: outer spectrum ticks = each online node CPU, inner arc = average CPU */
function ringSVG(all,on){
  const avg=on.length?on.reduce((a,s)=>a+num(s.cpu),0)/on.length:0;
  const cx=108,cy=108;let ticks='';
  const n=Math.max(on.length,1);
  on.forEach((s,i)=>{
    const a=(i/n)*Math.PI*2-Math.PI/2,len=10+clamp(num(s.cpu),0,100)/100*26;
    const r1=86,r2=r1+len;
    ticks+='<line x1="'+(cx+Math.cos(a)*r1).toFixed(1)+'" y1="'+(cy+Math.sin(a)*r1).toFixed(1)+'" x2="'+(cx+Math.cos(a)*r2).toFixed(1)+'" y2="'+(cy+Math.sin(a)*r2).toFixed(1)+'" stroke="'+(num(s.cpu)>=90?'#c25269':num(s.cpu)>=60?'#d99a3a':'#6a48f5')+'" stroke-width="3" stroke-linecap="round" opacity=".75"/>';
  });
  const R=64,C=2*Math.PI*R,off=C*(1-clamp(avg,0,100)/100);
  return '<svg viewBox="0 0 216 216" width="100%" height="100%" aria-hidden="true">'
    +'<circle cx="'+cx+'" cy="'+cy+'" r="86" fill="none" stroke="rgba(106,72,245,.18)" stroke-width="1"/>'+ticks
    +'<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="none" stroke="rgba(10,165,200,.18)" stroke-width="7"/>'
    +'<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="none" stroke="#0aa5c8" stroke-width="7" stroke-linecap="round" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 '+cx+' '+cy+')"/>'
    +'<text x="'+cx+'" y="'+(cy-2)+'" text-anchor="middle" font-family="Sora,sans-serif" font-size="30" font-weight="300" fill="currentColor">'+avg.toFixed(0)+'%</text>'
    +'<text x="'+cx+'" y="'+(cy+22)+'" text-anchor="middle" font-size="11" fill="#7a7d99">实时 CPU</text></svg>';
}
/* ---------- home / 总览 ---------- */
function renderHome(){
  seedSparkHistory();
  const all=list(),on=all.filter(isOnline),watch=watchList(all);
  const inSum=on.reduce((a,s)=>a+num(s.net_in_speed),0),outSum=on.reduce((a,s)=>a+num(s.net_out_speed),0);
  const traffic=all.reduce((a,s)=>a+trafficUsed(s),0);
  const {groups,counts}=groupsOf(all);
  let shown=all.filter(s=>(!groupFilter||groupOf(s)===groupFilter)
    &&(!statusFilter||(statusFilter==='on'?isOnline(s):statusFilter==='off'?!isOnline(s):watch.includes(s)))
    &&(!query||String(s.name||'').toLowerCase().includes(query)||String(s.region||'').toLowerCase().includes(query)||groupOf(s).toLowerCase().includes(query)));
  const sorters={cpu:(a,b)=>num(b.cpu)-num(a.cpu),mem:(a,b)=>pct(b.ram_used,b.ram_total)-pct(a.ram_used,a.ram_total),
    disk:(a,b)=>pct(b.disk_used,b.disk_total)-pct(a.disk_used,a.disk_total),
    speed:(a,b)=>(num(b.net_in_speed)+num(b.net_out_speed))-(num(a.net_in_speed)+num(a.net_out_speed)),
    traffic:(a,b)=>trafficUsed(b)-trafficUsed(a),
    expire:(a,b)=>(expireDays(a)==null?1e9:expireDays(a))-(expireDays(b)==null?1e9:expireDays(b)),
    name:(a,b)=>String(a.name||'').localeCompare(String(b.name||''))};
  if(sorters[sortBy])shown=shown.slice().sort(sorters[sortBy]);
  const brand=esc((config&&config.site_title)||'静默观测站');
  const offN=all.length-on.length;
  const expN=watch.filter(s=>{const d=expireDays(s);return isOnline(s)&&d!=null&&d<=30;}).length;
  const dots=all.map(s=>'<i class="'+(isOnline(s)?'':'off')+'"></i>').join('');
  const tParts=fmtBytes(traffic).split(' ');
  const watchItems=watch.slice(0,4).map(s=>{
    let tag;
    if(!isOnline(s))tag='<span class="wt red">离线</span>';
    else{const d=expireDays(s);tag=(d!=null&&d<=30)?'<span class="wt">'+d+' 天后到期</span>':'<span class="wt red">高负载</span>';}
    return '<span class="watch-item" data-server="'+esc(s.id)+'" style="cursor:pointer">'+esc(s.name||s.id)+tag+'</span>';
  }).join('');
  const notice=config&&(config.announcement||config.notice||config.site_notice);
  let html='<section class="hero"><div class="hero-banner"><div class="girl" aria-hidden="true"></div>'
    +'<div class="hero-text"><div class="k">◆ 静默观测站</div><div class="n"><b>N</b>'+brand+'</div><p>静默观测，信号常在。</p></div></div>'
    +'<div class="signal-panel"><span class="signal-tag"><i></i>SIGNAL · LISTENING</span>'
    +'<div class="ring-note">CPU / 24H · 可见节点<br>外圈频谱 · 节点刻度<br>内弧 <b>实时 CPU</b></div>'
    +'<div class="ring-legend">节点刻度 <b>'+on.length+' / '+all.length+' 在线</b><br>SIGNAL · <b>LISTENING</b> 聆听中</div>'
    +'<div class="ring-wrap">'+ringSVG(all,on)+'</div></div></section>'
    +'<div class="stats home-stats">'
    +'<div class="stat"><label>在线节点 <span class="en">ONLINE</span></label><div class="v">'+on.length+' <small>/ '+all.length+'</small></div><div class="dots">'+dots+'</div></div>'
    +statCard('需关注','WATCH',watch.length+' <small>台</small>',offN+' 离线 · '+expN+' 到期',watch.length?'warn':'')
    +'<div class="stat"><label>实时吞吐 <span class="en">UP / DOWN</span></label><div class="speeds"><span class="up">↑</span> '+fmtSpeed(outSum)+'<br><span class="dn">↓</span> '+fmtSpeed(inSum)+'</div></div>'
    +statCard('累计传输','TRAFFIC',tParts[0]+'<span class="unit">'+(tParts[1]||'')+'</span>','↑ '+fmtBytes(all.reduce((a,s)=>a+num(s.net_tx_monthly),0))+' · ↓ '+fmtBytes(all.reduce((a,s)=>a+num(s.net_rx_monthly),0)))
    +'</div>'
    +(watch.length?'<div class="watch-strip"><div class="watch-head"><span class="t">待关注</span><a href="#/duty">查看全部 '+watch.length+' 台 ↗</a></div><div class="watch-items">'+watchItems+'</div></div>':'')
    +(notice?'<div class="announce"><i></i><span>'+esc(notice)+'</span></div>':'');
  html+='<section><div class="sec-head"><h2>节点阵列</h2><span class="en">Node directory</span><span class="count-chip">'+all.length+'</span>'
    +'</div>'
    +'<div class="pills"><button class="pill'+(!groupFilter?' on':'')+'" data-group="">全部<b>'+all.length+'</b></button>'
    +groups.filter(g=>g!=='未分组'||groups.length===1).map(g=>'<button class="pill'+(groupFilter===g?' on':'')+'" data-group="'+esc(g)+'">'+esc(g)+'<b>'+counts.get(g)+'</b></button>').join('')+'</div>'
    +'<div class="home-controls"><input type="search" id="q" placeholder="搜索节点 / 地区" value="'+esc(query)+'">'
    +'<select id="statusSel"><option value="">全部状态</option><option value="on"'+(statusFilter==='on'?' selected':'')+'>在线</option><option value="off"'+(statusFilter==='off'?' selected':'')+'>离线</option><option value="watch"'+(statusFilter==='watch'?' selected':'')+'>需要关注</option></select>'
    +'<select id="sortSel"><option value="">默认排序</option>'+[['name','名称'],['cpu','CPU 从高到低'],['mem','内存从高到低'],['disk','磁盘从高到低'],['speed','网速从高到低'],['traffic','累计流量从高到低'],['expire','最早到期']].map(o=>'<option value="'+o[0]+'"'+(sortBy===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></div>'
    +(shown.length?'<div class="grid">'+shown.map(nodeHTML).join('')+'</div>':'<div class="empty">暂无节点</div>')
    +'</section>';
  $('#view').innerHTML=html;
  const q=$('#q');q.addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();const pos=e.target.selectionStart;renderHome();const nq=$('#q');nq.focus();nq.setSelectionRange(pos,pos);});
  $('#statusSel').addEventListener('change',e=>{statusFilter=e.target.value;renderHome();});
  $('#sortSel').addEventListener('change',e=>{sortBy=e.target.value;renderHome();});
}

/* ---------- v11.3 visible motion: own SVG sprites, clock-phased ----------
   WS re-renders rebuild the DOM ~1s; negative animation-delay derived from
   Date.now() keeps every animation phase continuous across re-renders. */
function phaseStyle(){const t=Date.now()/1000;const d=p=>'-'+(t%p).toFixed(2)+'s';
  return '--ph18:'+d(18)+';--ph16:'+d(16)+';--ph8:'+d(8)+';--ph4:'+d(4)+';--ph2:'+d(2)+';--ph16s:'+d(1.6)+';--ph1:'+d(1)+';--ph05:'+d(.5);}
function spriteSVG(hair,dress,cls){
  return '<svg class="sprite '+(cls||'')+'" viewBox="0 0 100 130" aria-hidden="true">'
  +'<ellipse class="sp-shadow" cx="50" cy="124" rx="26" ry="5"/>'
  +'<g class="sp-legs"><rect class="sp-leg leg-l" x="38" y="98" width="9" height="22" rx="4"/><rect class="sp-leg leg-r" x="53" y="98" width="9" height="22" rx="4"/>'
  +'<ellipse class="sp-shoe" cx="41" cy="121" rx="8" ry="4"/><ellipse class="sp-shoe" cx="59" cy="121" rx="8" ry="4"/></g>'
  +'<path class="sp-dress" fill="'+dress+'" d="M34 62 Q50 54 66 62 L74 102 Q50 110 26 102 Z"/>'
  +'<path class="sp-collar" d="M42 60 Q50 67 58 60 L54 70 Q50 73 46 70 Z"/>'
  +'<g class="sp-arm arm-l"><rect x="24" y="64" width="9" height="30" rx="4.5" fill="'+dress+'"/><circle cx="28" cy="96" r="5.5" class="sp-skin"/></g>'
  +'<g class="sp-arm arm-r"><rect x="67" y="64" width="9" height="30" rx="4.5" fill="'+dress+'"/><circle cx="72" cy="96" r="5.5" class="sp-skin"/></g>'
  +'<circle class="sp-skin" cx="50" cy="38" r="24"/>'
  +'<path class="sp-hair" fill="'+hair+'" d="M24 42 Q20 8 50 8 Q80 8 76 42 L80 66 Q72 58 72 40 Q64 24 50 24 Q36 24 28 40 Q28 58 20 66 Z"/>'
  +'<circle class="sp-bow" cx="70" cy="16" r="6"/><circle class="sp-bow" cx="80" cy="20" r="5"/>'
  +'<g class="sp-eyes"><ellipse cx="41" cy="42" rx="3.2" ry="4.6"/><ellipse cx="59" cy="42" rx="3.2" ry="4.6"/>'
  +'<circle cx="42.2" cy="40.4" r="1.2" fill="#fff"/><circle cx="60.2" cy="40.4" r="1.2" fill="#fff"/></g>'
  +'<ellipse class="sp-blush" cx="33" cy="50" rx="4.6" ry="2.6"/><ellipse class="sp-blush" cx="67" cy="50" rx="4.6" ry="2.6"/>'
  +'<path class="sp-mouth" d="M46 52 Q50 55.5 54 52"/></svg>';
}
function walkerHTML(){
  const lines=['巡逻中，信号正常。','看看大家有没有摸鱼。','咖啡续杯时间到。','全员在岗，放心。','数据在跳，我在走。'];
  const line=lines[Math.floor(Date.now()/4000)%lines.length];
  return '<div class="walker-track" style="'+phaseStyle()+'"><div class="walker">'
    +'<div class="walker-bubble">'+line+'</div>'+spriteSVG('#7b61ff','#0aa5c8','walking')+'</div></div>';
}

/* ---------- duty room / 值班室 ---------- */
function dutyState(s){
  if(!isOnline(s))return['off','离线','#5b5f7a'];
  if(num(s.cpu)>=90||pct(s.ram_used,s.ram_total)>=90||pct(s.disk_used,s.disk_total)>=90)return['alert','告警','#c25269'];
  if(num(s.cpu)>=60||pct(s.ram_used,s.ram_total)>=75)return['busy','吃紧','#d99a3a'];
  if(num(s.cpu)<5)return['idle','带薪摸鱼','#7b61ff'];
  return['work','工作','#0aa5c8'];
}
function roomSize(n){return n<=3?'小值班室':n<=8?'中值班室':'大值班室';}
function renderDuty(){
  const all=list(),{groups}=groupsOf(all);
  if(!groups.includes(dutyGroup))dutyGroup=groups[0]||'';
  const room=all.filter(s=>groupOf(s)===dutyGroup),onRoom=room.filter(isOnline);
  let html=pageHead('值班室','DUTY ROOM','一个分组一间房');
  html+='<div class="room-cards">'+groups.map(g=>{
    const items=all.filter(s=>groupOf(s)===g),on=items.filter(isOnline).length;
    return '<button class="room-card'+(g===dutyGroup?' on':'')+'" data-duty="'+esc(g)+'"><div class="t">'+esc(g)+'</div>'
      +'<div class="s">'+on+'/'+items.length+' 在岗 · '+roomSize(items.length)+'</div>'
      +'<div class="room-dots">'+items.map(s=>'<i style="background:'+dutyState(s)[2]+'"></i>').join('')+'</div></button>';
  }).join('')+'</div>';
  const desks=room.length;
  const sel=room.find(s=>String(s.id)===String(dutySel))||room[0];
  const selIdx=Math.max(0,room.indexOf(sel));
  /* v10 scene segment: 4 seated operators; [hotL,hotT,hotR,hotB, scrL,scrT,scrR,scrB, operatorCenterX] in segment % */
  const MON=[[5.2,44,24.5,96,10.2,45.4,23.0,64.2,12.3],[28.8,44,48.2,96,34.3,45.4,47.1,64.2,38.2],[52.5,44,71.2,96,57.0,45.4,69.8,64.2,62.0],[78.5,44,96.5,96,81.0,45.4,93.7,64.2,88.2]];
  const seg=Math.max(1,Math.ceil(desks/4));
  const stWord={idle:'摸鱼',work:'工作中',busy:'忙碌',alert:'告警',off:'离线'};
  let deskHTML='';
  for(let i=0;i<desks;i++){
    const m=MON[i%4],sg=Math.floor(i/4);
    const pos='left:'+((sg+m[0]/100)/seg*100).toFixed(3)+'%;top:'+m[1]+'%;width:'+((m[2]-m[0])/100/seg*100).toFixed(3)+'%;height:'+(m[3]-m[1])+'%'
      +';--sl:'+((m[4]-m[0])/(m[2]-m[0])*100).toFixed(2)+'%;--st:'+((m[5]-m[1])/(m[3]-m[1])*100).toFixed(2)+'%;--sw:'+((m[6]-m[4])/(m[2]-m[0])*100).toFixed(2)+'%;--sh:'+((m[7]-m[5])/(m[3]-m[1])*100).toFixed(2)+'%';
    const s=room[i];
    if(!s){deskHTML+='<span class="desk-hot" style="'+pos+'"><span class="screen-label empty">空位</span></span>';continue;}
    const st=dutyState(s);
    deskHTML+='<button class="desk-hot'+(st[0]==='off'?' off':'')+(sel&&String(s.id)===String(sel.id)?' sel':'')+'" type="button" data-duty-member="'+esc(s.id)+'" style="'+pos+'" aria-label="'+esc(s.name||s.id)+'"><span class="screen-label"><span class="sl-top"><span class="sl-name">'+esc(s.name||s.id)+'</span><span class="sl-st">'+stWord[st[0]]+'</span></span><span class="sl-num">CPU '+(isOnline(s)?num(s.cpu).toFixed(0):'—')+'%　RAM '+(isOnline(s)?pct(s.ram_used,s.ram_total).toFixed(0):'—')+'%</span></span></button>';
  }
  html+='<div class="card scene-panel"><div class="scene-head"><h3>'+esc(dutyGroup)+'</h3><span>'+roomSize(room.length)+' · '+desks+' 工位 · '+onRoom.length+'/'+room.length+' 在岗 · 空位 '+(desks-onRoom.length)+'</span></div>'
    +'<div class="scene-scroll" id="sceneScroll"><div class="scene" id="dutyScene" style="--seg:'+seg+'">'+deskHTML
    +'<div class="scene-bubble" id="sceneBubble" data-heart="'+(((Math.floor(selIdx/4)+MON[selIdx%4][8]/100)/seg*100).toFixed(3))+'" style="left:'+(((Math.floor(selIdx/4)+(MON[selIdx%4][8]+7)/100)/seg*100).toFixed(3))+'%">'+(['全员在岗。',onRoom.length+' 位在岗。','信号常在。','值班中，别戳啦。'][Math.floor(Date.now()/4000)%4])+'</div>'
    +walkerHTML()+'<button class="chibi" id="chibiBtn" type="button" tabindex="-1" aria-hidden="true" title="戳戳 TA"></button></div></div>'
    +'<p class="room-note">左右滑动看整间屋子。点一位值班员查看节点；再点一下可以戳戳 TA。互动只是装饰，不会影响服务器。</p></div>';
  const states={};room.forEach(s=>{const st=dutyState(s);states[st[1]]=(states[st[1]]||0)+1;});
  html+='<div class="card panel duty-block"><h3>本房间 <span class="en-r">OVERVIEW</span></h3>'
    +Object.entries(states).map(e=>'<div class="ov-row"><span><i class="sq-dot" style="background:'+({工作:'#0aa5c8',吃紧:'#d99a3a',告警:'#c25269',带薪摸鱼:'#7b61ff',离线:'#5b5f7a'}[e[0]]||'#0aa5c8')+'"></i>'+e[0]+'</span><b>'+e[1]+'</b></div>').join('')
    +(sel?'<div class="ov-detail">当前值班员 <b>'+esc(sel.name||sel.id)+'</b> · '+dutyState(sel)[1]+' · CPU '+num(sel.cpu).toFixed(0)+'% · 内存 '+pct(sel.ram_used,sel.ram_total).toFixed(0)+'% · ↓ '+fmtSpeed(sel.net_in_speed)+' ↑ '+fmtSpeed(sel.net_out_speed)+' <a href="#/server/'+encodeURIComponent(sel.id)+'" style="color:var(--violet)">查看节点 ↗</a></div>':'')
    +'<p class="room-note">点画面里的值班员，或从工位表里选一位。</p></div>';
  html+='<div class="card panel duty-block"><h3>工位表 <span class="en-r">ROSTER</span></h3>'
    +room.map((s,i)=>{const st=dutyState(s);return '<div class="roster2'+(sel&&String(s.id)===String(sel.id)?' sel':'')+'" data-duty-member="'+esc(s.id)+'"><span class="rk">'+String(i+1).padStart(2,'0')+'</span><i class="sq-dot" style="background:'+st[2]+'"></i><span class="rn">'+esc(s.name||s.id)+'</span><span class="rs" style="color:'+st[2]+'">'+st[1]+'</span></div>';}).join('')
    +'</div>';
  const now=new Date(),timeStr=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0')+':'+String(now.getSeconds()).padStart(2,'0');
  const names=['薄荷','柚子','小蓝','小麦','阿橘'];
  const events=[];
  all.forEach((s,i)=>{
    const nm=names[i%names.length];
    if(!isOnline(s))events.push(['趴桌睡着',esc(s.name||s.id)+' 掉线了，'+nm+'趴桌睡着了。']);
    else if(num(s.cpu)>=90)events.push(['告警',esc(s.name||s.id)+' CPU 冲到 '+num(s.cpu).toFixed(0)+'%，'+nm+'盯紧了屏幕。']);
    else if(Math.max(num(s.loss_ct),num(s.loss_cu),num(s.loss_cm))>=5)events.push(['拍路由器',esc(s.name||s.id)+' 拨测丢包 '+Math.max(num(s.loss_ct),num(s.loss_cu),num(s.loss_cm)).toFixed(0)+'%，'+nm+'拍了拍路由器。']);
    else if(num(s.cpu)<5)events.push(['带薪摸鱼',esc(s.name||s.id)+' 空闲超过 10 分钟，'+nm+'溜去摸鱼了。']);
    const d=expireDays(s);if(d!=null&&d<=7&&d>=0)events.push(['房租快到期',esc(s.name||s.id)+' 还有 '+d+' 天到期，'+nm+'提醒交房租。']);
  });
  let storedEvents=[];try{storedEvents=JSON.parse(localStorage.getItem('observatory-events')||'[]')||[];}catch(e){}
  const albumKey={'趴桌睡着':'sleep','告警':'cpu-alert','拍路由器':'router','带薪摸鱼':'idle','房租快到期':'rent'};
  let albumBump={};try{albumBump=JSON.parse(localStorage.getItem('observatory-album')||'{}')||{};}catch(e){}
  events.forEach(e=>{
    const recent=storedEvents.some(x=>x.k===e[0]&&x.d===e[1]&&Date.now()-x.t<30*60000);
    if(!recent){storedEvents.unshift({t:Date.now(),k:e[0],d:e[1]});
      const ak=albumKey[e[0]];if(ak){albumBump[ak]=albumBump[ak]||{count:0};albumBump[ak].count=(albumBump[ak].count||0)+1;}}
  });
  storedEvents=storedEvents.slice(0,80);
  try{localStorage.setItem('observatory-events',JSON.stringify(storedEvents));localStorage.setItem('observatory-album',JSON.stringify(albumBump));}catch(e){}
  const fmtT=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+':'+String(d.getSeconds()).padStart(2,'0');};
  html+='<div class="card panel duty-block"><h3>值班日志 <span class="en-r">REAL EVENTS</span></h3><div class="event-list">'
    +(storedEvents.length?storedEvents.slice(0,24).map(e=>'<div class="event"><span class="et">'+fmtT(e.t)+'</span><span class="ek">'+e.k+'</span><span class="ed">'+e.d+'</span></div>').join('')
      :'<p class="room-note">一切平静。掉线、冲高、临期这些真实事件发生时会记在这里。</p>')
    +'</div></div>';
  const achDef=[
    ['sleep','趴桌睡着','“……zZ”','节点掉线',all.filter(s=>!isOnline(s)).length],
    ['back','节点恢复在线','','节点恢复在线',0],
    ['uptime0','运行时长清零','','运行时长清零',0],
    ['cpu-alert','CPU 告警','','CPU 越过告警阈值',all.filter(s=>num(s.cpu)>=90).length],
    ['load','高负载','','高负载持续一分钟',all.filter(s=>num(s.cpu)>=75).length],
    ['idle','带薪摸鱼','“摸会儿鱼，就一会儿。”','CPU 低于 5% 超过 10 分钟',all.filter(s=>isOnline(s)&&num(s.cpu)<5).length],
    ['router','拍路由器','“网又卡了……”','拨测丢包',all.filter(s=>Math.max(num(s.loss_ct),num(s.loss_cu),num(s.loss_cm))>=5).length],
    ['quota','流量见底','“流量要省着用了。”','流量配额用掉 90%',all.filter(s=>limitBytes(s)&&trafficUsed(s)/limitBytes(s)>=.9).length],
    ['rent','房租快到期','“房租快到期了！”','7 天内到期',all.filter(s=>{const d=expireDays(s);return d!=null&&d<=7&&d>=0;}).length],
    ['100d','入职一百天','“入职一百天啦！”','连续运行满 100 天',all.filter(s=>num(s.boot_time)&&Date.now()-num(s.boot_time)>100*86400000).length]];
  let albumStore={};try{albumStore=JSON.parse(localStorage.getItem('observatory-album')||'{}')||{};}catch(e){}
  const ach=achDef.map(a=>{
    const prev=albumStore[a[0]]||{count:0};
    const count=Math.max(prev.count||0,a[4]);
    albumStore[a[0]]={count};
    return{name:a[1],quote:a[2],cond:a[3],count,got:count>0};
  });
  try{localStorage.setItem('observatory-album',JSON.stringify(albumStore));}catch(e){}
  const got=ach.filter(a=>a.got).length;
  html+='<div class="card panel duty-block"><h3>小剧场图鉴 <span class="en-r">'+got+' / '+ach.length+'</span></h3><div class="achieve2">'
    +ach.map(a=>a.got
      ?'<div class="ach2 got"><b>'+a.name+'</b><span class="quote">'+a.quote+'</span><small>'+a.cond+' · '+a.count+' 次</small></div>'
      :'<div class="ach2"><b>？ ？ ？</b><span>'+a.cond+'</span><small>尚未发现</small></div>').join('')
    +'</div><p class="room-note">图鉴只保存在这台设备的浏览器里。</p></div>';
  $('#view').innerHTML=html;markAnimIn('duty:'+dutyGroup);
  const chibi=$('#chibiBtn'),bubble=$('#sceneBubble');
  if(chibi&&bubble)chibi.addEventListener('click',()=>{
    const lines=['嘿嘿，被戳到了。','信号正常，放心。','摸会儿鱼，就一会儿。','别戳啦，在值班呢。','今天也全员在岗哦。','咖啡刚泡好，要来一杯吗？'];
    bubble.textContent=lines[pokeCount%lines.length];pokeCount++;
    const scene=$('#dutyScene');
    if(scene){scene.classList.remove('poke-scene');void scene.offsetWidth;scene.classList.add('poke-scene');
      const heart=document.createElement('span');heart.className='poke-heart';heart.textContent='♥';
      heart.style.left=(bubble.getAttribute('data-heart')||'12')+'%';heart.style.top='54%';scene.appendChild(heart);
      setTimeout(()=>heart.remove(),1050);}
  });
  document.querySelectorAll('[data-duty-member]').forEach(el=>el.addEventListener('click',()=>{
    if(String(dutySel)===el.getAttribute('data-duty-member')){const b=$('#chibiBtn');if(b)b.click();return;}
    dutySel=el.getAttribute('data-duty-member');
    const sc=$('#sceneScroll'),sl=sc?sc.scrollLeft:0;renderDuty();
    const nsc=$('#sceneScroll');if(nsc)nsc.scrollLeft=sl;
  }));
}
/* ---------- traffic / 流量 ---------- */
function renderTraffic(){
  const rangeHours={'1H':1,'6H':6,'1D':24,'7D':168}[trafficRange]||6;
  const histTrend=ensureHistories(rangeHours,()=>{if(route.name==='traffic')renderTraffic();});
  const hist24=rangeHours===24?histTrend:ensureHistories(24,()=>{if(route.name==='traffic')renderTraffic();});
  const all=list(),on=all.filter(isOnline);
  const rx=all.reduce((a,s)=>a+num(s.net_rx_monthly),0),tx=all.reduce((a,s)=>a+num(s.net_tx_monthly),0);
  const inSum=on.reduce((a,s)=>a+num(s.net_in_speed),0),outSum=on.reduce((a,s)=>a+num(s.net_out_speed),0);
  const withData=all.filter(s=>trafficUsed(s)>0).length;
  let html=pageHead('流量','TRAFFIC','配额 · 吞吐趋势 · 24 小时排行');
  html+='<div class="stats quad">'
    +statCard('累计上传','',fmtBytes(tx),'TX · 节点累计计数')
    +statCard('累计下载','',fmtBytes(rx),'RX · 节点累计计数')
    +statCard('累计双向','',fmtBytes(rx+tx),withData+' / '+all.length+' 台有流量数据')
    +statCard('实时吞吐','',fmtSpeed(inSum+outSum),'仅在线节点 · 上下行合计')
    +'</div>';
  html+='<div class="card panel block"><div class="panel-head"><h3>吞吐趋势</h3><span class="seg seg-lg">'
    +['1H','6H','1D','7D'].map(r=>'<button data-trange="'+r+'" class="'+(trafficRange===r?'on':'')+'">'+r+'</button>').join('')+'</span></div>'
    +'<div class="chart-legend"><span><i style="background:#6a48f5"></i>↑ 上传</span><span><i style="background:#0aa5c8"></i>↓ 下载</span></div>'
    +'<p class="panel-note">有数据节点汇总 · 每个采样 '+on.length+'–'+on.length+' / '+all.length+' 台 · 速率趋势（B/s），非区间用量</p>'
    +'<div class="chart-box"><canvas class="chart" id="trafficChart"></canvas></div></div>';
  const top=all.slice().sort((a,b)=>trafficUsed(b)-trafficUsed(a)).slice(0,5);
  const maxTop=Math.max(1,...top.map(trafficUsed));
  const rankBlock=(title,en,rows)=>'<div class="rank-block"><div class="rank-head"><span>'+title+'</span><span class="en">'+en+'</span></div>'+rows+'</div>';
  const avgOf=(s,fn)=>{const rows=hist24?hist24.get(s.id)||[]:[];const vs=rows.map(fn).filter(v=>isFinite(v));return vs.length?{avg:vs.reduce((a,v)=>a+v,0)/vs.length,peak:Math.max(...vs)}:{avg:fn(s),peak:fn(s)};};
  const cpuStat=s=>avgOf(s,r=>clamp(num(r.cpu),0,100)),memStat=s=>avgOf(s,r=>pct(r.ram_used,r.ram_total));
  const cpuTop=on.slice().sort((a,b)=>cpuStat(b).avg-cpuStat(a).avg).slice(0,5);
  const memTop=on.slice().sort((a,b)=>memStat(b).avg-memStat(a).avg).slice(0,5);
  const pctRows=(items,stat)=>items.map((s,i)=>{const v=stat(s);return '<div class="rank2"><span class="rk">'+String(i+1).padStart(2,'0')+'</span><div class="rank-main"><div class="rank-top"><span>'+esc(s.name||s.id)+'</span><b>'+v.avg.toFixed(1)+'<small>%</small></b></div><div class="rank-bar"><i style="width:'+clamp(v.avg,0,100).toFixed(1)+'%"></i></div><div class="rank-sub">峰值 '+v.peak.toFixed(1)+'%'+(hist24?' · 24 小时':' · 读取历史中')+'</div></div></div>';}).join('');
  html+='<div class="card panel block"><div class="panel-head"><h3>最近 24 小时</h3><span class="head-note">全部节点合计&nbsp;&nbsp;↑ '+fmtBytes(tx)+'&nbsp;&nbsp;↓ '+fmtBytes(rx)+'</span></div>'
    +'<p class="panel-note">流量消耗为本月累计（接口无 24 小时用量）；平均与峰值来自最近 24 小时历史采样。</p>'
    +rankBlock('流量消耗','TOP 5',top.map((s,i)=>{
        const t=trafficUsed(s),txp=t?num(s.net_tx_monthly)/t*100:50;
        return '<div class="rank2"><span class="rk">'+String(i+1).padStart(2,'0')+'</span><div class="rank-main"><div class="rank-top"><span>'+esc(s.name||s.id)+'</span><span class="rank-vals"><b><span class="up">↑</span> '+fmtBytes(s.net_tx_monthly)+'</b><b><span class="dn">↓</span> '+fmtBytes(s.net_rx_monthly)+'</b></span></div>'
        +'<div class="dual-bar" style="width:'+(t/maxTop*100).toFixed(1)+'%"><i class="tx" style="width:'+txp.toFixed(1)+'%"></i><i class="rx" style="width:'+(100-txp).toFixed(1)+'%"></i></div>'
        +'<div class="rank-sub">峰值 '+fmtSpeed(hist24?Math.max(0,...(hist24.get(s.id)||[]).map(r=>num(r.net_in_speed)+num(r.net_out_speed))):num(s.net_in_speed)+num(s.net_out_speed))+(hist24?' · 24 小时':' · 读取历史中')+'</div></div></div>';
      }).join(''))
    +rankBlock('平均 CPU','24H AVG',pctRows(cpuTop,cpuStat))
    +rankBlock('平均内存','24H AVG',pctRows(memTop,memStat))
    +'</div>';
  const {groups}=groupsOf(all);
  let rows=all.filter(s=>(!trafficGroup||groupOf(s)===trafficGroup)&&(!trafficQuery||String(s.name||'').toLowerCase().includes(trafficQuery)));
  if(trafficSort==='quota')rows.sort((a,b)=>{const pa=limitBytes(a)?trafficUsed(a)/limitBytes(a):-1,pb=limitBytes(b)?trafficUsed(b)/limitBytes(b):-1;return pb-pa;});
  else if(trafficSort==='speed')rows.sort((a,b)=>(num(b.net_in_speed)+num(b.net_out_speed))-(num(a.net_in_speed)+num(a.net_out_speed)));
  else rows.sort((a,b)=>trafficUsed(b)-trafficUsed(a));
  html+='<div class="traffic-tools"><input type="search" id="tq" placeholder="搜索节点" value="'+esc(trafficQuery)+'">'
    +'<select id="tgroup"><option value="">全部分组</option>'+groups.map(g=>'<option value="'+esc(g)+'"'+(trafficGroup===g?' selected':'')+'>'+esc(g)+'</option>').join('')+'</select>'
    +'<select id="tsort"><option value="quota"'+(trafficSort==='quota'?' selected':'')+'>配额用量优先</option><option value="traffic"'+(trafficSort==='traffic'?' selected':'')+'>流量优先</option><option value="speed"'+(trafficSort==='speed'?' selected':'')+'>实时速率优先</option></select></div>'
    +'<p class="panel-note">按节点最近上报计数展示；配额在后台填写。按月用量需在 Agent 配置重置日。离线节点保留上次读数。</p>'
    +'<div class="card matrix traffic-table"><table class="tbl"><thead><tr><th>节点</th><th>配额</th><th>24 小时</th><th>实时</th></tr></thead><tbody>'
    +rows.map(s=>{
      const limit=limitBytes(s),used=trafficUsed(s),p=limit?used/limit*100:0;
      return '<tr data-server="'+esc(s.id)+'"><td class="tname"><span class="dot'+(isOnline(s)?' on':'')+'"></span>'+esc(s.name||s.id)+'</td>'
      +'<td class="num">'+(limit?'<div class="quota-bar"><i class="'+(p>100?'bad':'')+'" style="width:'+clamp(p,0,100).toFixed(1)+'%"></i></div>'+p.toFixed(0)+'%':'<span class="muted">未设</span>')+'</td>'
      +'<td class="num"><span class="up">↑</span> '+fmtBytes(s.net_tx_monthly)+'<br><span class="dn">↓</span> '+fmtBytes(s.net_rx_monthly)+'</td>'
      +'<td class="num"><span class="up">↑</span> '+fmtSpeed(s.net_out_speed)+'<br><span class="dn">↓</span> '+fmtSpeed(s.net_in_speed)+'</td></tr>';
    }).join('')+'</tbody></table></div>';
  $('#view').innerHTML=html;
  drawTrend($('#trafficChart'),all,histTrend,rangeHours);
  const tq=$('#tq');tq.addEventListener('input',e=>{trafficQuery=e.target.value.trim().toLowerCase();const pos=e.target.selectionStart;renderTraffic();const n=$('#tq');n.focus();n.setSelectionRange(pos,pos);});
  $('#tgroup').addEventListener('change',e=>{trafficGroup=e.target.value;renderTraffic();});
  $('#tsort').addEventListener('change',e=>{trafficSort=e.target.value;renderTraffic();});
}
function drawTrend(canvas,all,hist,hours){
  if(!canvas)return;
  const dpr=window.devicePixelRatio||1,w=canvas.clientWidth||800,h=260;
  canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
  const N=90,now=Date.now(),t0=now-hours*3600000,bw=(now-t0)/N;
  const up=new Array(N).fill(0),dn=new Array(N).fill(0),cnt=new Array(N).fill(0);
  if(hist)hist.forEach(rows=>{const seen=new Set();rows.forEach(r=>{const t=num(r.timestamp);if(t<t0)return;const i=Math.min(N-1,Math.floor((t-t0)/bw));up[i]+=num(r.net_out_speed);dn[i]+=num(r.net_in_speed);if(!seen.has(i)){seen.add(i);cnt[i]++;}});});
  const series=[{pts:up,color:'#6a48f5'},{pts:dn,color:'#0aa5c8'}];
  const max=Math.max(1,...up,...dn)*1.15,padL=44,padB=8,iw=w-padL-8,ih=h-padB-14;
  ctx.font='11px JetBrains Mono,monospace';
  for(let i=0;i<=4;i++){const v=max*i/4,y=10+ih-ih*i/4;ctx.strokeStyle='rgba(122,125,153,.25)';ctx.setLineDash([2,4]);ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(w-8,y);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#7a7d99';ctx.textAlign='right';ctx.fillText(fmtBytes(v).replace(' ','').replace('KB','K').replace('MB','M').replace('GB','G'),padL-6,y+4);}
  if(!hist){ctx.fillStyle='#7a7d99';ctx.textAlign='center';ctx.fillText(hours>24?'该时间范围需要登录管理后台查看':'正在读取历史…',w/2,h/2);return;}
  series.forEach(sr=>{
    ctx.strokeStyle=sr.color;ctx.lineWidth=1.7;ctx.lineJoin='round';ctx.beginPath();
    sr.pts.forEach((v,i)=>{const x=padL+iw*i/(N-1),y=10+ih-v/max*ih;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});
    ctx.stroke();
    ctx.lineTo(padL+iw,10+ih);ctx.lineTo(padL,10+ih);ctx.closePath();ctx.fillStyle=sr.color+'14';ctx.fill();
  });
}
/* ---------- stability / 链路 ---------- */
function carriers(){const c=config||{};return [['ct',c.custom_ct_name||'电信'],['cu',c.custom_cu_name||'联通'],['cm',c.custom_cm_name||'移动'],['bd',c.custom_bd_name||'Google']];}
function renderStability(){
  const stabHours={'6H':6,'24H':24,'3D':48,'7D':168}[stabRange]||24;
  const hist24=ensureHistories(stabHours,()=>{if(route.name==='stability')renderStability();});
  const all=list(),cs=carriers();
  if(!cs.some(c=>c[0]===stabTarget))stabTarget=cs[0][0];
  const vals=all.map(s=>({s,ping:num(s['ping_'+stabTarget]),loss:num(s['loss_'+stabTarget])}));
  const withData=vals.filter(v=>v.ping>0);
  let segStable=0,segJitter=0,segLoss=0;
  if(hist24)hist24.forEach(rows=>{cs.forEach(c=>{const now=Date.now(),t0=now-stabHours*3600000,bw=stabHours*3600000/48;const bk=Array.from({length:48},()=>[]);rows.forEach(r=>{const t=num(r.timestamp);if(t<t0)return;const lv=latVal(r['loss_'+c[0]]);if(lv!=null)bk[Math.min(47,Math.floor((t-t0)/bw))].push(lv);});bk.forEach(b=>{if(!b.length)return;const m=b.reduce((a,x)=>a+x,0)/b.length;if(m>=5)segLoss++;else if(m>0)segJitter++;else segStable++;});});});
  const segTotal=segStable+segJitter+segLoss;
  const stablePct=segTotal?(segStable/segTotal*100).toFixed(1):'0.0';
  let html=pageHead('链路稳定性','PROBE MATRIX','延迟与丢包');
  html+='<div class="chip-row"><span class="chip">稳定 <b>'+stablePct+'%</b></span><span class="chip">抖动 <b>'+segJitter+' 段</b></span><span class="chip">丢包 <b>'+segLoss+' 段</b></span></div>';
  html+='<div class="sec-head"><h2>拨测矩阵</h2><span class="en">LATENCY / LOSS</span></div>';
  html+='<div class="card target-box">'+cs.map(c=>'<button class="target'+(stabTarget===c[0]?' on':'')+'" data-stab="'+c[0]+'">'+esc(c[1])+'</button>').join('')+'</div>';
    const maxPing=Math.max(1,...withData.map(v=>v.ping));
  html+='<div class="card matrix stab-table"><table class="tbl"><thead><tr><th>节点</th><th>均值</th><th>丢包</th><th>'+stabRange+' · 48 段</th></tr></thead><tbody>'
    +vals.map(v=>{
      const rows=hist24?hist24.get(v.s.id)||[]:[];
      const now=Date.now(),t0=now-stabHours*3600000,bw=stabHours*3600000/48;
      const buckets=Array.from({length:48},()=>({p:[],l:[]}));
      rows.forEach(r=>{const t=num(r.timestamp);if(t<t0)return;const b=buckets[Math.min(47,Math.floor((t-t0)/bw))];const pv=latVal(r['ping_'+stabTarget]),lv=latVal(r['loss_'+stabTarget]);if(pv!=null)b.p.push(pv);if(lv!=null)b.l.push(lv);});
      const allP=buckets.flatMap(b=>b.p),allL=buckets.flatMap(b=>b.l);
      const mean=allP.length?allP.reduce((a,x)=>a+x,0)/allP.length:v.ping;
      const mn=allP.length?Math.min(...allP):null,mx=allP.length?Math.max(...allP):null;
      const lossMean=allL.length?allL.reduce((a,x)=>a+x,0)/allL.length:v.loss;
      let bars='';
      for(let i=0;i<48;i++){
        const b=buckets[i];
        if(!b.p.length){bars+='<i class="segbar none" style="height:5px;--d:'+i+'"></i>';continue;}
        const bp=b.p.reduce((a,x)=>a+x,0)/b.p.length,bl=b.l.length?b.l.reduce((a,x)=>a+x,0)/b.l.length:0;
        const height=Math.max(4,bp/maxPing*30);
        const cls=bl>=5?'bad':bl>0?'warn':'';
        bars+='<i class="segbar '+cls+'" style="height:'+height.toFixed(0)+'px;--d:'+i+'"></i>';
      }
      return '<tr data-server="'+esc(v.s.id)+'"><td class="tname">'+(v.ping?'<span class="dot on"></span>':'')+esc(v.s.name||v.s.id)+'</td>'
        +'<td class="num">'+(mean?mean.toFixed(mean<100?1:0)+' ms':'--')+'</td>'
        +'<td class="num '+(lossMean>=5?'loss-red':lossMean>0?'loss-amber':'')+'">'+(mean?lossMean.toFixed(2)+'%':'--')+'</td>'
        +'<td><div class="segbars">'+bars+'</div></td></tr>';
    }).join('')+'</tbody></table></div>';
  html+='<div class="chart-legend"><span><i style="background:#0aa5c8"></i>稳定</span><span><i style="background:#d99a3a"></i>抖动 / 轻微丢包</span><span><i style="background:#c25269"></i>丢包 ≥ 5%</span><span><i style="background:#c9cbe4"></i>无数据</span><span>柱高 = 相对延迟</span></div>';
  html+='<div class="sec-head"><h2>拨测目标</h2><span class="en sub-en">总览探针卡片、节点「家」和星图显示哪一组</span></div>'
    +'<p class="panel-note">四个参考目标 · 最近1小时真实采样</p>'
    +'<div class="chart-legend"><span>格高＝延迟</span><span><i style="background:#0aa5c8"></i>稳定</span><span><i style="background:#d99a3a"></i>波动 / 部分丢包</span><span><i style="background:#c25269"></i>整格丢包</span><span><i style="background:#c9cbe4"></i>无数据</span><span>最近1小时 · 统一刻度</span></div>';
  $('#view').innerHTML=html;markAnimIn('stab:'+stabTarget+':'+stabRange);
}
/* ---------- worldmap / 星图 ---------- */
const REGION_XY={HK:[78,42],CN:[74,40],TW:[79,43],JP:[84,36],KR:[82,37],SG:[74,56],DE:[50,30],GB:[46,28],FR:[48,31],NL:[49,29],US:[14,38],CA:[16,26],AU:[86,72],IN:[68,46],RU:[66,24],BR:[32,66],ZA:[53,70],AE:[60,44],TR:[56,36],PL:[53,29],SE:[51,23],CH:[49,32],IT:[51,34],ES:[46,35],FI:[54,21],NO:[50,22],DK:[50,26],IE:[45,27],PT:[44,36],GR:[54,37],CZ:[52,30],AT:[51,32],BE:[48,29],NZ:[92,80],ID:[76,60],MY:[74,54],TH:[73,50],VN:[75,49],PH:[79,50],MX:[14,46],AR:[29,74],CL:[27,72],EG:[56,44],NG:[48,54],KE:[56,58],IL:[57,41],SA:[59,45],QA:[60,44],KZ:[64,30],UA:[56,29],RO:[54,32],HU:[53,31],BG:[54,34],HR:[52,33],SK:[53,30],LT:[54,25],LV:[54,24],EE:[54,23],IS:[40,20]};
const REGION_NAME={HK:'香港',CN:'中国',TW:'台湾',JP:'日本',KR:'韩国',SG:'新加坡',DE:'德国',GB:'英国',FR:'法国',NL:'荷兰',US:'美国',CA:'加拿大',AU:'澳大利亚',IN:'印度',RU:'俄罗斯',BR:'巴西',ZA:'南非',AE:'阿联酋',TR:'土耳其',PL:'波兰',SE:'瑞典',CH:'瑞士',IT:'意大利',ES:'西班牙',FI:'芬兰',NO:'挪威',DK:'丹麦',IE:'爱尔兰',PT:'葡萄牙',GR:'希腊',CZ:'捷克',AT:'奥地利',BE:'比利时',NZ:'新西兰',ID:'印度尼西亚',MY:'马来西亚',TH:'泰国',VN:'越南',PH:'菲律宾',MX:'墨西哥',AR:'阿根廷',CL:'智利',EG:'埃及',NG:'尼日利亚',KE:'肯尼亚',IL:'以色列',SA:'沙特',QA:'卡塔尔',KZ:'哈萨克斯坦',UA:'乌克兰'};
const WORLD_PATH='M28,118 L44,96 L70,78 L96,64 L128,52 L164,44 L204,40 L240,46 L268,58 L252,74 L268,88 L292,82 L312,96 L300,116 L318,128 L338,118 L352,134 L336,152 L318,146 L306,164 L288,158 L276,176 L258,168 L244,184 L228,178 L216,196 L202,190 L196,212 L182,238 L168,258 L158,240 L150,214 L132,196 L112,182 L92,168 L70,152 L48,138 Z M252,44 L292,34 L330,40 L344,58 L322,76 L288,78 L262,64 Z M168,258 L188,252 L206,264 L196,282 L176,278 Z M196,286 L226,268 L258,272 L286,292 L300,320 L286,348 L268,386 L248,424 L234,400 L224,362 L210,328 L196,306 Z M438,128 L448,104 L462,88 L478,96 L486,78 L504,66 L524,58 L544,64 L560,52 L580,60 L574,80 L556,88 L562,106 L546,118 L554,134 L538,148 L526,132 L512,146 L500,130 L486,142 L472,128 L458,140 L446,142 Z M430,96 L444,82 L454,94 L446,112 L432,110 Z M408,64 L428,54 L438,68 L420,80 Z M446,176 L478,160 L516,156 L552,166 L580,186 L590,214 L576,244 L560,284 L542,330 L522,368 L506,340 L490,300 L472,262 L454,226 L442,198 Z M566,300 L580,292 L586,314 L574,340 L562,322 Z M560,84 L620,58 L700,44 L780,42 L852,56 L906,84 L922,112 L896,128 L868,118 L850,138 L832,128 L818,152 L800,176 L786,160 L772,188 L758,220 L744,196 L728,224 L714,258 L700,230 L684,252 L668,286 L654,244 L636,218 L612,204 L592,222 L574,196 L560,164 L548,128 L552,102 Z M846,116 L868,96 L884,104 L872,128 L852,134 Z M792,196 L806,188 L814,204 L800,216 Z M716,282 L748,272 L776,280 L764,296 L728,296 Z M788,282 L824,274 L850,288 L828,304 L794,298 Z M776,330 L820,312 L866,318 L892,342 L878,372 L834,384 L792,376 L770,354 Z M906,382 L932,364 L944,380 L920,402 Z';
function mapViewBox(pts,target){
  if(!pts.length)return '0 0 1000 430';
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  pts.concat([target]).forEach(p=>{x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);});
  const padX=Math.max(90,(x1-x0)*0.18);let padY=Math.max(60,(y1-y0)*0.3);const needH=(x1-x0+padX*2)/1.9;if((y1-y0)+padY*2<needH)padY=(needH-(y1-y0))/2;
  x0=Math.max(0,x0-padX);y0=Math.max(0,y0-padY);x1=Math.min(1000,x1+padX);y1=Math.min(430,y1+padY);
  return x0.toFixed(0)+' '+y0.toFixed(0)+' '+(x1-x0).toFixed(0)+' '+(y1-y0).toFixed(0);
}
function renderWorldmap(){
  const all=list(),on=all.filter(isOnline);
  const regions=Object.entries(regionStats||{}).sort((a,b)=>b[1]-a[1]);
  const located=all.filter(s=>REGION_XY[String(s.region||'').toUpperCase()]);
  const pings=all.flatMap(s=>carriers().slice(0,3).map(c=>num(s['ping_'+c[0]]))).filter(v=>v>0).sort((a,b)=>a-b);
  const median=pings.length?pings[Math.floor(pings.length/2)]:0;
  const off=all.filter(s=>!isOnline(s));
  let html=pageHead('星图','CONSTELLATION','节点分布 · '+regions.length+' 个地区 · '+located.length+' 个已定位');
  html+='<div class="stats quad">'
    +statCard('地区','',regions.length,'REGIONS · '+located.length+' 个已定位')
    +statCard('在线','',on.length+' <small>/ '+all.length+'</small>','ONLINE')
    +statCard('到河北三网 · 中位','',median?median.toFixed(0)+' <small>ms</small>':'—',median?'回声默认线路 · 最近1小时 · '+on.length+' 台':'正在读取拨测…')
    +statCard('离线','',off.length,off.length?esc(off.map(s=>(REGION_NAME[String(s.region||'').toUpperCase()]?REGION_NAME[String(s.region||'').toUpperCase()]+' ':'')+(s.name||s.id)).join(' · ')):'全部在线')
    +'</div>';
  const target={x:760,y:163};
  const seen={};const pts=located.map(s=>{const xy=REGION_XY[String(s.region).toUpperCase()];const k=String(s.region).toUpperCase();const idx=seen[k]=(seen[k]||0)+1;const ang=idx*2.4,rad=idx>1?16+idx*3:0;return{s,x:xy[0]*10+Math.cos(ang)*rad,y:xy[1]*4.3+Math.sin(ang)*rad*0.6};});
  const arcs=pts.map(p=>{
    const mx=(p.x+target.x)/2,my=Math.min(p.y,target.y)-Math.abs(target.x-p.x)*0.22-20;
    const loss=Math.max(num(p.s.loss_ct),num(p.s.loss_cu),num(p.s.loss_cm));
    const color=!isOnline(p.s)?'#c9cbe4':loss>=5?'#c25269':loss>0?'#d99a3a':'#0aa5c8';
    return '<path d="M'+p.x+','+p.y+' Q'+mx+','+my+' '+target.x+','+target.y+'" fill="none" stroke="'+color+'" stroke-width="1.6" '+(isOnline(p.s)?'':'stroke-dasharray="4 4"')+'/>';
  }).join('');
  const dots=pts.map(p=>'<g class="map-dot" data-server="'+esc(p.s.id)+'"><circle cx="'+p.x+'" cy="'+p.y+'" r="27" fill="'+(isOnline(p.s)?'rgba(10,165,200,.18)':'rgba(194,82,105,.18)')+'"/><circle cx="'+p.x+'" cy="'+p.y+'" r="9" fill="'+(isOnline(p.s)?'#0aa5c8':'#c25269')+'" stroke="#fff" stroke-width="3"/></g>').join('');
  html+='<div class="card panel block"><div class="panel-head"><h3>节点星图</h3><span class="head-note">自动缩放到有节点的区域，可放大缩小、拖动 · 每个节点一条弧线连到河北三网目标，颜色是最近 1 小时回声</span></div>'
    +'<div class="map-legend"><span><i class="lg-line" style="background:#0aa5c8"></i>稳定</span><span><i class="lg-line" style="background:#d99a3a"></i>波动 / 部分丢包</span><span><i class="lg-line" style="background:#c25269"></i>丢包</span><span><i class="lg-line dash"></i>离线 / 无数据</span></div>'
    +'<div class="map-wrap2" id="mapWrap"><svg id="mapSvg" viewBox="'+mapViewBox(pts,target)+'" style="transform:scale('+mapZoom+')"><path d="'+WORLD_PATH+'" fill="rgba(164,151,255,.16)" stroke="rgba(164,151,255,.5)" stroke-width="1.5"/>'+arcs
    +'<rect x="'+(target.x-17)+'" y="'+(target.y-17)+'" width="34" height="34" transform="rotate(45 '+target.x+' '+target.y+')" fill="#6a48f5"/>'+dots+'</svg>'
    +'<div class="map-tools"><button data-map="in">+</button><button data-map="out">-</button><button data-map="reset">复位</button></div></div></div>';
  html+='<div class="card panel block"><div class="panel-head"><h3>地区 <span class="violet-num">'+regions.length+'</span></h3><span class="head-note region-head-note">三网中位 · 实时下行</span></div>'
    +regions.map(r=>{
      const items=all.filter(s=>String(s.region||'').toUpperCase()===r[0]);
      const rp=items.flatMap(s=>carriers().slice(0,3).map(c=>num(s['ping_'+c[0]]))).filter(v=>v>0).sort((a,b)=>a-b);
      const med=rp.length?rp[Math.floor(rp.length/2)]:0;
      const down=items.reduce((a,s)=>a+num(s.net_in_speed),0);
      return '<div class="region-block"><div class="region-head"><span class="code-box">'+esc(r[0])+'</span><b>'+esc(REGION_NAME[r[0]]||r[0])+'</b><span class="muted">'+items.filter(isOnline).length+' / '+items.length+' 在线</span>'
        +'<span class="region-meta"><i class="lg-line" style="background:'+(med&&med<40?'#0aa5c8':'#d99a3a')+'"></i>'+(med?(med>=100?med.toFixed(0):med.toFixed(1))+' ms':'—')+' ↓ '+fmtSpeed(down)+'</span></div>'
        +'<div class="region-nodes">'+items.map(s=>'<span data-server="'+esc(s.id)+'"><i class="sq-dot" style="background:'+(isOnline(s)?'#0aa5c8':'#c25269')+'"></i>'+esc(s.name||s.id)+'</span>').join('')+'</div></div>';
    }).join('')+'</div>';
  $('#view').innerHTML=html;
  const mw=$('#mapWrap'),ms=$('#mapSvg');
  if(mw&&ms){let drag=null;
    mw.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,vb:ms.viewBox.baseVal};mw.setPointerCapture(e.pointerId);});
    mw.addEventListener('pointermove',e=>{if(!drag)return;const r=mw.getBoundingClientRect();const dx=(e.clientX-drag.x)/r.width*drag.vb.width,dy=(e.clientY-drag.y)/r.height*drag.vb.height;ms.setAttribute('viewBox',(drag.vb.x-dx)+' '+(drag.vb.y-dy)+' '+drag.vb.width+' '+drag.vb.height);});
    mw.addEventListener('pointerup',()=>drag=null);
  }
}
/* ---------- billing / 账本 ---------- */
function monthlyOfCur(s,cur){const p=Number(s.price);if(!isFinite(p)||p<=0)return 0;if(String(s.currency||'¥').trim()!==cur)return 0;return p/cycleMonths(s);}
function monthlyOf(s){return monthlyOfCur(s,'¥');}
function renderBilling(){
  const all=list();
  const curs=['¥','$'].filter(c=>all.some(s=>monthlyOfCur(s,c)>0));
  if(!curs.includes(billCur))billCur=curs[0]||'¥';
  const sumCur=c=>all.reduce((a,s)=>a+monthlyOfCur(s,c),0);
  const priced=all.filter(s=>Number(s.price)>0);
  const upcoming=all.map(s=>({s,d:expireDays(s)})).filter(x=>x.d!=null&&x.d>=0).sort((a,b)=>a.d-b.d);
  const in30=upcoming.filter(x=>x.d<=30);
  const remainCur=c=>all.reduce((a,s)=>{const d=expireDays(s),m=monthlyOfCur(s,c);return d!=null&&d>0&&m?a+m*d/30:0;},0);
  const money=(c,v,dec)=>c+(dec?v.toFixed(2):String(Math.round(v)));
  const nextDate=upcoming.length?new Date(Date.now()+upcoming[0].d*86400000):null;
  let html=pageHead('账本','LEDGER','费用 · 周期 · 续期');
  html+='<div class="stats bill-stats">'
    +'<div class="stat"><label>月均合计</label><div class="v">'+money('¥',sumCur('¥'),1)+'</div><div class="s big-s">'+money('$',sumCur('$'),1)+'</div><div class="s">按周期折算 · '+priced.length+' 台计费</div></div>'
    +'<div class="stat"><label>年度估算</label><div class="v">'+money('¥',sumCur('¥')*12)+'</div><div class="s big-s">'+money('$',sumCur('$')*12)+'</div><div class="s">月均 × 12 · 各币种分开，不换算</div></div>'
    +'<div class="stat"><label>下次续费</label><div class="v">'+(nextDate?String(nextDate.getMonth()+1).padStart(2,'0')+'-'+String(nextDate.getDate()).padStart(2,'0'):'—')+'</div><div class="s">'+(upcoming.length?(upcoming[0].d===0?'今天':upcoming[0].d+' 天后')+' · '+esc(upcoming[0].s.name||upcoming[0].s.id)+' · '+priceText(upcoming[0].s):'没有可推算的续费')+'</div></div>'
    +'<div class="stat"><label>剩余价值</label><div class="v">'+money('¥',remainCur('¥'),1)+'</div><div class="s big-s">'+money('$',remainCur('$'),1)+'</div><div class="s">'+all.filter(s=>{const d=expireDays(s);return d!=null&&d>0&&Number(s.price)>0;}).length+' 台 · 价格 × 剩余天数 ÷ 周期天数 · 各币种分开</div></div>'
    +'<div class="stat wide"><label>30 天内续费</label><div class="v">'+in30.length+' <small>台</small></div><div class="s">合计 '+['$','¥'].filter(c=>curs.includes(c)).map(c=>money(c,in30.reduce((a,x)=>a+(String(x.s.currency||'¥').trim()===c?Number(x.s.price)||0:0),0))).join(' · ')+'</div></div>'
    +'</div>';
  const now=new Date(),months=[];
  for(let i=0;i<12;i++){const d=new Date(now.getFullYear(),now.getMonth()+i,1);months.push({label:(d.getMonth()+1)+'月',year:d.getFullYear(),amt:0,count:0});}
  all.forEach(s=>{
    const d=expireDays(s);if(d==null||d<0||!monthlyOfCur(s,billCur))return;
    const expDate=new Date(Date.now()+d*86400000);let idx=(expDate.getFullYear()-now.getFullYear())*12+(expDate.getMonth()-now.getMonth());const step=Math.max(1,Math.round(cycleDays(s)/30.44)),amt=Number(s.price);
    while(idx<12){months[idx].amt+=amt;months[idx].count++;idx+=step;}
  });
  const maxAmt=Math.max(1,...months.map(m=>m.amt));
  const maxIdx=months.findIndex(m=>m.amt===maxAmt&&m.amt>0);const nextIdx=months.findIndex(m=>m.count>0);
  html+='<div class="card panel block"><div class="panel-head"><h3>续费日历</h3><span class="head-note">未来 12 个月每月要续的金额（'+billCur+'）· 标出下一笔和最高一笔，其余悬停查看</span></div>'
    +'<div class="seg seg-lg" style="margin:14px 0">'+['¥','$'].map(c=>'<button data-billcur="'+c+'" class="'+(billCur===c?'on':'')+'">'+c+'</button>').join('')+'</div>'
    +'<div class="cal2">'+months.map((m,i)=>'<div class="cal2-col" title="'+m.label+' '+billCur+m.amt.toFixed(0)+(m.count?' · '+m.count+' 台':'')+'"><span class="amt">'+((i===maxIdx||i===nextIdx)&&m.amt?billCur+m.amt.toFixed(0):'')+'</span><div class="cal2-bar" style="height:'+Math.max(2,m.amt/maxAmt*150).toFixed(0)+'px"></div><span class="mon">'+m.label+'</span><span class="cnt">'+(m.count?m.count+' 台':'')+'</span><span class="yr">'+(i===0||m.label==='1月'?m.year:'')+'</span></div>').join('')+'</div></div>';
  const {groups}=groupsOf(all);
  const comp=groups.map(g=>({g,amt:all.filter(s=>groupOf(s)===g).reduce((a,s)=>a+monthlyOfCur(s,billCur),0)})).filter(x=>x.amt>0).sort((a,b)=>b.amt-a.amt);
  const compTotal=comp.reduce((a,x)=>a+x.amt,0)||1;
  const compColors=['#0aa5c8','#6a48f5','#d99a3a','#c25269','#1a9d7a','#8f76ff'];
  html+='<div class="card panel block"><div class="panel-head"><h3>月均构成</h3><span class="head-note">按分组 · '+billCur+'</span></div>'
    +'<div class="comp-bar">'+comp.map((x,i)=>'<i style="width:'+(x.amt/compTotal*100).toFixed(1)+'%;background:'+compColors[i%compColors.length]+'"></i>').join('')+'</div>'
    +comp.map((x,i)=>'<div class="comp-row"><span><i class="sq-dot" style="background:'+compColors[i%compColors.length]+'"></i>'+esc(x.g)+'</span><b>'+billCur+x.amt.toFixed(2)+'</b><span class="muted">'+(x.amt/compTotal*100).toFixed(0)+'%</span></div>').join('')
    +'</div>';
  let rows=all.slice();
  if(billSort==='expire')rows.sort((a,b)=>(expireDays(a)==null?1e9:expireDays(a))-(expireDays(b)==null?1e9:expireDays(b)));
  else if(billSort==='monthly')rows.sort((a,b)=>(monthlyOfCur(b,'¥')+monthlyOfCur(b,'$'))-(monthlyOfCur(a,'¥')+monthlyOfCur(a,'$')));
  else rows.sort((a,b)=>String(a.region||'').localeCompare(String(b.region||'')));
  const longTerm=all.filter(s=>expireDays(s)==null).length,unpriced=all.filter(s=>!(Number(s.price)>0)).length;
  html+='<div class="sec-head"><h2>账单明细</h2><span class="en">BILLING</span></div>'
    +'<div class="seg seg-lg">'+[['expire','按到期'],['monthly','按月均'],['region','按地区']].map(o=>'<button data-bill="'+o[0]+'" class="'+(billSort===o[0]?'on':'')+'">'+o[1]+'</button>').join('')+'</div>'
    +'<p class="panel-note" style="margin:16px 0">长期 '+longTerm+' 台 · 未定价 '+unpriced+' 台 · 不计入月均和续费日历</p>'
    +'<div class="card bill-table-wrap"><table class="tbl bill-table"><thead><tr><th>节点</th><th>周期 · 价格</th><th>月均</th><th>到期</th><th>本周期</th><th>剩余价值</th><th>每核月均</th></tr></thead><tbody>'
+rows.map(s=>{const d=expireDays(s),cur=String(s.currency||'¥').trim(),m=monthlyOfCur(s,cur);
const expDate=d!=null?new Date(Date.now()+d*86400000):null;
const usedPct=d!=null?clamp((1-d/cycleDays(s))*100,0,100):null;
const remain=d!=null&&d>0&&m?m*d/30:0;
return '<tr data-server="'+esc(s.id)+'"><td class="tname"><span class="dot'+(isOnline(s)?' on':'')+'"></span>'+esc(s.name||s.id)+(s.region?' <span class="code-box">'+esc(String(s.region).toUpperCase())+'</span>':'')+'</td>'
+'<td class="num">'+(Number(s.price)>0?cycleLabel(s)+' · '+priceText(s):'未定价')+'</td>'
+'<td class="num">'+(m?cur+m.toFixed(2):'—')+'</td>'
+'<td class="num">'+(expDate?expDate.getFullYear()+'-'+String(expDate.getMonth()+1).padStart(2,'0')+'-'+String(expDate.getDate()).padStart(2,'0')+' · '+(d<0?'已到期':d===0?'今天到期':'剩 '+d+' 天'):'长期 / 无到期日')+'</td>'
+'<td class="num">'+(usedPct!=null?'本周期已用 '+usedPct.toFixed(0)+'%':'—')+'</td>'
+'<td class="num">'+(remain?cur+remain.toFixed(2)+' · '+d+' / '+cycleDays(s)+' 天':'—')+'</td>'
+'<td class="num">'+(m&&num(s.cpu_cores)?cur+(m/num(s.cpu_cores)).toFixed(2)+' / 核 · 月':'—')+'</td></tr>';}).join('')
+'</tbody></table></div>'+'<div class="card bill-list">'+rows.map(s=>{
      const d=expireDays(s),cur=String(s.currency||'¥').trim(),m=monthlyOfCur(s,cur);
      const usedPct=d!=null?clamp((1-d/cycleDays(s))*100,0,100):0;
      return '<div class="bill-row" data-server="'+esc(s.id)+'"><div class="bill-top"><span class="dot'+(isOnline(s)?' on':'')+'"></span><b>'+esc(s.name||s.id)+'</b>'
        +(s.region?'<span class="code-box">'+esc(String(s.region).toUpperCase())+'</span>':'')
        +'<span class="bill-exp">'+(d==null?'长期':d<0?'已到期':d===0?'今天到期':'剩 '+d+' 天')+'</span></div>'
        +'<div class="bill-sub"><span>'+(Number(s.price)>0?cycleLabel(s)+' · '+priceText(s):'未定价')+'</span><span class="bill-month">'+(m?cur+m.toFixed(2)+' / 月':'—')+'</span></div>'
        +(d!=null?'<div class="bill-progress"><i style="width:'+usedPct.toFixed(1)+'%"></i></div>':'')
        +'</div>';
    }).join('')+'</div>';
  $('#view').innerHTML=html;
}
/* ---------- detail ---------- */
const RANGES=[{label:'1 小时',hours:1},{label:'6 小时',hours:6},{label:'24 小时',hours:24},{label:'7 天',hours:168}];
async function loadDetail(id,restore){
  route={name:'detail',id};rangeNote='';
  if(!restore)$('#view').innerHTML='<div class="loading">正在锁定节点…</div>';
  try{
    const [srv,hist]=await Promise.all([api('/api/server?id='+encodeURIComponent(id)),api('/api/history/all?id='+encodeURIComponent(id)+'&hours='+hours).catch(e=>{if(e.status===401){rangeNote='该时间范围需要登录管理后台查看';return[];}throw e;})]);
    if(route.name!=='detail'||route.id!==id)return;
    detail=srv||{};upsert(detail);if(detail.sysConfig)sysConfig=Object.assign({},sysConfig||{},detail.sysConfig);
    history=(Array.isArray(hist)?hist:[]).slice().sort((a,b)=>num(a.timestamp)-num(b.timestamp));
    renderDetail();connectWS('detail');
  }catch(e){
    if(route.id!==id)return;
    if(e.status===401){location.href='/admin#/admin';return;}
    $('#view').innerHTML='<a class="back" href="#/">← 返回节点阵列</a><div class="error" style="margin-top:16px"><h2>'+(e.status===404?'节点不存在':'信号接收失败')+'</h2><p>'+esc(e.message)+'</p></div>';setSignal('off');
  }
}
async function changeRange(h){
  if(h===hours)return;const prev=hours;hours=h;rangeNote='';
  try{const hist=await api('/api/history/all?id='+encodeURIComponent(route.id)+'&hours='+h);history=(Array.isArray(hist)?hist:[]).slice().sort((a,b)=>num(a.timestamp)-num(b.timestamp));}
  catch(e){hours=prev;if(e.status===401)rangeNote='查看该范围需要登录管理后台';}
  if(route.name==='detail'&&detail)renderDetail();
}
function detCell(k,v){return '<div class="det-spec-cell" data-k="'+k+'"><span>'+k+'</span><b title="'+esc(v)+'">'+esc(v)+'</b></div>';}
function detGauge(cls,k,sub,vHTML,p,color,raw,dec){
  return '<div class="card det-gauge '+cls+'"><div class="dg-h"><span class="k">'+k+'</span><span class="s" title="'+esc(sub)+'">'+esc(sub)+'</span></div>'
    +'<div class="dg-v" data-num="'+cls+'" data-raw="'+num(raw)+'" data-dec="'+(dec||0)+'">'+vHTML+'</div><canvas class="dg-spark" data-dgspark="'+cls+'"></canvas><div class="dg-thin"><i data-bar="'+cls+'" style="width:'+clamp(p,0,100).toFixed(1)+'%;background:'+color+'"></i></div></div>';
}
function motionOK(){return motionOn&&!matchMedia('(prefers-reduced-motion: reduce)').matches;}
function markAnimIn(key){const v=$('#view');const first=animKey!==key;animKey=key;v.classList.toggle('anim-in',first&&motionOK());}
/* smooth number/bar transitions across WS re-renders: tween from previous value */
function animateNums(){
  document.querySelectorAll('[data-num],[data-speed],[data-bytes]').forEach(el=>{
    const kind=el.hasAttribute('data-num')?'num':el.hasAttribute('data-speed')?'speed':'bytes';
    const key=kind+':'+(el.getAttribute('data-num')||el.getAttribute('data-speed')||el.getAttribute('data-bytes'));
    const raw=num(el.getAttribute('data-raw')),dec=num(el.getAttribute('data-dec'));
    const render=v=>{if(kind==='num')el.innerHTML=v.toFixed(dec)+'<small>%</small>';
      else if(kind==='speed')el.innerHTML='<em>'+(key.endsWith('up')?'↑':'↓')+'</em>'+fmtSpeed(v);
      else el.textContent=fmtBytes(v);};
    const from=prevNums[key];prevNums[key]=raw;
    if(!motionOK()||from==null||from===raw)return;
    const t0=performance.now(),dur=700;
    const step=t=>{const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);render(from+(raw-from)*e);if(k<1&&el.isConnected)requestAnimationFrame(step);};
    requestAnimationFrame(step);
  });
  document.querySelectorAll('[data-bar]').forEach(el=>{
    const key='bar:'+el.getAttribute('data-bar'),target=parseFloat(el.style.width)||0,from=prevNums[key];
    prevNums[key]=target;
    if(!motionOK()||from==null||from===target)return;
    el.style.transition='none';el.style.width=from+'%';void el.offsetWidth;
    el.style.transition='width .7s cubic-bezier(.22,1,.36,1)';el.style.width=target+'%';
  });
}
function startChartTicker(){
  if(chartTicker)return;
  chartTicker=setInterval(()=>{if(route.name==='detail'&&detail&&!document.hidden&&motionOK())drawCharts();},450);
}
function renderDetail(){
  const s=detail,on=isOnline(s),exp=expireDays(s),limit=limitBytes(s);
  const cpu=clamp(num(s.cpu),0,100),mem=pct(s.ram_used,s.ram_total),disk=pct(s.disk_used,s.disk_total);
  const used=trafficUsed(s),tmax=Math.max(1,num(s.net_tx_monthly),num(s.net_rx_monthly),used),region=String(s.region||'').toUpperCase();
  const reported=s.last_updated?new Date(num(s.last_updated)<1e12?num(s.last_updated)*1000:num(s.last_updated)):null;
  const repTxt=reported&&isFinite(reported)?String(reported.getHours()).padStart(2,'0')+':'+String(reported.getMinutes()).padStart(2,'0')+':'+String(reported.getSeconds()).padStart(2,'0'):'—';
  const expDate=s.expire_date?String(s.expire_date).slice(0,10):'';
  const remainVal=(Number(s.price)>0&&exp!=null&&exp>0)?esc(s.currency||'¥')+(Number(s.price)*exp/cycleDays(s)).toFixed(2):'—';
  const meta=[['OS',s.os],['CPU',(s.cpu_info||'')+(s.cpu_cores?' × '+s.cpu_cores:'')],['ARCH',s.arch],['VIRT',s.virt||s.virtualization],['KERNEL',s.kernel_version],['GPU',s.gpu]]
    .filter(x=>x[1]).map(x=>'<span>'+x[0]+'<b>'+esc(x[1])+'</b></span>').join('');
  const swap=(s.swap_used!=null||s.swap_total!=null)?fmtMB(s.swap_used)+' / '+fmtMB(s.swap_total):'—';
  const spec=[
    ['状态',on?'ONLINE':'OFFLINE'],['运行时长',on?fmtUptime(s.boot_time):'离线'],['负载',s.load_avg||'—'],
    ['连接','TCP '+num(s.tcp_conn)+' · UDP '+num(s.udp_conn)],['进程',String(num(s.processes))],['交换',swap],
    ['价格',Number(s.price)>0?priceText(s)+' / '+cycleLabel(s).replace('付',''):'未定价'],
    ['到期',expDate?(expDate+(exp!=null?' · '+exp+' 天':'')):'长期'],['剩余价值',remainVal],['上报',repTxt]
  ].map(x=>detCell(x[0],x[1])).join('');
  const st=dutyState(s);
  const hour=new Date().getHours(),day=hour>=6&&hour<19;
  const carrierTxt=carriers().map(c=>{
    const ping=latVal(s['ping_'+c[0]]),loss=latVal(s['loss_'+c[0]]);
    if(s['ping_'+c[0]]===false)return '';
    const cls=ping==null||(loss!=null&&loss>=5)?'hl-bad':(loss!=null&&loss>0)||ping>=200?'hl-warn':'hl-ok';
    return '<span class="'+cls+'">'+esc(c[1])+' '+(ping==null?'超时 · 丢包 100.0%':ping.toFixed(1)+' ms'+(loss?' · 丢包 '+loss.toFixed(1)+'%':''))+'</span>';
  }).join('')||'未配置拨测';
  const legend=[
    ['值班员',on?(cpu<5?'在沙发上吃零食':cpu>=75?'忙得冒汗':'在书桌前工作'):'离线，家里断电'],
    ['显示器','CPU '+cpu.toFixed(1)+'% · 内存 '+mem.toFixed(0)+'% · 磁盘 '+disk.toFixed(1)+'% · ↑ '+fmtSpeed(s.net_out_speed)+' ↓ '+fmtSpeed(s.net_in_speed)],
    ['网络面板',carrierTxt],
    ['座机',cpu>=90?'领导来电，响个不停':'安静'],
    ['电视',on&&cpu<5?'开着，空闲时才开':'关着，空闲时才开'],
    ['盆栽','已运行 '+fmtUptime(s.boot_time)+'（重启后重新发芽）'],
    ['零食柜',limit?('配额已用 '+(used/limit*100).toFixed(0)+'%'):'未设流量配额，零食常满'],
    ['挂历',expDate?(expDate+' · 剩 '+exp+' 天'):'长期'],
    ['窗外',day?'白天，按你的本地时间':'夜晚，按你的本地时间']
  ].map(x=>'<li><span>'+x[0]+'</span><b>'+x[1]+'</b></li>').join('');
  let html='<div class="det-ph"><a class="back" href="#/">返回总览</a>'
    +'<div class="det-head"><h1>'+esc(s.name||s.id)+'</h1>'
    +'<div class="det-sub">'+esc(groupOf(s))+(region?' · '+region:'')+' · 节点详情</div>'
    +(meta?'<div class="det-meta">'+meta+'</div>':'')+'</div></div>'
    +'<div class="card det-spec">'+spec+'</div>'
    +'<div class="det-home-row"><div class="card det-home">'
    +'<div class="det-home-h"><b>'+esc(s.name||s.id)+' · 值班员的家</b><span>'+st[1]+' · 家里的东西都对应这台服务器的真实数据</span></div>'
    +'<div class="det-scene" role="img" aria-label="节点的家"><span class="det-scene-chip '+(on?'on':'off')+'">'+(on?'● 在家值班':'● 离线休息')+' · '+st[1]+'</span>'
    +'<div class="det-live">CPU '+cpu.toFixed(1)+'% · 内存 '+mem.toFixed(0)+'%<br>↑ '+fmtSpeed(s.net_out_speed)+'　↓ '+fmtSpeed(s.net_in_speed)+'<span class="det-clock">'+repTxt+'</span></div>'
    +'<div class="det-sprite" style="'+phaseStyle()+'"><div class="walker-bubble det-bubble">'+(on?['打字中…','信号正常。','盯着屏幕呢。','咖啡在手边。'][Math.floor(Date.now()/4000)%4]:'离线休息中…')+'</div>'+spriteSVG(on?'#e58bb1':'#8a8fa8',on?'#6a48f5':'#5b5f7a',on?'typing':'sleeping')+'</div></div>'
    +'<ul class="det-legend">'+legend+'</ul></div>'
    +'<div class="det-gauges">'
    +detGauge('dg-cpu','处理器',(s.cpu_cores?s.cpu_cores+' 核':'')+(s.load_avg?' · 负载 '+s.load_avg:''),cpu.toFixed(1)+'<small>%</small>',cpu,'var(--violet)',cpu,1)
    +detGauge('dg-ram','内存',fmtMB(s.ram_used)+' / '+fmtMB(s.ram_total),mem.toFixed(0)+'<small>%</small>',mem,'#0aa5c8',mem,0)
    +detGauge('dg-disk','磁盘',fmtMB(s.disk_used)+' / '+fmtMB(s.disk_total),disk.toFixed(1)+'<small>%</small>',disk,'#d99a3a',disk,1)
    +'<div class="card det-gauge dg-net"><div class="dg-h"><span class="k">网络</span><span class="s">TCP '+num(s.tcp_conn)+' · UDP '+num(s.udp_conn)+'</span></div>'
    +'<div class="dg-v net"><span class="up" data-speed="up" data-raw="'+num(s.net_out_speed)+'"><em>↑</em>'+fmtSpeed(s.net_out_speed)+'</span><span class="dn" data-speed="down" data-raw="'+num(s.net_in_speed)+'"><em>↓</em>'+fmtSpeed(s.net_in_speed)+'</span></div>'
    +'<canvas class="dg-spark" data-dgspark="dg-net"></canvas><div class="dg-thin"><i style="width:'+clamp(Math.log1p(num(s.net_in_speed)+num(s.net_out_speed))/Math.log1p(104857600)*100,0,100).toFixed(1)+'%;background:#0aa5c8"></i></div></div>'
    +'</div></div>'
    +'<div class="det-sec"><div class="det-sec-h"><div class="det-sec-t"><h2>负载曲线</h2><span class="en">HISTORY</span></div>'
    +'<span class="seg">'+RANGES.map(r=>'<button class="'+(r.hours===hours?'on':'')+'" data-hours="'+r.hours+'">'+r.label+'</button>').join('')+'</span></div>'
    +(rangeNote?'<p class="detail-sub">'+esc(rangeNote)+'</p>':'')
    +'<div class="chart-grid">'
    +chartCard('处理器','CPU %','chartCpu',cpu.toFixed(1)+'%')
    +chartCard('内存','MEMORY %','chartMem',mem.toFixed(0)+'%')
    +chartCard('磁盘','DISK %','chartDisk',disk.toFixed(1)+'%')
    +chartCard('连接','TCP / UDP','chartConn','TCP '+num(s.tcp_conn)+' · UDP '+num(s.udp_conn),'<div class="legend"><span><i style="background:#1a9d7a"></i>TCP</span><span><i style="background:#d99a3a"></i>UDP</span></div>')
    +chartCard('网络','THROUGHPUT','chartNet','↑ '+fmtSpeed(s.net_out_speed)+' ↓ '+fmtSpeed(s.net_in_speed),'<div class="legend"><span><i style="background:#6a48f5"></i>↑ 上行 OUT</span><span><i style="background:#0aa5c8"></i>↓ 下行 IN</span></div>','wide')
    +'</div></div>'
    +'<section class="card det-traffic"><div class="det-traffic-h"><h2>流量与配额</h2><span>节点本月计数 · 上下行较大值 '+(limit?fmtBytes(Math.max(num(s.net_rx_monthly),num(s.net_tx_monthly))):'')+'</span></div>'
    +'<div class="det-traffic-values'+(limit?'':' no-quota')+'">'
    +'<div><span>累计上传</span><b data-bytes="tx" data-raw="'+num(s.net_tx_monthly)+'">'+fmtBytes(s.net_tx_monthly)+'</b><div class="det-tmeter"><i style="width:'+clamp(num(s.net_tx_monthly)/tmax*100,0,100).toFixed(1)+'%"></i></div></div>'
    +'<div><span>累计下载</span><b data-bytes="rx" data-raw="'+num(s.net_rx_monthly)+'">'+fmtBytes(s.net_rx_monthly)+'</b><div class="det-tmeter"><i style="width:'+clamp(num(s.net_rx_monthly)/tmax*100,0,100).toFixed(1)+'%"></i></div></div>'
    +'<div><span>累计双向</span><b data-bytes="both" data-raw="'+num(used)+'">'+fmtBytes(used)+'</b><div class="det-tmeter"><i style="width:'+clamp(num(used)/tmax*100,0,100).toFixed(1)+'%"></i></div></div>'
    +(limit?'<div><span>配额</span><b>'+fmtBytes(limit)+'</b></div>':'')
    +'</div>'
    +(limit?'<div class="det-quota"><i style="width:'+clamp(used/limit*100,0,100).toFixed(1)+'%"></i></div><p class="det-note">已用 '+(used/limit*100).toFixed(1)+'% · 剩余 '+fmtBytes(Math.max(0,limit-used))+'</p>'
           :'<p class="det-note">未设配额：后台没有填写额度，这里只显示节点的累计计数，不推算服务商的月度重置或账单。</p>')
    +'</section>'
    +'<div class="det-sec"><div class="det-sec-h"><div class="det-sec-t"><h2>链路稳定性</h2><span class="en">PROBE MATRIX</span></div><span class="det-sec-sub">延迟与丢包</span></div>'
    +'<div class="card det-matrix">'+detMatrix(s)+'</div>'
    +'<div class="chart-legend"><span><i style="background:#0aa5c8"></i>稳定</span><span><i style="background:#d99a3a"></i>抖动 / 轻微丢包</span><span><i style="background:#c25269"></i>丢包 ≥ 5%</span><span><i style="background:#c9cbe4"></i>无数据</span><span>柱高 = 相对延迟</span></div></div>';
  $('#view').innerHTML=html;markAnimIn('detail:'+s.id+':'+hours);drawCharts();animateNums();startChartTicker();
}
function detMatrix(s){
  const rows=carriers().map(c=>{
    if(s['ping_'+c[0]]===false)return '';
    const now=Date.now(),t0=now-hours*3600000,bw=hours*3600000/48;
    const buckets=Array.from({length:48},()=>({p:[],l:[]}));
    history.forEach(r=>{const t=num(r.timestamp);if(t<t0)return;const b=buckets[Math.min(47,Math.floor((t-t0)/bw))];
      const pv=latVal(r['ping_'+c[0]]),lv=latVal(r['loss_'+c[0]]);
      if(pv!=null)b.p.push(pv);if(lv!=null)b.l.push(lv);});
    const allP=buckets.flatMap(b=>b.p),allL=buckets.flatMap(b=>b.l);
    const cur=latVal(s['ping_'+c[0]]);
    const mean=allP.length?allP.reduce((a,x)=>a+x,0)/allP.length:cur;
    const loss=allL.length?allL.reduce((a,x)=>a+x,0)/allL.length:latVal(s['loss_'+c[0]]);
    const maxP=Math.max(1,...buckets.map(b=>b.p.length?b.p.reduce((a,x)=>a+x,0)/b.p.length:0));
    let bars='';
    for(let i=0;i<48;i++){const b=buckets[i];
      if(!b.p.length){bars+='<i class="segbar none" style="height:5px;--d:'+i+'"></i>';continue;}
      const bp=b.p.reduce((a,x)=>a+x,0)/b.p.length,bl=b.l.length?b.l.reduce((a,x)=>a+x,0)/b.l.length:0;
      bars+='<i class="segbar '+(bl>=5?'bad':bl>0?'warn':'')+'" style="height:'+Math.max(4,bp/maxP*30).toFixed(0)+'px;--d:'+i+'"></i>';}
    return '<div class="det-mrow"><span class="det-mname">'+esc(c[1])+'</span>'
      +'<span class="det-mnum">'+(mean!=null?mean.toFixed(mean<100?1:0)+' ms':'超时')+'</span>'
      +'<span class="det-mnum '+(loss!=null&&loss>=5?'loss-red':loss>0?'loss-amber':'')+'">'+(loss!=null?loss.toFixed(2)+'%':'—')+'</span>'
      +'<div class="segbars">'+bars+'</div></div>';
  }).join('');
  return '<div class="det-mrow det-mhead"><span>拨测目标</span><span>均值</span><span>丢包</span><span>'+hours+'H · 48 段</span></div>'
    +(rows||'<p class="det-note">未配置拨测</p>');
}
function chartCard(title,en,id,now,legend,cls){return '<div class="card panel chart det-chart '+(cls||'')+'"><div class="cc-h"><h3>'+title+'</h3><span class="en">'+en+'</span><span class="now">'+now+'</span></div><canvas class="chart chart-sm" id="'+id+'"></canvas>'+(legend||'')+'</div>';}
function points(key,fn){return history.filter(r=>typeof r[key]==='number').map(r=>({t:num(r.timestamp),v:fn?fn(r):num(r[key])}));}
function drawCharts(){
  drawLine($('#chartCpu'),[{color:'#0aa5c8',points:points('cpu',r=>clamp(num(r.cpu),0,100))}],{max:100,live:1,fmt:v=>v.toFixed(0)+'%'});
  drawLine($('#chartMem'),[{color:'#1a9d7a',points:history.filter(r=>num(r.ram_total)>0).map(r=>({t:num(r.timestamp),v:pct(r.ram_used,r.ram_total)}))}],{max:100,live:1,fmt:v=>v.toFixed(0)+'%'});
  drawLine($('#chartNet'),[{color:'#0aa5c8',points:points('net_in_speed')},{color:'#6a48f5',points:points('net_out_speed')}],{live:1,fmt:fmtBytes});
  drawLine($('#chartDisk'),[{color:'#d99a3a',points:history.filter(r=>num(r.disk_total)>0).map(r=>({t:num(r.timestamp),v:pct(r.disk_used,r.disk_total)}))}],{max:100,live:1,fmt:v=>v.toFixed(0)+'%'});
  drawLine($('#chartConn'),[{color:'#1a9d7a',points:points('tcp_conn')},{color:'#d99a3a',points:points('udp_conn')}],{live:1,fmt:v=>v.toFixed(0)});
  document.querySelectorAll('[data-dgspark]').forEach(cv=>{
    const k=cv.getAttribute('data-dgspark');
    if(k==='dg-cpu')drawSpark(cv,points('cpu',r=>clamp(num(r.cpu),0,100)),'#6a48f5',100);
    else if(k==='dg-ram')drawSpark(cv,history.filter(r=>num(r.ram_total)>0).map(r=>({t:num(r.timestamp),v:pct(r.ram_used,r.ram_total)})),'#0aa5c8',100);
    else if(k==='dg-disk')drawSpark(cv,history.filter(r=>num(r.disk_total)>0).map(r=>({t:num(r.timestamp),v:pct(r.disk_used,r.disk_total)})),'#d99a3a',100);
    else drawSpark(cv,points('net_in_speed',r=>num(r.net_in_speed)+num(r.net_out_speed)),'#0aa5c8');
  });
  const cfg=config||{};
  const carriers=[['ct',cfg.custom_ct_name||'电信','#0aa5c8'],['cu',cfg.custom_cu_name||'联通','#1a9d7a'],['cm',cfg.custom_cm_name||'移动','#d99a3a'],['bd',cfg.custom_bd_name||'Google','#6a48f5']];
  drawLine($('#chartPing'),carriers.map(c=>({color:c[2],points:points('ping_'+c[0])})).filter(s=>s.points.length),{fmt:v=>v.toFixed(0)+'ms'});
}
function drawSpark(canvas,pts,color,max){
  if(!canvas)return;const dpr=window.devicePixelRatio||1,w=canvas.clientWidth||canvas.parentElement.clientWidth||200,h=26;
  canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
  ctx.strokeStyle='rgba(148,184,255,.18)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,h-4.5);ctx.lineTo(w,h-4.5);ctx.stroke();
  if(!pts||pts.length<2)return;
  const mx=max||Math.max(1,...pts.map(p=>p.v)),t0=pts[0].t,t1=Math.max(t0+1,pts[pts.length-1].t);
  const X=p=>(p.t-t0)/(t1-t0)*(w-2)+1,Y=p=>h-4-clamp(p.v/mx,0,1)*(h-9);
  ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(X(p),Y(p)):ctx.moveTo(X(p),Y(p)));
  ctx.strokeStyle=color;ctx.lineWidth=1.4;ctx.stroke();
  ctx.lineTo(X(pts[pts.length-1]),h-4);ctx.lineTo(X(pts[0]),h-4);ctx.closePath();
  ctx.globalAlpha=.13;ctx.fillStyle=color;ctx.fill();ctx.globalAlpha=1;
  const lp=pts[pts.length-1],ph=motionOK()?(Math.sin(Date.now()/280)+1)/2:0;
  ctx.globalAlpha=.25+.35*ph;ctx.fillStyle=color;ctx.beginPath();ctx.arc(X(lp),Y(lp),3+2.5*ph,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  ctx.beginPath();ctx.arc(X(lp),Y(lp),2,0,Math.PI*2);ctx.fill();
}
function drawLine(canvas,series,opts){
  if(!canvas)return;opts=opts||{};
  const dpr=window.devicePixelRatio||1,w=canvas.clientWidth||canvas.parentElement.clientWidth||600,h=150;
  canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
  const padL=46,padR=10,padT=8,padB=20,iw=w-padL-padR,ih=h-padT-padB;
  const all=series.flatMap(s=>s.points||[]);
  ctx.font='11px sans-serif';
  if(!all.length){ctx.fillStyle='#7a7d99';ctx.textAlign='center';ctx.fillText('该时间范围内暂无数据',w/2,h/2);return;}
  let tMin=Math.min(...all.map(p=>p.t)),tMax=Math.max(...all.map(p=>p.t));if(opts.live){tMax=Math.max(Date.now(),tMax);tMin=tMax-hours*3600000;}if(tMax-tMin<60000)tMax=tMin+60000;
  let vMax=opts.max!=null?opts.max:Math.max(...all.map(p=>p.v))*1.15;if(!(vMax>0))vMax=1;
  const X=t=>padL+(t-tMin)/(tMax-tMin)*iw,Y=v=>padT+ih-clamp(v,0,vMax)/vMax*ih;
  ctx.strokeStyle='rgba(148,184,255,.13)';ctx.fillStyle='#7a7d99';ctx.lineWidth=1;
  for(let i=0;i<=4;i++){const v=vMax*i/4,y=Y(v);ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(w-padR,y);ctx.stroke();ctx.textAlign='right';ctx.fillText(opts.fmt?opts.fmt(v):v.toFixed(0),padL-6,y+4);}
  for(let i=0;i<=3;i++){const t=tMin+(tMax-tMin)*i/3,d=new Date(t);ctx.textAlign=i===0?'left':i===3?'right':'center';ctx.fillText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),X(t),h-6);}
  for(const s of series){const pts=(s.points||[]).slice().sort((a,b)=>a.t-b.t);if(!pts.length)continue;
    ctx.strokeStyle=s.color;ctx.lineWidth=1.7;ctx.lineJoin='round';ctx.beginPath();
    pts.forEach((p,i)=>i?ctx.lineTo(X(p.t),Y(p.v)):ctx.moveTo(X(p.t),Y(p.v)));ctx.stroke();
    const last=pts[pts.length-1],ph=motionOK()?(Math.sin(Date.now()/280)+1)/2:0;ctx.globalAlpha=.2+.3*ph;ctx.fillStyle=s.color;ctx.beginPath();ctx.arc(X(last.t),Y(last.v),4+3*ph,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ctx.beginPath();ctx.arc(X(last.t),Y(last.v),2.6,0,Math.PI*2);ctx.fill();}
}

/* ---------- data loading / router ---------- */
async function loadData(restore){
  if(!byId.size&&!restore)$('#view').innerHTML='<div class="loading">正在接收信号…</div>';
  try{
    const d=await api('/api/servers');
    order=(d.servers||[]).map(s=>s.id);(d.servers||[]).forEach(upsert);
    stats=d.stats||null;sysConfig=d.sysConfig||sysConfig;regionStats=d.regionStats||{};
    (d.latestReportUpdates||[]).forEach(u=>{if(u&&u.serverId)mergeRateSamples(u.serverId,u.samples);});
    (d.servers||[]).forEach(s=>pushRateSample(s.id,s,s.timestamp||s.last_updated));
    renderRoute();connectWS('home',order);
  }catch(e){
    if(e.status===401){location.href='/admin#/admin';return;}
    $('#view').innerHTML='<div class="error"><h2>信号接收失败</h2><p>'+esc(e.message)+'</p></div>';setSignal('off');
  }
}
function renderRoute(){
  document.querySelectorAll('#mainNav a').forEach(a=>a.classList.toggle('on',a.getAttribute('data-nav')===route.name));
  if(route.name==='detail'){if(detail)renderDetail();return;}
  if(!byId.size)return;
  /* preserve every scroller position across live re-renders (was resetting to 0 = auto bounce-back) */
  const sels=['#sceneScroll','.cal2','.matrix','.mainnav','.event-list'];
  const saved=sels.map(sel=>{const el=document.querySelector(sel);return el?{sel,left:el.scrollLeft,top:el.scrollTop}:null;}).filter(Boolean);
  const winY=window.scrollY;
  ({home:renderHome,duty:renderDuty,traffic:renderTraffic,stability:renderStability,worldmap:renderWorldmap,billing:renderBilling}[route.name]||renderHome)();
  saved.forEach(o=>{const el=document.querySelector(o.sel);if(el){el.scrollLeft=o.left;el.scrollTop=o.top;}});
  if(window.scrollY!==winY)window.scrollTo(0,winY);
}
function router(){
  closeWS();
  const h=location.hash||'#/';
  const m=h.match(/^#\/server\/([^/?#]+)/);
  if(m){route={name:'detail',id:decodeURIComponent(m[1])};loadDetail(route.id);return;}
  const page=h.replace(/^#\//,'').split(/[/?#]/)[0];
  route={name:['duty','traffic','stability','worldmap','billing'].includes(page)?page:'home',id:null};
  detail=null;
  if(byId.size){renderRoute();connectWS('home',order);}else loadData();
}
addEventListener('hashchange',router);
/* ---------- events ---------- */
$('#view').addEventListener('click',e=>{
  const g=e.target.closest('[data-group]');if(g){groupFilter=g.getAttribute('data-group')||'';renderHome();return;}
  const du=e.target.closest('[data-duty]');if(du){dutyGroup=du.getAttribute('data-duty')||'';renderDuty();return;}
  const bl=e.target.closest('[data-bill]');if(bl){billSort=bl.getAttribute('data-bill');renderBilling();return;}
  const bc=e.target.closest('[data-billcur]');if(bc){billCur=bc.getAttribute('data-billcur');renderBilling();return;}
  const tr=e.target.closest('[data-trange]');if(tr){trafficRange=tr.getAttribute('data-trange');renderTraffic();return;}
  const st=e.target.closest('[data-stab]');if(st){stabTarget=st.getAttribute('data-stab');renderStability();return;}
  const sr=e.target.closest('[data-srange]');if(sr){stabRange=sr.getAttribute('data-srange');renderStability();return;}
  const mp=e.target.closest('[data-map]');if(mp){const a=mp.getAttribute('data-map');mapZoom=a==='reset'?1:Math.min(2.4,Math.max(1,mapZoom+(a==='in'?.3:-.3)));renderWorldmap();return;}
  const r=e.target.closest('[data-hours]');if(r){changeRange(Number(r.getAttribute('data-hours')));return;}
  const n=e.target.closest('[data-server]');if(n)location.hash='#/server/'+encodeURIComponent(n.getAttribute('data-server'));
});
$('#view').addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;
  const n=e.target.closest('[data-server]');if(n)location.hash='#/server/'+encodeURIComponent(n.getAttribute('data-server'));
});
addEventListener('resize',()=>{if(route.name==='detail'&&detail)drawCharts();if(route.name==='traffic')renderTraffic();});
/* theme + motion toggles */
(function(){
  const modes=['auto','light','dark'],labels={auto:'☀ 浅色',light:'☀ 浅色',dark:'☾ 深色'};
  let mode=localStorage.getItem('obs-theme')||'auto';
  function apply(){
    const dark=mode==='dark'||(mode==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme',dark?'dark':'light');
    $('#themeBtn').textContent=labels[mode];
  }
  $('#themeBtn').addEventListener('click',()=>{mode=modes[(modes.indexOf(mode)+1)%3];localStorage.setItem('obs-theme',mode);apply();});
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',apply);
  apply();
  let motion=localStorage.getItem('obs-motion')!=='off';
  function applyMotion(){motionOn=motion;document.body.classList.toggle('motion',motion);$('#motionBtn').classList.toggle('on',motion);if(!motion)$('#view').classList.remove('anim-in');}
  $('#motionBtn').addEventListener('click',()=>{motion=!motion;localStorage.setItem('obs-motion',motion?'on':'off');applyMotion();});
  applyMotion();
})();
(async function boot(){
  try{config=await api('/api/config');}
  catch(e){$('#view').innerHTML='<div class="error"><h2>信号接收失败</h2><p>'+esc(e.message)+'</p></div>';setSignal('off');return;}
  if(config.site_title){document.title=config.site_title;$('#brandName').textContent=config.site_title;}
  $('#adminLink').href=API+'/admin#/admin';
  router();
})();
