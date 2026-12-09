'use strict';
/* Observatory — original CF-Server-Monitor theme.
   Public API only: /api/config, /api/servers, /api/server,
   /api/history/all and WS /api/ws (see upstream theme-develop.md). */
const $=(s,el)=>(el||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const num=v=>{const n=Number(v);return isFinite(n)?n:0;};
function fmtBytes(v){v=Math.max(0,num(v));if(v<1024)return v.toFixed(0)+' B';const u=['KB','MB','GB','TB','PB'];let i=-1;do{v/=1024;i++;}while(v>=1024&&i<u.length-1);return v.toFixed(v>=100?0:v>=10?1:2)+' '+u[i];}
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
let groupFilter='',query='';
function upsert(p){if(!p||!p.id)return;byId.set(p.id,Object.assign({},byId.get(p.id)||{},p));}
function list(){const rank=new Map(order.map((id,i)=>[id,i]));return [...byId.values()].sort((a,b)=>(rank.has(a.id)?rank.get(a.id):1e9)-(rank.has(b.id)?rank.get(b.id):1e9)||String(a.name||'').localeCompare(String(b.name||'')));}
const groupOf=s=>String(s.server_group||'').trim()||'未分组';

/* ---------- WebSocket ---------- */
let ws=null,wsMode='home',wsTimer=null,wsRetry=0,wsDeadline=null,wsPaused=false;
function setSignal(state){const el=$('#wsState');el.className='signal '+(state==='on'?'on':state==='off'?'off':'');el.querySelector('span').textContent=state==='on'?'信号常在':state==='off'?'信号中断 · 点此重连':'连接中';}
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
    for(const u2 of msg.updates){if(!u2||!u2.serverId)continue;for(const s of u2.samples||[]){const p=Object.assign({},s.data||s.payload||s.metrics||{});p.id=u2.serverId;if(s.ts)p.timestamp=s.ts;upsert(p);if(route.name==='detail'&&u2.serverId===route.id&&detail){Object.assign(detail,p);appendHistory(p,s.ts);}}}
    scheduleRender();
  };
  sock.onclose=()=>{if(ws===sock)ws=null;setSignal('off');if(!document.hidden&&!wsPaused)scheduleReconnect(ids);};
  sock.onerror=()=>{};
}
function scheduleReconnect(ids){if(wsTimer||document.hidden||wsPaused)return;const delay=Math.min(1000*Math.pow(2,wsRetry++),30000);wsTimer=setTimeout(()=>{wsTimer=null;if(!document.hidden&&!wsPaused)connectWS(wsMode,ids);},delay);}
function appendHistory(p,ts){const row=Object.assign({},detail||{},p);row.timestamp=num(ts)||Date.now();const last=history[history.length-1];if(last&&row.timestamp<=last.timestamp)return;history.push(row);const cut=Date.now()-hours*3600000;while(history.length>2&&history[0].timestamp<cut)history.shift();}
let renderTimer=null;
function scheduleRender(){if(renderTimer)return;renderTimer=setTimeout(()=>{renderTimer=null;if(route.name==='home')renderHome();else if(detail)renderDetail();},1000);}
document.addEventListener('visibilitychange',()=>{if(document.hidden){closeWS();setSignal('off');}else refresh();});
$('#wsState').addEventListener('click',()=>{wsPaused=false;wsRetry=0;refresh();});
function refresh(){if(route.name==='home')loadHome(true);else if(route.id)loadDetail(route.id,true);}

