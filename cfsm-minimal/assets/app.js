'use strict';
/* CF-Server-Monitor minimal third-party theme.
 * Vanilla JS, hash routing, no build step, no external dependencies.
 * Only these endpoints are ever used:
 *   GET  /api/config, /api/servers, /api/server, /api/history/all
 *   WS   /api/ws
 *   POST /api/theme_options
 * No setInterval REST polling anywhere. All live updates come from WS batchUpdate.
 */

/* ---------------- utils ---------------- */
const $ = (sel, el) => (el || document).querySelector(sel);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/* ISO 3166-1 alpha-2 code -> flag emoji (regional indicators); passthrough otherwise.
   NOTE: Windows renders flag emoji as the two-letter code (e.g. "DE"), not a
   flag graphic, so the UI uses flag images instead (flagHTML below). */
function flagEmoji(code) {
  const c = String(code || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(c)) return code || '';
  return String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65, 0x1F1E6 + c.charCodeAt(1) - 65);
}
/* Region code -> flag <img> (flagcdn.com). Renders as a real flag on every
   platform including Windows, where flag emoji only show as letters. */
function flagHTML(code) {
  const c = String(code || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(c)) return '';
  /* flags bundled in the theme (v10.10, Dario: 走我们站代理): the SVGs live
     in assets/flags/ (271 flag-icons 4x3 files) and the Worker serves them
     as theme assets from its own domain ('self'), which the CSP img-src
     allows. The browser never talks to raw.githubusercontent.com — the
     Worker fetches the theme files server-side and proxies them. This
     replaces the direct raw.githubusercontent.com URL (v9.1–v10.9). */
  return '<img class="flag-img" src="assets/flags/' + c.toLowerCase() + '.svg" alt="' + c + '" loading="lazy" onerror="this.style.display=\'none\'">';
}

