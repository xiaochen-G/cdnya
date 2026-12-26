// 入站令牌续传（2026-12-26）：cookie 存不住时靠 localStorage 的 et，
// 房间接口/WS/跳转都要带上，否则入站门 403 显示成「网络错误」。
function vsEt(u){try{var t=localStorage.getItem('vs_entry')||'';if(!t||/[?&]et=/.test(u))return u;return u+(u.indexOf('?')>=0?'&':'?')+'et='+encodeURIComponent(t);}catch(e){return u;}}
(function () {
  var pw = document.querySelector('.pwrap');
  var btn = document.getElementById('webFullBtn');
  if (!pw || !btn) return;
  function cssFull() {
    pw.classList.add('webfull');
    document.body.style.overflow = 'hidden';
    btn.textContent = '退出全屏';
  }
  btn.addEventListener('click', function () {
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (pw.classList.contains('webfull')) {
      pw.classList.remove('webfull');
      document.body.style.overflow = '';
      btn.textContent = '网页全屏';
      return;
    }
    var used = false;
    if (pw.requestFullscreen) {
      try {
        var pr = pw.requestFullscreen();
        used = true;
        if (pr && pr.catch) pr.catch(function () { cssFull(); });
      } catch (e) { used = false; }
    }
    if (!used) cssFull();
  });
  document.addEventListener('fullscreenchange', function () {
    btn.textContent = document.fullscreenElement ? '退出全屏' : '网页全屏';
  });
})();

// ---- 共用弹幕渲染引擎（房间聊天弹幕 + 播放页拉取弹幕共用，不重写两套） ----
// 飘过（overlay，叠在播放器上）/下条（strip，播放器下方一条横带）/
// 关三态；模式存 localStorage（key 由调用方定，房间与播放页共用
// 'vsdm2'，偏好互通）。spawn(text, self, color)：color 是可选的
// 十进制转十六进制色值，不传用默认白色。ES5 plain；渲染失败只吞
// 掉本次，不影响播放。
function vsCreateDmEngine(layerEl, stripEl, btnEl, storageKey, defaultMode) {
  // 模式以 localStorage 为准：房间与播放页各持一个引擎实例，
  // apply/cycle 每次都先从存储重读，两个实例的偏好才不会互相落后。
  function readMode() {
    var m = defaultMode;
    try { m = localStorage.getItem(storageKey) || defaultMode; } catch (e) {}
    if (m !== 'overlay' && m !== 'strip' && m !== 'off') m = defaultMode;
    return m;
  }
  var dmMode = readMode();
  var tracks = [], activeDm = 0;
  var stripBusyUntil = 0, activeStrip = 0;

  function dmTracks() {
    var n = 3;
    try { n = Math.max(3, Math.floor(layerEl.clientHeight / 40)); } catch (e) {}
    while (tracks.length < n) tracks.push(0);
    return n;
  }
  function spawnStrip(text, self, color) {
    if (!stripEl || !stripEl.clientWidth || activeStrip >= 6) return;
    var now = Date.now();
    if (now < stripBusyUntil) return; // 单轨道：等个空隙再发
    var el = document.createElement('span');
    el.className = 'dm' + (self ? ' dm-self' : '');
    if (color) el.style.color = color;
    el.textContent = text;
    el.style.fontSize = '14px';
    el.style.top = '7px';
    el.style.left = stripEl.clientWidth + 'px';
    stripEl.appendChild(el);
    var w = el.offsetWidth || (text.length * 14);
    var total = stripEl.clientWidth + w + 30;
    var dur = Math.max(3500, Math.round(total / 0.11));
    stripBusyUntil = now + (w + 60) / (total / dur);
    activeStrip++;
    el.style.transition = 'transform ' + dur + 'ms linear';
    el.style.transform = 'translateX(0px)';
    void el.offsetWidth;
    el.style.transform = 'translateX(-' + total + 'px)';
    setTimeout(function () { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) {} activeStrip--; }, dur + 300);
  }
  function spawnDm(text, self, color) {
    try {
      if (dmMode === 'off') return;
      if (dmMode === 'strip') { spawnStrip(text, self, color); return; }
      if (!layerEl) return;
      if (activeDm >= 24 || !layerEl.clientWidth) return;
      var n = dmTracks(), now = Date.now(), ti = -1, i;
      for (i = 0; i < n; i++) { if (tracks[i] <= now) { ti = i; break; } }
      if (ti < 0) ti = Math.floor(Math.random() * n);
      var el = document.createElement('span');
      el.className = 'dm' + (self ? ' dm-self' : '');
      if (color) el.style.color = color;
      el.textContent = text;
      var fs = layerEl.clientWidth < 560 ? 15 : 19;
      el.style.fontSize = fs + 'px';
      el.style.top = (ti * 40 + 8) + 'px';
      el.style.left = layerEl.clientWidth + 'px';
      layerEl.appendChild(el);
      var w = el.offsetWidth || (text.length * fs);
      var total = layerEl.clientWidth + w + 30;
      var dur = 8000;
      tracks[ti] = now + (w + 50) / (total / dur);
      activeDm++;
      el.style.transition = 'transform ' + dur + 'ms linear';
      el.style.transform = 'translateX(0px)';
      void el.offsetWidth;
      el.style.transform = 'translateX(-' + total + 'px)';
      setTimeout(function () { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) {} activeDm--; }, dur + 300);
    } catch (e) {}
  }
  function applyMode() {
    dmMode = readMode();
    try {
      if (btnEl) btnEl.textContent = dmMode === 'overlay' ? '弹幕：画面' : (dmMode === 'strip' ? '弹幕：下条' : '弹幕：关');
      if (layerEl) layerEl.style.display = dmMode === 'overlay' ? 'block' : 'none';
      if (stripEl) stripEl.style.display = dmMode === 'strip' ? 'block' : 'none';
      if (dmMode !== 'overlay' && layerEl) layerEl.innerHTML = '';
      if (dmMode !== 'strip' && stripEl) stripEl.innerHTML = '';
      try { localStorage.setItem(storageKey, dmMode); } catch (e2) {}
    } catch (e) {}
  }
  function cycle() {
    var cur = readMode();
    var next = cur === 'overlay' ? 'strip' : (cur === 'strip' ? 'off' : 'overlay');
    try { localStorage.setItem(storageKey, next); } catch (e) {}
    applyMode();
  }
  return {
    spawn: spawnDm,
    apply: applyMode,
    cycle: cycle,
    mode: function () { return dmMode; }
  };
}

