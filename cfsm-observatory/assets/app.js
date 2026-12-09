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
let groupFilter='',query='',statusFilter='',sortBy='',dutyGroup='',billSort='expire';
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
    for(const u2 of msg.updates){if(!u2||!u2.serverId)continue;for(const s of u2.samples||[]){const p=Object.assign({},s.data||s.payload||s.metrics||{});p.id=u2.serverId;if(s.ts)p.timestamp=s.ts;upsert(p);if(route.name==='detail'&&u2.serverId===route.id&&detail){Object.assign(detail,p);appendHistory(p,s.ts);}}}
    scheduleRender();
  };
  sock.onclose=()=>{if(ws===sock)ws=null;setSignal('off');if(!document.hidden&&!wsPaused)scheduleReconnect(ids);};
  sock.onerror=()=>{};
}
function scheduleReconnect(ids){if(wsTimer||document.hidden||wsPaused)return;const delay=Math.min(1000*Math.pow(2,wsRetry++),30000);wsTimer=setTimeout(()=>{wsTimer=null;if(!document.hidden&&!wsPaused)connectWS(wsMode,ids);},delay);}
function appendHistory(p,ts){const row=Object.assign({},detail||{},p);row.timestamp=num(ts)||Date.now();const last=history[history.length-1];if(last&&row.timestamp<=last.timestamp)return;history.push(row);const cut=Date.now()-hours*3600000;while(history.length>2&&history[0].timestamp<cut)history.shift();}
let renderTimer=null;
function scheduleRender(){if(renderTimer)return;renderTimer=setTimeout(()=>{renderTimer=null;renderRoute();},1000);}
document.addEventListener('visibilitychange',()=>{if(document.hidden){closeWS();setSignal('off');}else refresh();});
$('#wsState').addEventListener('click',()=>{wsPaused=false;wsRetry=0;refresh();});
function refresh(){if(route.name==='detail'&&route.id)loadDetail(route.id,true);else loadData(true);}

/* ---------- derived ---------- */
function watchList(all){return all.filter(s=>{if(!isOnline(s))return true;if(num(s.cpu)>=90)return true;if(pct(s.ram_used,s.ram_total)>=90||pct(s.disk_used,s.disk_total)>=90)return true;const d=expireDays(s);return d!=null&&d<=14;});}
function monthlyFee(all){let total=0,other=false;for(const s of all){const p=Number(s.price);if(!isFinite(p)||p<=0)continue;const cur=String(s.currency||'¥').trim();if(cur&&cur!=='¥'){other=true;continue;}const cycle=String(s.billing_cycle||'month').toLowerCase();if(cycle==='year')total+=p/12;else if(cycle==='month'||cycle==='')total+=p;}return{total,other};}
function bar(p){const v=clamp(p,0,100);return '<div class="bar"><i class="'+(v>=90?'bad':v>=75?'warn':'')+'" style="width:'+v.toFixed(1)+'%"></i></div>';}
function meter(label,p,sub){return '<div class="meter"><label><span>'+label+'</span><b>'+p.toFixed(1)+'%</b></label>'+bar(p)+(sub?'<div class="sub">'+esc(sub)+'</div>':'')+'</div>';}

