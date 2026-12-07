/* 微聊管理后台（v18）：统计 + 用户管理 + 聊天记录 + 群聊列表。
   全部接口走 HttpOnly cookie（登录后由服务端发，JS 不碰 token）。
   后端内容不经过聊天应用的转义，这里展示前统一转义。 */
(function () {
  'use strict';
  var loginView = document.getElementById('loginView');
  var adminView = document.getElementById('adminView');
  var hintEl = document.getElementById('adminHint');
  var loginHintEl = document.getElementById('adminLoginHint');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtTime(ts) {
    if (!ts) return '';
    var d = new Date(ts * 1000);
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function api(path, opts) {
    opts = opts || {};
    opts.credentials = 'same-origin';
    opts.headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    return fetch(path, opts).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        return { status: res.status, body: body };
      });
    });
  }
  function note(msg) { hintEl.textContent = msg || ''; }

  function showLogin() {
    loginView.style.display = '';
    adminView.style.display = 'none';
  }
  function showAdmin() {
    loginView.style.display = 'none';
    adminView.style.display = '';
  }

  /* ---------- 登录 ---------- */
  var passEl = document.getElementById('adminPass');
  document.getElementById('adminLoginBtn').addEventListener('click', function () {
    var pw = passEl.value;
    if (!pw) { loginHintEl.textContent = '请输入站长密码'; return; }
    loginHintEl.textContent = '';
    api('/api/admin/login', { method: 'POST', body: JSON.stringify({ password: pw }) }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        passEl.value = '';
        boot();
      } else if (res.status === 429) {
        loginHintEl.textContent = '尝试次数过多，请 1 分钟后再试';
      } else {
        loginHintEl.textContent = '登录失败';
      }
    }).catch(function () { loginHintEl.textContent = '网络错误，请重试'; });
  });
  passEl.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') document.getElementById('adminLoginBtn').click();
  });
  document.getElementById('adminLogoutBtn').addEventListener('click', function () {
    api('/api/admin/logout', { method: 'POST', body: '{}' }).then(function () { showLogin(); });
  });

  /* ---------- 统计 ---------- */
  function loadStats() {
    return api('/api/admin/stats').then(function (res) {
      if (res.status === 401) { showLogin(); return false; }
      if (res.status !== 200 || !res.body.ok) { note('统计加载失败'); return false; }
      var b = res.body;
      var cards = [
        ['用户总数', b.users], ['群聊总数', b.rooms], ['消息总数', b.messages],
        ['今日新增用户', b.today_users], ['今日消息', b.today_messages], ['朋友圈帖子', b.moments]
      ];
      document.getElementById('statsRow').innerHTML = cards.map(function (c) {
        return '<div class="stat-card"><div class="num">' + c[1] + '</div><div class="label">' + c[0] + '</div></div>';
      }).join('');
      return true;
    });
  }

  /* ---------- tab 切换 ---------- */
  var tabs = document.querySelectorAll('.tabs .tab');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.classList.remove('active'); });
      t.classList.add('active');
      document.getElementById('tabUsers').style.display = t.dataset.tab === 'users' ? '' : 'none';
      document.getElementById('tabMessages').style.display = t.dataset.tab === 'messages' ? '' : 'none';
      document.getElementById('tabRooms').style.display = t.dataset.tab === 'rooms' ? '' : 'none';
      if (t.dataset.tab === 'messages') loadMessages(true);
      if (t.dataset.tab === 'rooms') loadRooms();
    });
  });

  /* ---------- 用户管理 ---------- */
  var userOffset = 0, userTotal = 0, userLimit = 50;
  var userSearchEl = document.getElementById('userSearch');
  function loadUsers() {
    var q = userSearchEl.value.trim();
    api('/api/admin/users?limit=' + userLimit + '&offset=' + userOffset + '&q=' + encodeURIComponent(q)).then(function (res) {
      if (res.status === 401) { showLogin(); return; }
      if (res.status !== 200 || !res.body.ok) { note('用户列表加载失败'); return; }
      userTotal = res.body.total || 0;
      var rows = (res.body.users || []).map(function (u) {
        var st = u.disabled ? '<span class="tag-disabled">已禁用</span>' : '<span class="tag-ok">正常</span>';
        var btn = u.disabled
          ? '<button type="button" class="btn-warn" data-uid="' + u.id + '" data-dis="0">解禁</button>'
          : '<button type="button" class="btn-danger" data-uid="' + u.id + '" data-dis="1">禁用</button>';
        return '<tr><td>' + u.id + '</td><td>' + esc(u.username) + '</td><td>' + esc(u.display_name) + '</td>' +
          '<td>' + esc(u.uid) + '</td><td>' + fmtTime(u.created_at) + '</td><td>' + u.rooms + '</td>' +
          '<td>' + st + '</td><td>' + btn + '</td></tr>';
      }).join('');
      document.getElementById('userTableBody').innerHTML = rows || '<tr><td colspan="8" class="muted">没有用户</td></tr>';
      document.getElementById('userPageInfo').textContent = '共 ' + userTotal + ' 人，第 ' + (Math.floor(userOffset / userLimit) + 1) + ' 页';
    }).catch(function () { note('网络错误'); });
  }
  document.getElementById('userSearchBtn').addEventListener('click', function () { userOffset = 0; loadUsers(); });
  userSearchEl.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { userOffset = 0; loadUsers(); } });
  document.getElementById('userPrevBtn').addEventListener('click', function () {
    if (userOffset >= userLimit) { userOffset -= userLimit; loadUsers(); }
  });
  document.getElementById('userNextBtn').addEventListener('click', function () {
    if (userOffset + userLimit < userTotal) { userOffset += userLimit; loadUsers(); }
  });
  document.getElementById('userTableBody').addEventListener('click', function (ev) {
    var btn = ev.target.closest('button[data-uid]');
    if (!btn) return;
    var uid = parseInt(btn.dataset.uid, 10);
    var dis = parseInt(btn.dataset.dis, 10);
    if (!confirm(dis ? '确定禁用该用户吗？禁用后他无法登录、无法发消息，数据保留。' : '确定解禁该用户吗？')) return;
    api('/api/admin/user/disable', { method: 'POST', body: JSON.stringify({ user_id: uid, disabled: dis }) }).then(function (res) {
      if (res.status === 200 && res.body.ok) { note(''); loadUsers(); }
      else if (res.status === 401) { showLogin(); }
      else note(res.body.error || '操作失败');
    }).catch(function () { note('网络错误'); });
  });

  /* ---------- 聊天记录 ---------- */
  var msgBefore = 0, msgRoomId = 0;
  var msgRoomSelect = document.getElementById('msgRoomSelect');
  var msgSearchEl = document.getElementById('msgSearch');
  var msgListEl = document.getElementById('msgList');
  function loadRoomsForSelect() {
    return api('/api/admin/rooms').then(function (res) {
      if (res.status !== 200 || !res.body.ok) return;
      var opts = '<option value="0">全部房间</option>';
      (res.body.rooms || []).forEach(function (r) {
        opts += '<option value="' + r.id + '">' + esc(r.name) + '（' + r.type + '）</option>';
      });
      msgRoomSelect.innerHTML = opts;
      msgRoomSelect.value = String(msgRoomId);
    });
  }
  function kindLabel(k) {
    return { text: '文字', image: '图片', voice: '语音', video: '视频', file: '文件' }[k] || k;
  }
  function loadMessages(reset) {
    if (reset) { msgBefore = 0; msgListEl.innerHTML = ''; }
    msgRoomId = parseInt(msgRoomSelect.value, 10) || 0;
    var q = msgSearchEl.value.trim();
    api('/api/admin/messages?room_id=' + msgRoomId + '&limit=50&before=' + msgBefore + '&q=' + encodeURIComponent(q)).then(function (res) {
      if (res.status === 401) { showLogin(); return; }
      if (res.status !== 200 || !res.body.ok) { note('聊天记录加载失败'); return; }
      var list = res.body.messages || [];
      if (!list.length && msgBefore === 0) {
        msgListEl.innerHTML = '<div class="msg-empty">没有消息</div>';
      } else {
        list.forEach(function (m) {
          if (m.id < msgBefore || msgBefore === 0) msgBefore = m.id;
          var div = document.createElement('div');
          div.className = 'msg-item';
          div.dataset.id = m.id;
          var body = m.recalled
            ? '<span class="recalled">' + esc(m.nick) + ' 撤回了一条消息</span>'
            : esc(m.content);
          div.innerHTML = '<div class="meta"><div class="nick">' + esc(m.nick) + '</div>' +
            '<div>' + esc(m.room_name) + ' · ' + fmtTime(m.created_at) + '</div>' +
            '<div>#' + m.id + ' · ' + esc(m.user_id) + '</div></div>' +
            '<div class="body"><span class="kind">[' + kindLabel(m.kind) + ']</span> ' + body + '</div>' +
            '<button type="button" class="btn-danger del" data-mid="' + m.id + '">删除</button>';
          msgListEl.appendChild(div);
        });
      }
      document.getElementById('msgMoreBtn').style.display = res.body.has_more ? '' : 'none';
    }).catch(function () { note('网络错误'); });
  }
  document.getElementById('msgSearchBtn').addEventListener('click', function () { loadMessages(true); });
  msgSearchEl.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') loadMessages(true); });
  msgRoomSelect.addEventListener('change', function () { loadMessages(true); });
  document.getElementById('msgMoreBtn').addEventListener('click', function () { loadMessages(false); });
  msgListEl.addEventListener('click', function (ev) {
    var btn = ev.target.closest('button[data-mid]');
    if (!btn) return;
    var mid = parseInt(btn.dataset.mid, 10);
    if (!confirm('确定删除这条消息吗？（软删除，房内会显示“已被管理员删除”）')) return;
    api('/api/admin/message/delete', { method: 'POST', body: JSON.stringify({ id: mid }) }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        var item = msgListEl.querySelector('.msg-item[data-id="' + mid + '"]');
        if (item) item.remove();
      } else if (res.status === 401) { showLogin(); }
      else note(res.body.error || '删除失败');
    }).catch(function () { note('网络错误'); });
  });

  /* ---------- 群聊列表 ---------- */
  function loadRooms() {
    api('/api/admin/rooms').then(function (res) {
      if (res.status === 401) { showLogin(); return; }
      if (res.status !== 200 || !res.body.ok) { note('群聊列表加载失败'); return; }
      var rows = (res.body.rooms || []).map(function (r) {
        var typeName = { 'default': '官方群', 'group': '群聊', 'private': '私聊', 'match': '匹配' }[r.type] || r.type;
        return '<tr><td>' + r.id + '</td><td>' + esc(r.name) + '</td><td>' + typeName + '</td>' +
          '<td>' + r.creator_id + '</td><td>' + r.members + '</td><td>' + r.messages + '</td>' +
          '<td>' + fmtTime(r.created_at) + '</td></tr>';
      }).join('');
      document.getElementById('roomTableBody').innerHTML = rows || '<tr><td colspan="7" class="muted">没有群聊</td></tr>';
    }).catch(function () { note('网络错误'); });
  }

  /* ---------- 启动 ---------- */
  function boot() {
    loadStats().then(function (ok) {
      if (!ok) return;
      showAdmin();
      loadUsers();
      loadRoomsForSelect();
    });
  }
  boot();
})();