(function () {
  var Q = new URLSearchParams(location.search);
  var roomId = Q.get('room');
  if (!roomId) return;
  var video = document.getElementById('player');
  var myVid = Q.get('id'), myS = parseInt(Q.get('s') || '0', 10), myE = parseInt(Q.get('e') || '0', 10);
  var cmts = document.getElementById('cmtsSec');
  if (cmts) cmts.style.display = 'none';
  var flex = document.getElementById('playFlex');
  flex.className = 'playflex room-on';
  var panel = document.getElementById('roomPanel');
  panel.style.display = 'block';
  var dmLayer = document.getElementById('dmLayer');
  var dmStrip = document.getElementById('dmStrip');
  var dmToggleBtn = document.getElementById('rmDmToggle');
  // 弹幕渲染引擎与播放页共用（见文件顶部 vsCreateDmEngine）；
  // 房间默认下条（历史行为），模式偏好与播放页互通。
  var dmEngine = vsCreateDmEngine(dmLayer, dmStrip, dmToggleBtn, 'vsdm2', 'strip');
  // 播放页的弹幕切换按钮只在非房间模式用，房间里藏起来。
  var pgDmBtn = document.getElementById('pgDmToggle');
  if (pgDmBtn) pgDmBtn.style.display = 'none';
  var eps = document.querySelectorAll('.eps a');
  for (var i = 0; i < eps.length; i++) { eps[i].href += '&room=' + encodeURIComponent(roomId); }

  var ws = null, role = 'member', myNick = '', leftFlag = false, retryN = 0, navAway = false;
  var statusEl = document.getElementById('rmStatus');
  var countEl = document.getElementById('rmCount');
  var chatList = document.getElementById('chatList');
  var tokenKey = 'vsrt:' + roomId;
  // Navigating away from the page: close the socket for good (no
  // reconnect dance during unload). The seat itself stays reserved
  // server-side for 10 minutes, so returning via the room link
  // still reattaches.
  window.addEventListener('pagehide', function () {
    navAway = true;
    try { if (ws) ws.close(); } catch (e) {}
  });

  function token() { try { return sessionStorage.getItem(tokenKey) || ''; } catch (e) { return ''; } }
  function setToken(t) { try { sessionStorage.setItem(tokenKey, t); } catch (e) {} }
  var goneBox = document.getElementById('rjGone');
  document.getElementById('rjGoneBtn').href = vsEt('/detail?id=' + myVid);
  function showGone() {
    try { sessionStorage.removeItem(tokenKey); } catch (e) {}
    showJoin();
    document.getElementById('rjNick').style.display = 'none';
    document.getElementById('rjPass').style.display = 'none';
    document.getElementById('rjGo').style.display = 'none';
    document.getElementById('rjErr').textContent = '';
    goneBox.style.display = 'block';
  }
  function roomAlive(cb) {
    fetch(vsEt('/room/status?room=' + encodeURIComponent(roomId))).then(function (r) { return r.json(); }).then(function (st) { cb(!!(st && st.exists)); }).catch(function () { cb(true); });
  }
  function setStatus(txt, on) { statusEl.textContent = txt; statusEl.className = 'rm-status' + (on ? ' on' : ''); }

  function addLine(nick, text, self) {
    var d = document.createElement('div');
    d.className = 'cl-item' + (self ? ' self' : '');
    var b = document.createElement('b'); b.textContent = nick;
    var sp = document.createElement('span'); sp.textContent = text;
    d.appendChild(b); d.appendChild(sp);
    chatList.appendChild(d);
    while (chatList.children.length > 200) chatList.removeChild(chatList.firstChild);
    chatList.scrollTop = chatList.scrollHeight;
  }
  function addSys(text) {
    var d = document.createElement('div');
    d.className = 'cl-sys'; d.textContent = text;
    chatList.appendChild(d);
    chatList.scrollTop = chatList.scrollHeight;
  }

  // ---- 弹幕渲染：共用文件顶部的 vsCreateDmEngine（dmEngine.spawn） ----

  // ---- playback state ----
  var pendingState = null;
  function applyState(st) {
    var ts = (typeof st.s === 'number') ? st.s : myS;
    var te = (typeof st.e === 'number') ? st.e : myE;
    if (ts !== myS || te !== myE) {
      var nk = 'vsnav:' + roomId, tgt = ts + ',' + te;
      try {
        if (sessionStorage.getItem(nk) === tgt) return; // already tried this target; never loop
        sessionStorage.setItem(nk, tgt);
      } catch (e) {}
      location.replace(vsEt('/play?id=' + myVid + '&s=' + ts + '&e=' + te + '&room=' + encodeURIComponent(roomId)));
      return;
    }
    try { sessionStorage.removeItem('vsnav:' + roomId); } catch (e) {}
    if (video.readyState === 0) { pendingState = st; return; }
    if (Math.abs(video.currentTime - st.pos) > 2.5) { try { video.currentTime = st.pos; } catch (e) {} }
    if (st.playing) {
      var p = video.play();
      if (p && p.catch) p.catch(function () {
        var b = document.getElementById('syncPlayBtn');
        b.style.display = 'block';
        b.onclick = function () { video.play(); b.style.display = 'none'; };
      });
    } else { video.pause(); }
  }
  video.addEventListener('loadedmetadata', function () {
    if (pendingState) { var st = pendingState; pendingState = null; applyState(st); }
  });

  function sendSync() {
    if (!ws || ws.readyState !== 1 || role !== 'host') return;
    ws.send(JSON.stringify({ type: 'sync', playing: !video.paused && !video.ended, pos: video.currentTime, s: myS, e: myE }));
  }
  ['play', 'pause', 'seeked'].forEach(function (ev) { video.addEventListener(ev, sendSync); });
  setInterval(sendSync, 5000);
  setInterval(function () { if (ws && ws.readyState === 1) ws.send('{"type":"ping"}'); }, 25000);

  // ---- websocket ----
  function connect() {
    var t = token();
    if (!t) { showJoin(); return; }
    setStatus('连接中…', false);
    ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host  + vsEt('/room/ws?room=' + encodeURIComponent(roomId) + '&token=' + encodeURIComponent(t)));
    ws.onmessage = function (ev) {
      var m;
      try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.type === 'welcome') {
        retryN = 0;
        role = m.role; myNick = m.nick || myNick;
        showMain();
        setStatus('已连接 · 你是' + (role === 'host' ? '房主' : '成员'), true);
        countEl.textContent = (m.count || 1) + ' 人在房里';
        if (m.history && m.history.length) {
          chatList.innerHTML = '';
          for (var hi = 0; hi < m.history.length; hi++) addLine(m.history[hi].nick, m.history[hi].text, m.history[hi].nick === myNick);
          addSys('以上是之前的聊天记录');
        }
        addSys('已进入房间，正在和房主同步进度');
        if (role === 'host') { setTimeout(sendSync, 800); }
        else { applyState(m); }
      } else if (m.type === 'members') {
        countEl.textContent = (m.count || 0) + ' 人在房里' + (m.members ? '：' + m.members.join('、') : '');
      } else if (m.type === 'system') {
        addSys(m.text);
      } else if (m.type === 'chat') {
        var self = (m.nick === myNick);
        addLine(m.nick, m.text, self);
        dmEngine.spawn(self ? '我：' + m.text : (m.nick + '：' + m.text), self);
      } else if (m.type === 'sync' || m.type === 'episode') {
        if (role !== 'host') applyState(m);
      } else if (m.type === 'host') {
        if (m.nick === myNick) { role = 'host'; setStatus('已连接 · 你是房主', true); addSys('房主离开了，你已成为新房主'); sendSync(); }
        else addSys(m.nick + ' 成为了房主');
      }
    };
    ws.onclose = function (ev) {
      if (leftFlag || navAway) return;
      if (ev && ev.code === 4000) {
        leftFlag = true;
        setStatus('房间已在另一个页面打开，已停止重连（关掉多余的页面即可）', false);
        return;
      }
      retryN++;
      if (retryN <= 5) { setStatus('连接断开，重连中…', false); setTimeout(connect, 3000); }
      else {
        roomAlive(function (alive) {
          if (!alive) { showGone(); return; }
          try { sessionStorage.removeItem(tokenKey); } catch (e) {}
          showJoin();
          document.getElementById('rjErr').textContent = '连接已断开，重新输入密码即可回到房间';
        });
      }
    };
    ws.onerror = function () { try { ws.close(); } catch (e) {} };
  }

  // ---- join / main panels ----
  var joinBox = document.getElementById('roomJoin');
  var mainBox = document.getElementById('roomMain');
  function showJoin() {
    joinBox.style.display = 'block'; mainBox.style.display = 'none';
    fetch(vsEt('/room/status?room=' + encodeURIComponent(roomId))).then(function (r) { return r.json(); }).then(function (st) {
      var p = document.getElementById('rjPass');
      if (p) p.style.display = (st && st.exists && st.nopass) ? 'none' : '';
    }).catch(function () {});
  }
  function showMain() { joinBox.style.display = 'none'; mainBox.style.display = 'block'; dmEngine.apply(); }
  var jNick = document.getElementById('rjNick');
  try { jNick.value = localStorage.getItem('vsnick') || ''; } catch (e) {}
  document.getElementById('rjGo').onclick = function () {
    var err = document.getElementById('rjErr');
    err.textContent = '';
    myNick = jNick.value;
    var body = new URLSearchParams();
    body.set('room', roomId);
    body.set('nick', myNick);
    body.set('password', document.getElementById('rjPass').value);
    fetch(vsEt('/room/join'), { method: 'POST', body: body }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, j: j }; });
    }).then(function (res) {
      if (!res.ok) { err.textContent = res.j.error || '进入失败'; return; }
      try { localStorage.setItem('vsnick', myNick); } catch (e) {}
      setToken(res.j.token);
      if (String(res.j.video_id) !== String(myVid) || res.j.s !== myS || res.j.e !== myE) {
        location.replace(vsEt('/play?id=' + res.j.video_id + '&s=' + res.j.s + '&e=' + res.j.e + '&room=' + encodeURIComponent(roomId)));
        return;
      }
      connect();
    }).catch(function () { err.textContent = '网络错误，请重试'; });
  };

  // ---- chat send + tools ----
  var input = document.getElementById('chatInput');
  function sendChat() {
    var text = input.value.replace(/^\s+|\s+$/g, '');
    if (!text || !ws || ws.readyState !== 1) return;
    ws.send(JSON.stringify({ type: 'chat', text: text, vpos: video.currentTime }));
    input.value = '';
  }
  document.getElementById('chatSend').onclick = sendChat;
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') sendChat(); });
  document.getElementById('rmLeave').onclick = function () {
    leftFlag = true;
    try { if (ws && ws.readyState === 1) ws.send('{"type":"leave"}'); } catch (e) {}
    try { ws && ws.close(); } catch (e) {}
    try { sessionStorage.removeItem(tokenKey); } catch (e) {}
    location.href = vsEt('/play?id=' + myVid + '&s=' + myS + '&e=' + myE);
  };
  if (dmToggleBtn) dmToggleBtn.onclick = function () { dmEngine.cycle(); };
  dmEngine.apply();
  document.getElementById('rmCopy').onclick = function () {
    var url = location.href, btn = this;
    function done() { btn.textContent = '已复制 ✓'; setTimeout(function () { btn.textContent = '复制房间链接'; }, 1600); }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(done, function () { fallback(); }); }
    else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = url; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { btn.textContent = '复制失败，请长按地址栏复制'; }
      document.body.removeChild(ta);
    }
  };

  roomAlive(function (alive) {
    if (!alive) { showGone(); return; }
    if (token()) { showMain(); connect(); } else { showJoin(); }
  });
})();
(function () {
  var vid = new URLSearchParams(location.search).get('id');
  var btn = document.getElementById('rmCreateBtn');
  var form = document.getElementById('rmForm');
  var nick = document.getElementById('rmNick');
  var pass = document.getElementById('rmPass');
  var err = document.getElementById('rmErr');
  if (!btn || !form || !nick || !pass || !err || !vid) return;
  var modeFree = document.getElementById('rmModeFree');
  var modePass = document.getElementById('rmModePass');
  var passWrap = document.getElementById('rmPassWrap');
  var passMode = false;
  if (modeFree && modePass && passWrap) {
    modeFree.onclick = function () { passMode = false; modeFree.className = 'rm-mode on'; modePass.className = 'rm-mode'; passWrap.style.display = 'none'; };
    modePass.onclick = function () { passMode = true; modePass.className = 'rm-mode on'; modeFree.className = 'rm-mode'; passWrap.style.display = 'block'; try { pass.focus(); } catch (e) {} };
  }
  try { nick.value = localStorage.getItem('vsnick') || ''; } catch (e) {}
  btn.onclick = function () { form.style.display = 'block'; btn.style.display = 'none'; };
  document.getElementById('rmGo').onclick = function () {
    err.textContent = '';
    var body = new URLSearchParams();
    body.set('video_id', vid);
    body.set('nick', nick.value);
    body.set('password', passMode ? pass.value : '');
    fetch(vsEt('/room/create'), { method: 'POST', body: body }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, j: j }; });
    }).then(function (res) {
      if (!res.ok) { err.textContent = res.j.error || '创建失败'; return; }
      try {
        localStorage.setItem('vsnick', nick.value);
        sessionStorage.setItem('vsrt:' + res.j.room, res.j.token);
      } catch (e) {}
      location.href = vsEt('/play?id=' + vid + '&s=0&e=0&room=' + res.j.room);
    }).catch(function () { err.textContent = '网络错误，请重试'; });
  };
})();

