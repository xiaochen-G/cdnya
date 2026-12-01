// continue.js — 首页“继续观看”一行（localStorage only）
// 依赖 progress.js（VSProgress.getIndex / fmtTime），必须先引入。
// 没有可续播的记录时整行不显示。
(function () {
  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else { fn(); }
  }
  ready(function () {
    var mount = document.getElementById('continueRow');
    if (!mount || !window.VSProgress) return;
    var arr = window.VSProgress.getIndex(), items = [], i;
    for (i = 0; i < arr.length; i++) {
      if (arr[i].pos > 10 && arr[i].dur > 0) items.push(arr[i]);
    }
    if (!items.length) return;

    function el(tag, cls, text) {
      var d = document.createElement(tag);
      if (cls) d.className = cls;
      if (text !== undefined && text !== null) d.textContent = text;
      return d;
    }

    var head = el('div', 'reshead');
    head.appendChild(el('h2', null, '继续观看'));
    head.appendChild(el('span', 'cnt', '断点续播 · 仅保存在本浏览器'));
    mount.appendChild(head);

    var row = el('div', null);
    row.style.cssText = 'display:flex;gap:14px;overflow-x:auto;padding:4px 2px 12px;-webkit-overflow-scrolling:touch;';
    for (i = 0; i < items.length; i++) {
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
  });
})();