function fmtBytes(v) {
  v = Number(v) || 0;
  if (v < 1024) return v + ' B';
  const u = ['KB', 'MB', 'GB', 'TB', 'PB'];
  let i = -1;
  do { v /= 1024; i++; } while (v >= 1024 && i < u.length - 1);
  return v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2) + ' ' + u[i];
}
function fmtSpeed(v) { return fmtBytes(v) + '/s'; }
function fmtMB(mb) {
  const v = Number(mb) || 0;
  if (v >= 1024) return (v / 1024).toFixed(v >= 10240 ? 0 : 2) + ' GB';
  return v.toFixed(0) + ' MB';
}
function fmtPct(used, total) {
  const t = Number(total) || 0;
  if (!t) return '—';
  return ((Number(used) || 0) / t * 100).toFixed(1) + '%';
}
function fmtUptime(bootTime) {
  const b = Number(bootTime);
  if (!b) return '—';
  let s = Math.max(0, Math.floor((Date.now() - b) / 1000));
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60);
  if (d > 0) return d + 'd ' + h + 'h';
  if (h > 0) return h + 'h ' + m + 'm';
  return m + 'm';
}
function fmtClock(ts) {
  const d = new Date(Number(ts) || 0);
  const p = (n) => String(n).padStart(2, '0');
  return p(d.getHours()) + ':' + p(d.getMinutes());
}
function fmtDateTime(ts) {
  const d = new Date(Number(ts) || 0);
  const p = (n) => String(n).padStart(2, '0');
  return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
function isOnline(s) {
  if (!s) return false;
  if (typeof s.is_online === 'boolean') return s.is_online;
  const lu = Number(s.last_updated) || 0;
  if (!lu) return false;
  return (Date.now() - lu) < 5 * 60 * 1000;
}
/* ping/loss tri-state: false = not configured (hide), null = timeout, 0 = valid */
function latVal(v) {
  if (v === false || v === undefined) return { show: false };
  if (v === null) return { show: true, timeout: true };
  return { show: true, timeout: false, value: Number(v) };
}

/* ---------------- i18n ---------------- */
const I18N = {
  zh: {
    search: '搜索服务器…', admin: '管理', online: '在线', offline: '离线',
    total: '台', servers: '服务器', cpu: 'CPU', memory: '内存', swap: '交换分区',
    disk: '磁盘', network: '网络', load: '负载', processes: '进程数',
    uptime: '在线时长', down: '下行', up: '上行', back: '← 返回列表',
    noServers: '暂无服务器', noServersDesc: '还没有接入任何服务器，去管理后台添加一台吧。',
    notFound: '服务器不存在', notFoundDesc: '该服务器可能已被删除或链接有误。',
    loading: '加载中…', loadFailed: '加载失败', retry: '重试',
    wsOn: '实时连接正常', wsOff: '实时连接已断开，点击重连', wsConnecting: '正在连接…',
    wsPaused: '实时连接已暂停', wsTimeoutTitle: '实时连接已暂停',
    wsTimeoutDesc: '已达到后台设置的实时连接时长上限。是否继续保持实时更新？',
    resume: '继续连接', stop: '不再连接',
    history: '历史曲线', latency: '延迟 / 丢包', latency3: '三网延迟', timeout: '超时',
    gpu: '显卡', os: '系统', arch: '架构', kernel: '内核', region: '地区',
    cpuCores: '核心', traffic: '流量', totalTraffic: '累计流量',
    inSpeed: '入站', outSpeed: '出站', readSpeed: '读', writeSpeed: '写',
    diskIo: '磁盘 IO', tcpConn: 'TCP 连接', udpConn: 'UDP 连接', latency: '延迟',
    agentVersion: '探针版本', bootTime: '启动时间', lastUpdate: '上次上报',
    sysInfo: '系统信息', netStats: '流量统计', todayTraffic: '今日流量',
    peakSpeed: '峰值速度', switchServer: '切换服务器', connections: '连接数',
    ping: 'Ping', realtime: '实时', used: '已用', limit: '限额', monthly: '月度',
    onlineNodes: '在线节点', liveBandwidth: '实时带宽', assets: '资产概览',
    idle: '闲置', lightLoad: '轻载', heavyLoad: '重载', rateNow: '实时速率',
    expiresIn: '费用到期', expired: '已到期', tierStandard: '常规', tierEntry: '入门',
    fxRealtime: '实时汇率计算', onlyYen: '仅计 ¥',
    trafficDialog: '今日流量与峰值', samplingNote: '按 1 分钟采样',
    all: '全部', ungrouped: '未分组', trafficStats: '今日流量统计',
    mySites: '我的站点', openTrafficStats: '流量统计',
    node: '节点', close: '关闭',
  },
  en: {
    search: 'Search servers…', admin: 'Admin', online: 'Online', offline: 'Offline',
    total: '', servers: 'servers', cpu: 'CPU', memory: 'Memory', swap: 'Swap',
    disk: 'Disk', network: 'Network', load: 'Load', processes: 'Processes',
    uptime: 'Uptime', down: 'Down', up: 'Up', back: '← Back to list',
    noServers: 'No servers yet', noServersDesc: 'No server has been added. Add one in the admin panel.',
    notFound: 'Server not found', notFoundDesc: 'It may have been deleted or the link is wrong.',
    loading: 'Loading…', loadFailed: 'Failed to load', retry: 'Retry',
    wsOn: 'Live connection OK', wsOff: 'Live connection lost — tap to reconnect', wsConnecting: 'Connecting…',
    wsPaused: 'Live connection paused', wsTimeoutTitle: 'Live connection paused',
    wsTimeoutDesc: 'The admin-configured live connection time limit was reached. Keep the live updates on?',
    resume: 'Resume', stop: 'Stop',
    history: 'History', latency: 'Latency / Loss', latency3: 'CN latency', timeout: 'Timeout',
    gpu: 'GPU', os: 'OS', arch: 'Arch', kernel: 'Kernel', region: 'Region',
    cpuCores: 'Cores', traffic: 'Traffic', totalTraffic: 'Total traffic',
    inSpeed: 'In', outSpeed: 'Out', readSpeed: 'Read', writeSpeed: 'Write',
    diskIo: 'Disk IO', tcpConn: 'TCP conn', udpConn: 'UDP conn', latency: 'Latency',
    agentVersion: 'Agent version', bootTime: 'Boot time', lastUpdate: 'Last update',
    sysInfo: 'System info', netStats: 'Traffic stats', todayTraffic: "Today's traffic",
    peakSpeed: 'Peak speed', switchServer: 'Switch server', connections: 'Connections',
    ping: 'Ping', realtime: 'Live', used: 'Used', limit: 'Limit', monthly: 'Monthly',
    onlineNodes: 'Online nodes', liveBandwidth: 'Live bandwidth', assets: 'Assets',
    idle: 'Idle', lightLoad: 'Light load', heavyLoad: 'Heavy load', rateNow: 'Live rate',
    expiresIn: 'Expires', expired: 'Expired', tierStandard: 'Standard', tierEntry: 'Starter',
    fxRealtime: 'Live FX rates', onlyYen: '¥ only',
    trafficDialog: "Today's traffic & peak", samplingNote: 'Sampled every 1 min',
    all: 'All', ungrouped: 'Ungrouped', trafficStats: "Today's traffic stats",
    mySites: 'My sites', openTrafficStats: 'Traffic stats',
    node: 'Node', close: 'Close',
  },
};
let lang = 'zh';
function t(key) { return (I18N[lang] && I18N[lang][key]) || I18N.zh[key] || key; }
function resolveLang(cfg) {
  const dl = (cfg && cfg.default_language) || 'auto';
  if (dl === 'zh' || dl === 'en') return dl;
  return (navigator.language || 'en').toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

/* ---------------- apiBase ---------------- */
function stripSlash(s) { return String(s || '').replace(/\/+$/, ''); }
function resolveApiBase() {
  const meta = document.querySelector('meta[name="apiBase"]');
  if (meta && meta.content) {
    const first = meta.content.split(',').map((s) => s.trim()).filter(Boolean)[0];
    if (first) return stripSlash(first);
  }
  return stripSlash(window.location.origin);
}
const API_BASE = resolveApiBase();
function wsBaseOf(origin) {
  try {
    const u = new URL(origin);
    return (u.protocol === 'https:' ? 'wss:' : 'ws:') + '//' + u.host;
  } catch (_) {
    return (window.location.protocol === 'https:' ? 'wss:' : 'ws:') + '//' + window.location.host;
  }
}
const WS_BASE = wsBaseOf(API_BASE);
const ADMIN_URL = API_BASE + '/admin#/admin';
const IS_SAME_ORIGIN = (() => {
  try { return new URL(API_BASE).origin === window.location.origin; } catch (_) { return true; }
})();

/* ---------------- site config (fetched exactly once per page lifecycle) ---------------- */
let siteConfig = null;
let configPromise = null;
function getConfig() {
  if (siteConfig) return Promise.resolve(siteConfig);
  if (configPromise) return configPromise;
  configPromise = apiFetch('/api/config')
    .then((cfg) => {
      siteConfig = cfg || {};
      lang = resolveLang(siteConfig);
      applySiteConfigToChrome();
      return siteConfig;
    })
    .catch((err) => { configPromise = null; throw err; });
  return configPromise;
}
function applySiteConfigToChrome() {
  const title = siteConfig.site_title || 'Server Monitor';
  document.title = title;
  const brand = $('#brand');
  if (brand) brand.textContent = title;
  $('#adminLink').href = ADMIN_URL;
  $('#searchInput').placeholder = t('search');
  const pb = $('#poweredBy');
  if (pb && siteConfig.version) pb.title = 'v' + siteConfig.version;
}

/* ---------------- http ---------------- */
const TURNSTILE_VERIFIED_KEY = 'cfsm_turnstile_verified';
let turnstileToken = null;
let turnstileLoadPromise = null;

function authHeaders(extra) {
  const h = { 'Content-Type': 'application/json' };
  const jwt = localStorage.getItem('jwt_token');
  if (jwt) h['Authorization'] = 'Bearer ' + jwt;
  const verified = localStorage.getItem(TURNSTILE_VERIFIED_KEY);
  if (verified) h['X-Turnstile-Verified'] = verified;
  else if (turnstileToken) h['X-Turnstile-Token'] = turnstileToken;
  return Object.assign(h, extra || {});
}

/* Turnstile is off on this site; this only runs when /api/config says it is on. */
function ensureTurnstile() {
  if (!siteConfig || siteConfig.turnstile_enabled !== true) return Promise.resolve(true);
  if (!siteConfig.turnstile_site_key) return Promise.resolve(true);
  if (localStorage.getItem(TURNSTILE_VERIFIED_KEY)) return Promise.resolve(true);
  if (turnstileToken) return Promise.resolve(true);
  return new Promise((resolve) => {
    const box = $('#turnstileBox');
    box.hidden = false;
    box.textContent = 'Verifying…';
    const done = (token) => {
      if (token) { turnstileToken = token; box.hidden = true; }
      resolve(!!token);
    };
    const render = () => {
      try {
        window.turnstile.render(box, {
          sitekey: siteConfig.turnstile_site_key,
          callback: done,
          'error-callback': () => done(null),
          'expired-callback': () => { turnstileToken = null; done(null); },
        });
      } catch (_) { done(null); }
    };
    if (window.turnstile) { render(); return; }
    /* a load may already be in flight: wait on the same promise, no polling */
    if (turnstileLoadPromise) {
      turnstileLoadPromise.then((ok) => { if (ok && window.turnstile) render(); else done(null); });
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    s.async = true; s.defer = true;
    turnstileLoadPromise = new Promise((res) => {
      s.onload = () => res(true);
      s.onerror = () => res(false);
    });
    turnstileLoadPromise.then((ok) => { if (ok && window.turnstile) render(); else done(null); });
    document.head.appendChild(s);
  });
}

function handleAuthError(status) {
  if (status === 401) {
    localStorage.removeItem('jwt_token');
    window.location.href = ADMIN_URL;
    return true;
  }
  if (status === 403) {
    localStorage.removeItem(TURNSTILE_VERIFIED_KEY);
    turnstileToken = null;
    return false;
  }
  return false;
}

async function apiFetch(path, opts) {
  opts = opts || {};
  await ensureTurnstile();
  let res;
  try {
    res = await fetch(API_BASE + path, {
      method: opts.method || 'GET',
      headers: authHeaders(opts.headers),
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
  } catch (e) {
    const err = new Error(e && e.message ? e.message : 'Network error');
    err.status = 0;
    throw err;
  }
  let data = null;
  try { data = await res.json(); } catch (_) { data = null; }
  if (!res.ok) {
    /* skipAuthRedirect: some public fetches (history) 401 by design for
       visitors (the API only serves <= 24h without login); those callers
       handle the failure themselves instead of bouncing the whole page
       to /admin. */
    if (!opts.skipAuthRedirect && handleAuthError(res.status)) {
      const err = new Error('Unauthorized');
      err.status = res.status;
      throw err;
    }
    const err = new Error((data && (data.error || data.message)) || ('HTTP ' + res.status));
    err.status = res.status;
    err.code = data && data.code;
    throw err;
  }
  /* cache a fresh Turnstile verified credential when the server returns one */
  if (data && typeof data === 'object' && data.turnstile_verified) {
    localStorage.setItem(TURNSTILE_VERIFIED_KEY, data.turnstile_verified);
  }
  return data;
}

/* ---------------- public API wrappers ---------------- */
let serversCache = null;   /* GET /api/servers: home first entry only (plus one补 fetch on visibility restore) */
let serversPromise = null;
function getServers(force) {
  if (serversCache && !force) return Promise.resolve(serversCache);
  if (serversPromise && !force) return serversPromise;
  serversPromise = apiFetch('/api/servers')
    .then((d) => { serversCache = d || {}; serversPromise = null; return serversCache; })
    .catch((e) => { serversPromise = null; throw e; });
  return serversPromise;
}
function getServer(id) { return apiFetch('/api/server?id=' + encodeURIComponent(id)); }
function getHistory(id, hours) {
  /* History fetches must not bounce the whole page to /admin on a 401:
     the public API only serves <= 24h without login, so a 7d fetch by a
     visitor 401s — changeRange handles that gracefully instead. */
  return apiFetch('/api/history/all?id=' + encodeURIComponent(id) + '&hours=' + hours, { skipAuthRedirect: true })
    .then((d) => {
      if (Array.isArray(d)) return d;
      if (d && Array.isArray(d.data)) return d.data;
      return [];
    });
}
function saveThemeOptions(patch) {
  const jwt = localStorage.getItem('jwt_token');
  if (!jwt) return Promise.resolve(false); /* anonymous visitors keep theme choice in localStorage only */
  const current = (siteConfig && siteConfig.theme_options) || {};
  return apiFetch('/api/theme_options', { method: 'POST', body: { theme_options: Object.assign({}, current, patch) } })
    .then(() => true)
    .catch(() => false);
}

/* ---------------- live state ---------------- */
/* serversById: id -> merged server object (REST snapshot + WS incremental merge) */
const serversById = new Map();
let stats = null;
let sysConfig = null;
let currentRoute = { name: 'home', id: null };
let currentServer = null;      /* detail page server object */
let currentHistory = [];       /* detail page history rows (sorted by timestamp asc) */
let todayHistory = null;       /* 24h history rows, used for 今日流量/峰值速度; null when the range already covers >= 24h (then todayHistory === currentHistory) */
let rangeError = null;         /* transient note under the range buttons after a failed range switch (e.g. 7d needs login) */
let currentHours = 1; /* default range: 实时 (1h) */
let detailNotFound = false;

function upsertServer(patch) {
  if (!patch || !patch.id) return;
  const prev = serversById.get(patch.id) || {};
  serversById.set(patch.id, Object.assign({}, prev, patch));
}
function syncServersFromRest(list) {
  (list || []).forEach((s) => upsertServer(s));
}
function serverList() {
  const arr = Array.from(serversById.values());
  const order = new Map();
  (serversCache && serversCache.servers || []).forEach((s, i) => order.set(s.id, i));
  arr.sort((a, b) => {
    const oa = order.has(a.id) ? order.get(a.id) : 1e9;
    const ob = order.has(b.id) ? order.get(b.id) : 1e9;
    if (oa !== ob) return oa - ob;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
  return arr;
}

/* ---------------- render throttle (WS bursts -> at most one render per second) ---------------- */
let flushTimer = null;
let flushPending = false;
function scheduleFlush() {
  flushPending = true;
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    if (!flushPending) return;
    flushPending = false;
    renderLive();
  }, 1000);
}
function flushNow() {
  if (flushTimer) { clearTimeout(flushTimer); flushTimer = null; }
  flushPending = false;
  renderLive();
}

/* ---------------- WebSocket ---------------- */
let ws = null;
let wsMode = null;              /* 'home' | 'detail' */
let wsConnected = false;
let wsRetryCount = 0;
let wsRetryTimer = null;
const WS_MAX_RETRY = 100000; /* effectively unlimited: phones drop in/out of coverage, keep retrying */
const WS_MAX_DELAY = 30000;
let wsStartedAt = 0;
let wsTimeoutTimer = null;
let wsTimeoutAsked = false;
let wsStoppedByUser = false;

function setWsStatus(state) {
  const dot = $('#wsDot');
  const txt = $('#wsText');
  if (!dot || !txt) return;
  dot.className = 'ws-dot ' + (state === 'on' ? 'on' : state === 'off' ? 'off' : 'idle');
  txt.textContent = state === 'on' ? t('wsOn') : state === 'off' ? t('wsOff') : t('wsConnecting');
  dot.title = txt.textContent;
}

function wsUrl(subscribe) {
  const u = new URL(WS_BASE + '/api/ws');
  u.searchParams.set('subscribe', subscribe);
  if (!IS_SAME_ORIGIN) {
    const jwt = localStorage.getItem('jwt_token');
    if (jwt) u.searchParams.set('token', jwt);
  }
  return u.toString();
}

function connectWS(mode, ids) {
  closeWS(true);
  wsMode = mode;
  wsStoppedByUser = false;
  wsRetryCount = 0;
  openWS(ids);
}

function openWS(ids) {
  const subscribe = wsMode === 'detail' ? (currentRoute.id || '') : 'all';
  if (wsMode === 'detail' && !subscribe) return;
  setWsStatus('connecting');
  let socket;
  try {
    socket = new WebSocket(wsUrl(subscribe));
  } catch (_) {
    scheduleWsReconnect(ids);
    return;
  }
  ws = socket;
  wsStartedAt = Date.now();
  armWsTimeout();

  socket.onopen = () => {
    wsConnected = true;
    wsRetryCount = 0;
    setWsStatus('on');
    if (wsMode === 'home' && Array.isArray(ids)) {
      try { socket.send(JSON.stringify({ type: 'subscribe', scope: 'all', ids: ids })); } catch (_) {}
    }
  };
  socket.onmessage = (ev) => {
    let msg;
    try { msg = JSON.parse(ev.data); } catch (_) { return; }
    if (msg.type === 'ping') {
      try { socket.send(JSON.stringify({ type: 'pong', ts: Date.now() })); } catch (_) {}
      return;
    }
    if (msg.type !== 'batchUpdate' || !Array.isArray(msg.updates)) return;
    for (const u of msg.updates) {
      if (!u || !u.serverId || !Array.isArray(u.samples)) continue;
      for (const s of u.samples) {
        const patch = (s && (s.data || s.payload || s.metrics)) || {};
        if (!patch || typeof patch !== 'object') continue;
        patch.id = u.serverId;
        if (s.ts) patch.timestamp = s.ts;
        /* incremental merge: missing fields keep their old values */
        upsertServer(patch);
        if (currentRoute.name === 'detail' && u.serverId === currentRoute.id) {
          if (currentServer) Object.assign(currentServer, patch);
          appendLiveSample(patch, s.ts);
        }
      }
    }
    scheduleFlush();
  };
  socket.onclose = () => {
    wsConnected = false;
    if (ws === socket) ws = null;
    disarmWsTimeout();
    if (document.hidden || wsStoppedByUser || wsTimeoutAsked) { setWsStatus('off'); return; }
    setWsStatus('off');
    scheduleWsReconnect(ids);
  };
  socket.onerror = () => { /* onclose follows; reconnect is handled there */ };
}

function scheduleWsReconnect(ids) {
  if (wsRetryTimer || wsStoppedByUser || wsTimeoutAsked || document.hidden) return;
  if (wsRetryCount >= WS_MAX_RETRY) return; /* give up; user can reload */
  const delay = Math.min(1000 * Math.pow(2, wsRetryCount), WS_MAX_DELAY);
  wsRetryCount++;
  wsRetryTimer = setTimeout(() => {
    wsRetryTimer = null;
    if (wsStoppedByUser || wsTimeoutAsked || document.hidden) return;
    openWS(ids);
  }, delay);
}

function closeWS(silent) {
  if (wsRetryTimer) { clearTimeout(wsRetryTimer); wsRetryTimer = null; }
  disarmWsTimeout();
  if (ws) {
    try { ws.close(); } catch (_) {}
    ws = null;
  }
  wsConnected = false;
  if (!silent) setWsStatus('off');
}

/* frontend_ws_timeout_minutes: 0 = unlimited; positive = disconnect at limit and ask the user */
function armWsTimeout() {
  disarmWsTimeout();
  const mins = siteConfig && Number(siteConfig.frontend_ws_timeout_minutes);
  if (!mins || mins <= 0) return;
  wsTimeoutTimer = setTimeout(() => {
    wsTimeoutAsked = true;
    closeWS();
    setWsStatus('off');
    $('#wsTimeoutModal').hidden = false;
  }, mins * 60 * 1000);
}
function disarmWsTimeout() {
  if (wsTimeoutTimer) { clearTimeout(wsTimeoutTimer); wsTimeoutTimer = null; }
}

/* ---------------- visibility: hide -> close WS; show -> one REST補 + reconnect ---------------- */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    closeWS();
    setWsStatus('off');
    return;
  }
  refreshCurrentPage(true);
});
$('#wsResumeBtn').addEventListener('click', () => {
  $('#wsTimeoutModal').hidden = true;
  wsTimeoutAsked = false;
  wsRetryCount = 0;
  refreshCurrentPage(true);
});
$('#wsStopBtn').addEventListener('click', () => {
  $('#wsTimeoutModal').hidden = true;
  wsStoppedByUser = true;
});

/* footer live-status pill: tap to reconnect when the live link drops */
(function () {
  const pill = $('#wsText');
  if (!pill) return;
  const reconnect = () => {
    if (wsConnected) return;
    wsStoppedByUser = false;
    wsTimeoutAsked = false;
    wsRetryCount = 0;
    refreshCurrentPage(true);
  };
  pill.addEventListener('click', reconnect);
  const dot = $('#wsDot');
  if (dot) dot.addEventListener('click', reconnect);
})();

/* one REST refetch for the current page, then reconnect WS */
function refreshCurrentPage(isVisibilityRestore) {
  if (currentRoute.name === 'home') {
    getServers(true).then((d) => {
      syncServersFromRest(d.servers || []);
      stats = d.stats || null;
      sysConfig = d.sysConfig || sysConfig;
      renderTopStats();
      renderLive();
      if (!isVisibilityRestore || !document.hidden) {
        connectWS('home', (d.servers || []).map((s) => s.id));
      }
    }).catch(() => { setWsStatus('off'); });
  } else if (currentRoute.name === 'detail' && currentRoute.id) {
    loadDetail(currentRoute.id, true);
  }
}

/* keep the newest WS samples flowing into the detail chart without extra REST */
function appendLiveSample(patch, ts) {
  if (!currentHistory) return;
  const row = Object.assign({}, currentServer || {}, patch);
  row.timestamp = Number(ts) || Date.now();
  const last = currentHistory[currentHistory.length - 1];
  if (last && row.timestamp <= last.timestamp) return;
  currentHistory.push(row);
  const windowMs = currentHours * 3600 * 1000;
  const cutoff = Date.now() - windowMs;
  while (currentHistory.length > 2 && currentHistory[0].timestamp < cutoff) currentHistory.shift();
  /* keep enough rows for the current range (1 row/min); 30d is ~43200 rows.
     The old fixed 900 cap would truncate a 30d history to its last 15h. */
  const maxRows = Math.max(900, Math.ceil(currentHours * 60) + 60);
  if (currentHistory.length > maxRows) currentHistory.splice(0, currentHistory.length - maxRows);
  /* keep the 24h today-traffic history fresh too (it is a separate array
     only when the range is < 24h; otherwise it IS currentHistory). */
  if (todayHistory && todayHistory !== currentHistory) {
    todayHistory.push(row);
    const dayCutoff = Date.now() - 24 * 3600 * 1000;
    while (todayHistory.length > 2 && todayHistory[0].timestamp < dayCutoff) todayHistory.shift();
    if (todayHistory.length > 1500) todayHistory.splice(0, todayHistory.length - 1500);
  }
}

/* ---------------- router ---------------- */
let searchQuery = '';
let groupFilter = ''; /* server_group filter on home ('' = all groups) */

function route() {
  const hash = location.hash || '#/';
  const m = hash.match(/^#\/server\/([^/?#]+)/);
  closeWS(true);
  if (m) {
    $('#searchInput').hidden = true;
    loadDetail(decodeURIComponent(m[1]), false);
  } else if (hash.split('?')[0] === '#/traffic') {
    $('#searchInput').hidden = true;
    loadTraffic();
  } else {
    $('#searchInput').hidden = false;
    loadHome();
  }
}

/* ---------------- home ---------------- */
function renderTopStats() {
  const el = $('#topStats');
  if (!el) return;
  if (!stats) { el.textContent = ''; return; }
  const on = Number(stats.online) || 0;
  const total = Number(stats.total) || 0;
  el.innerHTML = lang === 'en'
    ? '<b class="num">' + on + '</b> online / ' + total + ' total'
    : '<b class="num">' + on + '</b> 在线 / 共 ' + total + ' 台';
}

function barClass(pct) { return pct >= 90 ? 'bad' : pct >= 75 ? 'warn' : ''; }

/* Online-nodes bar colour (Dario 2026-12-04: the 8/8 bar was red, looking
   like everything was offline). barClass() treats a high % as bad, which
   is right for usage (CPU/disk/traffic) but backwards for availability:
   100% online is good. Inverted scale: all online = green, most = amber,
   below 3/4 = red. */
function onlineBarClass(on, total) {
  if (!total) return '';
  const pct = on / total * 100;
  return pct >= 100 ? '' : pct >= 75 ? 'warn' : 'bad';
}

function homeLatencyHTML(s) {
  const cfg = siteConfig || {};
  const carriers = [
    { key: 'ct', name: cfg.custom_ct_name || '电信' },
    { key: 'cu', name: cfg.custom_cu_name || '联通' },
    { key: 'cm', name: cfg.custom_cm_name || '移动' },
  ];
  const cells = carriers.map((c) => {
    const lv = latVal(s['ping_' + c.key]);
    if (!lv.show) return '';
    const txt = lv.timeout ? t('timeout') : (Math.round(lv.value) + 'ms');
    const cls = lv.timeout ? 'bad' : (lv.value >= 200 ? 'bad' : lv.value >= 100 ? 'warn' : '');
    return '<div class="lat-cell"><span class="lat-name">' + esc(c.name) + '</span><b class="num ' + cls + '">' + esc(txt) + '</b></div>';
  }).filter(Boolean);
  if (!cells.length) return '';
  return '<div class="srv-lat"><div class="lat-label">' + t('latency3') + '</div><div class="lat-grid">' + cells.join('') + '</div></div>';
}

/* days from local-midnight today until the next monthly reset day.
   reset_day = day-of-month (1..31); clamps to the month's last day. */
function nextResetDays(resetDay) {
  const rd = Number(resetDay) || 0;
  if (rd < 1 || rd > 31) return null;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dim = (y, m) => new Date(y, m + 1, 0).getDate();
  let y = now.getFullYear(), m = now.getMonth();
  let cand = new Date(y, m, Math.min(rd, dim(y, m))).getTime();
  if (cand <= todayStart) {
    if (m === 11) { y += 1; m = 0; } else { m += 1; }
    cand = new Date(y, m, Math.min(rd, dim(y, m))).getTime();
  }
  return Math.round((cand - todayStart) / 86400000);
}

/* days until expire_date (local-midnight based); null when unset/unparseable.
   Negative = already expired. */
function expireDays(s) {
  const raw = s.expire_date;
  if (raw == null || raw === '') return null;
  let ms = Number(raw);
  if (!isFinite(ms) || ms <= 0) {
    ms = Date.parse(String(raw));
    if (!isFinite(ms)) return null;
  }
  if (ms < 1e12) ms *= 1000; /* seconds -> ms */
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.ceil((ms - todayStart) / 86400000);
}

/* traffic quota row: 已用 / 限额 + bar + 剩余 · Y天后重置 · 在线：Z天.
   Used follows traffic_calc_type (max = larger of up/down, else sum).
   Empty when there is no monthly data, no limit and no boot time. */
function trafficQuotaHTML(s) {
  const down = Number(s.net_rx_monthly) || 0;
  const up = Number(s.net_tx_monthly) || 0;
  const calc = String(s.traffic_calc_type || 'total').toLowerCase();
  const used = (calc === 'max') ? Math.max(down, up) : down + up;
  /* traffic_limit is stored in GB (upstream convention: the admin panel
     labels it "流量限制 (GB)" and the built-in frontend multiplies by
     1024^3 when displaying). Convert to bytes so fmtBytes/remaining and
     the progress bar are correct — without this, a 1000 GB limit showed
     as "1000 B" and remaining as "0 B". */
  const limit = (Number(s.traffic_limit) || 0) * 1024 * 1024 * 1024;
  const boot = Number(s.boot_time) || 0;
  if (!used && !limit && !boot) return '';
  const remaining = limit > 0 ? Math.max(0, limit - used) : null;
  const resetIn = nextResetDays(s.reset_day);
  const onlineDays = boot ? Math.max(0, Math.floor((Date.now() - boot) / 86400000)) : null;
  /* One row (Dario 2026-12-04): used/limit/remaining/reset/online all on a
     single line joined by ' · '. The old two-row layout (quota-line +
     quota-sub) wasted a row, most visibly on mobile. */
  const parts = [];
  parts.push(t('used') + ' ' + fmtBytes(used));
  parts.push(t('limit') + ' ' + (limit > 0 ? fmtBytes(limit) : '∞'));
  parts.push((lang === 'en' ? 'Remaining ' : '剩余 ') + (remaining != null ? fmtBytes(remaining) : '∞'));
  if (resetIn != null) parts.push(lang === 'en' ? 'Resets in ' + resetIn + ' days' : resetIn + '天后重置');
  if (onlineDays != null) parts.push(lang === 'en' ? 'Online: ' + onlineDays + 'd' : '在线：' + onlineDays + '天');
  let html = '<div class="srv-quota"><div class="quota-line">' + parts.join(' · ') + '</div>';
  if (limit > 0) {
    const pct = clamp(used / limit * 100, 0, 100);
    html += '<div class="bar"><i class="' + barClass(pct) + '" style="width:' + pct.toFixed(1) + '%"></i></div>';
  }
  html += '</div>';
  return html;
}

function serverRowHTML(s) {
  const on = isOnline(s);
  const cpuPct = clamp(Number(s.cpu) || 0, 0, 100);
  const memPct = (Number(s.ram_total) || 0) ? clamp((Number(s.ram_used) || 0) / Number(s.ram_total) * 100, 0, 100) : 0;
  const diskPct = (Number(s.disk_total) || 0) ? clamp((Number(s.disk_used) || 0) / Number(s.disk_total) * 100, 0, 100) : 0;
  const sub = [s.os, (s.cpu_cores ? s.cpu_cores + (lang === 'en' ? ' cores' : ' 核') : '')].filter(Boolean).join(' · ');
  const cpuSize = s.cpu_cores ? (s.cpu_cores + (lang === 'en' ? ' cores' : ' 核')) : '';
  const memSize = (Number(s.ram_total) || 0) ? (fmtMB(s.ram_used) + ' / ' + fmtMB(s.ram_total)) : '';
  const diskSize = (Number(s.disk_total) || 0) ? (fmtMB(s.disk_used) + ' / ' + fmtMB(s.disk_total)) : '';
  /* load as % of cores (Komari shows e.g. 111%); raw 1/5/15 values as sub */
  const loadParts = String(s.load_avg || '').split(/\s+/).filter(Boolean);
  const load1 = loadParts.length ? Number(loadParts[0]) : NaN;
  const cores = Number(s.cpu_cores) || 0;
  const loadPct = (isFinite(load1) && cores > 0) ? load1 / cores * 100 : null;
  const loadTxt = loadPct != null ? loadPct.toFixed(0) + '%' : (isFinite(load1) ? load1.toFixed(2) : '—');
  /* V4/V6 pills + group/tags pills (same rendering as the detail badges) */
  const ipBadges = ((Number(s.ip_v4) === 1) ? '<span class="tag-badge ip-badge">V4</span>' : '')
    + ((Number(s.ip_v6) === 1) ? '<span class="tag-badge ip-badge">V6</span>' : '');
  const tagPills = tagBadges(s).map((b) => '<span class="tag-badge">' + esc(b) + '</span>').join('');
  const badgesHTML = (ipBadges || tagPills) ? '<div class="srv-badges">' + ipBadges + tagPills + '</div>' : '';
  /* traffic row: 实时速率 | 累计流量 | 费用到期 */
  const monthlyDown = Number(s.net_rx_monthly) || 0;
  const monthlyUp = Number(s.net_tx_monthly) || 0;
  const expDays = expireDays(s);
  const expCell = expDays == null ? ''
    : '<div><div class="cell-label">' + t('expiresIn') + '</div><div class="cell-value num ' + (expDays < 0 ? 'bad' : 'good') + '">'
      + (expDays < 0 ? t('expired') : (lang === 'en' ? expDays + ' days left' : '余 ' + expDays + '天')) + '</div></div>';
  return '<div class="server-row" data-server="' + esc(s.id) + '" role="link" tabindex="0">'
    + '<div class="srv-head">'
    + '<span class="dot ' + (on ? 'on' : 'off') + '"></span>'
    + '<div class="srv-cell"><div class="srv-name">' + (flagHTML(s.region) ? '<span class="srv-flag">' + flagHTML(s.region) + '</span>' : '') + esc(s.name || s.id) + '</div>'
    + (sub ? '<div class="srv-sub">' + esc(sub) + '</div>' : '') + '</div>'
    + '<button type="button" class="traffic-btn" data-traffic="' + esc(s.id) + '" title="' + esc(t('trafficDialog')) + '" aria-label="' + esc(t('trafficDialog')) + '"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2.5 13.5v-5"/><path d="M6.5 13.5V3.5"/><path d="M10.5 13.5V7"/><path d="M14 13.5V5"/></svg></button>'
    + '<span class="srv-chev">›</span>'
    + '</div>'
    + badgesHTML
    + '<div class="srv-metrics">'
    + '<div class="mini"><div class="bar-label"><span>CPU</span><b class="num">' + cpuPct.toFixed(1) + '%</b></div>'
    + '<div class="bar"><i class="' + barClass(cpuPct) + '" style="width:' + cpuPct.toFixed(1) + '%"></i></div>'
    + (cpuSize ? '<div class="mini-sub num">' + esc(cpuSize) + '</div>' : '') + '</div>'
    + '<div class="mini"><div class="bar-label"><span>' + t('memory') + '</span><b class="num">' + memPct.toFixed(1) + '%</b></div>'
    + '<div class="bar"><i class="' + barClass(memPct) + '" style="width:' + memPct.toFixed(1) + '%"></i></div>'
    + (memSize ? '<div class="mini-sub num">' + esc(memSize) + '</div>' : '') + '</div>'
    + '<div class="mini"><div class="bar-label"><span>' + t('disk') + '</span><b class="num">' + diskPct.toFixed(1) + '%</b></div>'
    + '<div class="bar"><i class="' + barClass(diskPct) + '" style="width:' + diskPct.toFixed(1) + '%"></i></div>'
    + (diskSize ? '<div class="mini-sub num">' + esc(diskSize) + '</div>' : '') + '</div>'
    + '<div class="mini"><div class="bar-label"><span>' + t('load') + '</span><b class="num">' + loadTxt + '</b></div>'
    + '<div class="bar"><i class="' + barClass(loadPct || 0) + '" style="width:' + clamp(loadPct || 0, 0, 100).toFixed(1) + '%"></i></div>'
    + (s.load_avg ? '<div class="mini-sub num">' + esc(s.load_avg) + '</div>' : '') + '</div>'
    + '<div class="mini mini-net"><div class="srv-traffic">'
    + '<div><div class="cell-label">' + t('rateNow') + '</div><div class="cell-value num"><span class="down">↓ ' + fmtSpeed(s.net_in_speed) + '</span><br><span class="up">↑ ' + fmtSpeed(s.net_out_speed) + '</span></div></div>'
    + '<div><div class="cell-label">' + t('totalTraffic') + '</div><div class="cell-value num">↓ ' + fmtBytes(monthlyDown) + '<br>↑ ' + fmtBytes(monthlyUp) + '</div></div>'
    + expCell
    + '</div></div>'
    + '</div>'
    + trafficQuotaHTML(s)
    + homeLatencyHTML(s)
    + '</div>';
}

/* monthly price sum (¥ only): billing_cycle month = full price,
   year = price/12, anything else = skipped. */
function sumMonthlyPrice(list) {
  let total = 0, hasOther = false;
  (list || []).forEach((s) => {
    const p = Number(s.price);
    if (!isFinite(p) || p <= 0) return;
    const cur = String(s.currency || '¥').trim();
    if (cur && cur !== '¥') { hasOther = true; return; }
    const cycle = String(s.billing_cycle || 'month').toLowerCase();
    if (cycle === 'year') total += p / 12;
    else if (cycle === 'month' || cycle === '') total += p;
  });
  return { total: total, hasOther: hasOther };
}

/* load word from the average CPU of online servers */
function loadWord(list) {
  const on = (list || []).filter(isOnline);
  if (!on.length) return t('idle');
  const avg = on.reduce((a, s) => a + (Number(s.cpu) || 0), 0) / on.length;
  return avg < 10 ? t('idle') : avg < 50 ? t('lightLoad') : t('heavyLoad');
}

/* 4 summary cards (Komari home top): online nodes / live bandwidth /
   total traffic / assets. Reuses .metric-grid (4 cols, 2 on mobile). */
function summaryHTML(list) {
  const all = list || [];
  const on = all.filter(isOnline);
  const inSum = on.reduce((a, s) => a + (Number(s.net_in_speed) || 0), 0);
  const outSum = on.reduce((a, s) => a + (Number(s.net_out_speed) || 0), 0);
  const mDown = all.reduce((a, s) => a + (Number(s.net_rx_monthly) || 0), 0);
  const mUp = all.reduce((a, s) => a + (Number(s.net_tx_monthly) || 0), 0);
  const price = sumMonthlyPrice(all);
  return '<div class="metric-grid">'
    + metricHTML(t('onlineNodes'), on.length + ' / ' + all.length, '', all.length ? clamp(on.length / all.length * 100, 0, 100) : undefined, onlineBarClass(on.length, all.length))
    + metricHTML(t('liveBandwidth'), fmtSpeed(inSum + outSum), '↑ ' + fmtSpeed(outSum) + ' · ↓ ' + fmtSpeed(inSum) + ' · ' + loadWord(all), undefined)
    + metricHTML(t('totalTraffic'), fmtBytes(mDown + mUp), '↑ ' + fmtBytes(mUp) + ' · ↓ ' + fmtBytes(mDown) + ' · ' + t('tierStandard') + ' · <a href="#/traffic" style="white-space:nowrap">' + t('openTrafficStats') + '</a>', undefined)
    + metricHTML(t('assets'), '¥ ' + price.total.toFixed(2), (price.hasOther ? t('onlyYen') + ' · ' : '') + t('fxRealtime') + ' · ' + t('tierEntry'), undefined)
    + '</div>';
}

function groupOf(s) {
  const g = String(s.server_group || '').trim();
  return g || t('ungrouped');
}
function groupCounts(all) {
  const order = [], counts = new Map();
  (all || []).forEach((s) => {
    const g = groupOf(s);
    if (!counts.has(g)) { counts.set(g, 0); order.push(g); }
    counts.set(g, counts.get(g) + 1);
  });
  return order.map((g) => ({ name: g, count: counts.get(g) }));
}
function groupPillsHTML(all) {
  const groups = groupCounts(all);
  let html = '<div class="range-row">';
  html += '<button type="button" class="range-btn' + (groupFilter === '' ? ' active' : '') + '" data-group="">' + esc(t('all')) + ' ' + all.length + '</button>';
  groups.forEach((g) => {
    html += '<button type="button" class="range-btn' + (groupFilter === g.name ? ' active' : '') + '" data-group="' + esc(g.name) + '">' + esc(g.name) + ' ' + g.count + '</button>';
  });
  return html + '</div>';
}

const MY_SITES = [
  { name: '轻阅博客', url: 'https://blog.qingyue.de' },
  { name: '轻图床', url: 'https://img.owo.name' },
  { name: '临时邮箱', url: 'https://mail.akali.cc.cd' },
  { name: '轻解析', url: 'https://parse.kcdn.us.ci' },
  { name: '弹幕接口', url: 'https://danmu.cdnapi.us.ci' },
];
function sitesHTML() {
  return '<div class="sites"><h3>' + t('mySites') + '</h3><div class="site-links">'
    + MY_SITES.map((x) => '<a class="site-link" href="' + x.url + '" target="_blank" rel="noopener">' + esc(x.name) + '</a>').join('')
    + '</div></div>';
}

function renderHomeView() {
  const view = $('#view');
  const all = serverList();
  const q = searchQuery.trim().toLowerCase();
  const list = all.filter((s) =>
    (!groupFilter || groupOf(s) === groupFilter)
    && (!q || String(s.name || '').toLowerCase().includes(q)));
  const total = stats ? Number(stats.total) || 0 : all.length;
  const on = stats ? Number(stats.online) || 0 : all.filter(isOnline).length;
  let html = '<div class="page-head"><span class="page-title">' + t('servers') + '</span>'
    + '<span class="page-stats"><b class="num">' + on + '</b> ' + (lang === 'en' ? 'online / ' + total + ' total' : '在线 / 共 ' + total + ' 台') + '</span></div>';
  if (!serversCache) {
    html += '<div class="loading">' + t('loading') + '</div>';
  } else if (all.length === 0) {
    html += '<div class="empty"><h2>' + t('noServers') + '</h2><p>' + t('noServersDesc') + '</p></div>';
  } else {
    html += summaryHTML(all);
    html += groupPillsHTML(all);
    if (list.length === 0) {
      html += '<div class="empty"><h2>' + (lang === 'en' ? 'No matches' : '没有匹配的服务器') + '</h2><p>' + esc(searchQuery) + '</p></div>';
    } else {
      html += '<div class="server-list" id="serverList">' + list.map(serverRowHTML).join('') + '</div>';
    }
    html += sitesHTML();
  }
  view.innerHTML = html;
}

async function loadHome() {
  currentRoute = { name: 'home', id: null };
  currentServer = null;
  if (!serversCache) {
    $('#view').innerHTML = '<div class="loading">' + t('loading') + '</div>';
  }
  try {
    const d = await getServers();
    syncServersFromRest(d.servers || []);
    stats = d.stats || null;
    sysConfig = d.sysConfig || sysConfig;
    renderTopStats();
    renderHomeView();
    connectWS('home', (d.servers || []).map((s) => s.id));
  } catch (e) {
    if (e && e.status === 401) return; /* apiFetch already redirected to /admin */
    $('#view').innerHTML = '<div class="error-box"><h2>' + t('loadFailed') + '</h2><p>'
      + esc(e && e.message ? e.message : '') + '</p><p><a href="#/">' + t('retry') + '</a></p></div>';
    setWsStatus('off');
  }
}

/* ---------------- home: today-traffic dialog + traffic page ---------------- */
/* 24h history cache per server (dialog + traffic page). null = fetch failed. */
const serverHistCache = new Map();
async function getHistoryCached(id) {
  if (serverHistCache.has(id)) return serverHistCache.get(id);
  let rows = null;
  try {
    const d = await getHistory(id, 24);
    rows = (d || []).slice().sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0));
  } catch (_) { rows = null; }
  serverHistCache.set(id, rows);
  return rows;
}

async function openTrafficDialog(id) {
  const s = serversById.get(id);
  if (!s) return;
  const modal = $('#trafficModal');
  const title = $('#trafficModalTitle');
  const body = $('#trafficModalBody');
  if (title) title.textContent = (s.name || s.id) + ' · ' + t('trafficDialog');
  modal.hidden = false;
  body.innerHTML = '<div class="loading">' + t('loading') + '</div>';
  let rows = null;
  try { rows = await getHistoryCached(id); } catch (_) { rows = null; }
  if (!rows) {
    body.innerHTML = '<div class="error-box"><h2>' + t('loadFailed') + '</h2><p>' + t('retry') + '</p></div>';
    return;
  }
  const today = todayTraffic(s, rows);
  const peak = peakSpeedFromRows(rows);
  let html = '';
  if (today) {
    const sinceTxt = today.since
      ? ' <span class="info-note">' + (lang === 'en' ? '(since ' + fmtClock(today.since) + ')' : '（自 ' + fmtClock(today.since) + ' 起）') + '</span>'
      : '';
    html += infoRowHTML(t('todayTraffic'), '↓ ' + fmtBytes(today.down) + ' · ↑ ' + fmtBytes(today.up) + sinceTxt);
  } else {
    html += infoRowHTML(t('todayTraffic'), '—');
  }
  /* Split down/up onto two lines: the modal is only 380px wide and the
     combined single line overflows (.info-value is nowrap + ellipsis),
     truncating the up-peak time to e.g. "(03:…". */
  const peakTxt = (peak.in || peak.out)
    ? '↓ ' + (peak.in ? fmtSpeed(peak.in.v) + '（' + fmtClock(peak.in.t) + '）' : '—')
      + '<br>↑ ' + (peak.out ? fmtSpeed(peak.out.v) + '（' + fmtClock(peak.out.t) + '）' : '—')
    : '—';
  html += infoRowHTML(t('peakSpeed'), peakTxt);
  html += '<p class="info-note" style="margin-top:10px">' + t('samplingNote') + '</p>';
  body.innerHTML = html;
}

let trafficFilter = '';
let trafficData = []; /* [{s, today, peak}] */
let trafficUpdatedAt = 0;

async function loadTraffic() {
  currentRoute = { name: 'traffic', id: null };
  trafficFilter = '';
  if (!serversCache) {
    $('#view').innerHTML = '<div class="loading">' + t('loading') + '</div>';
  }
  try {
    const d = await getServers();
    syncServersFromRest(d.servers || []);
    stats = d.stats || null;
    sysConfig = d.sysConfig || sysConfig;
    renderTopStats();
    const list = serverList();
    /* One 24h history fetch per server, in parallel; a failed fetch leaves
       that server's today/peak as null ('—' in the table). */
    const results = await Promise.all(list.map(async (s) => {
      const rows = await getHistoryCached(s.id);
      return {
        s: s,
        today: rows ? todayTraffic(s, rows) : null,
        peak: rows ? peakSpeedFromRows(rows) : { in: null, out: null },
      };
    }));
    trafficData = results;
    trafficUpdatedAt = Date.now();
    renderTrafficView();
  } catch (e) {
    if (e && e.status === 401) return; /* apiFetch already redirected to /admin */
    $('#view').innerHTML = '<div class="error-box"><h2>' + t('loadFailed') + '</h2><p>'
      + esc(e && e.message ? e.message : '') + '</p><p><a href="#/traffic">' + t('retry') + '</a></p></div>';
    setWsStatus('off');
  }
}

function renderTrafficView() {
  const view = $('#view');
  const all = trafficData.slice();
  const list = trafficFilter ? all.filter((x) => x.s.id === trafficFilter) : all;
  list.sort((a, b) => {
    const ta = a.today ? a.today.down + a.today.up : -1;
    const tb = b.today ? b.today.down + b.today.up : -1;
    return tb - ta;
  });
  const totalToday = all.reduce((sum, x) => sum + (x.today ? x.today.down + x.today.up : 0), 0);
  let peakIn = null, peakOut = null;
  all.forEach((x) => {
    if (x.peak.in && (!peakIn || x.peak.in.v > peakIn.v)) peakIn = x.peak.in;
    if (x.peak.out && (!peakOut || x.peak.out.v > peakOut.v)) peakOut = x.peak.out;
  });
  let html = '<a class="back-link" href="#/">' + t('back') + '</a>'
    + '<div class="page-head"><span class="page-title">' + t('trafficStats') + '</span>'
    + '<span class="page-stats">' + (lang === 'en' ? 'Updated ' : '数据更新时间 ') + fmtDateTime(trafficUpdatedAt) + '</span></div>';
  html += '<div class="metric-grid">'
    + metricHTML(t('todayTraffic'), fmtBytes(totalToday), '', undefined)
    + metricHTML(t('peakSpeed') + ' ↑', peakOut ? fmtSpeed(peakOut.v) : '—', peakOut ? fmtClock(peakOut.t) : '', undefined)
    + metricHTML(t('peakSpeed') + ' ↓', peakIn ? fmtSpeed(peakIn.v) : '—', peakIn ? fmtClock(peakIn.t) : '', undefined)
    + '</div>';
  html += '<div class="range-row"><select id="trafficServerFilter" class="server-switch" aria-label="' + esc(t('servers')) + '">'
    + '<option value="">' + esc(t('all')) + '</option>'
    + serverList().map((s) => '<option value="' + esc(s.id) + '"' + (trafficFilter === s.id ? ' selected' : '') + '>' + esc(s.name || s.id) + '</option>').join('')
    + '</select></div>';
  if (!list.length) {
    html += '<div class="empty"><h2>' + t('noServers') + '</h2><p>' + t('noServersDesc') + '</p></div>';
  } else {
    html += '<div class="chart-card"><table class="net-table"><thead><tr><th>' + t('node') + '</th><th class="num">' + t('todayTraffic') + '</th><th class="num">' + t('up') + '</th><th class="num">' + t('down') + '</th><th class="num">' + t('peakSpeed') + ' ↑</th><th class="num">' + t('peakSpeed') + ' ↓</th></tr></thead><tbody>'
      + list.map((x) => {
        const s = x.s;
        const todayTxt = x.today ? fmtBytes(x.today.down + x.today.up) : '—';
        const upTxt = x.today ? fmtBytes(x.today.up) : '—';
        const downTxt = x.today ? fmtBytes(x.today.down) : '—';
        const pOut = x.peak.out ? fmtSpeed(x.peak.out.v) + '（' + fmtClock(x.peak.out.t) + '）' : '—';
        const pIn = x.peak.in ? fmtSpeed(x.peak.in.v) + '（' + fmtClock(x.peak.in.t) + '）' : '—';
        return '<tr data-server="' + esc(s.id) + '"><td>' + (flagHTML(s.region) ? '<span class="srv-flag">' + flagHTML(s.region) + '</span>' : '') + esc(s.name || s.id) + '</td>'
          + '<td class="num">' + todayTxt + '</td><td class="num">' + upTxt + '</td><td class="num">' + downTxt + '</td>'
          + '<td class="num">' + pOut + '</td><td class="num">' + pIn + '</td></tr>';
      }).join('')
      + '</tbody></table></div>';
  }
  view.innerHTML = html;
}

/* ---------------- detail ---------------- */
/* time ranges: 实时 (1h, default), 4h, 1d, 7d, 30d.
   30d pulls up to ~43200 history rows (1/min); drawDetailCharts downsamples
   before drawing so no line exceeds ~600 points. */
/* Time ranges for the detail charts. 30d is NOT listed: the Worker rejects
   hours=720 as an invalid parameter (400) for everyone. 7d (168h) is valid
   but needs an admin login — a visitor's 7d fetch 401s, and changeRange
   handles that by reverting + showing a note instead of redirecting. */
const RANGES = [
  { label: '实时', en: 'Live', hours: 1 },
  { label: '4小时', en: '4h', hours: 4 },
  { label: '1天', en: '24h', hours: 24 },
  { label: '7天', en: '7d', hours: 168 },
];
function rangeLabel(r) { return lang === 'en' ? r.en : r.label; }

/* detail chart view: 'load' (6 charts) | 'ping' (ping latency chart) */
let detailView = 'load';
function changeView(v) {
  if (v !== 'load' && v !== 'ping') return;
  if (v === detailView) return;
  detailView = v;
  if (currentRoute.name === 'detail' && currentServer) renderDetailView();
}

async function loadDetail(id, isRestore) {
  const token = id;
  currentRoute = { name: 'detail', id: token };
  detailNotFound = false;
  rangeError = null;
  if (!isRestore) {
    $('#view').innerHTML = '<div class="loading">' + t('loading') + '</div>';
  }
  try {
    /* When the range is < 24h, also fetch a 24h history so 今日流量/峰值速度
       cover the full day (the range history alone only spans e.g. 1h). */
    const needToday = currentHours < 24;
    const [srv, hist, hist24] = await Promise.all([
      getServer(token),
      getHistory(token, currentHours),
      needToday ? getHistory(token, 24) : Promise.resolve(null),
    ]);
    if (currentRoute.name !== 'detail' || currentRoute.id !== token) return; /* user navigated away */
    currentServer = srv || {};
    upsertServer(currentServer);
    currentHistory = (hist || []).slice().sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0));
    todayHistory = needToday
      ? ((hist24 || []).slice().sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0)))
      : currentHistory;
    renderDetailView();
    connectWS('detail');
    /* populate the server switcher with all servers (non-blocking);
       re-render once when the list arrives so the <select> fills in. */
    if (!serversCache) {
      getServers().then((d) => {
        syncServersFromRest(d.servers || []);
        if (currentRoute.name === 'detail' && currentRoute.id === token) renderDetailView();
      }).catch(() => {});
    }
  } catch (e) {
    if (currentRoute.name !== 'detail' || currentRoute.id !== token) return;
    if (e && e.status === 401) return;
    if (e && e.status === 404) {
      detailNotFound = true;
      currentServer = null;
      renderDetailView();
      return;
    }
    $('#view').innerHTML = '<div class="error-box"><h2>' + t('loadFailed') + '</h2><p>'
      + esc(e && e.message ? e.message : '') + '</p><p><a href="#/server/' + encodeURIComponent(token) + '">' + t('retry') + '</a></p></div>';
    setWsStatus('off');
  }
}