// ---- 播放页弹幕（非房间模式）：从公开弹幕库按片名+集数取数 ----
// 取数两步（danmu.cdnapi.us.ci，TOKEN 59382174 公开，放地址第一段）：
//   1) GET /59382174/danmaku?name=<片名>&episode=<集号> →
//      [{name, url}] 候选集列表（name 如“风生水起(2026)【国产剧】
//      from tencent - 【qq】 风生水起 第1集”，url 是评论接口）；
//   2) GET 候选 url（format=xml 改 format=json）→
//      {count, comments:[{cid, p:"<秒>,<模式>,<颜色十进制>,[来源]>",
//      m:"<内容>", t:<秒>, like}]}；p 里模式 1=滚动，4=底部，5=顶部。
// 渲染复用本文件顶部的 vsCreateDmEngine（与房间同一套）；单集最
// 多 200 条（按时间均匀取样）；无匹配、接口失败、超时一律静默，
// 绝不影响播放。XHR + 5 秒超时（老内核不用 fetch）。
// 实测（2026-12-01 沙箱 curl）：/danmaku 列表约 1.2 秒；评论 JSON
// 约 1.7 秒、8000 条、约 790KB；接口回 access-control-allow-origin: *，
// 浏览器 XHR 可直接跨域拉。
(function () {
  function qParam(name) {
    var qs = location.search;
    if (!qs) return '';
    var parts = qs.substring(1).split('&');
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split('=');
      if (kv.length === 2) {
        var k = kv[0];
        try { k = decodeURIComponent(k); } catch (e) {}
        if (k === name) {
          try { return decodeURIComponent(kv[1].replace(/\+/g, ' ')); } catch (err) { return kv[1]; }
        }
      }
    }
    return '';
  }
  function trim(s) { return (s || '').replace(/^\s+|\s+$/g, ''); }

  // 房间模式不拉取弹幕：房间弹幕说了算。
  if (qParam('room') !== '') return;
  var video = document.getElementById('player');
  if (!video) return;

  var layer = document.getElementById('dmLayer');
  var strip = document.getElementById('dmStrip');
  var btn = document.getElementById('pgDmToggle');
  // 默认开（飘过）；偏好与房间共用 'vsdm2'，房间里关了这里也关。
  var engine = vsCreateDmEngine(layer, strip, btn, 'vsdm2', 'overlay');
  if (btn) {
    btn.style.display = 'block';
    btn.onclick = function () { engine.cycle(); };
  }
  engine.apply();

  var title = '';
  var ta = document.querySelector('.ptitle a');
  if (ta) title = trim(ta.textContent);
  var epNum = parseInt(qParam('e') || '0', 10) + 1; // 弹幕接口集号从 1 开始
  if (!title || epNum < 1) return;

  var API = 'https://danmu.cdnapi.us.ci/59382174';

  function xhrGet(url, timeout, cb) {
    var x = new XMLHttpRequest();
    var done = false;
    function finish(ok, text) {
      if (done) return;
      done = true;
      cb(ok, text);
    }
    try {
      x.open('GET', url, true);
      x.timeout = timeout;
      x.onreadystatechange = function () {
        if (x.readyState !== 4) return;
        finish(x.status >= 200 && x.status < 300, x.responseText || '');
      };
      x.ontimeout = function () { finish(false, ''); };
      x.onerror = function () { finish(false, ''); };
      x.send();
    } catch (e) {
      finish(false, '');
    }
  }

  // 候选集打分：片名必须出现在 name 里（以片名开头最好，排除
  // “超人高校生在异世界也可以活的风生水起！”这类含片名的别剧）；
  // 集号对上加分；源优先级 tencent > iqiyi > youku > migu > bilibili。
  function srcScore(name) {
    var m = /from\s+([a-z0-9]+)/i.exec(name || '');
    var s = (m && m[1] || '').toLowerCase();
    if (s === 'tencent') return 5;
    if (s === 'iqiyi') return 4;
    if (s === 'youku') return 3;
    if (s === 'migu') return 2;
    if (s === 'bilibili') return 1;
    return 0;
  }
  function epHit(name, n) {
    var ns = String(n), n2 = (n < 10 ? '0' : '') + ns;
    return name.indexOf('第' + ns + '集') >= 0 || name.indexOf('第' + n2 + '集') >= 0 ||
      name.indexOf('第' + ns + '话') >= 0 || name.indexOf('第' + n2 + '话') >= 0;
  }
  function pickCandidate(list, t, ep) {
    var best = null, bestScore = -1, i, c, score;
    for (i = 0; i < list.length; i++) {
      c = list[i];
      if (!c || !c.name || !c.url) continue;
      if (c.name.indexOf(t) === 0) score = 100;
      else if (c.name.indexOf(t) >= 0) score = 50;
      else continue;
      if (epHit(c.name, ep)) score += 10;
      score += srcScore(c.name);
      if (score > bestScore) { bestScore = score; best = c; }
    }
    return best;
  }

  function startDanmaku(comments) {
    // 只取滚动弹幕（模式 1；4=底部、5=顶部暂不支持，跳过），按时间排序。
    var items = [], i, c, p, parts, mode, cn, color, t;
    for (i = 0; i < comments.length; i++) {
      try {
        c = comments[i];
        if (!c || typeof c.m !== 'string' || !c.m) continue;
        p = String(c.p || '');
        parts = p.split(',');
        t = (typeof c.t === 'number') ? c.t : parseFloat(parts[0]);
        if (!isFinite(t) || t < 0) continue;
        mode = parseInt(parts[1] || '1', 10);
        if (mode !== 1) continue;
        color = '';
        cn = parseInt(parts[2] || '', 10);
        if (isFinite(cn) && cn !== 16777215) {
          color = '#' + ('000000' + cn.toString(16)).slice(-6);
        }
        items.push({ t: t, m: c.m, color: color });
      } catch (e) {}
    }
    if (!items.length) return;
    items.sort(function (a, b) { return a.t - b.t; });
    // 单集最多 200 条：按时间均匀取样（保留全程分布，不只取前 200 条）。
    if (items.length > 200) {
      var sampled = [], step = items.length / 200, j;
      for (j = 0; j < 200; j++) sampled.push(items[Math.floor(j * step)]);
      items = sampled;
    }
    var ptr = 0;
    function tick() {
      try {
        if (video.paused || video.ended) return;
        var now = video.currentTime;
        if (!isFinite(now)) return;
        // 倒带/跳进度后 currentTime 回跳：指针复位到当前时间之后，
        // 已播过的弹幕不再补发。
        if (ptr > 0 && ptr <= items.length && now < items[ptr - 1].t - 1) {
          ptr = 0;
          while (ptr < items.length && items[ptr].t <= now) ptr++;
        }
        var spawned = 0;
        while (ptr < items.length && items[ptr].t <= now && spawned < 8) {
          engine.spawn(items[ptr].m, false, items[ptr].color);
          ptr++;
          spawned++;
        }
        // 一次到期的太多（刚加载/大幅快进）：丢弃过期项，避免刷屏。
        while (ptr < items.length && items[ptr].t <= now) ptr++;
      } catch (e) {}
    }
    setInterval(tick, 500);
    tick();
  }

  xhrGet(API + '/danmaku?name=' + encodeURIComponent(title) + '&episode=' + epNum, 5000, function (ok, text) {
    if (!ok) return; // 接口挂/超时：静默无弹幕，不影响播放
    var list = null;
    try { list = JSON.parse(text); } catch (e) { return; }
    if (!list || !list.length) return; // 无匹配：静默不显示
    var cand = pickCandidate(list, title, epNum);
    if (!cand) return;
    var url = cand.url.replace('format=xml', 'format=json');
    xhrGet(url, 5000, function (ok2, text2) {
      if (!ok2) return;
      var d = null;
      try { d = JSON.parse(text2); } catch (e) { return; }
      if (!d || !d.comments || !d.comments.length) return;
      try { startDanmaku(d.comments); } catch (e) {}
    });
  });
})();

