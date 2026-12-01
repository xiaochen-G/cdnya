// autonext.js — 自动下一集（阶段 2 之 B）
// video 'ended' → 3 秒倒计时 → 跳下一集；点 toast / 手动点别的集 /
// 重新播放都取消倒计时。房间模式（URL 带 room=）不触发。
// 与 progress.js 的 'ended'（清断点记录）共存：两者各自监听，互不干扰。
// 跳转规则：同源下一序号 → 本源最后一集则跳下一个源第 1 集 →
// 都没有则 toast“已播完”。集数/源全部从页面现有的 .eps 链接按
// 文档顺序读，不硬编码。ES5 plain；不碰 progress.js。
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

  // 房间模式：进度由房主同步接管，不自动跳集。
  if (qParam('room') !== '') return;
  var video = document.getElementById('player');
  if (!video) return;

  var timer = null, remain = 0;
  var toast = null, hideTm = null;

  function ensureToast() {
    if (toast) return toast;
    toast = document.createElement('div');
    toast.id = 'vsNextToast';
    toast.style.cssText = 'position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:9999;max-width:88%;background:rgba(17,24,39,.94);color:#fff;font-size:14px;line-height:1.5;padding:10px 16px;border-radius:10px;box-shadow:0 4px 16px rgba(0,0,0,.3);cursor:pointer;display:none;text-align:center;';
    toast.onclick = cancel;
    document.body.appendChild(toast);
    return toast;
  }
  function hideToast() {
    if (hideTm) { clearTimeout(hideTm); hideTm = null; }
    if (toast) toast.style.display = 'none';
  }
  // 一次性提示（播完时用），ms 毫秒后自动消失。
  function showMsg(text, ms) {
    var t = ensureToast();
    t.textContent = text;
    t.style.display = 'block';
    if (hideTm) clearTimeout(hideTm);
    hideTm = setTimeout(hideToast, ms || 3000);
  }
  function cancel() {
    if (timer) { clearInterval(timer); timer = null; }
    hideToast();
  }

  // 下一集：.eps a 按文档顺序排列 = 源顺序 × 集顺序，当前集 .on
  // 的下一个链接就是目标——同源下一集，或本源末集时下一个源第 1 集。
  function findNext() {
    var links = document.querySelectorAll('.eps a');
    if (!links || !links.length) return null;
    var cur = document.querySelector('.eps a.on');
    if (!cur) return null; // 当前集没标 on：不猜，避免跳错集
    var i;
    for (i = 0; i < links.length; i++) {
      if (links[i] === cur) {
        if (i + 1 < links.length) {
          return { href: links[i + 1].getAttribute('href'), name: trim(links[i + 1].textContent) };
        }
        return null; // 已是最后一源最后一集
      }
    }
    return null;
  }

  function startCountdown(next) {
    cancel();
    remain = 3;
    var t = ensureToast();
    function label() {
      return '即将播放下一集' + (next.name ? '：' + next.name : '') + '（' + remain + ' 秒），点我取消';
    }
    t.textContent = label();
    t.style.display = 'block';
    timer = setInterval(function () {
      remain--;
      if (remain <= 0) {
        clearInterval(timer);
        timer = null;
        location.href = next.href;
        return;
      }
      t.textContent = label();
    }, 1000);
  }

  video.addEventListener('ended', function () {
    try {
      var next = findNext();
      if (!next || !next.href) { showMsg('已播完', 3000); return; }
      startCountdown(next);
    } catch (e) {}
  });

  // 倒计时内用户手动点站内链接（通常是别的集）：取消倒计时。
  // 捕获阶段监听，与 play.js 的播放器拆除监听互不干扰。
  document.addEventListener('click', function (ev) {
    if (!timer) return;
    var el = ev.target;
    while (el && el !== document) {
      if (el.tagName === 'A' && el.getAttribute('href')) { cancel(); return; }
      el = el.parentNode;
    }
  }, true);
  // 倒计时内用户点了播放（重播本集）：取消倒计时。
  video.addEventListener('play', function () { if (timer) cancel(); });
})();