async function changeRange(hours) {
  if (!currentRoute.id) return;
  if (hours === currentHours) {
    /* Clicking the already-active range: just clear a stale error note
       (v9.3: the 7d note stuck because this early-return skipped the clear). */
    if (rangeError) { rangeError = null; renderDetailView(); }
    return;
  }
  const prevHours = currentHours;
  currentHours = hours;
  rangeError = null;
  try {
    const needToday = hours < 24;
    const [hist, hist24] = await Promise.all([
      getHistory(currentRoute.id, hours),
      needToday ? getHistory(currentRoute.id, 24) : Promise.resolve(null),
    ]);
    if (currentRoute.name !== 'detail') return;
    currentHistory = (hist || []).slice().sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0));
    todayHistory = needToday
      ? ((hist24 || []).slice().sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0)))
      : currentHistory;
    renderDetailView();
  } catch (e) {
    /* keep the old chart; a 401 means the range needs an admin login
       (public API serves <= 24h). Revert the button highlight and note it. */
    currentHours = prevHours;
    if (e && e.status === 401) {
      rangeError = (lang === 'en')
        ? 'Viewing this range requires an admin login'
        : '查看该范围需要登录管理后台';
    }
    if (currentRoute.name === 'detail') renderDetailView();
  }
}

function metricHTML(label, value, sub, barPct, barCls) {
  return '<div class="metric"><div class="m-label">' + label + '</div>'
    + '<div class="m-value num">' + value + '</div>'
    + (sub ? '<div class="m-sub">' + sub + '</div>' : '')
    + (typeof barPct === 'number'
      ? '<div class="bar m-bar"><i class="' + (barCls !== undefined ? barCls : barClass(barPct)) + '" style="width:' + clamp(barPct, 0, 100).toFixed(1) + '%"></i></div>'
      : '')
    + '</div>';
}

