// account.js — 用户系统阶段 1：页眉登录态同步、登录/注册表单、
// 收藏按钮、退出登录、登录后把 localStorage 断点记录合并到服务端。
// ES5 plain JS；localStorage 读写全包 try/catch。
(function () {
  function ajax(method, url, body, timeout, cb) {
    var x = new XMLHttpRequest();
    var done = false;
    function finish(ok, status, text) {
      if (done) return;
      done = true;
      cb(ok, status, text);
    }
    try {
      x.open(method, url, true);
      x.timeout = timeout || 8000;
      x.onreadystatechange = function () {
        if (x.readyState !== 4) return;
        var ok = x.status >= 200 && x.status < 300;
        finish(ok, x.status, x.responseText || '');
      };
      x.ontimeout = function () { finish(false, 0, ''); };
      x.onerror = function () { finish(false, 0, ''); };
      if (body !== null && body !== undefined) {
        x.setRequestHeader('Content-Type', 'application/json');
        x.send(body);
      } else {
        x.send();
      }
    } catch (e) {
      finish(false, 0, '');
    }
  }

  function parseJSON(text) {
    try { return JSON.parse(text); } catch (e) { return null; }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function qParam(name) {
    var qs = location.search;
    if (!qs) return '';
    var parts = qs.substring(1).split('&');
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split('=');
      if (kv.length === 2 && kv[0] === name) {
        try { return decodeURIComponent(kv[1].replace(/\+/g, ' ')); } catch (e) { return kv[1]; }
      }
    }
    return '';
  }

  // ---------- 页眉用户区 ----------
  // 服务端直出的是页面渲染时的登录态；首页走全站共享预渲染缓存，
  // 缓存里的页眉恒为“未登录”。只有当 cookie 提示（VS_LOGGED_IN）
  // 与服务端直出不一致时，才请求 /api/me 校准一次并改写页眉；
  // 一致时不发请求。
  function syncHeader() {
    var area = document.getElementById('uarea');
    if (!area) return;
    var rendered = area.getAttribute('data-logged') === '1';
    var hinted = !!window.VS_LOGGED_IN;
    if (rendered === hinted) return;
    ajax('GET', '/api/me', null, 5000, function (ok, status, text) {
      var d = ok ? parseJSON(text) : null;
      if (!d) return;
      var UICON = '<a class="uicon-btn" href="/user" aria-label="用户中心"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.2-3.2 3.8-5 7-5s5.8 1.8 7 5"/></svg></a>';
      if (d.logged) {
        area.setAttribute('data-logged', '1');
        area.innerHTML = UICON;
        bindLogout(area);
      } else {
        area.setAttribute('data-logged', '0');
        area.innerHTML = UICON;
      }
    });
  }

  function doLogout() {
    ajax('POST', '/api/logout', '{}', 5000, function () {
      window.VS_LOGGED_IN = false;
      location.href = '/';
    });
  }

  function bindLogout(root) {
    var scope = root || document;
    var links = scope.querySelectorAll ? scope.querySelectorAll('#logoutLink, #logoutLink2') : [];
    for (var i = 0; i < links.length; i++) {
      (function (el) {
        el.addEventListener('click', function (ev) {
          ev.preventDefault();
          doLogout();
        });
      })(links[i]);
    }
  }

  // ---------- 登录后合并本地断点记录 ----------
  // 把 vsprog:index 里 pos > 10 秒的条目发给 /api/merge（服务端取并集、
  // 新的覆盖旧的）。失败不阻塞跳转：下次打开播放页还会再同步一次。
  function mergeLocalProgress(done) {
    var items = [];
    try {
      if (window.VSProgress && window.VSProgress.getIndex) {
        items = window.VSProgress.getIndex();
      } else {
        var raw = window.localStorage.getItem('vsprog:index');
        if (raw) items = JSON.parse(raw) || [];
      }
    } catch (e) { items = []; }
    var send = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it && it.pos > 10 && it.dur > 0) send.push(it);
    }
    if (!send.length) { done(); return; }
    ajax('POST', '/api/merge', JSON.stringify({ items: send }), 8000, function () { done(); });
  }

  // ---------- 登录 / 注册表单 ----------
  function getTsToken(form) {
    var t = '';
    try {
      var inp = form.querySelector('[name="cf-turnstile-response"]');
      if (inp) t = inp.value || '';
      if (!t && window.turnstile && window.turnstile.getResponse) {
        t = window.turnstile.getResponse() || '';
      }
    } catch (e) { t = ''; }
    return t;
  }

  function resetTs() {
    try { if (window.turnstile && window.turnstile.reset) window.turnstile.reset(); } catch (e) {}
  }

  function bindAuthForm() {
    var form = document.getElementById('authForm');
    if (!form) return;
    var errBox = document.getElementById('authErr');
    var isReg = form.getAttribute('data-register') === '1';
    // 注册页：获取验证码按钮（60 秒倒计时）。
    var codeBtn = document.getElementById('sendCodeBtn');
    if (codeBtn) {
      codeBtn.addEventListener('click', function () {
        var email = form.email ? form.email.value.trim() : '';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          if (errBox) { errBox.textContent = '请先填正确的邮箱地址'; errBox.style.display = 'block'; }
          return;
        }
        codeBtn.disabled = true;
        ajax('POST', '/api/send-code', JSON.stringify({ email: email, turnstile: getTsToken(form) }), 10000,
          function (ok, status, text) {
            var d = parseJSON(text);
            if (!ok || !d || !d.ok) {
              var msg = (d && d.error) ? d.error : '发送失败，请重试';
              if (errBox) { errBox.textContent = msg; errBox.style.display = 'block'; }
              resetTs();
              codeBtn.disabled = false;
              return;
            }
            if (errBox) errBox.style.display = 'none';
            var left = 60;
            codeBtn.textContent = left + 's 后重发';
            var timer = setInterval(function () {
              left--;
              if (left <= 0) {
                clearInterval(timer);
                codeBtn.disabled = false;
                codeBtn.textContent = '获取验证码';
              } else {
                codeBtn.textContent = left + 's 后重发';
              }
            }, 1000);
          });
      });
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var u = form.username ? form.username.value : '';
      var p = form.password ? form.password.value : '';
      // 注册页的 Turnstile token（登录页没有验证框，取不到就传空串）。
      var tsToken = getTsToken(form);
      var body = { username: u, password: p, turnstile: tsToken };
      if (isReg) {
        body.email = form.email ? form.email.value.trim() : '';
        body.code = form.code ? form.code.value.trim() : '';
      }
      if (errBox) errBox.style.display = 'none';
      if (btn) btn.disabled = true;
      ajax('POST', form.getAttribute('data-action'), JSON.stringify(body), 10000,
        function (ok, status, text) {
          if (btn) btn.disabled = false;
          var d = parseJSON(text);
          if (!ok || !d || !d.ok) {
            var msg = (d && d.error) ? d.error : '请求失败，请重试';
            if (errBox) { errBox.textContent = msg; errBox.style.display = 'block'; }
            // 注册失败时重置验证框，让用户可以重新验证再提交。
            resetTs();
            return;
          }
          window.VS_LOGGED_IN = true;
          mergeLocalProgress(function () {
            var next = qParam('next');
            if (next && next.charAt(0) === '/' && next.indexOf('//') !== 0) {
              location.href = next;
            } else {
              location.href = '/user';
            }
          });
        });
    });
  }

  // ---------- 详情页收藏按钮 ----------
  function bindFavBtn() {
    var btn = document.getElementById('favBtn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (!window.VS_LOGGED_IN) {
        location.href = '/login?next=' + encodeURIComponent(location.pathname + location.search);
        return;
      }
      var id = parseInt(btn.getAttribute('data-id') || '0', 10);
      if (!id) return;
      btn.disabled = true;
      ajax('POST', '/api/fav', JSON.stringify({ id: id }), 8000, function (ok, status, text) {
        btn.disabled = false;
        if (status === 401) {
          location.href = '/login?next=' + encodeURIComponent(location.pathname + location.search);
          return;
        }
        var d = ok ? parseJSON(text) : null;
        if (!d) return;
        if (d.on) {
          btn.setAttribute('data-on', '1');
          btn.className = btn.className.replace(/\bon\b/g, '').replace(/\s+$/, '') + ' on';
          btn.textContent = '★ 已收藏';
        } else {
          btn.setAttribute('data-on', '0');
          btn.className = btn.className.replace(/\bon\b/g, '').replace(/\s+$/, '');
          btn.textContent = '☆ 收藏';
        }
      });
    });
  }

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else { fn(); }
  }

  ready(function () {
    syncHeader();
    bindLogout(document);
    bindAuthForm();
    bindFavBtn();
  });

  window.VSAccount = { mergeLocalProgress: mergeLocalProgress };
})();
