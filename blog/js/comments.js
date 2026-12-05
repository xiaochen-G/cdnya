/* 博客自研评论区 — 与 blog-like 同源 /api/comments，Turnstile 防刷。
 * 模板通过 #blog-comments 的 data-* 传入 path / api / sitekey。
 * 渲染一律用 textContent，避免评论内容里的 HTML 被执行。
 * 老内核兼容：不用 AbortController，超时用 Promise.race。 */
(function () {
    'use strict';

    var root = document.getElementById('blog-comments');
    if (!root) return;
    var path = root.getAttribute('data-path') || window.location.pathname;
    var api = root.getAttribute('data-api') || '/api/comments';
    var listEl = root.querySelector('.blog-comments-list');
    var form = document.getElementById('blog-comments-form');
    var nickInput = document.getElementById('bc-nick');
    var contentInput = document.getElementById('bc-content');
    var msgEl = document.getElementById('bc-msg');
    var submitBtn = form ? form.querySelector('.blog-comments-submit') : null;

    function fetchWithTimeout(url, options, ms) {
        var timeout = new Promise(function (resolve, reject) {
            setTimeout(function () { reject(new Error('timeout')); }, ms);
        });
        return Promise.race([fetch(url, options || {}), timeout]);
    }

    function fmtTime(ts) {
        var d = new Date(ts * 1000);
        function p(n) { return (n < 10 ? '0' : '') + n; }
        return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
            ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    }

    function setMsg(text, isErr) {
        if (!msgEl) return;
        msgEl.textContent = text || '';
        msgEl.style.color = isErr ? '#d73a49' : '#2f7cf6';
    }

    function renderList(items) {
        if (!listEl) return;
        listEl.innerHTML = '';
        var count = document.createElement('p');
        count.className = 'blog-comments-count';
        count.textContent = items.length ? ('共 ' + items.length + ' 条评论') : '还没有评论，来抢沙发吧';
        listEl.appendChild(count);
        for (var i = 0; i < items.length; i++) {
            var c = items[i];
            var box = document.createElement('div');
            box.className = 'blog-comment';
            var head = document.createElement('div');
            head.className = 'blog-comment-head';
            var nick = document.createElement('span');
            nick.className = 'blog-comment-nick';
            nick.textContent = c.nick || '匿名';
            var time = document.createElement('span');
            time.className = 'blog-comment-time';
            time.textContent = fmtTime(c.created_at || 0);
            head.appendChild(nick);
            head.appendChild(time);
            var body = document.createElement('div');
            body.className = 'blog-comment-body';
            body.textContent = c.content || '';
            box.appendChild(head);
            box.appendChild(body);
            listEl.appendChild(box);
        }
    }

    function load() {
        if (!listEl) return;
        fetchWithTimeout(api + '?path=' + encodeURIComponent(path), null, 10000)
            .then(function (r) { return r.json(); })
            .then(function (j) {
                if (!j || j.errno !== 0) throw new Error('load failed');
                renderList(j.data || []);
            })
            .catch(function () {
                listEl.innerHTML = '<p class="blog-comments-loading">评论加载失败，请稍后再试。</p>';
            });
    }

    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var nick = (nickInput.value || '').trim();
            var content = (contentInput.value || '').trim();
            if (nick.length < 1 || nick.length > 20) { setMsg('昵称 1-20 字', true); return; }
            if (content.length < 1 || content.length > 2000) { setMsg('内容 1-2000 字', true); return; }
            if (typeof window.turnstile === 'undefined') {
                setMsg('人机验证还没加载好，请稍后再试', true);
                return;
            }
            var token = '';
            try { token = window.turnstile.getResponse() || ''; } catch (err) { token = ''; }
            if (!token) { setMsg('请先完成人机验证', true); return; }
            if (submitBtn) submitBtn.disabled = true;
            setMsg('发表中……', false);
            fetchWithTimeout(api, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: path, nick: nick, content: content, turnstile_token: token })
            }, 15000)
                .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
                .then(function (res) {
                    var j = res.body || {};
                    if (res.status === 429) throw new Error('发得太快了，请 10 秒后再试');
                    if (res.status === 403) throw new Error('人机验证没通过，请再试一次');
                    if (!j || j.errno !== 0) throw new Error(j.errmsg || '发表失败');
                    contentInput.value = '';
                    setMsg('发表成功', false);
                    try { window.turnstile.reset(); } catch (err) { /* 忽略 */ }
                    load();
                })
                .catch(function (err) {
                    setMsg(err && err.message ? err.message : '发表失败，请稍后再试', true);
                    try { window.turnstile.reset(); } catch (e) { /* 忽略 */ }
                })
                .then(function () {
                    if (submitBtn) submitBtn.disabled = false;
                });
        });
    }

    load();
})();