function gpuList(s) {
  let g = s.gpu_info;
  if (typeof g === 'string') { try { g = JSON.parse(g); } catch (_) { g = []; } }
  if (!Array.isArray(g)) return [];
  return g.filter((x) => x && (x.name || x.info != null));
}

function hasDiskIo(s) {
  const d = s.disk;
  if (!d || typeof d !== 'object') return false;
  return ['read_bps', 'write_bps', 'read_iops', 'write_iops', 'await_ms', 'util'].some((k) => Number(d[k]) > 0);
}

function fmtClockSec(ts) {
  const d = new Date(Number(ts) || 0);
  const p = (n) => String(n).padStart(2, '0');
  return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}

/* group + tags as badge texts (non-empty only) */
function tagBadges(s) {
  const badges = [];
  const g = String(s.server_group || '').trim();
  if (g) badges.push(g);
  String(s.tags || '').split(',').forEach((x) => { const v = x.trim(); if (v) badges.push(v); });
  return badges;
}

/* compact label:value info row (system info / network detail cards) */
function infoRowHTML(label, value) {
  return '<div class="info-row"><span class="info-label">' + label + '</span><span class="info-value num">' + value + '</span></div>';
}

/* Today traffic from cumulative net_rx/net_tx in history rows.
   Baseline = first row at/after local-midnight. If history does not reach
   back to midnight (earliest row is after 00:00), use the earliest row as
   the baseline and note "since HH:MM" (the figure only covers from then). */