// ---- leave-page player teardown ----
// After long playback, tapping an in-site link felt stuck: the
// browser had to dismantle a live decoder, an MSE pipeline and
// ongoing segment downloads before it could render the next page.
// Tear the player down the moment a navigation link is tapped
// (and again on pagehide, for back-gesture exits), so leaving is
// instant. Teardown never blocks the navigation itself.
(function () {
  var torn = false;
  function teardown() {
    if (torn) return;
    torn = true;
    var video = document.getElementById('player');
    if (!video) return;
    try { video.pause(); } catch (e) {}
    try {
      var src = video.currentSrc || video.src || '';
      if (src.indexOf('blob:') === 0 && window.URL && URL.revokeObjectURL) {
        URL.revokeObjectURL(src);
      }
    } catch (e) {}
    try { video.removeAttribute('src'); video.load(); } catch (e) {}
  }
  function findAnchor(el) {
    while (el && el !== document) {
      if (el.tagName === 'A' && el.getAttribute('href')) return el;
      el = el.parentNode;
    }
    return null;
  }
  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = findAnchor(ev.target);
    if (!a) return;
    if (a.target && a.target !== '_self') return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#') return;
    var origin = location.protocol + '//' + location.host;
    if (href.indexOf('http') === 0 && href.indexOf(origin) !== 0) return;
    teardown();
  }, true);
  window.addEventListener('pagehide', teardown);
})();
