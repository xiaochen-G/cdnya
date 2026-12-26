// 自研轻量评论（替代 Waline，2026-11-30）：配置从 #comments 元素的
// data 属性读取（data-path / data-turnstile / data-roomcheck），与本站
// 同源 /api/comments 通信。无框架、无构建；ES5 写法，照顾老内核浏览器。
// 用户内容一律用 textContent 写入 DOM，绝不拼 innerHTML。
(function () {
  var el = document.getElementById('comments');
  if (!el) return;
  if (el.getAttribute('data-roomcheck') && new URLSearchParams(location.search).get('room')) return;

  var path = el.getAttribute('data-path') || '';
  var siteKey = el.getAttribute('data-turnstile') || '';
  var page = 1, pages = 1, total = 0;
  var openReply = null;

  // 布局样式：只做排版，颜色全部复用站内 CSS 变量，不另起视觉。
  var st = document.createElement('style');
  st.textContent = [
    '.cmt-list{margin:0 0 8px}',
    '.cmt{padding:12px 0;border-top:1px solid var(--line)}',
    '.cmt:first-child{border-top:0}',
    '.cmt-head{font-size:13px;color:var(--sub);margin-bottom:4px}',
    '.cmt-head b{color:var(--ink);font-size:14px;margin-right:8px}',
    '.cmt-body{font-size:14px;line-height:1.8;color:var(--body);white-space:pre-wrap;word-break:break-word}',
    '.cmt-replies{margin:10px 0 0 14px;padding-left:12px;border-left:2px solid var(--line)}',
    '.cmt-reply-link{background:none;border:0;color:var(--accent);font-size:13px;cursor:pointer;padding:2px 0}',
    '.cmt-form{margin:12px 0 6px}',
    '.cmt-form input,.cmt-form textarea{width:100%;box-sizing:border-box;background:#F2F7FE;border:1px solid var(--line);border-radius:12px;padding:9px 12px;font-size:14px;color:var(--ink);outline:none;margin-bottom:8px}',
    '.cmt-form input:focus,.cmt-form textarea:focus{border-color:var(--accent)}',
    '.cmt-form textarea{min-height:74px;resize:vertical}',
    '.cmt-form .row2{display:flex;gap:8px}',
    '.cmt-form .row2 input{flex:1;min-width:0}',
    '.cmt-btn{background:var(--grad);color:#fff;border:0;border-radius:999px;padding:9px 22px;font-size:14px;font-weight:700;cursor:pointer}',
    '.cmt-btn:hover{filter:brightness(1.08)}',
    '.cmt-msg{font-size:13px;color:var(--sub);margin:6px 0}',
    '.cmt-pager{display:flex;gap:14px;align-items:center;justify-content:center;padding:10px 0 6px;font-size:14px}',
    '.cmt-pager button{background:var(--chip);border:1px solid transparent;border-radius:999px;padding:6px 16px;font-size:14px;color:var(--body);cursor:pointer}',
    '.cmt-pager button:disabled{opacity:.45;cursor:default}'
  ].join('\n');
  document.head.appendChild(st);

  var formWrap = document.createElement('div');
  var listEl = document.createElement('div');
  listEl.className = 'cmt-list';
  var pagerEl = document.createElement('div');
  pagerEl.className = 'cmt-pager';
  el.appendChild(formWrap);
  el.appendChild(listEl);
  el.appendChild(pagerEl);

  function api(method, url, body, cb) {
    var x = new XMLHttpRequest();
    try { var t = localStorage.getItem('vs_entry') || ''; if (t && !/[?&]et=/.test(url)) url += (url.indexOf('?') >= 0 ? '&' : '?') + 'et=' + encodeURIComponent(t); } catch (e) {}
    x.open(method, url, true);
    x.setRequestHeader('Content-Type', 'application/json');
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var data = null;
      try { data = JSON.parse(x.responseText); } catch (e) {}
      cb(x.status, data);
    };
    x.send(body ? JSON.stringify(body) : null);
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtTime(ts) {
    var d = new Date(ts * 1000);
    var s = pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (d.getFullYear() !== new Date().getFullYear()) s = d.getFullYear() + '-' + s;
    return s;
  }

  // ---- Turnstile：只在有 site key 时渲染官方 widget（每个表单一个实例） ----
  var tsLoading = false, tsQueue = [];
  function loadTurnstile(div, cb) {
    if (window.turnstile) {
      try { cb(window.turnstile.render(div, {sitekey: siteKey})); } catch (e) { cb(null); }
      return;
    }
    tsQueue.push([div, cb]);
    if (tsLoading) return;
    tsLoading = true;
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.defer = true;
    s.onload = function () {
      tsLoading = false;
      var q = tsQueue;
      tsQueue = [];
      for (var i = 0; i < q.length; i++) {
        (function (item) {
          try { item[1](window.turnstile.render(item[0], {sitekey: siteKey})); } catch (e) { item[1](null); }
        })(q[i]);
      }
    };
    document.head.appendChild(s);
  }

  function renderComment(c) {
    var box = document.createElement('div');
    box.className = 'cmt';
    var head = document.createElement('div');
    head.className = 'cmt-head';
    var nick = document.createElement('b');
    nick.textContent = c.nick;
    head.appendChild(nick);
    head.appendChild(document.createTextNode(fmtTime(c.created_at)));
    box.appendChild(head);
    var body = document.createElement('div');
    body.className = 'cmt-body';
    body.textContent = c.content;
    box.appendChild(body);
    var link = document.createElement('button');
    link.type = 'button';
    link.className = 'cmt-reply-link';
    link.textContent = '回复';
    link.onclick = function () { showReplyForm(box, c.id); };
    box.appendChild(link);
    if (c.replies && c.replies.length) {
      var reps = document.createElement('div');
      reps.className = 'cmt-replies';
      for (var i = 0; i < c.replies.length; i++) reps.appendChild(renderComment(c.replies[i]));
      box.appendChild(reps);
    }
    return box;
  }

  function buildForm(parentId, onDone) {
    var widgetId = null;
    var f = document.createElement('form');
    f.className = 'cmt-form';
    var row = document.createElement('div');
    row.className = 'row2';
    var nickIn = document.createElement('input');
    nickIn.type = 'text';
    nickIn.maxLength = 20;
    nickIn.placeholder = '昵称（必填）';
    nickIn.required = true;
    var mailIn = document.createElement('input');
    mailIn.type = 'email';
    mailIn.maxLength = 100;
    mailIn.placeholder = '邮箱（可选，不公开）';
    row.appendChild(nickIn);
    row.appendChild(mailIn);
    var ta = document.createElement('textarea');
    ta.maxLength = 2000;
    ta.placeholder = parentId ? '写下你的回复…' : '写下你的评论…';
    ta.required = true;
    var msg = document.createElement('div');
    msg.className = 'cmt-msg';
    var btn = document.createElement('button');
    btn.type = 'submit';
    btn.className = 'cmt-btn';
    btn.textContent = '发表';
    f.appendChild(row);
    f.appendChild(ta);
    if (siteKey) {
      var tsDiv = document.createElement('div');
      tsDiv.style.margin = '2px 0 10px';
      f.appendChild(tsDiv);
      loadTurnstile(tsDiv, function (id) { widgetId = id; });
    }
    f.appendChild(btn);
    f.appendChild(msg);
    f.onsubmit = function (ev) {
      ev.preventDefault();
      var token = '';
      if (siteKey && window.turnstile && widgetId !== null) {
        try { token = window.turnstile.getResponse(widgetId) || ''; } catch (e) {}
      }
      btn.disabled = true;
      msg.textContent = '发送中…';
      api('POST', '/api/comments', {
        path: path,
        nick: nickIn.value,
        mail: mailIn.value,
        content: ta.value,
        parent_id: parentId,
        turnstile: token
      }, function (status, data) {
        btn.disabled = false;
        if (status === 200 && data && data.ok) {
          msg.textContent = '已发表';
          if (siteKey && window.turnstile && widgetId !== null) {
            try { window.turnstile.reset(widgetId); } catch (e) {}
          }
          ta.value = '';
          load(1);
          if (onDone) onDone();
        } else {
          msg.textContent = (data && data.error) ? data.error : '发送失败，请再试一次';
        }
      });
    };
    return f;
  }

  function showReplyForm(box, parentId) {
    if (openReply) {
      if (openReply.parentNode) openReply.parentNode.removeChild(openReply);
      openReply = null;
    }
    var f = buildForm(parentId, function () { openReply = null; });
    box.appendChild(f);
    openReply = f;
    var ta = f.querySelector('textarea');
    if (ta) ta.focus();
  }

  function renderPager() {
    pagerEl.textContent = '';
    var prev = document.createElement('button');
    prev.type = 'button';
    prev.textContent = '上一页';
    prev.disabled = page <= 1;
    prev.onclick = function () { if (page > 1) load(page - 1); };
    var info = document.createElement('span');
    info.textContent = page + ' / ' + pages + '（共 ' + total + ' 条）';
    var next = document.createElement('button');
    next.type = 'button';
    next.textContent = '下一页';
    next.disabled = page >= pages;
    next.onclick = function () { if (page < pages) load(page + 1); };
    pagerEl.appendChild(prev);
    pagerEl.appendChild(info);
    pagerEl.appendChild(next);
  }

  function load(p) {
    page = p;
    api('GET', '/api/comments?path=' + encodeURIComponent(path) + '&page=' + p, null, function (status, data) {
      listEl.textContent = '';
      if (status !== 200 || !data) {
        var err = document.createElement('div');
        err.className = 'cmt-msg';
        err.textContent = '评论加载失败，请刷新再试';
        listEl.appendChild(err);
        return;
      }
      pages = data.pages || 1;
      total = data.total || 0;
      page = data.page || p;
      var cs = data.comments || [];
      if (!cs.length) {
        var empty = document.createElement('div');
        empty.className = 'cmt-msg';
        empty.textContent = '还没有评论，来抢沙发吧';
        listEl.appendChild(empty);
      }
      for (var i = 0; i < cs.length; i++) listEl.appendChild(renderComment(cs[i]));
      renderPager();
    });
  }

  formWrap.appendChild(buildForm(0, null));
  load(1);
})();