/* Rows for the "today" metrics (今日流量 / 峰值速度): prefer the 24h
   history (covers back to midnight) so the values are the full day's,
   not just the current range's (e.g. 实时 = 1h). Falls back to the range
   history when the range already covers >= 24h or the 24h fetch failed. */
function todayRows() {
  const src = (todayHistory && todayHistory.length) ? todayHistory : currentHistory;
  return (src || []).slice().sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0));
}

/* ---- Today's traffic: cumulative counters + a local midnight baseline ----
   The history API does NOT store cumulative net_rx/net_tx (only instantaneous
   speeds), and integrating those speeds overcounts bursty traffic ~3x
   (verified: 2.42 GB integrated vs 740 MB from the agent's own monthly
   counter for the same period). So today's traffic is computed from the
   server's cumulative counters (net_rx/net_tx — accurate kernel counters):
   today = current cumulative - baseline cumulative at local midnight.
   The baseline lives in localStorage (per server, per day) so it survives
   reloads. On the first view of a day the baseline is set then; if the agent
   itself started today (history begins today) the monthly counter equals
   today's traffic, so the baseline is backfilled from it (today = monthly)
   instead of counting from first view. Returns {down, up, since}; since is
   the baseline time when coverage starts after midnight (else null). */
function todayKey(srvId) {
  const d = new Date();
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
  return 'cfsm_today_base_' + (srvId || '') + '_' + y + '-' + m + '-' + dd;
}
function readTodayBaseline(srvId) {
  try {
    const raw = localStorage.getItem(todayKey(srvId));
    if (!raw) return null;
    const b = JSON.parse(raw);
    if (!b || typeof b.rx !== 'number' || typeof b.tx !== 'number') return null;
    return b;
  } catch (_) { return null; }
}
function writeTodayBaseline(srvId, b) {
  try { localStorage.setItem(todayKey(srvId), JSON.stringify(b)); } catch (_) {}
}
function ensureTodayBaseline(srv, rows) {
  if (!srv || !srv.id) return null;
  let b = readTodayBaseline(srv.id);
  if (b) return b;
  const curRx = Number(srv.net_rx), curTx = Number(srv.net_tx);
  if (!isFinite(curRx) || !isFinite(curTx)) return null;
  const nowMs = Date.now();
  const d = new Date(nowMs);
  const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  /* Did the agent start today? If the earliest history row is after
     midnight, the agent (and its monthly counter) began today, so the
     monthly total IS today's traffic — backfill the baseline from it.
     Callers may pass that server's own rows (home dialog / traffic page);
     otherwise the detail page's today rows are used. */
  const histRows = rows || todayRows();
  let agentStartedToday = false;
  if (histRows.length) {
    let earliest = Infinity;
    for (const r of histRows) { const t = Number(r.timestamp) || Infinity; if (t < earliest) earliest = t; }
    agentStartedToday = isFinite(earliest) && earliest >= midnight;
  }
  if (agentStartedToday) {
    const mRx = Number(srv.net_rx_monthly), mTx = Number(srv.net_tx_monthly);
    if (isFinite(mRx) && isFinite(mTx) && mRx >= 0 && mTx >= 0 && mRx <= curRx && mTx <= curTx) {
      b = { rx: curRx - mRx, tx: curTx - mTx, setAt: midnight, backfilled: true };
      writeTodayBaseline(srv.id, b);
      return b;
    }
  }
  /* Otherwise count from first view today (honest "since HH:MM" note). */
  b = { rx: curRx, tx: curTx, setAt: nowMs, backfilled: false };
  writeTodayBaseline(srv.id, b);
  return b;
}
function todayTraffic(srv, rows) {
  const s = srv || currentServer;
  if (!s || typeof s.net_rx !== 'number' || typeof s.net_tx !== 'number') return null;
  const b = ensureTodayBaseline(s, rows);
  if (!b) return null;
  const curRx = Number(s.net_rx), curTx = Number(s.net_tx);
  /* Counters can reset (agent restart): if current is below the baseline,
     the baseline is stale — reset it to now and count from here. */
  if (curRx < b.rx || curTx < b.tx) {
    const nb = { rx: curRx, tx: curTx, setAt: Date.now(), backfilled: false };
    writeTodayBaseline(s.id, nb);
    return { down: 0, up: 0, since: nb.setAt };
  }
  const d = new Date();
  const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return {
    down: Math.max(0, Math.round(curRx - b.rx)),
    up: Math.max(0, Math.round(curTx - b.tx)),
    since: (b.backfilled || (b.setAt || 0) <= midnight) ? null : b.setAt,
  };
}

