// progress.js — 断点续播 v1（localStorage only，无账号、无服务端接口）
// + 阶段 1（2026-12-01）：登录用户走服务端进度（读 + 保存），
//   服务端请求失败或超时时回落 localStorage，绝不拖住 seek、
//   更不阻塞首屏；游客仍是纯 v1 行为，一点不动。
// 存储：
//   vsprog:ep:<视频ID>:<源序号>:<集序号>  {pos 秒, dur 秒, ep 集名, updated}
//   vsprog:index                          最近观看索引 [{id,name,pic,s,e,ep,pos,dur,updated}]，最多 20 条
// 规则：只在 10 秒 < 位置 < 时长 95% 时续播；播完清除本集记录；
// 房间模式（URL 带 room=）不续播、不保存，位置由房主同步接管。
// ES5 plain JS；localStorage 读写全包 try/catch（无痕模式会抛错）。
(function () {
  var EP_PREFIX = 'vsprog:ep:';
  var INDEX_KEY = 'vsprog:index';
  var MAX_INDEX = 20;
  var RESUME_MIN = 10;      // 小于等于 10 秒不续播、也不保存
  var RESUME_END = 0.95;    // 播到 95% 视为看完，不续播

  // ---------- storage ----------
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) {} }

  function epKey(id, s, e) { return EP_PREFIX + id + ':' + s + ':' + e; }

  function readEp(id, s, e) {
    var raw = lsGet(epKey(id, s, e));
    if (!raw) return null;
    try {
      var o = JSON.parse(raw);
      if (!o || typeof o.pos !== 'number') return null;
      return o;
    } catch (err) { return null; }
  }

  function getIndex() {
    var raw = lsGet(INDEX_KEY);
    if (!raw) return [];
    try {
      var arr = JSON.parse(raw);
      return (arr && arr.length) ? arr : [];
    } catch (err) { return []; }
  }

  function sortCap(arr) {
    arr.sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });
    if (arr.length > MAX_INDEX) arr.length = MAX_INDEX;
    lsSet(INDEX_KEY, JSON.stringify(arr));
  }

  // 保存时用：新值覆盖旧值（调用方给全字段）。
  function putIndex(entry) {
    var arr = getIndex(), i, found = false;
    for (i = 0; i < arr.length; i++) {
      if (String(arr[i].id) === String(entry.id)) { arr[i] = entry; found = true; break; }
    }
    if (!found) arr.push(entry);
    sortCap(arr);
  }

  // 播放页加载时用：只补名字/海报等页面信息，不动已有条目的集/位置/更新时间；
  // 新条目占位 pos 0 / updated 0（没看够 10 秒不参与排序、不显示）。
  function touchIndex(entry) {
    var arr = getIndex(), i, old = null;
    for (i = 0; i < arr.length; i++) {
      if (String(arr[i].id) === String(entry.id)) { old = arr[i]; break; }
    }
    if (old) {
      if (!old.name && entry.name) old.name = entry.name;
      if (!old.pic && entry.pic) old.pic = entry.pic;
    } else {
      entry.pos = 0;
      entry.dur = 0;
      entry.updated = 0;
      arr.push(entry);
    }
    sortCap(arr);
  }

  function delIndex(id) {
    var arr = getIndex(), out = [], i;
    for (i = 0; i < arr.length; i++) {
      if (String(arr[i].id) !== String(id)) out.push(arr[i]);
    }
    lsSet(INDEX_KEY, JSON.stringify(out));
  }

  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    return h > 0 ? h + ':' + pad(m) + ':' + pad(s) : m + ':' + pad(s);
  }

  // 服务端请求（XHR，带超时；超时/失败一律按“无服务端记录”处理，
  // 调用方再回落 localStorage）。登录态标志由 base.html 的内联脚本
  // 在 progress.js 之前种下（window.VS_LOGGED_IN）。
  function ajaxJSON(method, url, body, timeout, cb) {
    var x = new XMLHttpRequest();
    var done = false;
    function finish(ok, text) {
      if (done) return;
      done = true;
      cb(ok, text);
    }
    try {
      x.open(method, url, true);
      x.timeout = timeout || 2000;
      x.onreadystatechange = function () {
        if (x.readyState !== 4) return;
        finish(x.status >= 200 && x.status < 300, x.responseText || '');
      };
      x.ontimeout = function () { finish(false, ''); };
      x.onerror = function () { finish(false, ''); };
      if (body !== null && body !== undefined) {
        x.setRequestHeader('Content-Type', 'application/json');
        x.send(body);
      } else {
        x.send();
      }
    } catch (e) {
      finish(false, '');
    }
  }

  function showToast(text) {
    var t = document.getElementById('vsToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'vsToast';
      t.style.cssText = 'position:fixed;top:12px;right:12px;z-index:9999;max-width:80%;background:rgba(17,24,39,.92);color:#fff;font-size:14px;line-height:1.4;padding:9px 14px;border-radius:9px;box-shadow:0 4px 16px rgba(0,0,0,.28);display:none;';
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.style.display = 'block';
    if (showToast._tm) clearTimeout(showToast._tm);
    showToast._tm = setTimeout(function () { t.style.display = 'none'; }, 2600);
  }

  // 不用 URLSearchParams：老 XWeb 不一定有，手动解析足够。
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

  // ---------- 对外：详情页“继续观看” ----------
  function renderResumeLink(mount, videoId, s, e, epName, pos) {
    var a = document.createElement('a');
    a.className = 'rm-btn';
    a.style.cssText = 'display:inline-block;text-decoration:none;margin-top:10px;';
    a.href = '/play?id=' + videoId + '&s=' + s + '&e=' + e;
    a.textContent = '▶ 继续观看：' + (epName || ('第 ' + (e + 1) + ' 集')) + ' ' + fmtTime(pos);
    mount.appendChild(a);
    mount.style.display = 'block';
  }

  // 本地（游客）路径：原 v1 逻辑原样保留。
  function renderDetailResumeLocal(mount, videoId) {
    var arr = getIndex(), ent = null, i;
    for (i = 0; i < arr.length; i++) {
      if (String(arr[i].id) === String(videoId)) { ent = arr[i]; break; }
    }
    if (!ent || !(ent.pos > RESUME_MIN) || !(ent.dur > 0)) return;
    var rec = readEp(ent.id, ent.s, ent.e);
    if (!rec || rec.pos <= RESUME_MIN) return;
    if (rec.ep && ent.ep && rec.ep !== ent.ep) return; // 集名对不上：源方重排过，不显示
    renderResumeLink(mount, videoId, ent.s, ent.e, ent.ep, ent.pos);
  }

  function renderDetailResume(mount, videoId) {
    if (!mount || !videoId) return;
    if (window.VS_LOGGED_IN) {
      // 登录用户：先读服务端最新进度；失败、无记录或超时都回落本地。
      ajaxJSON('GET', '/api/progress?video_id=' + videoId, null, 1500, function (ok, text) {
        var d = null;
        if (ok) { try { d = JSON.parse(text); } catch (e) {} }
        if (d && d.found && d.pos > RESUME_MIN && d.dur > 0) {
          renderResumeLink(mount, videoId, d.src, d.ep, d.ep_name, d.pos);
        } else {
          renderDetailResumeLocal(mount, videoId);
        }
      });
      return;
    }
    renderDetailResumeLocal(mount, videoId);
  }

  window.VSProgress = {
    getEpisode: readEp,
    getIndex: getIndex,
    renderDetailResume: renderDetailResume,
    fmtTime: fmtTime
  };

  // ---------- 播放页：续播 + 保存（无 #player 的页面到此为止） ----------
  var video = document.getElementById('player');
  if (!video) return;

  var vid = parseInt(qParam('id') || '0', 10);
  var srcIdx = parseInt(qParam('s') || '0', 10);
  var epIdx = parseInt(qParam('e') || '0', 10);
  if (!vid) return;
  // 房间模式：位置由房主同步接管，不续播、不保存、不写索引。
  if (qParam('room') !== '') return;

  function currentEpName() {
    var on = document.querySelector('.eps a.on');
    if (on) return trim(on.textContent);
    var m = document.querySelector('.ptitle .muted');
    if (m) return trim(m.textContent).replace(/^·\s*/, '');
    return '';
  }
  function videoName() {
    var a = document.querySelector('.ptitle a');
    return a ? trim(a.textContent) : '';
  }

  var epName = currentEpName();
  var vName = videoName();
  var poster = video.getAttribute('poster') || '';
  // 登录用户：服务端进度优先，本地记录是兜底；游客：纯本地 v1。
  var LOGGED = !!window.VS_LOGGED_IN;
  var serverReady = !LOGGED; // 游客无服务端记录可等；登录用户等接口返回或超时
  var saved = readEp(vid, srcIdx, epIdx);
  // 集名核对：保存的集名与当前页集名不一致，说明源方重排了，丢弃本集记录。
  if (saved && saved.ep && epName && saved.ep !== epName) {
    lsDel(epKey(vid, srcIdx, epIdx));
    saved = null;
  }

  function postServerProgress(pos, dur, done) {
    if (!LOGGED) return;
    var payload = { video_id: vid, src: srcIdx, ep: epIdx,
      pos: Math.floor(pos), dur: Math.floor(dur), ep_name: epName, updated: Date.now() };
    if (done) payload.done = true;
    ajaxJSON('POST', '/api/progress', JSON.stringify(payload), 5000, function () {});
  }

  // 服务端记录进来后的取舍：集名对不上丢弃；本地比服务端新
  // （上次 pagehide 时服务端没来得及写）就把本地推上去、续播仍用
  // 本地；否则续播用服务端记录。
  function useServerRecord(rec) {
    if (!rec || !rec.found) return;
    if (rec.ep_name && epName && rec.ep_name !== epName) return;
    if (saved && saved.updated && rec.updated && saved.updated > rec.updated) {
      postServerProgress(saved.pos, saved.dur, false);
      return;
    }
    if (rec.pos > RESUME_MIN) {
      saved = { pos: rec.pos, dur: rec.dur, ep: rec.ep_name || epName, updated: rec.updated };
    } else {
      saved = null;
    }
  }

  if (LOGGED) {
    ajaxJSON('GET', '/api/progress?video_id=' + vid + '&src=' + srcIdx + '&ep=' + epIdx, null, 1500,
      function (ok, text) {
        if (ok) {
          var d = null;
          try { d = JSON.parse(text); } catch (e) {}
          if (d) useServerRecord(d);
        }
        serverReady = true;
        attemptSeek();
      });
    // 兜底：接口再慢也不拖住 seek，最多等 1.8 秒就按本地记录续播。
    setTimeout(function () {
      if (!serverReady) { serverReady = true; attemptSeek(); }
    }, 1800);
  }

  // 播放页加载即把片名/集名/海报写入最近观看索引（位置等首次保存时再填）。
  touchIndex({ id: vid, name: vName, pic: poster, s: srcIdx, e: epIdx, ep: epName });

  function clearRecord() {
    lsDel(epKey(vid, srcIdx, epIdx));
    var arr = getIndex();
    for (var i = 0; i < arr.length; i++) {
      if (String(arr[i].id) === String(vid) && arr[i].s === srcIdx && arr[i].e === epIdx) { delIndex(vid); break; }
    }
    if (LOGGED) postServerProgress(0, 0, true);
  }

  // ---------- 续播 ----------
  // 时机：loadedmetadata（HLS 此时已就绪，seek 才有效；hls 实例不对外暴露，
  // 所以不用 MANIFEST_PARSED，监听 video 元素的 loadedmetadata 等价）。
  // 另加一次 canplay / 2.5 秒兜底重试：老内核上首次 seek 有时没粘住。
  var seekDone = false, userSeeked = false, retried = false, expectSeek = false, attemptAt = 0;

  video.addEventListener('seeking', function () {
    if (expectSeek) { expectSeek = false; return; } // 这次 seek 是我们发起的
    userSeeked = true; // 用户手动 seek：之后不再自动重试，避免跟人抢位置
  });
  video.addEventListener('seeked', function () {
    if (seekDone || !saved) return;
    if (Math.abs(video.currentTime - saved.pos) <= 3) {
      seekDone = true;
      showToast('已续播到 ' + fmtTime(saved.pos));
    }
  });

  function attemptSeek() {
    if (seekDone || userSeeked || !saved) return;
    if (!serverReady) return; // 登录用户：等服务端进度回来（或超时）再 seek
    var dur = video.duration;
    if (!isFinite(dur) || dur <= 0) return; // 元数据还没好 / 直播流：等 loadedmetadata
    if (saved.pos <= RESUME_MIN) { seekDone = true; return; }
    if (saved.pos >= dur * RESUME_END) { clearRecord(); seekDone = true; return; } // 接近播完：视为看完
    expectSeek = true;
    try { video.currentTime = saved.pos; } catch (err) { expectSeek = false; return; }
    attemptAt = Date.now();
  }
  function retrySeek() {
    if (seekDone || userSeeked || retried || !saved || !attemptAt) return;
    if (Date.now() - attemptAt < 1000) return; // 第一次 seek 还在路上，别催
    if (Math.abs(video.currentTime - saved.pos) <= 3) {
      seekDone = true;
      showToast('已续播到 ' + fmtTime(saved.pos));
      return;
    }
    retried = true;
    attemptSeek();
  }
  video.addEventListener('loadedmetadata', attemptSeek);
  video.addEventListener('canplay', retrySeek);
  setTimeout(retrySeek, 2500);
  if (video.readyState >= 1) attemptSeek();

  // ---------- 保存 ----------
  var lastSaveAt = 0, lastSavedPos = -1;
  var lastServerSaveAt = 0;

  function saveNow() {
    if (video.ended) return;
    var pos = video.currentTime, dur = video.duration;
    // 不存 10 秒内的位置；这也挡住了 pagehide 时 play.js 拆播放器后
    // currentTime 被清零的误写（0 永远不会覆盖已有记录）。
    if (!isFinite(pos) || pos <= RESUME_MIN) return;
    if (!isFinite(dur) || dur <= 0) dur = 0;
    lsSet(epKey(vid, srcIdx, epIdx), JSON.stringify({
      pos: Math.floor(pos), dur: Math.floor(dur), ep: epName, updated: Date.now()
    }));
    lastSavedPos = pos;
    lastSaveAt = Date.now();
    putIndex({ id: vid, name: vName, pic: poster, s: srcIdx, e: epIdx, ep: epName,
      pos: Math.floor(pos), dur: Math.floor(dur), updated: Date.now() });
    // 登录用户：本地照写（永远是兜底），同时写服务端（同样 5 秒节流；
    // 服务端写失败不影响本地，下次打开播放页会把更新的本地记录推上去）。
    if (LOGGED && Date.now() - lastServerSaveAt >= 5000) {
      lastServerSaveAt = Date.now();
      postServerProgress(pos, dur, false);
    }
  }

  video.addEventListener('timeupdate', function () {
    if (Date.now() - lastSaveAt < 5000) return;
    if (lastSavedPos >= 0 && Math.abs(video.currentTime - lastSavedPos) <= 2) return;
    saveNow();
  });
  video.addEventListener('pause', saveNow);
  video.addEventListener('ended', function () {
    clearRecord();
    lastSavedPos = -1;
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) saveNow();
  });
  // 注意：progress.js 在 play.html 里排在 play.js 之前引入，
  // 所以这个 pagehide 回调先于 play.js 的播放器拆除执行，
  // 读到的 currentTime 仍是真实进度。
  window.addEventListener('pagehide', saveNow);
})();