/* ---------- derived ---------- */
function watchList(all){return all.filter(s=>{if(!isOnline(s))return true;if(num(s.cpu)>=90)return true;if(pct(s.ram_used,s.ram_total)>=90||pct(s.disk_used,s.disk_total)>=90)return true;const d=expireDays(s);return d!=null&&d<=7;});}
function monthlyFee(all){let total=0,other=false;for(const s of all){const p=Number(s.price);if(!isFinite(p)||p<=0)continue;const cur=String(s.currency||'¥').trim();if(cur&&cur!=='¥'){other=true;continue;}const cycle=String(s.billing_cycle||'month').toLowerCase();if(cycle==='year')total+=p/12;else if(cycle==='month'||cycle==='')total+=p;}return{total,other};}
function bar(p){const v=clamp(p,0,100);return '<div class="bar"><i class="'+(v>=90?'bad':v>=75?'warn':'')+'" style="width:'+v.toFixed(1)+'%"></i></div>';}
function meter(label,p,sub){return '<div class="meter"><label><span>'+label+'</span><b>'+p.toFixed(1)+'%</b></label>'+bar(p)+(sub?'<div class="node-sub">'+esc(sub)+'</div>':'')+'</div>';}

/* ---------- home ---------- */
function nodeHTML(s){
  const on=isOnline(s),cpu=clamp(num(s.cpu),0,100),mem=pct(s.ram_used,s.ram_total),disk=pct(s.disk_used,s.disk_total);
  const limit=limitBytes(s),used=(String(s.traffic_calc_type||'total').toLowerCase()==='max')?Math.max(num(s.net_rx_monthly),num(s.net_tx_monthly)):num(s.net_rx_monthly)+num(s.net_tx_monthly);
  const exp=expireDays(s);
  const tags=String(s.tags||'').split(',').map(x=>x.trim()).filter(Boolean);
  return '<article class="node'+(on?'':' off')+'" data-server="'+esc(s.id)+'" tabindex="0" role="link">'
    +'<div class="node-head"><span class="dot'+(on?' on':'')+'"></span><div><div class="node-name">'+flagHTML(s.region)+esc(s.name||s.id)+'</div>'
    +'<div class="node-sub">'+esc([groupOf(s),s.os,s.cpu_cores?s.cpu_cores+' 核':''].filter(Boolean).join(' · '))+'</div></div>'
    +(s.region?'<span class="region">'+esc(s.region)+'</span>':'')+'</div>'
    +'<div class="meters">'+meter('CPU',cpu,'负载 '+esc(s.load_avg||'—'))+meter('内存',mem,fmtMB(s.ram_used)+' / '+fmtMB(s.ram_total))
    +meter('磁盘',disk,fmtMB(s.disk_used)+' / '+fmtMB(s.disk_total))
    +(limit?meter('流量',clamp(used/limit*100,0,100),fmtBytes(used)+' / '+fmtBytes(limit)):meter('流量',0,'本月 '+fmtBytes(used)))
    +'</div>'
    +(tags.length?'<div class="tags">'+tags.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>':'')
    +'<div class="node-foot"><span>↓ <b>'+fmtSpeed(s.net_in_speed)+'</b><br>↑ <b>'+fmtSpeed(s.net_out_speed)+'</b></span>'
    +'<span style="text-align:right">'+(on?'运行 '+fmtUptime(s.boot_time):'<b>离线</b>')+(exp!=null?'<br>'+(exp<0?'已到期':'余 '+exp+' 天到期'):'')+'</span></div></article>';
}
function renderHome(){
  const all=list();const on=all.filter(isOnline);const watch=watchList(all);
  const inSum=on.reduce((a,s)=>a+num(s.net_in_speed),0),outSum=on.reduce((a,s)=>a+num(s.net_out_speed),0);
  const traffic=all.reduce((a,s)=>a+num(s.net_rx_monthly)+num(s.net_tx_monthly),0);
  const fee=monthlyFee(all);const onlinePct=all.length?on.length/all.length*100:0;
  const groups=[];const counts=new Map();
  all.forEach(s=>{const g=groupOf(s);if(!counts.has(g)){counts.set(g,0);groups.push(g);}counts.set(g,counts.get(g)+1);});
  const shown=all.filter(s=>(!groupFilter||groupOf(s)===groupFilter)&&(!query||String(s.name||'').toLowerCase().includes(query)));
  const regions=Object.entries(regionStats||{}).sort((a,b)=>b[1]-a[1]);
  const showPrice=!sysConfig||sysConfig.show_price!==false;
  let html='<section class="hero"><div class="panel"><div class="eyebrow">SIGNAL · LISTENING</div>'
    +'<h1>静默观测，<br>信号常在。</h1><p>节点阵列实时回传中。离线、高负载与临近到期的节点会被单独标出。</p>'
    +'<div class="orbit"><div class="ring" style="--p:'+onlinePct.toFixed(1)+'"><div><span><b>'+on.length+'/'+all.length+'</b><span>在线节点</span></span></div></div>'
    +'<div class="orbit-note">平均 CPU <b>'+(on.length?(on.reduce((a,s)=>a+num(s.cpu),0)/on.length).toFixed(1):'0')+'%</b><br>需关注 <b>'+watch.length+'</b> 台<br>分组 <b>'+groups.length+'</b> 个 · 地区 <b>'+regions.length+'</b> 个</div></div></div>'
    +'<div class="stats">'
    +'<div class="stat"><label>ONLINE 在线节点</label><div class="v">'+on.length+' / '+all.length+'</div><div class="s">'+(all.length-on.length)+' 台离线</div></div>'
    +'<div class="stat'+(watch.length?' warn':'')+'"><label>WATCH 需关注</label><div class="v">'+watch.length+'</div><div class="s">'+(watch.length?esc(watch.slice(0,3).map(s=>s.name||s.id).join('、')):'一切平稳')+'</div></div>'
    +'<div class="stat"><label>THROUGHPUT 实时吞吐</label><div class="v">'+fmtSpeed(inSum+outSum)+'</div><div class="s">↓ '+fmtSpeed(inSum)+' · ↑ '+fmtSpeed(outSum)+'</div></div>'
    +'<div class="stat"><label>TRAFFIC 累计传输</label><div class="v">'+fmtBytes(traffic)+'</div><div class="s">本月 ↓ '+fmtBytes(all.reduce((a,s)=>a+num(s.net_rx_monthly),0))+' · ↑ '+fmtBytes(all.reduce((a,s)=>a+num(s.net_tx_monthly),0))+'</div></div>'
    +(showPrice?'<div class="stat"><label>LEDGER 月费总和</label><div class="v">¥ '+fee.total.toFixed(2)+'</div><div class="s">'+(fee.other?'仅计 ¥ 标价 · ':'')+'年付按月折算</div></div>':'')
    +'<div class="stat"><label>REGIONS 地区分布</label><div class="v">'+regions.length+' 个地区</div><div class="s">'+esc(regions.slice(0,4).map(r=>r[0]+' ×'+r[1]).join(' · ')||'暂无数据')+'</div></div>'
    +'</div></section>';
  html+='<section class="section"><div class="section-head"><h2>节点阵列</h2><span>STAR ARRAY</span><p>共 '+shown.length+' 台</p></div>'
    +'<div class="pills"><button class="pill'+(!groupFilter?' active':'')+'" data-group="">全部<b>'+all.length+'</b></button>'
    +groups.map(g=>'<button class="pill'+(groupFilter===g?' active':'')+'" data-group="'+esc(g)+'">'+esc(g)+'<b>'+counts.get(g)+'</b></button>').join('')+'</div>'
    +(shown.length?'<div class="grid">'+shown.map(nodeHTML).join('')+'</div>':'<div class="empty">没有匹配的节点</div>')+'</section>';
  html+='<section class="section"><div class="section-head"><h2>星图与账本</h2><span>CONSTELLATION · LEDGER</span></div><div class="two">'
    +'<div class="panel"><div class="eyebrow">地区分布</div><div class="region-cloud">'
    +(regions.length?regions.map(r=>'<span class="region-chip">'+flagHTML(r[0])+esc(r[0])+'<b>'+r[1]+'</b></span>').join(''):'<span class="node-sub">暂无地区数据</span>')
    +'</div></div><div class="panel"><div class="eyebrow">分组账本</div><div class="rows">'
    +groups.map(g=>{const items=all.filter(s=>groupOf(s)===g);const f=monthlyFee(items);return '<div class="row"><span>'+esc(g)+' · '+items.length+' 台 · 在线 '+items.filter(isOnline).length+'</span><b>'+(showPrice?'¥ '+f.total.toFixed(2)+' / 月':'—')+'</b></div>';}).join('')
    +'</div></div></div></section>';
  $('#view').innerHTML=html;
}
async function loadHome(restore){
  route={name:'home',id:null};detail=null;$('#search').style.display='';
  if(!byId.size&&!restore)$('#view').innerHTML='<div class="loading">正在接收信号…</div>';
  try{
    const d=await api('/api/servers');
    order=(d.servers||[]).map(s=>s.id);(d.servers||[]).forEach(upsert);
    stats=d.stats||null;sysConfig=d.sysConfig||sysConfig;regionStats=d.regionStats||{};
    renderHome();connectWS('home',order);
  }catch(e){if(e.status===401){location.href='/admin#/admin';return;}$('#view').innerHTML='<div class="error"><h2>信号接收失败</h2><p>'+esc(e.message)+'</p></div>';setSignal('off');}
}

/* ---------- detail ---------- */
const RANGES=[{label:'1 小时',hours:1},{label:'6 小时',hours:6},{label:'24 小时',hours:24},{label:'7 天',hours:168}];
async function loadDetail(id,restore){
  route={name:'detail',id};$('#search').style.display='none';rangeNote='';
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
function statCard(label,value,sub){return '<div class="stat"><label>'+label+'</label><div class="v" style="font-size:21px">'+value+'</div><div class="s">'+sub+'</div></div>';}
function renderDetail(){
  const s=detail,on=isOnline(s),exp=expireDays(s),limit=limitBytes(s);
  const used=num(s.net_rx_monthly)+num(s.net_tx_monthly);
  let html='<a class="back" href="#/">← 返回节点阵列</a>'
    +'<div class="detail-head"><h1>'+flagHTML(s.region)+esc(s.name||s.id)+'</h1><span class="status'+(on?' on':'')+'">● '+(on?'在线':'离线')+'</span>'
    +(s.region?'<span class="region">'+esc(s.region)+'</span>':'')+'</div>'
    +'<p class="detail-sub">'+esc([groupOf(s),s.os,s.arch,s.cpu_info,s.cpu_cores?s.cpu_cores+' 核':'',s.kernel_version].filter(Boolean).join(' · '))+'</p>'
    +'<div class="detail-stats">'
    +statCard('CPU',clamp(num(s.cpu),0,100).toFixed(1)+'%', '负载 '+esc(s.load_avg||'—'))
    +statCard('内存',pct(s.ram_used,s.ram_total).toFixed(1)+'%',fmtMB(s.ram_used)+' / '+fmtMB(s.ram_total))
    +statCard('磁盘',pct(s.disk_used,s.disk_total).toFixed(1)+'%',fmtMB(s.disk_used)+' / '+fmtMB(s.disk_total))
    +statCard('实时速率','↓ '+fmtSpeed(s.net_in_speed),'↑ '+fmtSpeed(s.net_out_speed))
    +statCard('本月流量',fmtBytes(used),'↓ '+fmtBytes(s.net_rx_monthly)+' · ↑ '+fmtBytes(s.net_tx_monthly)+(limit?' · 限额 '+fmtBytes(limit):''))
    +statCard('连接 / 进程',(num(s.tcp_conn)+num(s.udp_conn))+' 连接','TCP '+num(s.tcp_conn)+' · UDP '+num(s.udp_conn)+' · 进程 '+num(s.processes))
    +statCard('运行时间',on?fmtUptime(s.boot_time):'离线',s.agent_version?'探针 '+esc(s.agent_version):'')
    +statCard('费用到期',exp==null?'—':exp<0?'已到期':'余 '+exp+' 天',esc(s.expire_date||''))
    +'</div>'
    +'<div class="ranges">'+RANGES.map(r=>'<button class="pill'+(r.hours===hours?' active':'')+'" data-hours="'+r.hours+'">'+r.label+'</button>').join('')+'</div>'
    +(rangeNote?'<p class="detail-sub">'+esc(rangeNote)+'</p>':'')
    +'<div class="chart-grid">'
    +chartCard('CPU','%','chartCpu')+chartCard('内存','%','chartMem')
    +chartCard('网络速率','↓ 入站 · ↑ 出站','chartNet','<div class="legend"><span><i style="background:#57d7ff"></i>入站</span><span><i style="background:#a78bfa"></i>出站</span></div>')
    +chartCard('磁盘','%','chartDisk')
    +chartCard('连接数','TCP / UDP','chartConn','<div class="legend"><span><i style="background:#4be3b0"></i>TCP</span><span><i style="background:#ffc46b"></i>UDP</span></div>')
    +chartCard('三网延迟','ms','chartPing')
    +'</div>';
  $('#view').innerHTML=html;drawCharts();
}
function chartCard(title,sub,id,legend){return '<div class="chart"><h3>'+title+'</h3><p>'+sub+'</p><canvas id="'+id+'"></canvas>'+(legend||'')+'</div>';}
function points(key,fn){return history.filter(r=>typeof r[key]==='number').map(r=>({t:num(r.timestamp),v:fn?fn(r):num(r[key])}));}
function drawCharts(){
  drawLine($('#chartCpu'),[{color:'#57d7ff',points:points('cpu',r=>clamp(num(r.cpu),0,100))}],{max:100,fmt:v=>v.toFixed(0)+'%'});
  drawLine($('#chartMem'),[{color:'#4be3b0',points:history.filter(r=>num(r.ram_total)>0).map(r=>({t:num(r.timestamp),v:pct(r.ram_used,r.ram_total)}))}],{max:100,fmt:v=>v.toFixed(0)+'%'});
  drawLine($('#chartNet'),[{color:'#57d7ff',points:points('net_in_speed')},{color:'#a78bfa',points:points('net_out_speed')}],{fmt:fmtBytes});
  drawLine($('#chartDisk'),[{color:'#ffc46b',points:history.filter(r=>num(r.disk_total)>0).map(r=>({t:num(r.timestamp),v:pct(r.disk_used,r.disk_total)}))}],{max:100,fmt:v=>v.toFixed(0)+'%'});
  drawLine($('#chartConn'),[{color:'#4be3b0',points:points('tcp_conn')},{color:'#ffc46b',points:points('udp_conn')}],{fmt:v=>v.toFixed(0)});
  const cfg=config||{};
  const carriers=[['ct',cfg.custom_ct_name||'电信','#57d7ff'],['cu',cfg.custom_cu_name||'联通','#4be3b0'],['cm',cfg.custom_cm_name||'移动','#ffc46b'],['bd',cfg.custom_bd_name||'BGP','#a78bfa']];
  drawLine($('#chartPing'),carriers.map(c=>({color:c[2],points:points('ping_'+c[0])})).filter(s=>s.points.length),{fmt:v=>v.toFixed(0)+'ms'});
}
function drawLine(canvas,series,opts){
  if(!canvas)return;opts=opts||{};
  const dpr=window.devicePixelRatio||1,w=canvas.clientWidth||canvas.parentElement.clientWidth||600,h=150;
  canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
  const padL=46,padR=10,padT=8,padB=20,iw=w-padL-padR,ih=h-padT-padB;
  const all=series.flatMap(s=>s.points||[]);
  ctx.font='11px sans-serif';
  if(!all.length){ctx.fillStyle='#5d7194';ctx.textAlign='center';ctx.fillText('该时间范围内暂无数据',w/2,h/2);return;}
  let tMin=Math.min(...all.map(p=>p.t)),tMax=Math.max(...all.map(p=>p.t));if(tMax-tMin<60000)tMax=tMin+60000;
  let vMax=opts.max!=null?opts.max:Math.max(...all.map(p=>p.v))*1.15;if(!(vMax>0))vMax=1;
  const X=t=>padL+(t-tMin)/(tMax-tMin)*iw,Y=v=>padT+ih-clamp(v,0,vMax)/vMax*ih;
  ctx.strokeStyle='rgba(148,184,255,.13)';ctx.fillStyle='#5d7194';ctx.lineWidth=1;
  for(let i=0;i<=4;i++){const v=vMax*i/4,y=Y(v);ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(w-padR,y);ctx.stroke();ctx.textAlign='right';ctx.fillText(opts.fmt?opts.fmt(v):v.toFixed(0),padL-6,y+4);}
  for(let i=0;i<=3;i++){const t=tMin+(tMax-tMin)*i/3,d=new Date(t);ctx.textAlign=i===0?'left':i===3?'right':'center';ctx.fillText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),X(t),h-6);}
  for(const s of series){const pts=(s.points||[]).slice().sort((a,b)=>a.t-b.t);if(!pts.length)continue;
    ctx.strokeStyle=s.color;ctx.lineWidth=1.7;ctx.lineJoin='round';ctx.beginPath();
    pts.forEach((p,i)=>i?ctx.lineTo(X(p.t),Y(p.v)):ctx.moveTo(X(p.t),Y(p.v)));ctx.stroke();
    const last=pts[pts.length-1];ctx.fillStyle=s.color;ctx.beginPath();ctx.arc(X(last.t),Y(last.v),2.6,0,Math.PI*2);ctx.fill();}
}