/* Peak in/out speed for TODAY, from the 24h history speeds (a max, so
   sparse sampling is fine here — unlike integrating speeds for a total).
   peakSpeed() uses the detail page's today rows; callers with their own
   rows (home dialog / traffic page) use peakSpeedFromRows(rows). */
function peakSpeedFromRows(rows) {
  let inPeak = null, outPeak = null;
  for (const r of rows || []) {
    if (typeof r.net_in_speed === 'number') {
      const v = Math.max(0, Number(r.net_in_speed));
      if (!inPeak || v > inPeak.v) inPeak = { v: v, t: Number(r.timestamp) };
    }
    if (typeof r.net_out_speed === 'number') {
      const v = Math.max(0, Number(r.net_out_speed));
      if (!outPeak || v > outPeak.v) outPeak = { v: v, t: Number(r.timestamp) };
    }
  }
  return { in: inPeak, out: outPeak };
}
function peakSpeed() {
  return peakSpeedFromRows(todayRows());
}

/* Downsample sorted rows to at most maxPts, keeping the last row (so the
   line always reaches "now"). Used before drawing; 30d is ~43200 rows. */
function downsampleRows(rows, maxPts) {
  if (!rows || rows.length <= maxPts) return rows || [];
  const step = Math.ceil(rows.length / maxPts);
  const out = [];
  for (let i = 0; i < rows.length; i += step) out.push(rows[i]);
  const last = rows[rows.length - 1];
  if (out[out.length - 1] !== last) out.push(last);
  return out;
}

/* Ping chart lines: the server's own 3-net latency + BGP + custom nodes.
   Line colors reuse the theme palette where possible; each line needs its own. */
const PING_COLORS = ['#2f7d4f', '#7a9cc6', '#b7791f', '#8e6cc8', '#2a9d8f', '#c0392b', '#e67e22', '#7f8c8d'];
function pingTargets() {
  const cfg = siteConfig || {};
  const list = [
    { key: 'ct', name: cfg.custom_ct_name || '电信' },
    { key: 'cu', name: cfg.custom_cu_name || '联通' },
    { key: 'cm', name: cfg.custom_cm_name || '移动' },
    { key: 'bd', name: cfg.custom_bd_name || 'BGP' },
  ];
  [1, 2, 3, 4].forEach((n) => list.push({ key: 'node_' + n, name: cfg['node_' + n + '_name'] || ('Node ' + n) }));
  return list.map((tg, i) => Object.assign({ color: PING_COLORS[i % PING_COLORS.length] }, tg));
}
/* Ping series with data only: {key, name, color, points, latestLoss}.
   latestLoss: number (%), 'timeout', or undefined (no loss data). */
function getPingSeries() {
  const rows = (currentHistory || []).slice().sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0));
  const sampled = downsampleRows(rows, 600);
  return pingTargets().map((tg) => {
    const pts = sampled.filter((r) => typeof r['ping_' + tg.key] === 'number')
      .map((r) => ({ t: Number(r.timestamp), v: Number(r['ping_' + tg.key]) }));
    let latestLoss;
    for (let i = rows.length - 1; i >= 0; i--) {
      const lv = rows[i]['loss_' + tg.key];
      if (typeof lv === 'number') { latestLoss = lv; break; }
      if (lv === null) { latestLoss = 'timeout'; break; }
    }
    return { key: tg.key, name: tg.name, color: tg.color, points: pts, latestLoss: latestLoss };
  }).filter((s) => s.points.length > 0);
}

