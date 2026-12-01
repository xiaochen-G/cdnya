// continue.js — 首页“继续观看”一行
// 登录用户：优先读服务端 /api/progress/list（跨设备同步）；
// 请求失败、超时或服务端为空时回落 localStorage（游客旧记录、
// 或登录前留下的本地记录）。游客：纯 localStorage，和 v1 一样。
// 依赖 progress.js（VSProgress.getIndex / fmtTime），必须先引入。
// 没有可续播的记录时整行不显示。
(function () {
  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else { fn(); }
  }

  function ajaxJSON(url, timeout, cb) {
    var x = new XMLHttpRequest();
    var done = false;
    function finish(ok, text) {
      if (done) return;
      done = true;
      cb(ok, text);
    }
    try {
      x.open('GET', url, true);
      x.timeout = timeout || 2000;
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

  // 服务端条目 {id,name,pic,src,ep,ep_name,pos,dur,updated}
  // 与本地条目 {id,name,pic,s,e,ep,pos,dur,updated} 字段名不同，
  // 这里统一成 {id,name,pic,s,e,ep,pos,dur} 再渲染。
  function normalizeServer(items) {
    var out = [], i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      if (!it || !(it.pos > 10) || !(it.dur > 0)) continue;
      out.push({ id: it.id, name: it.name, pic: it.pic,
        s: it.src, e: it.ep, ep: it.ep_name, pos: it.pos, dur: it.dur });
    }
    return out;
  }

  function localItems() {
    var arr = window.VSProgress ? window.VSProgress.getIndex() : [];
    var items = [], i;
    for (i = 0; i < arr.length; i++) {
      if (arr[i].pos > 10 && arr[i].dur > 0) items.push(arr[i]);
    }
    return items;
  }

  function render(mount, items, synced) {
    function el(tag, cls, text) {
      var d = document.createElement(tag);
      if (cls) d.className = cls;
      if (text !== undefined && text !== null) d.textContent = text;
      return d;
    }

    var head = el('div', 'reshead');
    head.appendChild(el('h2', null, '继续观看'));
    head.appendChild(el('span', 'cnt', synced ? '多设备同步 · 已登录账号' : '断点续播 · 仅保存在本浏览器'));
    mount.appendChild(head);

    var row = el('div', null);
    row.style.cssText = 'display:flex;gap:14px;overflow-x:auto;padding:4px 2px 12px;-webkit-overflow-scrolling:touch;';
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var pct = Math.min(100, Math.round(it.pos / it.dur * 100));
      var a = el('a', 'vcard');
      a.style.cssText = 'flex:0 0 158px;width:158px;';
      a.href = '/play?id=' + it.id + '&s=' + it.s + '&e=' + it.e;
      var poster = el('div', 'poster');
      if (it.pic) {
        var img = document.createElement('img');
        img.loading = 'lazy';
        img.src = it.pic;
        img.alt = it.name || '';
        img.onerror = function () { this.style.display = 'none'; };
        poster.appendChild(img);
      }
      a.appendChild(poster);
      a.appendChild(el('div', 'nm', it.name || ''));
      var epLabel = it.ep || ('第 ' + (it.e + 1) + ' 集');
      a.appendChild(el('div', 'mt', epLabel + ' · ' + window.VSProgress.fmtTime(it.pos) + ' / ' + window.VSProgress.fmtTime(it.dur)));
      var bar = el('div', null);
      bar.style.cssText = 'height:4px;background:#E5E7EB;border-radius:2px;overflow:hidden;margin:8px 2px 0;';
      var fill = el('div', null);
      fill.style.cssText = 'height:100%;width:' + pct + '%;background:#2563EB;border-radius:2px;';
      bar.appendChild(fill);
      a.appendChild(bar);
      row.appendChild(a);
    }
    mount.appendChild(row);
    mount.style.display = 'block';
  }

  ready(function () {
    var mount = document.getElementById('continueRow');
    if (!mount || !window.VSProgress) return;
    if (window.VS_LOGGED_IN) {
      ajaxJSON('/api/progress/list', 2000, function (ok, text) {
        var items = [];
        if (ok) {
          try { items = normalizeServer(JSON.parse(text) || []); } catch (e) { items = []; }
        }
        // 服务端为空（刚登录、还没合并完）或请求失败：回落本地记录。
        var fromServer = items.length > 0;
        if (!items.length) items = localItems();
        if (!items.length) return;
        render(mount, items, fromServer);
      });
      return;
    }
    var items = localItems();
    if (!items.length) return;
    render(mount, items, false);
  });
})();