/* ---------- stars ---------- */
(function(){const c=$('#stars'),ctx=c.getContext('2d');let stars=[];
  function resize(){c.width=innerWidth;c.height=innerHeight;stars=Array.from({length:Math.min(170,innerWidth/8)},()=>({x:Math.random()*c.width,y:Math.random()*c.height,r:Math.random()*1.3+.3,a:Math.random()*.55+.15}));draw();}
  function draw(){ctx.clearRect(0,0,c.width,c.height);for(const s of stars){ctx.globalAlpha=s.a;ctx.fillStyle='#cfe4ff';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
  addEventListener('resize',resize);resize();})();

/* ---------- events / boot ---------- */
$('#search').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();if(route.name==='home')renderHome();});
$('#view').addEventListener('click',e=>{
  const g=e.target.closest('[data-group]');if(g){groupFilter=g.getAttribute('data-group')||'';renderHome();return;}
  const r=e.target.closest('[data-hours]');if(r){changeRange(Number(r.getAttribute('data-hours')));return;}
  const n=e.target.closest('[data-server]');if(n)location.hash='#/server/'+encodeURIComponent(n.getAttribute('data-server'));
});
$('#view').addEventListener('keydown',e=>{if(e.key!=='Enter')return;const n=e.target.closest('[data-server]');if(n)location.hash='#/server/'+encodeURIComponent(n.getAttribute('data-server'));});
addEventListener('resize',()=>{if(route.name==='detail'&&detail)drawCharts();});
function router(){closeWS();const m=(location.hash||'#/').match(/^#\/server\/([^/?#]+)/);if(m)loadDetail(decodeURIComponent(m[1]));else loadHome();}
addEventListener('hashchange',router);
(async function boot(){
  try{config=await api('/api/config');}catch(e){$('#view').innerHTML='<div class="error"><h2>信号接收失败</h2><p>'+esc(e.message)+'</p></div>';setSignal('off');return;}
  if(config.site_title){document.title=config.site_title;$('#brandName').textContent=config.site_title;}
  $('#adminLink').href=API+'/admin#/admin';
  router();
})();