function renderDetailView() {
  const view = $('#view');
  if (detailNotFound || !currentServer) {
    view.innerHTML = '<a class="back-link" href="#/">' + t('back') + '</a>'
      + '<div class="error-box"><h2>' + t('notFound') + '</h2><p>' + t('notFoundDesc') + '</p></div>';
    return;
  }
  const s = currentServer;
  const on = isOnline(s);
  const cpuPct = clamp(Number(s.cpu) || 0, 0, 100);
  const memPct = (Number(s.ram_total) || 0) ? clamp((Number(s.ram_used) || 0) / Number(s.ram_total) * 100, 0, 100) : 0;
  const swapPct = (Number(s.swap_total) || 0) ? clamp((Number(s.swap_used) || 0) / Number(s.swap_total) * 100, 0, 100) : 0;
  const diskPct = (Number(s.disk_total) || 0) ? clamp((Number(s.disk_used) || 0) / Number(s.disk_total) * 100, 0, 100) : 0;
  const gpus = gpuList(s);
  const badges = tagBadges(s);
  const badgeHTML = badges.map((b) => '<span class="tag-badge">' + esc(b) + '</span>').join('');
  const switchOpts = serverList().map((sv) =>
    '<option value="' + esc(sv.id) + '"' + (sv.id === s.id ? ' selected' : '') + '>' + esc(sv.name || sv.id) + '</option>'
  ).join('');
  const switchHTML = '<span class="detail-switch"><span class="switch-label">' + t('switchServer') + '</span>'
    + '<select id="serverSwitch" class="server-switch" aria-label="' + esc(t('switchServer')) + '">' + switchOpts + '</select></span>';

  let html = '<a class="back-link" href="#/">' + t('back') + '</a>'
    + '<div class="detail-head"><h1>' + (flagHTML(s.region) ? '<span class="srv-flag">' + flagHTML(s.region) + '</span>' : '') + esc(s.name || s.id) + (badgeHTML ? ' ' + badgeHTML : '') + '</h1>'
    + '<span class="status-text ' + (on ? 'on' : 'off') + '">● ' + (on ? t('online') : t('offline')) + '</span>'
    + switchHTML + '</div>'
    + '<p class="sub">' + esc([s.os, s.arch].filter(Boolean).join(' · '))
    + (s.cpu_info ? ' · ' + esc(s.cpu_info) : '') + (s.cpu_cores ? ' · ' + s.cpu_cores + (lang === 'en' ? ' cores' : ' 核') : '') + '</p>';

  html += '<div class="metric-grid">'
    + metricHTML('CPU', cpuPct.toFixed(1) + '%', s.cpu_cores ? s.cpu_cores + (lang === 'en' ? ' cores' : ' 核') : '', cpuPct)
    + metricHTML(t('memory'), fmtMB(s.ram_used) + ' / ' + fmtMB(s.ram_total), memPct.toFixed(1) + '%', memPct)
    + metricHTML(t('swap'), fmtMB(s.swap_used) + ' / ' + fmtMB(s.swap_total), (Number(s.swap_total) || 0) ? swapPct.toFixed(1) + '%' : '—', (Number(s.swap_total) || 0) ? swapPct : undefined)
    + metricHTML(t('disk'), fmtMB(s.disk_used) + ' / ' + fmtMB(s.disk_total), diskPct.toFixed(1) + '%', diskPct)
    + metricHTML(t('network'), '↓ ' + fmtSpeed(s.net_in_speed) + '<br>↑ ' + fmtSpeed(s.net_out_speed), t('totalTraffic') + ' ↓ ' + fmtBytes(s.net_rx_monthly || s.net_rx) + ' ↑ ' + fmtBytes(s.net_tx_monthly || s.net_tx))
    + metricHTML(t('load'), esc(s.load_avg || '—'), '', undefined)
    + metricHTML(t('processes'), String(Number(s.processes) || 0), 'TCP ' + (Number(s.tcp_conn) || 0) + ' · UDP ' + (Number(s.udp_conn) || 0), undefined)
    + metricHTML(t('uptime'), on ? fmtUptime(s.boot_time) : t('offline'), s.agent_version ? t('agentVersion') + ' ' + esc(s.agent_version) : '', undefined)
    + '</div>';

  /* ---- 系统信息 (after metric-grid, before charts) ---- */
  const cpuText = [s.cpu_info, s.cpu_cores ? s.cpu_cores + (lang === 'en' ? ' cores' : ' 核') : ''].filter(Boolean).join(' · ') || '—';
  const sysRows = [
    infoRowHTML('CPU', esc(cpuText)),
    infoRowHTML(t('arch'), esc(s.arch || '—')),
    infoRowHTML(t('os'), esc(s.os || '—')),
    infoRowHTML(t('kernel'), esc(s.kernel_version || '—')),
    infoRowHTML(t('agentVersion'), esc(s.agent_version || '—')),
  ];
  if (gpus.length) {
    sysRows.push(infoRowHTML(t('gpu'), esc(gpus.map((g) => g.name || ('GPU ' + g.id)).join(' · '))));
  }
  html += '<div class="chart-card"><h3>' + t('sysInfo') + '</h3>' + sysRows.join('') + '</div>';

  /* ---- 流量统计 (after 系统信息) ---- */
  const today = todayTraffic();
  const peak = peakSpeed();
  const monthlyDown = Number(s.net_rx_monthly) || 0;
  const monthlyUp = Number(s.net_tx_monthly) || 0;
  const monthlyTotal = monthlyDown + monthlyUp;
  const limit = (Number(s.traffic_limit) || 0) * 1024 * 1024 * 1024; /* GB → bytes, same as trafficQuotaHTML */
  let netHTML = '<div class="chart-card"><h3>' + t('netStats') + '</h3>';
  if (today) {
    const sinceTxt = today.since
      ? ' <span class="info-note">' + (lang === 'en' ? '(since ' + fmtClock(today.since) + ')' : '（自 ' + fmtClock(today.since) + ' 起）') + '</span>'
      : '';
    netHTML += infoRowHTML(t('todayTraffic'), '↓ ' + fmtBytes(today.down) + ' · ↑ ' + fmtBytes(today.up) + sinceTxt);
  } else {
    netHTML += infoRowHTML(t('todayTraffic'), '—');
  }
  const peakTxt = (peak.in || peak.out)
    ? '↓ ' + (peak.in ? fmtSpeed(peak.in.v) + '（' + fmtClock(peak.in.t) + '）' : '—')
      + ' · ↑ ' + (peak.out ? fmtSpeed(peak.out.v) + '（' + fmtClock(peak.out.t) + '）' : '—')
    : '—';
  netHTML += infoRowHTML(t('peakSpeed'), peakTxt);
  netHTML += infoRowHTML(t('totalTraffic'), '↓ ' + fmtBytes(monthlyDown) + ' · ↑ ' + fmtBytes(monthlyUp));
  if (limit > 0) {
    const pct = clamp(monthlyTotal / limit * 100, 0, 100);
    netHTML += '<div class="net-bar"><div class="bar"><i class="' + barClass(pct) + '" style="width:' + pct.toFixed(1) + '%"></i></div>'
      + '<div class="net-bar-sub">' + t('used') + ' ' + fmtBytes(monthlyTotal) + ' / ' + t('limit') + ' ' + fmtBytes(limit) + '</div></div>';
  }
  netHTML += infoRowHTML(t('lastUpdate'), s.last_updated ? fmtClockSec(s.last_updated) : '—');
  netHTML += '</div>';
  html += netHTML;

  html += '<div class="range-row">' + RANGES.map((r) =>
    '<button type="button" class="range-btn' + (r.hours === currentHours ? ' active' : '') + '" data-hours="' + r.hours + '">' + rangeLabel(r) + '</button>'
  ).join('') + '</div>';
  if (rangeError) {
    html += '<div class="info-note" style="margin: 2px 2px 0;">' + esc(rangeError) + '</div>';
  }

  /* view switch: 负载 / Ping (below the time-range row, above the charts) */
  html += '<div class="range-row">'
    + '<button type="button" class="range-btn' + (detailView === 'load' ? ' active' : '') + '" data-view="load">' + t('load') + '</button>'
    + '<button type="button" class="range-btn' + (detailView === 'ping' ? ' active' : '') + '" data-view="ping">' + t('ping') + '</button>'
    + '</div>';

  const rangeTxt = rangeLabel(RANGES.find((r) => r.hours === currentHours) || RANGES[0]);
  const swapSub = (Number(s.swap_total) || 0) ? swapPct.toFixed(1) + '%' : '—';
  if (detailView === 'ping') {
    const pingSeries = getPingSeries();
    const legendHTML = pingSeries.map((ps) => {
      const lossTxt = ps.latestLoss === undefined ? '' : ps.latestLoss === 'timeout' ? ' ' + t('timeout') : ' ' + Number(ps.latestLoss).toFixed(1) + '%';
      return '<span><i class="legend-swatch" style="background:' + ps.color + '"></i>' + esc(ps.name) + esc(lossTxt) + '</span>';
    }).join('');
    html += '<div class="chart-card"><h3>' + t('ping') + '</h3><p class="chart-sub">' + rangeTxt + ' · ms</p><canvas id="chartPing" height="150"></canvas>'
      + (legendHTML ? '<div class="chart-legend">' + legendHTML + '</div>' : '') + '</div>';
  } else {
    html += '<div class="chart-card"><h3>CPU</h3><p class="chart-sub">' + rangeTxt + '</p><canvas id="chartCpu" height="150"></canvas></div>';
    html += '<div class="chart-card"><h3>' + t('memory') + '</h3><p class="chart-sub">' + rangeTxt + ' · ' + t('swap') + ' ' + swapSub + '</p><canvas id="chartMem" height="150"></canvas></div>';
    html += '<div class="chart-card"><h3>' + t('network') + '</h3><p class="chart-sub">' + rangeTxt + '</p><canvas id="chartNet" height="150"></canvas>'
      + '<div class="chart-legend"><span><i class="legend-swatch" style="background:#2f7d4f"></i>' + t('inSpeed') + '</span><span><i class="legend-swatch" style="background:#7a9cc6"></i>' + t('outSpeed') + '</span></div></div>';
    html += '<div class="chart-card"><h3>' + t('disk') + '</h3><p class="chart-sub">' + rangeTxt + '</p><canvas id="chartDisk" height="150"></canvas></div>';
    html += '<div class="chart-card"><h3>' + t('connections') + '</h3><p class="chart-sub">' + rangeTxt + '</p><canvas id="chartConn" height="150"></canvas>'
      + '<div class="chart-legend"><span><i class="legend-swatch" style="background:#2f7d4f"></i>TCP</span><span><i class="legend-swatch" style="background:#7a9cc6"></i>UDP</span></div></div>';
    html += '<div class="chart-card"><h3>' + t('processes') + '</h3><p class="chart-sub">' + rangeTxt + ' · ' + t('load') + ' ' + esc(s.load_avg || '—') + '</p><canvas id="chartProc" height="150"></canvas></div>';
  }

  /* three-net latency/loss, taken ONLY from the history rows (no extra request) */
  const latSection = latencySectionHTML();
  if (latSection) html += latSection;

  /* extra info: disk IO + GPU, only when the data exists */
  const extras = [];
  if (hasDiskIo(s)) {
    const d = s.disk;
    /* Disk IO (v10.4, Dario: 旧版看着变扭): headline now labeled 读/写
       instead of a bare "0 B/s / 6.44 KB/s", and the sub-line no longer
       repeats the same two speeds — it shows IOPS + latency + util.
       Headline at 15px so the labeled speeds fit a narrow mobile card. */
    const iops = Math.round((Number(d.read_iops) || 0) + (Number(d.write_iops) || 0));
    extras.push('<div class="metric"><div class="m-label">' + t('diskIo') + '</div><div class="m-value num" style="font-size:15px">' + t('readSpeed') + ' ' + fmtSpeed(d.read_bps) + ' · ' + t('writeSpeed') + ' ' + fmtSpeed(d.write_bps) + '</div><div class="m-sub">IOPS ' + iops + ' · ' + t('latency') + ' ' + (Number(d.await_ms) || 0).toFixed(1) + ' ms · util ' + (Number(d.util) || 0).toFixed(1) + '%</div></div>');
  }
  if (gpus.length) {
    gpus.forEach((g) => extras.push('<div class="metric"><div class="m-label">' + t('gpu') + '</div><div class="m-value num" style="font-size:15px">' + esc(g.name || ('GPU ' + g.id)) + '</div><div class="m-sub">' + (g.info != null ? Number(g.info).toFixed(1) + '%' : '') + '</div></div>'));
  }
  if (extras.length) html += '<div class="metric-grid detail-extras" style="margin-top:0">' + extras.join('') + '</div>';

  view.innerHTML = html;
  drawDetailCharts();
}

function latencySectionHTML() {
  const cfg = siteConfig || {};
  const carriers = [
    { key: 'ct', name: cfg.custom_ct_name || 'CT' },
    { key: 'cu', name: cfg.custom_cu_name || 'CU' },
    { key: 'cm', name: cfg.custom_cm_name || 'CM' },
    { key: 'bd', name: cfg.custom_bd_name || 'BGP' },
  ];
  const nodes = [1, 2, 3, 4].map((n) => ({ key: 'node_' + n, name: cfg['node_' + n + '_name'] || ('Node ' + n) }));
  const rows = currentHistory || [];
  const latest = {};
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    let any = false;
    carriers.concat(nodes).forEach((c) => {
      if (latest[c.key] === undefined && r['ping_' + c.key] !== undefined && r['ping_' + c.key] !== false) {
        latest[c.key] = { ping: r['ping_' + c.key], loss: r['loss_' + c.key] };
        any = true;
      }
    });
    if (any && Object.keys(latest).length >= carriers.length + nodes.length) break;
  }
  const entries = carriers.concat(nodes).filter((c) => latest[c.key]);
  if (!entries.length) return '';
  let html = '<div class="chart-card"><h3>' + t('latency') + '</h3>'
    + '<table class="net-table"><thead><tr><th></th><th class="num">' + (lang === 'en' ? 'Latency' : '延迟') + '</th><th class="num">' + (lang === 'en' ? 'Loss' : '丢包') + '</th></tr></thead><tbody>';
  entries.forEach((c) => {
    const p = latVal(latest[c.key].ping);
    const l = latVal(latest[c.key].loss);
    const pTxt = !p.show ? '—' : p.timeout ? '<span class="timeout">' + t('timeout') + '</span>' : p.value.toFixed(0) + ' ms';
    const lTxt = !l.show ? '—' : l.timeout ? '<span class="timeout">' + t('timeout') + '</span>' : Number(l.value).toFixed(1) + '%';
    html += '<tr><td>' + esc(c.name) + '</td><td class="num">' + pTxt + '</td><td class="num">' + lTxt + '</td></tr>';
  });
  html += '</tbody></table></div>';
  return html;
}