/* ---------- shared render helpers ---------- */
function pageHead(title,en,sub){return '<div class="page-head"><h1>'+title+'</h1><span class="en">'+en+'</span>'+(sub?'<span class="sub">'+sub+'</span>':'')+'</div>';}
function statCard(label,en,value,sub,cls){return '<div class="stat'+(cls?' '+cls:'')+'"><label>'+label+(en?' <span class="en">'+en+'</span>':'')+'</label><div class="v">'+value+'</div>'+(sub?'<div class="s">'+sub+'</div>':'')+'</div>';}
function groupsOf(all){const g=[],c=new Map();all.forEach(s=>{const k=groupOf(s);if(!c.has(k)){c.set(k,0);g.push(k);}c.set(k,c.get(k)+1);});return{groups:g,counts:c};}
function trafficUsed(s){return num(s.net_rx_monthly)+num(s.net_tx_monthly);}
function nodeHTML(s){
  const on=isOnline(s),cpu=clamp(num(s.cpu),0,100),mem=pct(s.ram_used,s.ram_total),disk=pct(s.disk_used,s.disk_total);
  const limit=limitBytes(s),used=trafficUsed(s),exp=expireDays(s);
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
  const all=list(),on=all.filter(isOnline),watch=watchList(all);
  const inSum=on.reduce((a,s)=>a+num(s.net_in_speed),0),outSum=on.reduce((a,s)=>a+num(s.net_out_speed),0);
  const traffic=all.reduce((a,s)=>a+trafficUsed(s),0);
  const {groups,counts}=groupsOf(all);
  let shown=all.filter(s=>(!groupFilter||groupOf(s)===groupFilter)
    &&(!statusFilter||(statusFilter==='on'?isOnline(s):statusFilter==='off'?!isOnline(s):watch.includes(s)))
    &&(!query||String(s.name||'').toLowerCase().includes(query)||String(s.region||'').toLowerCase().includes(query)));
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
  const watchItems=watch.slice(0,8).map(s=>{
    let tag;
    if(!isOnline(s))tag='<span class="wt red">离线</span>';
    else{const d=expireDays(s);tag=(d!=null&&d<=30)?'<span class="wt">'+d+' 天后到期</span>':'<span class="wt red">高负载</span>';}
    return '<span class="watch-item">'+esc(s.name||s.id)+tag+'</span>';
  }).join('');
  const notice=config&&(config.announcement||config.notice||config.site_notice);
  let html='<section class="hero"><div class="hero-banner"><div class="girl" aria-hidden="true"></div>'
    +'<div class="hero-text"><div class="k">◆ 静默观测站</div><div class="n"><b>N</b>'+brand+'</div><p>静默观测，信号常在。</p></div></div>'
    +'<div class="signal-panel"><span class="signal-tag"><i></i>SIGNAL · LISTENING</span>'
    +'<div class="ring-note">CPU / 24H<br>外圈频谱 · 节点刻度<br>内弧 <b>实时 CPU</b></div>'
    +'<div class="ring-legend">在线 <b>'+on.length+'/'+all.length+'</b><br>分组 <b>'+groups.length+'</b> · 地区 <b>'+Object.keys(regionStats||{}).length+'</b></div>'
    +'<div class="ring-wrap">'+ringSVG(all,on)+'</div></div></section>'
    +'<div class="stats home-stats">'
    +'<div class="stat"><label>在线节点 <span class="en">ONLINE</span></label><div class="v">'+on.length+' <small>/ '+all.length+'</small></div><div class="dots">'+dots+'</div></div>'
    +statCard('需关注','WATCH',watch.length+' <small>台</small>',offN+' 离线 · '+expN+' 到期',watch.length?'warn':'')
    +'<div class="stat"><label>实时吞吐 <span class="en">UP / DOWN</span></label><div class="speeds"><span class="up">↑</span> '+fmtSpeed(outSum)+'<br><span class="dn">↓</span> '+fmtSpeed(inSum)+'</div></div>'
    +statCard('累计传输','TRAFFIC',tParts[0]+'<span class="unit">'+(tParts[1]||'')+'</span>','↑ '+fmtBytes(all.reduce((a,s)=>a+num(s.net_tx_monthly),0))+' · ↓ '+fmtBytes(all.reduce((a,s)=>a+num(s.net_rx_monthly),0)))
    +'</div>'
    +(watch.length?'<div class="watch-strip"><div class="watch-head"><span class="t">待关注</span><a href="#/duty">查看全部 '+watch.length+' 台 ↗</a></div><div class="watch-items">'+watchItems+'</div></div>':'')
    +(notice?'<div class="announce"><i></i><span>'+esc(notice)+'</span></div>':'');
  html+='<section><div class="sec-head"><h2>节点阵列</h2><span class="en">Node directory</span><span class="count-chip">'+String(shown.length).padStart(2,'0')+'</span>'
    +'<div class="right"><input type="search" id="q" placeholder="搜索节点 / 地区" value="'+esc(query)+'">'
    +'<select id="statusSel"><option value="">全部状态</option><option value="on"'+(statusFilter==='on'?' selected':'')+'>在线</option><option value="off"'+(statusFilter==='off'?' selected':'')+'>离线</option><option value="watch"'+(statusFilter==='watch'?' selected':'')+'>需要关注</option></select>'
    +'<select id="sortSel"><option value="">默认排序</option>'+[['name','名称'],['cpu','CPU 从高到低'],['mem','内存从高到低'],['disk','磁盘从高到低'],['speed','网速从高到低'],['traffic','累计流量从高到低'],['expire','最早到期']].map(o=>'<option value="'+o[0]+'"'+(sortBy===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></div></div>'
    +'<div class="pills"><button class="pill'+(!groupFilter?' on':'')+'" data-group="">全部<b>'+all.length+'</b></button>'
    +groups.map(g=>'<button class="pill'+(groupFilter===g?' on':'')+'" data-group="'+esc(g)+'">'+esc(g)+'<b>'+counts.get(g)+'</b></button>').join('')+'</div>'
    +(shown.length?'<div class="grid">'+shown.map(nodeHTML).join('')+'</div>':'<div class="empty">暂无节点</div>')
    +'</section>';
  $('#view').innerHTML=html;
  const q=$('#q');q.addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();const pos=e.target.selectionStart;renderHome();const nq=$('#q');nq.focus();nq.setSelectionRange(pos,pos);});
  $('#statusSel').addEventListener('change',e=>{statusFilter=e.target.value;renderHome();});
  $('#sortSel').addEventListener('change',e=>{sortBy=e.target.value;renderHome();});
}
/* ---------- duty room / 值班室 ---------- */
function dutyState(s){
  if(!isOnline(s))return['off','离线'];
  if(num(s.cpu)>=90||pct(s.ram_used,s.ram_total)>=90||pct(s.disk_used,s.disk_total)>=90)return['alert','告警'];
  if(num(s.cpu)>=60||pct(s.ram_used,s.ram_total)>=75)return['busy','吃紧'];
  if(num(s.cpu)<5)return['idle','摸鱼'];
  return['work','工作'];
}
function renderDuty(){
  const all=list(),{groups,counts}=groupsOf(all);
  if(!groups.includes(dutyGroup))dutyGroup=groups[0]||'';
  const room=all.filter(s=>groupOf(s)===dutyGroup);
  const onRoom=room.filter(isOnline);
  const watch=watchList(all);
  let html=pageHead('值班室','DUTY ROOM','一个分组一间房');
  html+='<div class="room-tabs">'+groups.map(g=>{
    const items=all.filter(s=>groupOf(s)===g);
    return '<button class="room-tab'+(g===dutyGroup?' on':'')+'" data-duty="'+esc(g)+'"><div class="t">'+esc(g)+'</div><div class="s">'+items.filter(isOnline).length+'/'+items.length+' 在岗 · 值班室</div></button>';
  }).join('')+'</div>';
  html+='<div class="duty-grid"><div class="card room-panel"><div class="room-head"><h3>'+esc(dutyGroup||'值班室')+'</h3>'
    +'<span class="meta">'+room.length+' 工位 · '+onRoom.length+'/'+room.length+' 在岗 · 空位 '+(room.length-onRoom.length)+'</span>'
    +'<div class="legend"><span><i style="background:#0aa5c8"></i>工作</span><span><i style="background:#d99a3a"></i>吃紧</span><span><i style="background:#c25269"></i>告警</span><span><i style="background:#a497ff"></i>摸鱼</span><span><i style="background:#9aa0b5"></i>离线</span></div></div>'
    +'<div class="desks">'+(room.length?room.map(s=>{
        const st=dutyState(s);
        return '<div class="desk st-'+st[0]+'" data-server="'+esc(s.id)+'"><div class="face">'+esc(String(s.name||'?').trim().charAt(0).toUpperCase())+'</div>'
          +'<div class="nm">'+esc(s.name||s.id)+'</div><div class="st">'+st[1]+' · CPU '+num(s.cpu).toFixed(0)+'%</div></div>';
      }).join(''):'<div class="empty" style="grid-column:1/-1">值班室空着。</div>')+'</div>'
    +'<p class="room-note">左右滑动看整间屋子。点一位值班员查看节点。互动只是装饰，不会影响服务器。</p></div>'
    +'<div><div class="card side-panel"><h3>本房间 <span class="en">OVERVIEW</span></h3><div class="body">'
    +(room.length?esc(dutyGroup)+' 共 '+room.length+' 台，'+onRoom.length+' 台在岗，平均 CPU '+(onRoom.length?(onRoom.reduce((a,s)=>a+num(s.cpu),0)/onRoom.length).toFixed(1):'0')+'%，实时吞吐 '+fmtSpeed(onRoom.reduce((a,s)=>a+num(s.net_in_speed)+num(s.net_out_speed),0))+'。':'还没有节点，值班室空着。')
    +'</div></div>'
    +'<div class="card side-panel"><h3>工位表 <span class="en">ROSTER</span></h3><div class="body">'
    +room.map(s=>{const st=dutyState(s);return '<div class="roster-row" data-server="'+esc(s.id)+'"><span>'+esc(s.name||s.id)+'</span><span class="r">'+st[1]+' · '+esc(s.region||'')+'</span></div>';}).join('')
    +'</div></div></div></div>';
  const events=watch.map(s=>'<div class="rank-row"><span>'+esc(s.name||s.id)+'</span><span class="val">'+(!isOnline(s)?'掉线':num(s.cpu)>=90?'CPU 冲高':expireDays(s)!=null&&expireDays(s)<=7?'临近到期':'资源吃紧')+'</span></div>').join('');
  const ach=[
    ['节点掉线',all.some(s=>!isOnline(s))],['节点恢复在线',all.length>0&&all.every(isOnline)],
    ['CPU 越过告警阈值',all.some(s=>num(s.cpu)>=90)],['全部节点在线',all.length>0&&all.every(isOnline)],
    ['流量配额用掉 90%',all.some(s=>limitBytes(s)&&trafficUsed(s)/limitBytes(s)>=.9)],
    ['7 天内到期',all.some(s=>{const d=expireDays(s);return d!=null&&d<=7;})],
    ['连续运行满 100 天',all.some(s=>num(s.boot_time)&&Date.now()-num(s.boot_time)>100*86400000)],
    ['单台吞吐破 10 MB/s',all.some(s=>num(s.net_in_speed)+num(s.net_out_speed)>10*1024*1024)],
    ['地区超过 5 个',Object.keys(regionStats||{}).length>5]];
  const got=ach.filter(a=>a[1]).length;
  html+='<div class="duty-bottom"><div class="card panel"><h3>值班日志 <span class="sub" style="margin-left:auto;font-family:var(--fm);font-size:10px;letter-spacing:.2em">REAL EVENTS</span></h3>'
    +'<div style="margin-top:12px">'+(events||'<p style="color:var(--muted);font-size:13.5px;line-height:1.9">一切平静。掉线、冲高、临期这些真实事件发生时会记在这里。</p>')+'</div></div>'
    +'<div class="card panel"><h3>小剧场图鉴 <span class="sub" style="margin-left:auto;font-family:var(--fm)">'+got+' / '+ach.length+'</span></h3>'
    +'<div class="achieve">'+ach.map(a=>'<div class="ach'+(a[1]?' got':'')+'"><b>'+(a[1]?'✦ ✦ ✦':'? ? ?')+'</b>'+a[0]+'<br><span style="font-size:11.5px">'+(a[1]?'已发现':'尚未发现')+'</span></div>').join('')+'</div>'
    +'<p class="room-note">图鉴按当前节点状态实时判定。</p></div></div>';
  $('#view').innerHTML=html;
}
/* ---------- traffic / 流量 ---------- */
function renderTraffic(){
  const all=list(),on=all.filter(isOnline);
  const rx=all.reduce((a,s)=>a+num(s.net_rx_monthly),0),tx=all.reduce((a,s)=>a+num(s.net_tx_monthly),0);
  const inSum=on.reduce((a,s)=>a+num(s.net_in_speed),0),outSum=on.reduce((a,s)=>a+num(s.net_out_speed),0);
  let html=pageHead('流量','TRAFFIC','配额 · 吞吐趋势 · 24 小时排行');
  html+='<div class="stats" style="grid-template-columns:repeat(4,1fr)">'
    +statCard('累计上传','','↑ '+fmtBytes(tx),'TX · 节点累计计数')
    +statCard('累计下载','','↓ '+fmtBytes(rx),'RX · 节点累计计数')
    +statCard('累计双向','',fmtBytes(rx+tx),all.length+' 台有流量数据')
    +statCard('实时吞吐','',fmtSpeed(inSum+outSum),'仅在线节点 · 上下行合计')
    +'</div>';
  html+='<div class="card panel" style="margin-top:16px"><h3>吞吐趋势 <span class="right seg"><button class="on">实时</button></span></h3>'
    +'<div class="chart-legend"><span><i style="background:#6a48f5"></i>↑ 上传</span><span><i style="background:#0aa5c8"></i>↓ 下载</span><span>各节点当前速率</span></div>'
    +'<div class="chart-box"><canvas class="chart" id="trafficChart"></canvas></div></div>';
  const top=all.slice().sort((a,b)=>trafficUsed(b)-trafficUsed(a)).slice(0,5);
  html+='<div class="card panel" style="margin-top:16px"><h3>最近 24 小时</h3><div class="three-col" style="margin-top:14px">'
    +'<div><div class="sec-head" style="margin:0 0 8px"><span style="font-size:14.5px">流量消耗</span><span class="en" style="margin-left:auto">TOP 5</span></div>'
    +top.map((s,i)=>'<div class="rank-row"><span class="rk">'+(i+1)+'</span><span>'+esc(s.name||s.id)+'</span><span class="val">'+fmtBytes(trafficUsed(s))+'</span></div>').join('')+'</div>'
    +'<div><div class="sec-head" style="margin:0 0 8px"><span style="font-size:14.5px">平均 CPU</span><span class="en" style="margin-left:auto">REALTIME</span></div>'
    +'<div class="v" style="font-family:var(--fd);font-size:32px;font-weight:300">'+(on.length?(on.reduce((a,s)=>a+num(s.cpu),0)/on.length).toFixed(1):'0')+'%</div><p class="room-note">在线节点实时平均</p></div>'
    +'<div><div class="sec-head" style="margin:0 0 8px"><span style="font-size:14.5px">平均内存</span><span class="en" style="margin-left:auto">REALTIME</span></div>'
    +'<div class="v" style="font-family:var(--fd);font-size:32px;font-weight:300">'+(on.length?(on.reduce((a,s)=>a+pct(s.ram_used,s.ram_total),0)/on.length).toFixed(1):'0')+'%</div><p class="room-note">在线节点实时平均</p></div>'
    +'</div></div>';
  html+='<div class="sec-head"><h2>节点明细</h2><span class="en">NODES</span></div>'
    +'<p style="color:var(--muted);font-size:12.5px;margin-bottom:14px">按节点最近上报数据展示；配额在后台填写。离线节点保留上次读数。</p>'
    +'<div class="card matrix"><table class="tbl"><thead><tr><th>节点</th><th>分组</th><th>本月流量</th><th>配额用量</th><th>实时速率</th><th>状态</th></tr></thead><tbody>'
    +all.slice().sort((a,b)=>trafficUsed(b)-trafficUsed(a)).map(s=>{
      const limit=limitBytes(s),used=trafficUsed(s),p=limit?clamp(used/limit*100,0,100):0;
      return '<tr data-server="'+esc(s.id)+'"><td>'+flagHTML(s.region)+' '+esc(s.name||s.id)+'</td><td>'+esc(groupOf(s))+'</td>'
      +'<td class="num">↓ '+fmtBytes(s.net_rx_monthly)+' · ↑ '+fmtBytes(s.net_tx_monthly)+'</td>'
      +'<td class="num">'+(limit?p.toFixed(1)+'% / '+fmtBytes(limit)+'<div class="mini-bar"><i style="width:'+p+'%"></i></div>':'未设配额')+'</td>'
      +'<td class="num">↓ '+fmtSpeed(s.net_in_speed)+'<br>↑ '+fmtSpeed(s.net_out_speed)+'</td>'
      +'<td>'+(isOnline(s)?'<span style="color:var(--green)">在线</span>':'<span style="color:var(--coral)">离线</span>')+'</td></tr>';
    }).join('')+'</tbody></table></div>';
  $('#view').innerHTML=html;
  drawBars($('#trafficChart'),all);
}
function drawBars(canvas,all){
  if(!canvas)return;
  const dpr=window.devicePixelRatio||1,w=canvas.clientWidth||800,h=300;
  canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
  const items=all.slice().sort((a,b)=>(num(b.net_in_speed)+num(b.net_out_speed))-(num(a.net_in_speed)+num(a.net_out_speed))).slice(0,18);
  const max=Math.max(1,...items.map(s=>Math.max(num(s.net_in_speed),num(s.net_out_speed))));
  const padL=10,padB=44,iw=w-padL*2,ih=h-padB-16,bw=iw/Math.max(items.length,1);
  ctx.font='10px JetBrains Mono,monospace';
  items.forEach((s,i)=>{
    const x=padL+i*bw;
    const hi=num(s.net_in_speed)/max*ih,ho=num(s.net_out_speed)/max*ih;
    ctx.fillStyle='#0aa5c8';ctx.fillRect(x+bw*.18,h-padB-hi,bw*.26,hi);
    ctx.fillStyle='#6a48f5';ctx.fillRect(x+bw*.5,h-padB-ho,bw*.26,ho);
    ctx.fillStyle='#7a7d99';ctx.textAlign='center';
    const name=String(s.name||s.id);ctx.fillText(name.length>7?name.slice(0,7)+'…':name,x+bw/2,h-padB+18);
  });
  ctx.strokeStyle='rgba(122,125,153,.35)';ctx.beginPath();ctx.moveTo(padL,h-padB);ctx.lineTo(w-padL,h-padB);ctx.stroke();
}
/* ---------- stability / 链路 ---------- */
function carriers(){const c=config||{};return [['ct',c.custom_ct_name||'电信'],['cu',c.custom_cu_name||'联通'],['cm',c.custom_cm_name||'移动'],['bd',c.custom_bd_name||'BGP']];}
function renderStability(){
  const all=list(),cs=carriers();
  let html=pageHead('链路稳定性','PROBE MATRIX','延迟与丢包');
  html+='<div class="sec-head" style="margin-top:0"><h2 style="font-size:20px">拨测矩阵</h2><span class="en">LATENCY / LOSS</span>'
    +'<div class="right"><span class="seg"><button>6H</button><button class="on">实时</button></span></div></div>';
  const hasPing=all.some(s=>cs.some(c=>num(s['ping_'+c[0]])>0));
  if(!hasPing){html+='<div class="empty">尚未配置拨测任务</div>';}
  else{
    const maxPing=Math.max(1,...all.flatMap(s=>cs.map(c=>num(s['ping_'+c[0]]))));
    html+='<div class="card matrix"><table class="tbl"><thead><tr><th>节点</th>'+cs.map(c=>'<th>'+esc(c[1])+'</th>').join('')+'</tr></thead><tbody>'
      +all.map(s=>'<tr data-server="'+esc(s.id)+'"><td>'+flagHTML(s.region)+' '+esc(s.name||s.id)+'<div class="node-sub">'+esc(groupOf(s))+'</div></td>'
        +cs.map(c=>{
          const ping=num(s['ping_'+c[0]]),loss=num(s['loss_'+c[0]]);
          if(!ping)return '<td><div class="mx-cell"><span class="mx-bar none" style="height:6px"></span></div><div class="mx-val">无数据</div></td>';
          const cls=loss>=5?'loss':loss>0?'jitter':'';
          const bars=[.55,.8,1,.7,.92].map(f=>'<span class="mx-bar '+cls+'" style="height:'+Math.max(4,ping/maxPing*42*f).toFixed(0)+'px"></span>').join('');
          return '<td><div class="mx-cell">'+bars+'</div><div class="mx-val">'+ping.toFixed(0)+' ms · 丢包 '+loss.toFixed(1)+'%</div></td>';
        }).join('')+'</tr>').join('')
      +'</tbody></table></div>';
  }
  html+='<div class="chart-legend"><span><i style="background:#0aa5c8"></i>稳定</span><span><i style="background:#d99a3a"></i>抖动 / 轻微丢包</span><span><i style="background:#c25269"></i>丢包 ≥ 5%</span><span><i style="background:#c9cbe4"></i>无数据</span><span>柱高 = 相对延迟</span></div>';
  html+='<div class="sec-head"><h2 style="font-size:20px">拨测目标</h2><span class="en" style="letter-spacing:.04em">总览探针卡片、节点「家」和星图显示哪一组</span></div>'
    +'<div class="seg"><button class="on">默认四线</button></div>'
    +'<p class="room-note">'+cs.map(c=>esc(c[1])).join(' · ')+'，由探针实时上报。</p>';
  $('#view').innerHTML=html;
}
/* ---------- worldmap / 星图 ---------- */
const REGION_XY={HK:[78,42],CN:[76,38],TW:[79,43],JP:[84,36],KR:[82,37],SG:[74,56],DE:[50,30],GB:[46,28],FR:[48,31],NL:[49,29],US:[18,36],CA:[16,26],AU:[86,72],IN:[68,46],RU:[66,24],BR:[32,66],ZA:[53,70],AE:[60,44],TR:[56,36],PL:[53,29],SE:[51,23],CH:[49,32],IT:[51,34],ES:[46,35],FI:[54,21],NO:[50,22],DK:[50,26],IE:[45,27],PT:[44,36],GR:[54,37],CZ:[52,30],AT:[51,32],BE:[48,29],NZ:[92,80],ID:[76,60],MY:[74,54],TH:[73,50],VN:[75,49],PH:[79,50],MX:[14,46],AR:[29,74],CL:[27,72],EG:[56,44],NG:[48,54],KE:[56,58],IL:[57,41],SA:[59,45],QA:[60,44],KZ:[64,30],UA:[56,29],RO:[54,32],HU:[53,31],BG:[54,34],HR:[52,33],SK:[53,30],LT:[54,25],LV:[54,24],EE:[54,23],IS:[40,20]};
function renderWorldmap(){
  const all=list(),on=all.filter(isOnline);
  const regions=Object.entries(regionStats||{}).sort((a,b)=>b[1]-a[1]);
  const located=all.filter(s=>REGION_XY[String(s.region||'').toUpperCase()]);
  const pings=all.flatMap(s=>carriers().slice(0,3).map(c=>num(s['ping_'+c[0]]))).filter(v=>v>0).sort((a,b)=>a-b);
  const median=pings.length?pings[Math.floor(pings.length/2)]:0;
  let html=pageHead('星图','CONSTELLATION','节点分布 · '+regions.length+' 个地区 · '+located.length+' 已定位');
  html+='<div class="stats" style="grid-template-columns:repeat(4,1fr)">'
    +statCard('地区','',regions.length,'REGIONS · '+located.length+' 个已定位')
    +statCard('在线','',on.length+' <small>/ '+all.length+'</small>','ONLINE')
    +statCard('到三网目标 · 中位','',median?median.toFixed(0)+' <small>ms</small>':'—',median?'电信 / 联通 / 移动':'未启用默认四线')
    +statCard('离线','',all.length-on.length,all.length-on.length?'需关注':'全部在线')
    +'</div>';
  let dots='',lines='';
  const pts=located.map(s=>{const xy=REGION_XY[String(s.region).toUpperCase()];return{s,x:xy[0]*10,y:xy[1]*4.3};});
  pts.forEach((p,i)=>{if(i>0){const q=pts[i-1];lines+='<line x1="'+q.x+'" y1="'+q.y+'" x2="'+p.x+'" y2="'+p.y+'" stroke="rgba(106,72,245,.25)" stroke-dasharray="3 5"/>';}});
  dots=pts.map(p=>'<g class="map-dot" data-server="'+esc(p.s.id)+'"><circle cx="'+p.x+'" cy="'+p.y+'" r="14" fill="'+(isOnline(p.s)?'rgba(10,165,200,.16)':'rgba(194,82,105,.16)')+'"/><circle cx="'+p.x+'" cy="'+p.y+'" r="4.5" fill="'+(isOnline(p.s)?'#0aa5c8':'#c25269')+'"/><text x="'+(p.x+10)+'" y="'+(p.y-8)+'" font-size="12" fill="currentColor">'+esc(p.s.region)+'</text></g>').join('');
  let grid='';for(let i=1;i<10;i++)grid+='<line x1="'+i*100+'" y1="0" x2="'+i*100+'" y2="430" stroke="rgba(122,125,153,.14)"/>';
  for(let i=1;i<5;i++)grid+='<line x1="0" y1="'+i*86+'" x2="1000" y2="'+i*86+'" stroke="rgba(122,125,153,.14)"/>';
  html+='<div class="two-col" style="margin-top:16px"><div class="card panel"><h3>节点星图 <span class="sub">自动缩放到有节点的区域</span>'
    +'<span class="right" style="font-size:12px;color:var(--muted)"><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#0aa5c8;margin-right:6px"></i>在线&nbsp;&nbsp;<i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#c25269;margin-right:6px"></i>离线</span></h3>'
    +(pts.length?'<div class="map-wrap"><svg viewBox="0 0 1000 430" preserveAspectRatio="none">'+grid+lines+dots+'</svg></div>'
      :'<div class="empty" style="margin-top:16px">还没有可定位的节点<br><span style="font-size:12.5px">在节点名称里写城市、填写地区后显示</span></div>')
    +'</div><div class="card panel region-list"><h3>地区 <span class="sub" style="margin-left:auto">实时下行</span></h3><div class="rows" style="margin-top:10px">'
    +(regions.length?regions.map(r=>{
        const items=all.filter(s=>String(s.region||'').toUpperCase()===r[0]);
        return '<div class="row"><span>'+flagHTML(r[0])+' '+esc(r[0])+' · '+r[1]+' 台</span><b>↓ '+fmtSpeed(items.reduce((a,s)=>a+num(s.net_in_speed),0))+'</b></div>';
      }).join(''):'<p style="color:var(--muted);font-size:13px;padding:14px 0">暂无节点</p>')
    +'</div></div></div>';
  $('#view').innerHTML=html;
}
/* ---------- billing / 账本 ---------- */
function monthlyOf(s){const p=Number(s.price);if(!isFinite(p)||p<=0)return 0;const cur=String(s.currency||'¥').trim();if(cur&&cur!=='¥')return 0;const c=String(s.billing_cycle||'month').toLowerCase();return c==='year'?p/12:c==='month'||c==='' ?p:0;}
function renderBilling(){
  const all=list(),fee=monthlyFee(all);
  const priced=all.filter(s=>monthlyOf(s)>0);
  const upcoming=all.map(s=>({s,d:expireDays(s)})).filter(x=>x.d!=null&&x.d>=0).sort((a,b)=>a.d-b.d);
  const in30=upcoming.filter(x=>x.d<=30);
  const remaining=priced.reduce((a,s)=>{const d=expireDays(s);return d!=null&&d>0?a+monthlyOf(s)*d/30.44:a;},0);
  let html=pageHead('账本','LEDGER','费用 · 周期 · 续期');
  html+='<div class="stats" style="grid-template-columns:repeat(5,1fr)">'
    +statCard('月均合计','','¥ '+fee.total.toFixed(2),priced.length+' 台可折算的计费节点'+(fee.other?' · 仅计 ¥':''))
    +statCard('年度估算','','¥ '+(fee.total*12).toFixed(2),'月均 × 12 · 各币种分开，不换算')
    +statCard('下次续费','',upcoming.length?upcoming[0].d+' <small>天后</small>':'—',upcoming.length?esc(upcoming[0].s.name||upcoming[0].s.id):'没有可推算的续费')
    +statCard('剩余价值','','¥ '+remaining.toFixed(2),'需要价格、周期和未过期的到期日')
    +statCard('30 天内续费','',in30.length+' <small>台</small>',in30.length?esc(in30.slice(0,2).map(x=>x.s.name||x.s.id).join('、')):'未来 30 天没有续费')
    +'</div>';
  const now=new Date(),months=[];
  for(let i=0;i<12;i++){const d=new Date(now.getFullYear(),now.getMonth()+i,1);months.push({label:(d.getMonth()+1)+'月',amt:0});}
  all.forEach(s=>{
    const d=expireDays(s);if(d==null||d<0||!monthlyOf(s))return;
    const exp=new Date(now.getFullYear(),now.getMonth(),now.getDate()+d);
    let idx=(exp.getFullYear()-now.getFullYear())*12+(exp.getMonth()-now.getMonth());
    const cycle=String(s.billing_cycle||'month').toLowerCase();
    const step=cycle==='year'?12:1,amt=cycle==='year'?Number(s.price):monthlyOf(s);
    while(idx<12){if(idx>=0)months[idx].amt+=amt;idx+=step;}
  });
  const maxAmt=Math.max(1,...months.map(m=>m.amt));
  const {groups}=groupsOf(all);
  html+='<div class="two-col" style="margin-top:16px"><div class="card panel"><h3>续费日历 <span class="sub">未来 12 个月每月要续的金额</span></h3>'
    +'<div class="cal">'+months.map(m=>'<div class="cal-col"><span class="amt">'+(m.amt?'¥'+m.amt.toFixed(0):'')+'</span><div class="cal-bar" style="height:'+Math.max(2,m.amt/maxAmt*130).toFixed(0)+'px"></div><span class="mon">'+m.label+'</span></div>').join('')+'</div></div>'
    +'<div class="card panel"><h3>月均构成 <span class="sub">按分组</span></h3><div class="rows" style="margin-top:10px">'
    +groups.map(g=>{const items=all.filter(s=>groupOf(s)===g);const f=monthlyFee(items);const p=fee.total?f.total/fee.total*100:0;
      return '<div class="row"><span>'+esc(g)+' · '+items.length+' 台<div class="mini-bar" style="width:150px"><i style="width:'+p.toFixed(1)+'%"></i></div></span><b>¥ '+f.total.toFixed(2)+' / 月</b></div>';}).join('')
    +'</div></div></div>';
  let rows=all.slice();
  if(billSort==='expire')rows.sort((a,b)=>(expireDays(a)==null?1e9:expireDays(a))-(expireDays(b)==null?1e9:expireDays(b)));
  else if(billSort==='monthly')rows.sort((a,b)=>monthlyOf(b)-monthlyOf(a));
  else rows.sort((a,b)=>String(a.region||'').localeCompare(String(b.region||'')));
  html+='<div class="sec-head"><h2>账单明细</h2><span class="en">BILLING</span><div class="right"><span class="seg">'
    +[['expire','按到期'],['monthly','按月均'],['region','按地区']].map(o=>'<button data-bill="'+o[0]+'" class="'+(billSort===o[0]?'on':'')+'">'+o[1]+'</button>').join('')
    +'</span></div></div>'
    +'<div class="card matrix"><table class="tbl"><thead><tr><th>节点</th><th>分组</th><th>地区</th><th>价格</th><th>月均</th><th>到期</th><th>剩余</th></tr></thead><tbody>'
    +rows.map(s=>{const d=expireDays(s);return '<tr data-server="'+esc(s.id)+'"><td>'+flagHTML(s.region)+' '+esc(s.name||s.id)+'</td><td>'+esc(groupOf(s))+'</td><td>'+esc(s.region||'—')+'</td>'
      +'<td class="num">'+(Number(s.price)>0?esc(s.currency||'¥')+' '+esc(s.price)+' / '+esc(s.billing_cycle||'month'):'—')+'</td>'
      +'<td class="num">'+(monthlyOf(s)?'¥ '+monthlyOf(s).toFixed(2):'—')+'</td>'
      +'<td class="num">'+esc(s.expire_date||'—')+'</td>'
      +'<td class="num">'+(d==null?'—':d<0?'已到期':d+' 天')+'</td></tr>';}).join('')
    +'</tbody></table></div>';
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
function detailStat(label,value,sub){return '<div class="stat"><label>'+label+'</label><div class="v" style="font-size:21px">'+value+'</div><div class="s">'+sub+'</div></div>';}
function renderDetail(){
  const s=detail,on=isOnline(s),exp=expireDays(s),limit=limitBytes(s);
  const used=num(s.net_rx_monthly)+num(s.net_tx_monthly);
  let html=pageHead('负载曲线','HISTORY','')+'<a class="back" href="#/">← 返回总览</a>'
    +'<div class="detail-head"><h1>'+flagHTML(s.region)+esc(s.name||s.id)+'</h1><span class="status'+(on?' on':'')+'">● '+(on?'在线':'离线')+'</span>'
    +(s.region?'<span class="region">'+esc(s.region)+'</span>':'')+'</div>'
    +'<p class="detail-sub">'+esc([groupOf(s),s.os,s.arch,s.cpu_info,s.cpu_cores?s.cpu_cores+' 核':'',s.kernel_version].filter(Boolean).join(' · '))+'</p>'
    +'<div class="detail-stats">'
    +detailStat('CPU',clamp(num(s.cpu),0,100).toFixed(1)+'%', '负载 '+esc(s.load_avg||'—'))
    +detailStat('内存',pct(s.ram_used,s.ram_total).toFixed(1)+'%',fmtMB(s.ram_used)+' / '+fmtMB(s.ram_total))
    +detailStat('磁盘',pct(s.disk_used,s.disk_total).toFixed(1)+'%',fmtMB(s.disk_used)+' / '+fmtMB(s.disk_total))
    +detailStat('实时速率','↓ '+fmtSpeed(s.net_in_speed),'↑ '+fmtSpeed(s.net_out_speed))
    +detailStat('本月流量',fmtBytes(used),'↓ '+fmtBytes(s.net_rx_monthly)+' · ↑ '+fmtBytes(s.net_tx_monthly)+(limit?' · 限额 '+fmtBytes(limit):''))
    +detailStat('连接 / 进程',(num(s.tcp_conn)+num(s.udp_conn))+' 连接','TCP '+num(s.tcp_conn)+' · UDP '+num(s.udp_conn)+' · 进程 '+num(s.processes))
    +detailStat('运行时间',on?fmtUptime(s.boot_time):'离线',s.agent_version?'探针 '+esc(s.agent_version):'')
    +detailStat('费用到期',exp==null?'—':exp<0?'已到期':'余 '+exp+' 天',esc(s.expire_date||''))
    +'</div>'
    + '<div class="ranges"><span class="seg">'+RANGES.map(r=>'<button class="'+(r.hours===hours?'on':'')+'" data-hours="'+r.hours+'">'+r.label+'</button>').join('')+'</span></div>'
    +(rangeNote?'<p class="detail-sub">'+esc(rangeNote)+'</p>':'')
    +'<div class="chart-grid">'
    +chartCard('CPU','%','chartCpu')+chartCard('内存','%','chartMem')
    +chartCard('网络速率','↓ 入站 · ↑ 出站','chartNet','<div class="legend"><span><i style="background:#0aa5c8"></i>入站</span><span><i style="background:#6a48f5"></i>出站</span></div>')
    +chartCard('磁盘','%','chartDisk')
    +chartCard('连接数','TCP / UDP','chartConn','<div class="legend"><span><i style="background:#1a9d7a"></i>TCP</span><span><i style="background:#d99a3a"></i>UDP</span></div>')
    +chartCard('三网延迟','ms','chartPing')
    +'</div>';
  $('#view').innerHTML=html;drawCharts();
}
function chartCard(title,sub,id,legend){return '<div class="card panel chart"><h3>'+title+'</h3><p>'+sub+'</p><canvas class="chart chart-sm" id="'+id+'"></canvas>'+(legend||'')+'</div>';}
function points(key,fn){return history.filter(r=>typeof r[key]==='number').map(r=>({t:num(r.timestamp),v:fn?fn(r):num(r[key])}));}
function drawCharts(){
  drawLine($('#chartCpu'),[{color:'#0aa5c8',points:points('cpu',r=>clamp(num(r.cpu),0,100))}],{max:100,fmt:v=>v.toFixed(0)+'%'});
  drawLine($('#chartMem'),[{color:'#1a9d7a',points:history.filter(r=>num(r.ram_total)>0).map(r=>({t:num(r.timestamp),v:pct(r.ram_used,r.ram_total)}))}],{max:100,fmt:v=>v.toFixed(0)+'%'});
  drawLine($('#chartNet'),[{color:'#0aa5c8',points:points('net_in_speed')},{color:'#6a48f5',points:points('net_out_speed')}],{fmt:fmtBytes});
  drawLine($('#chartDisk'),[{color:'#d99a3a',points:history.filter(r=>num(r.disk_total)>0).map(r=>({t:num(r.timestamp),v:pct(r.disk_used,r.disk_total)}))}],{max:100,fmt:v=>v.toFixed(0)+'%'});
  drawLine($('#chartConn'),[{color:'#1a9d7a',points:points('tcp_conn')},{color:'#d99a3a',points:points('udp_conn')}],{fmt:v=>v.toFixed(0)});
  const cfg=config||{};
  const carriers=[['ct',cfg.custom_ct_name||'电信','#0aa5c8'],['cu',cfg.custom_cu_name||'联通','#1a9d7a'],['cm',cfg.custom_cm_name||'移动','#d99a3a'],['bd',cfg.custom_bd_name||'BGP','#6a48f5']];
  drawLine($('#chartPing'),carriers.map(c=>({color:c[2],points:points('ping_'+c[0])})).filter(s=>s.points.length),{fmt:v=>v.toFixed(0)+'ms'});
}
function drawLine(canvas,series,opts){
  if(!canvas)return;opts=opts||{};
  const dpr=window.devicePixelRatio||1,w=canvas.clientWidth||canvas.parentElement.clientWidth||600,h=150;
  canvas.width=w*dpr;canvas.height=h*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
  const padL=46,padR=10,padT=8,padB=20,iw=w-padL-padR,ih=h-padT-padB;
  const all=series.flatMap(s=>s.points||[]);
  ctx.font='11px sans-serif';
  if(!all.length){ctx.fillStyle='#7a7d99';ctx.textAlign='center';ctx.fillText('该时间范围内暂无数据',w/2,h/2);return;}
  let tMin=Math.min(...all.map(p=>p.t)),tMax=Math.max(...all.map(p=>p.t));if(tMax-tMin<60000)tMax=tMin+60000;
  let vMax=opts.max!=null?opts.max:Math.max(...all.map(p=>p.v))*1.15;if(!(vMax>0))vMax=1;
  const X=t=>padL+(t-tMin)/(tMax-tMin)*iw,Y=v=>padT+ih-clamp(v,0,vMax)/vMax*ih;
  ctx.strokeStyle='rgba(148,184,255,.13)';ctx.fillStyle='#7a7d99';ctx.lineWidth=1;
  for(let i=0;i<=4;i++){const v=vMax*i/4,y=Y(v);ctx.beginPath();ctx.moveTo(padL,y);ctx.lineTo(w-padR,y);ctx.stroke();ctx.textAlign='right';ctx.fillText(opts.fmt?opts.fmt(v):v.toFixed(0),padL-6,y+4);}
  for(let i=0;i<=3;i++){const t=tMin+(tMax-tMin)*i/3,d=new Date(t);ctx.textAlign=i===0?'left':i===3?'right':'center';ctx.fillText(String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),X(t),h-6);}
  for(const s of series){const pts=(s.points||[]).slice().sort((a,b)=>a.t-b.t);if(!pts.length)continue;
    ctx.strokeStyle=s.color;ctx.lineWidth=1.7;ctx.lineJoin='round';ctx.beginPath();
    pts.forEach((p,i)=>i?ctx.lineTo(X(p.t),Y(p.v)):ctx.moveTo(X(p.t),Y(p.v)));ctx.stroke();
    const last=pts[pts.length-1];ctx.fillStyle=s.color;ctx.beginPath();ctx.arc(X(last.t),Y(last.v),2.6,0,Math.PI*2);ctx.fill();}
}

/* ---------- data loading / router ---------- */
async function loadData(restore){
  if(!byId.size&&!restore)$('#view').innerHTML='<div class="loading">正在接收信号…</div>';
  try{
    const d=await api('/api/servers');
    order=(d.servers||[]).map(s=>s.id);(d.servers||[]).forEach(upsert);
    stats=d.stats||null;sysConfig=d.sysConfig||sysConfig;regionStats=d.regionStats||{};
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
  ({home:renderHome,duty:renderDuty,traffic:renderTraffic,stability:renderStability,worldmap:renderWorldmap,billing:renderBilling}[route.name]||renderHome)();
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
  function applyMotion(){document.body.classList.toggle('motion',motion);$('#motionBtn').classList.toggle('on',motion);}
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