/* ---------------- canvas charts ---------------- */
function drawLineChart(canvas, series, opts) {
  if (!canvas) return;
  opts = opts || {};
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  const h = 150;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const themeAttr = document.documentElement.getAttribute('data-theme');
  const dark = themeAttr === 'dark'
    || (themeAttr == null && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const gridColor = dark ? '#2c2c2c' : '#ececec';
  const textColor = dark ? '#9a9a9a' : '#a3a3a3';
  const padL = 44, padR = 10, padT = 8, padB = 20;
  const iw = w - padL - padR, ih = h - padT - padB;

  const allPts = [];
  series.forEach((s) => (s.points || []).forEach((p) => allPts.push(p)));
  if (!allPts.length) {
    ctx.fillStyle = textColor;
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lang === 'en' ? 'No data in this range' : '该时间范围内暂无数据', w / 2, h / 2);
    return;
  }
  let tMin = Infinity, tMax = -Infinity;
  allPts.forEach((p) => { if (p.t < tMin) tMin = p.t; if (p.t > tMax) tMax = p.t; });
  if (tMax - tMin < 60000) { tMax = tMin + 60000; }
  let vMax = opts.max != null ? opts.max : 0;
  if (opts.max == null) {
    allPts.forEach((p) => { if (p.v > vMax) vMax = p.v; });
    vMax = vMax > 0 ? vMax * 1.15 : 1;
  }
  const vMin = opts.min != null ? opts.min : 0;
  const X = (t) => padL + ((t - tMin) / (tMax - tMin)) * iw;
  const Y = (v) => padT + ih - ((clamp(v, vMin, vMax) - vMin) / (vMax - vMin)) * ih;

  /* grid + y labels */
  ctx.strokeStyle = gridColor;
  ctx.fillStyle = textColor;
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'right';
  ctx.lineWidth = 1;
  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const v = vMin + (vMax - vMin) * (i / steps);
    const y = Y(v);
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    ctx.fillText(opts.formatY ? opts.formatY(v) : v.toFixed(0), padL - 6, y + 4);
  }
  /* x labels: first left-aligned, last right-aligned, so the end labels
     are not clipped by the canvas edge (was center-aligned for all,
     cutting the rightmost label to e.g. "04:4"). */
  for (let i = 0; i <= 3; i++) {
    const tt = tMin + (tMax - tMin) * (i / 3);
    ctx.textAlign = i === 0 ? 'left' : i === 3 ? 'right' : 'center';
    ctx.fillText(fmtClock(tt), X(tt), h - 6);
  }
  /* lines */
  series.forEach((s) => {
    const pts = (s.points || []).slice().sort((a, b) => a.t - b.t);
    if (pts.length < 1) return;
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach((p, i) => { if (i === 0) ctx.moveTo(X(p.t), Y(p.v)); else ctx.lineTo(X(p.t), Y(p.v)); });
    ctx.stroke();
    const last = pts[pts.length - 1];
    ctx.fillStyle = s.color;
    ctx.beginPath(); ctx.arc(X(last.t), Y(last.v), 2.5, 0, Math.PI * 2); ctx.fill();
  });
}

function drawDetailCharts() {
  const sorted = (currentHistory || []).slice().sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0));
  /* 30d can be ~43200 rows: downsample so no line exceeds ~600 points. */
  const rows = downsampleRows(sorted, 600);
  if (detailView === 'ping') {
    const pingSeries = getPingSeries();
    drawLineChart($('#chartPing'), pingSeries.map((ps) => ({ label: ps.name, color: ps.color, points: ps.points })),
      { min: 0, formatY: (v) => v.toFixed(0) + ' ms' });
    return;
  }
  const cpuPts = rows.filter((r) => typeof r.cpu === 'number').map((r) => ({ t: Number(r.timestamp), v: clamp(Number(r.cpu), 0, 100) }));
  const memPts = rows.filter((r) => typeof r.ram_used === 'number' && Number(r.ram_total) > 0)
    .map((r) => ({ t: Number(r.timestamp), v: clamp(Number(r.ram_used) / Number(r.ram_total) * 100, 0, 100) }));
  const inPts = rows.filter((r) => typeof r.net_in_speed === 'number').map((r) => ({ t: Number(r.timestamp), v: Math.max(0, Number(r.net_in_speed)) }));
  const outPts = rows.filter((r) => typeof r.net_out_speed === 'number').map((r) => ({ t: Number(r.timestamp), v: Math.max(0, Number(r.net_out_speed)) }));
  const diskPts = rows.filter((r) => typeof r.disk_used === 'number' && Number(r.disk_total) > 0)
    .map((r) => ({ t: Number(r.timestamp), v: clamp(Number(r.disk_used) / Number(r.disk_total) * 100, 0, 100) }));
  const tcpPts = rows.filter((r) => typeof r.tcp_conn === 'number').map((r) => ({ t: Number(r.timestamp), v: Math.max(0, Number(r.tcp_conn)) }));
  const udpPts = rows.filter((r) => typeof r.udp_conn === 'number').map((r) => ({ t: Number(r.timestamp), v: Math.max(0, Number(r.udp_conn)) }));
  const procPts = rows.filter((r) => typeof r.processes === 'number').map((r) => ({ t: Number(r.timestamp), v: Math.max(0, Number(r.processes)) }));
  drawLineChart($('#chartCpu'), [{ label: 'CPU', color: '#2f7d4f', points: cpuPts }],
    { min: 0, max: 100, formatY: (v) => v.toFixed(0) + '%' });
  drawLineChart($('#chartMem'), [{ label: t('memory'), color: '#7a9cc6', points: memPts }],
    { min: 0, max: 100, formatY: (v) => v.toFixed(0) + '%' });
  drawLineChart($('#chartNet'), [
    { label: t('inSpeed'), color: '#2f7d4f', points: inPts },
    { label: t('outSpeed'), color: '#7a9cc6', points: outPts },
  ], { min: 0, formatY: (v) => fmtBytes(v) });
  drawLineChart($('#chartDisk'), [{ label: t('disk'), color: '#7a9cc6', points: diskPts }],
    { min: 0, max: 100, formatY: (v) => v.toFixed(0) + '%' });
  drawLineChart($('#chartConn'), [
    { label: 'TCP', color: '#2f7d4f', points: tcpPts },
    { label: 'UDP', color: '#7a9cc6', points: udpPts },
  ], { min: 0, formatY: (v) => v.toFixed(0) });
  drawLineChart($('#chartProc'), [{ label: t('processes'), color: '#2f7d4f', points: procPts }],
    { min: 0, formatY: (v) => v.toFixed(0) });
}

/* ---------------- live render entry (called at most once per second from WS) ---------------- */
function renderLive() {
  renderTopStats();
  if (currentRoute.name === 'home') {
    if (serversCache) renderHomeView();
  } else if (currentRoute.name === 'detail' && currentServer && !detailNotFound) {
    renderDetailView();
  }
}

/* ---------------- theme (light / dark / auto) ---------------- */
const THEME_KEY = 'cfsm-minimal-theme';
function themeChoice() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark' || saved === 'auto') return saved;
  const opt = siteConfig && siteConfig.theme_options && siteConfig.theme_options.theme;
  if (opt === 'light' || opt === 'dark' || opt === 'auto') return opt;
  const pref = siteConfig && siteConfig.preferred_theme;
  if (pref === 'light' || pref === 'dark' || pref === 'auto') return pref;
  return 'auto';
}
function applyTheme(choice) {
  const html = document.documentElement;
  if (choice === 'dark') html.setAttribute('data-theme', 'dark');
  else if (choice === 'light') html.setAttribute('data-theme', 'light');
  else html.removeAttribute('data-theme');
  const btn = $('#themeToggle');
  if (btn) {
    btn.textContent = choice === 'dark' ? '☾' : choice === 'light' ? '☀' : '◐';
    btn.title = choice === 'dark' ? '深色' : choice === 'light' ? '浅色' : '跟随系统';
  }
}
function cycleTheme() {
  const order = ['auto', 'light', 'dark'];
  const cur = themeChoice();
  const next = order[(order.indexOf(cur) + 1) % order.length];
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
  saveThemeOptions({ theme: next });
  if (currentRoute.name === 'detail') drawDetailCharts();
}
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (themeChoice() === 'auto' && currentRoute.name === 'detail') drawDetailCharts();
});

/* ---------------- events ---------------- */
$('#themeToggle').addEventListener('click', cycleTheme);
$('#searchInput').addEventListener('input', (e) => {
  searchQuery = e.target.value || '';
  if (currentRoute.name === 'home' && serversCache) renderHomeView();
});
$('#view').addEventListener('click', (e) => {
  /* the traffic button lives inside the clickable server card: it must win
     over the row navigation below, or the dialog never opens. */
  const tg = e.target.closest('[data-traffic]');
  if (tg) { openTrafficDialog(tg.getAttribute('data-traffic')); return; }
  const gp = e.target.closest('[data-group]');
  if (gp) { groupFilter = gp.getAttribute('data-group') || ''; renderHomeView(); return; }
  const row = e.target.closest('[data-server]');
  if (row) { location.hash = '#/server/' + encodeURIComponent(row.getAttribute('data-server')); return; }
  const rb = e.target.closest('[data-hours]');
  if (rb) { changeRange(Number(rb.getAttribute('data-hours'))); return; }
  const vb = e.target.closest('[data-view]');
  if (vb) { changeView(vb.getAttribute('data-view')); return; }
});
$('#view').addEventListener('change', (e) => {
  const sel = e.target.closest ? e.target.closest('#serverSwitch') : null;
  if (sel && sel.value) location.hash = '#/server/' + encodeURIComponent(sel.value);
  const tf = e.target.closest ? e.target.closest('#trafficServerFilter') : null;
  if (tf) { trafficFilter = tf.value || ''; renderTrafficView(); }
});
$('#view').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  /* Enter on the traffic button fires its click; do not also navigate. */
  if (e.target.closest && e.target.closest('[data-traffic]')) return;
  const row = e.target.closest('[data-server]');
  if (row) location.hash = '#/server/' + encodeURIComponent(row.getAttribute('data-server'));
});
$('#trafficModalClose').addEventListener('click', () => { $('#trafficModal').hidden = true; });
$('#trafficModal').addEventListener('click', (e) => {
  if (e.target === $('#trafficModal')) $('#trafficModal').hidden = true;
});
window.addEventListener('hashchange', route);
window.addEventListener('resize', () => {
  if (currentRoute.name === 'detail' && currentServer) drawDetailCharts();
});

/* ---------------- boot ---------------- */
async function boot() {
  try {
    await getConfig();
  } catch (e) {
    $('#view').innerHTML = '<div class="error-box"><h2>' + t('loadFailed') + '</h2><p>'
      + esc(e && e.message ? e.message : 'Network error') + '</p></div>';
    return;
  }
  applyTheme(themeChoice());
  route();
}
boot();
