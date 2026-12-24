(function () {
  var appEl = document.getElementById('app');
  var bootEl = document.getElementById('boot');
  var msgsEl = document.getElementById('msgs');
  var inputEl = document.getElementById('input');
  var sendBtn = document.getElementById('send');
  var statusEl = document.getElementById('status');
  var countEl = document.getElementById('count');
  var roomTitleEl = document.getElementById('roomTitle');
  var roomListEl = document.getElementById('roomList');
  var chatPanelEl = document.getElementById('chatPanel');
  var contactsPanelEl = document.getElementById('contactsPanel');
  var listTitleEl = document.getElementById('listTitle'); // 列表顶栏标题“微聊（未读数）”（v11；Kombai 风格改字标）
  var topPlusBtnEl = document.getElementById('topPlusBtn'); // 右上角 + 号（v11）
  var topPlusMenuEl = document.getElementById('topPlusMenu'); // + 号菜单（v11）
  var tabUnreadBadgeEl = document.getElementById('tabUnreadBadge'); // 底部微信 tab 未读角标（v11）
  var friendSearchEl = document.getElementById('friendSearch');
  var friendSearchBtn = document.getElementById('friendSearchBtn');
  var searchResultsEl = document.getElementById('searchResults');
  var requestListEl = document.getElementById('requestList');
  var reqNumEl = document.getElementById('reqNum');
  var friendListEl = document.getElementById('friendList');
  var friendNumEl = document.getElementById('friendNum');
  var sidebarEl = document.getElementById('sidebar');
  var railEl = document.getElementById('rail');
  var railAvatarEl = document.getElementById('railAvatar');
  var tabbarEl = document.getElementById('tabbar');
  var backBtn = document.getElementById('backBtn');
  var meViewEl = document.getElementById('meView');
  var meAvatarEl = document.getElementById('meAvatar');
  var meNameEl = document.getElementById('meName');
  var meUidEl = document.getElementById('meUid');
  var meSigEl = document.getElementById('meSig');
  var meEditBtn = document.getElementById('meEditBtn');
  var meLogoutBtn = document.getElementById('meLogoutBtn');
  // 发现 / 朋友圈
  var discoverViewEl = document.getElementById('discoverView');
  var momentListEl = document.getElementById('momentList');
  var momentEmptyEl = document.getElementById('momentEmpty');
  var momentMoreWrapEl = document.getElementById('momentMoreWrap');
  var momentMoreBtn = document.getElementById('momentMoreBtn');
  var momentComposeBtn = document.getElementById('momentComposeBtn');
  var momentModal = document.getElementById('momentModal');
  var momentTextEl = document.getElementById('momentText');
  var momentCountEl = document.getElementById('momentCount');
  var momentPreviewsEl = document.getElementById('momentPreviews');
  var momentFileEl = document.getElementById('momentFile');
  var momentPickBtn = document.getElementById('momentPickBtn');
  var momentPostBtn = document.getElementById('momentPostBtn');
  var momentHint = document.getElementById('momentHint');
  // 用户资料页（介绍页：点头像 / 通讯录点朋友进）
  var userProfileViewEl = document.getElementById('userProfileView');
  var upBackBtn = document.getElementById('upBackBtn');
  var upMoreBtn = document.getElementById('upMoreBtn');
  var upMoreMenuEl = document.getElementById('upMoreMenu');
  var upDeleteFriendBtn = document.getElementById('upDeleteFriendBtn');
  var upSetBadgeBtn = document.getElementById('upSetBadgeBtn'); // v22：介绍页 … 菜单里的“设置认证”
  var upSetUidBtn = document.getElementById('upSetUidBtn'); // v32：介绍页 … 菜单里的“修改 ID”
  var upBanBtn = document.getElementById('upBanBtn'); // v32：介绍页 … 菜单里的“封禁用户 / 解除封禁”
  var upBanBtnTextEl = document.getElementById('upBanBtnText');
  var upAvatarEl = document.getElementById('upAvatar');
  var upNameEl = document.getElementById('upName');
  var upRealNameEl = document.getElementById('upRealName');
  var upWxIdEl = document.getElementById('upWxId');
  var upRegionEl = document.getElementById('upRegion');
  var upSigEl = document.getElementById('upSig');
  var upRowsEl = document.getElementById('upRows');
  var upFriendInfoRow = document.getElementById('upFriendInfoRow');
  var upPermRow = document.getElementById('upPermRow');
  var upPermValEl = document.getElementById('upPermVal');
  var upMomentsRow = document.getElementById('upMomentsRow');
  var upSendMsgBtn = document.getElementById('upSendMsgBtn');
  var upEditProfileBtn = document.getElementById('upEditProfileBtn');
  var upMomentListEl = document.getElementById('upMomentList');
  var upMomentEmptyEl = document.getElementById('upMomentEmpty');
  var upMomentNoticeEl = document.getElementById('upMomentNotice');
  var upMomentMoreWrapEl = document.getElementById('upMomentMoreWrap');
  var upMomentMoreBtn = document.getElementById('upMomentMoreBtn');
  // 某人的朋友圈整页（v12.1：介绍页点“朋友圈”进）
  var userMomentsViewEl = document.getElementById('userMomentsView');
  var umBackBtn = document.getElementById('umBackBtn');
  var umTitleEl = document.getElementById('umTitle');
  var umMomentListEl = document.getElementById('umMomentList');
  var umMomentEmptyEl = document.getElementById('umMomentEmpty');
  var umMomentNoticeEl = document.getElementById('umMomentNotice');
  var umMomentMoreWrapEl = document.getElementById('umMomentMoreWrap');
  var umMomentMoreBtn = document.getElementById('umMomentMoreBtn');
  // 朋友资料弹窗（v12）：看详情 + 设备注
  var friendInfoModal = document.getElementById('friendInfoModal');
  var fiAvatarEl = document.getElementById('fiAvatar');
  var fiNameEl = document.getElementById('fiName');
  var fiUidEl = document.getElementById('fiUid');
  var fiWxIdEl = document.getElementById('fiWxId');
  var fiRegionEl = document.getElementById('fiRegion');
  var fiSigEl = document.getElementById('fiSig');
  var fiRemarkEl = document.getElementById('fiRemark');
  var saveRemarkBtn = document.getElementById('saveRemarkBtn');
  var fiHint = document.getElementById('fiHint');
  // 权限弹窗（v12）：不看他的朋友圈
  var friendPermModal = document.getElementById('friendPermModal');
  var permHideMomentsEl = document.getElementById('permHideMoments');
  var savePermBtn = document.getElementById('savePermBtn');
  var permHint = document.getElementById('permHint');
  var authAreaEl = document.getElementById('authArea');
  var imgBtn = document.getElementById('imgBtn');
  var videoBtn = document.getElementById('videoBtn');
  var fileBtn = document.getElementById('fileBtn');
  var voiceBtn = document.getElementById('voiceBtn');
  var capsuleEmojiBtn = document.getElementById('capsuleEmojiBtn');
  var plusBtn = document.getElementById('plusBtn');
  var plusPanel = document.getElementById('plusPanel');
  var emojiGridEl = document.getElementById('emojiGrid');
  var emojiCatsEl = document.getElementById('emojiCats');
  var imgFileEl = document.getElementById('imgFile');
  var videoFileEl = document.getElementById('videoFile');
  var docFileEl = document.getElementById('docFile');
  var recBarEl = document.getElementById('recBar');
  var recTimeEl = document.getElementById('recTime');
  var recCancelBtn = document.getElementById('recCancel');
  var recStopBtn = document.getElementById('recStop');
  var lightboxEl = document.getElementById('lightbox');
  var lightboxImgEl = document.getElementById('lightboxImg');
  var emojiPanel = document.getElementById('emojiPanel');
  var roomAvatarEl = document.getElementById('roomAvatar');
  // 群资料弹窗
  var groupInfoModal = document.getElementById('groupInfoModal');
  var giAvatarWrapEl = document.getElementById('giAvatarWrap');
  var giAvatarEl = document.getElementById('giAvatar');
  var giAvatarFileEl = document.getElementById('giAvatarFile');
  var giNameEl = document.getElementById('giName');
  var giRenameBtn = document.getElementById('giRenameBtn');
  var giRenameRowEl = document.getElementById('giRenameRow');
  var giNameInputEl = document.getElementById('giNameInput');
  var giRenameSaveBtn = document.getElementById('giRenameSave');
  var giMetaEl = document.getElementById('giMeta');
  var giMembersEl = document.getElementById('giMembers');
  var giKickedSecEl = document.getElementById('giKickedSec'); // v26：已移出成员区
  var giKickedEl = document.getElementById('giKicked');
  var giInviteSecEl = document.getElementById('giInviteSec');
  var giInviteRowEl = document.getElementById('giInviteRow');
  var giInviteLinkEl = document.getElementById('giInviteLink');
  var giCopyInviteBtn = document.getElementById('giCopyInvite');
  var giNickInputEl = document.getElementById('giNickInput');
  var giNickSaveBtn = document.getElementById('giNickSave');
  var giHint = document.getElementById('giHint');
  // 加入群聊确认弹窗
  var joinModal = document.getElementById('joinModal');
  var joinBodyEl = document.getElementById('joinBody');
  var joinConfirmBtn = document.getElementById('joinConfirmBtn');
  var joinCancelBtn = document.getElementById('joinCancelBtn');
  var joinCloseX = document.getElementById('joinCloseX');
  var joinHint = document.getElementById('joinHint');

  var registerModal = document.getElementById('registerModal');
  var loginModal = document.getElementById('loginModal');
  var profileModal = document.getElementById('profileModal');
  var addFriendModal = document.getElementById('addFriendModal');
  var createGroupModal = document.getElementById('createGroupModal');
  var matchModal = document.getElementById('matchModal');
  var addFriendSub = document.getElementById('addFriendSub');
  var addFriendTarget = document.getElementById('addFriendTarget');
  var greetMsgEl = document.getElementById('greetMsg');
  var sendReqBtn = document.getElementById('sendReqBtn');
  var addFriendHint = document.getElementById('addFriendHint');
  var groupNameEl = document.getElementById('groupName');
  var groupFriendListEl = document.getElementById('groupFriendList');
  var createGroupConfirm = document.getElementById('createGroupConfirm');
  var createGroupHint = document.getElementById('createGroupHint');
  var matchBodyEl = document.getElementById('matchBody');
  var matchHint = document.getElementById('matchHint');
  var myUidLine = document.getElementById('myUidLine');
  var regUserEl = document.getElementById('regUser');
  var regPassEl = document.getElementById('regPass');
  var regBtn = document.getElementById('regBtn');
  var regHint = document.getElementById('regHint');
  var loginUserEl = document.getElementById('loginUser');
  var loginPassEl = document.getElementById('loginPass');
  var loginBtn = document.getElementById('loginBtn');
  var loginHint = document.getElementById('loginHint');
  var profileAvatarEl = document.getElementById('profileAvatar');
  var avatarFileEl = document.getElementById('avatarFile');
  var profUidEl = document.getElementById('profUid'); // v36：编辑资料里管理员可改自己的 ID
  var profNameEl = document.getElementById('profName');
  var profSigEl = document.getElementById('profSig');
  var profRegionEl = document.getElementById('profRegion');
  var sigCountEl = document.getElementById('sigCount');
  var saveProfileBtn = document.getElementById('saveProfile');
  var logoutBtn = document.getElementById('logoutBtn');
  var profHint = document.getElementById('profHint');
  var profileCanModerate = false; // v36：编辑资料弹窗打开时按本人资料接口的 can_moderate 判断
  var profileUidCheckSeq = 0; // 防旧的权限查询结果覆盖新一次打开弹窗
  // v13 新增元素
  var roomSearchEntryEl = document.getElementById('roomSearchEntry');
  var roomFilterChipsEl = document.getElementById('roomFilterChips'); // Kombai 风格筛选 chips（全部/未读/群聊）
  var searchViewEl = document.getElementById('searchView');
  var searchInputEl = document.getElementById('searchInput');
  var searchBackBtn = document.getElementById('searchBackBtn');
  var searchViewResultsEl = document.getElementById('searchViewResults');
  var searchEmptyEl = document.getElementById('searchEmpty');
  var ctxMenuEl = document.getElementById('ctxMenu');
  var forwardModal = document.getElementById('forwardModal');
  var forwardListEl = document.getElementById('forwardList');
  var forwardConfirmBtn = document.getElementById('forwardConfirmBtn');
  var forwardHint = document.getElementById('forwardHint');
  var quoteBarEl = document.getElementById('quoteBar');
  var quoteBarTextEl = document.getElementById('quoteBarText');
  var quoteBarCloseEl = document.getElementById('quoteBarClose');
  var mentionPopupEl = document.getElementById('mentionPopup');
  var announceBannerEl = document.getElementById('announceBanner');
  var momentVideoBtn = document.getElementById('momentVideoBtn');
  var momentVideoFileEl = document.getElementById('momentVideoFile');
  var giAnnounceEl = document.getElementById('giAnnounce');
  var giAnnounceTextEl = document.getElementById('giAnnounceText');
  var giAnnounceEditEl = document.getElementById('giAnnounceEdit');
  var giAnnounceInputEl = document.getElementById('giAnnounceInput');
  var giAnnounceSaveBtn = document.getElementById('giAnnounceSave');
  var upBlockBtn = document.getElementById('upBlockBtn');
  var upBlockBtnTextEl = document.getElementById('upBlockBtnText');
  var meBlockRowEl = document.getElementById('meBlockRow');
  var blockedViewEl = document.getElementById('blockedView');
  var blockedBackBtn = document.getElementById('blockedBackBtn');
  var blockedListEl = document.getElementById('blockedList');
  var blockedEmptyEl = document.getElementById('blockedEmpty');

  var TURNSTILE_SITEKEY = '0x4AAAAAAGi4A-kxSrtAsrF7';

  var ws = null;
  var myNick = '';      // 服务端返回的已转义显示名（用于比对和展示）
  var myAvatar = '';    // 自己的头像 URL
  var myUserId = 0;     // 登录用户 id（必 > 0）
  var me = null;        // 登录用户信息 {user_id, username, uid, display_name, avatar, signature}
  var joined = false;
  var lastJoinRoomId = 0; // v29：最后一次发出的 join 的房间 id（防旧 join 回执把当前房间拉回去）
  var reconnectTimer = null;
  var wantConnect = false;
  var onlineUsers = [];
  var lastChatTs = 0;   // 上一条聊天消息的时间戳（用于居中时间分隔）
  var rooms = [];       // 我的房间列表
  var currentRoom = null; // 当前房间 {id, name, type, member_count, can_chat, peer_id...}
  var friends = [];     // 通讯录
  var addTarget = null; // 正在添加好友的目标用户
  var pendingJoinCode = ''; // 打开 /join/<邀请码> 后待处理的邀请码（登录后自动弹出加入确认）
  var groupInfo = null; // 当前打开的群资料 {room, is_creator, is_admin, my_nick}
  var groupMembers = []; // 当前打开的群的成员列表
  // v13 状态
  var replyTo = null;    // 正在引用的消息 {id, nick, summary, kind, recalled}，null = 没引用
  var mentionIds = [];   // 本条消息 @ 的用户 id（按插入顺序）
  var mentionMap = {};   // user_id -> 名字（渲染高亮用）
  var mentionAtPos = -1; // 输入框里最后一个 @ 的位置（-1 = 没在 @）
  var forwardMsgId = 0;  // 正在转发的消息 id
  var searchTimer = null; // 搜索输入防抖
  var longPressTimer = null; // 长按计时器（手机长按出菜单）
  var longPressFired = false;
  var roomFilter = 'all'; // 会话列表筛选：all=全部，unread=未读，group=群聊（官方群+群聊）

  /* ---------- 头像：昵称首字 + 哈希取色；有头像图时显示图片 ---------- */
  // Kombai 风格首字母头像：浅色底 + 深色字母（成对使用，避免白字压浅底看不清）
  var PALETTE = [
    ['#FBE3E8', '#B03060'], ['#FBE8D3', '#B26A1B'], ['#DFF2E4', '#1E7A4C'],
    ['#DEEBF7', '#2F6690'], ['#E3DEF7', '#6B5CA5'], ['#F6D9C8', '#9A5B2E'],
    ['#E4F0D8', '#4C7A1E'], ['#FDE8E0', '#B34A2E'], ['#DDEBF7', '#35618E'],
    ['#E8E3F5', '#65549E'], ['#DFF3EF', '#1E7A6B'], ['#F7E8C9', '#8A6414']
  ];
  function hashStr(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }
  function unescapeHtml(s) {
    var t = document.createElement('textarea');
    t.innerHTML = s;
    return t.value;
  }
  function firstChar(s) {
    var raw = unescapeHtml(s);
    var chars = Array.from(raw);
    return chars.length ? chars[0] : '?';
  }
  function avatarPair(nick) { return PALETTE[hashStr(nick) % PALETTE.length]; }
  function escapeText(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function escapeAttr(s) {
    return escapeText(s).replace(/"/g, '&quot;');
  }
  // nick 已是服务端转义过的；avatar 为空时用首字彩色头像，否则显示图片
  // userId 有值时头像带 data-user-id（可点进资料页）；不传则不可点
  function avatarHTML(nick, avatar, cls, userId) {
    var c = cls || 'lg';
    var du = (userId && userId > 0) ? ' data-user-id="' + userId + '"' : '';
    if (avatar) {
      return '<img class="avatar ' + c + '" src="' + escapeAttr(avatar) + '" alt=""' + du + ' onerror="this.style.display=\'none\'">';
    }
    var pair = avatarPair(nick);
    return '<div class="avatar ' + c + '" style="background:' + pair[0] +
      ';color:' + pair[1] + '"' + du + '>' + escapeText(firstChar(nick)) + '</div>';
  }

  /* ---------- 时间 ---------- */
  function fmtTime(ts) {
    var d = new Date(ts * 1000);
    var now = new Date();
    var sameDay = d.toDateString() === now.toDateString();
    var h = ('0' + d.getHours()).slice(-2);
    var m = ('0' + d.getMinutes()).slice(-2);
    if (sameDay) return h + ':' + m;
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + h + ':' + m;
  }
  function maybeTimeSep(ts) {
    if (!lastChatTs || ts - lastChatTs > 300) {
      var div = document.createElement('div');
      div.className = 'time-sep';
      div.textContent = fmtTime(ts);
      msgsEl.appendChild(div);
    }
    lastChatTs = ts;
  }

  function nearBottom() {
    return msgsEl.scrollHeight - msgsEl.scrollTop - msgsEl.clientHeight < 140;
  }
  function scrollBottom() { msgsEl.scrollTop = msgsEl.scrollHeight; }

  /* ---------- 消息渲染 ---------- */
  function fmtDuration(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + ('0' + s).slice(-2);
  }
  function voiceMeta(m) {
    try {
      var o = JSON.parse(m.meta || '{}');
      return (o && typeof o.duration === 'number' && o.duration > 0) ? o.duration : 0;
    } catch (e) { return 0; }
  }
  // v15：文件消息的 meta（{"filename": 原始文件名, "size": 字节数}），缺失时给兜底
  function fileMeta(m) {
    try {
      var o = JSON.parse(m.meta || '{}');
      var name = (o && typeof o.filename === 'string' && o.filename) ? o.filename : '';
      var size = (o && typeof o.size === 'number' && o.size > 0) ? o.size : 0;
      if (!name) {
        var parts = String(m.content || '').split('/');
        name = parts[parts.length - 1] || '文件';
      }
      return { filename: name, size: size };
    } catch (e) {
      var p2 = String(m.content || '').split('/');
      return { filename: p2[p2.length - 1] || '文件', size: 0 };
    }
  }
  // v15：视频消息的 meta 可带 size（上传接口返回），有就显示，没有不强求
  function mediaSize(m) {
    try {
      var o = JSON.parse(m.meta || '{}');
      return (o && typeof o.size === 'number' && o.size > 0) ? o.size : 0;
    } catch (e) { return 0; }
  }
  // v15：字节数格式化（B / KB / MB，1 位小数）
  function fmtSize(n) {
    n = Number(n) || 0;
    if (n <= 0) return '';
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(1) + ' MB';
  }
  // v13：一条消息的内容摘要（引用预览 / 搜索结果用）
  function messageSummary(m) {
    if (m.recalled) return '[已撤回]';
    if (m.kind === 'image') return '[图片]';
    if (m.kind === 'voice') return '[语音]';
    if (m.kind === 'video') return '[视频]';
    if (m.kind === 'file') {
      var fm = fileMeta(m);
      return fm.filename ? '[文件] ' + fm.filename : '[文件]';
    }
    return m.content || '';
  }
  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  // 与 Go 的 html.EscapeString 同款转义（& < > ' "），用于把 @ 的昵称
  // 转成与服务端转义后的消息内容一致的形式，再做高亮替换。
  function escapeHtmlFull(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/'/g, '&#39;').replace(/"/g, '&quot;');
  }
  // 文字消息里的 http(s) 链接转成可点 <a>。输入是服务端转义后的文本
  // （& 是 &amp;），href 与显示文本都保持转义形式，浏览器会正确解析，
  // 不反转义、不引入 XSS。匹配排除空白与 CJK 字符（中文标点/汉字不吃
  // 进链接），尾部标点与多余右括号再剥掉还给正文。
  function linkifyText(html) {
    return html.replace(/https?:\/\/[^\s<>\"'\u3000-\u303f\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]+/g, function (url) {
      var trail = '';
      var m;
      while ((m = url.match(/(?:&(?:lt|gt|quot);|&#39;|[.,;:!?)\]}>])$/))) {
        var ch = m[0];
        if (ch === ')' && (url.split(')').length <= url.split('(').length)) break;
        trail = ch + trail;
        url = url.slice(0, -ch.length);
      }
      if (!/^https?:\/\/[^\s\/]+/.test(url)) return url + trail;
      return '<a class="msg-link" href="' + url + '" target="_blank" rel="noopener noreferrer">' + url + '</a>' + trail;
    });
  }
  // v13：文字消息里的 @名字 高亮（名字长的先换，避免 "@王" 吃掉 "@王林" 的前缀）
  function renderTextWithMentions(m) {
    var html = m.content; // 服务端已转义
    // 先 linkify 并把生成的 <a> 换成占位符，避免 @ 替换破坏链接标签；
    // @ 高亮做完再还原。
    var links = [];
    html = linkifyText(html).replace(/<a class="msg-link"[^>]*>[^<]*<\/a>/g, function (a) {
      links.push(a);
      return '\u0001' + (links.length - 1) + '\u0002';
    });
    var mentions = m.mentions || [];
    if (mentions.length) {
      var sorted = mentions.slice().sort(function (a, b) {
        return (b.nick || '').length - (a.nick || '').length;
      });
      sorted.forEach(function (ref) {
        var nick = ref.nick || '';
        if (!nick) return;
        var esc = escapeHtmlFull(nick);
        var re = new RegExp('@' + escapeRegExp(esc) + '(?=\\s|$)', 'g');
        html = html.replace(re, '<span class="mention-hl">@' + esc + '</span>');
      });
    }
    return html.replace(/\u0001(\d+)\u0002/g, function (_, i) { return links[+i]; });
  }
  // v13：回复上方的引用块（小字、带发送者名；点它跳到原消息）
  function replyQuoteHTML(m) {
    var r = m.reply_to;
    if (!r) return '';
    var summary;
    if (r.deleted) summary = '[消息已删除]';
    else if (r.recalled) summary = '[已撤回]';
    else if (r.kind === 'image') summary = '[图片]';
    else if (r.kind === 'voice') summary = '[语音]';
    else if (r.kind === 'video') summary = '[视频]';
    else if (r.kind === 'file') summary = '[文件] ' + fileMeta(r).filename;
    else summary = r.content || '';
    // nick 与 content 都是服务端转义过的，直接拼（不再转义，避免双重转义）；
    // 文件名来自 meta（原始文件名，未转义），这里用 escapeHtmlFull 转义一次
    return '<div class="reply-quote" data-reply-id="' + r.id + '">' +
      '<span class="rq-nick">' + (r.nick || '') + '</span>：' + (r.kind === 'file' ? escapeHtmlFull(summary) : summary) + '</div>';
  }
  function bubbleHTML(m) {
    var quote = replyQuoteHTML(m);
    if (m.kind === 'image') {
      return quote + '<img class="msg-img" src="' + escapeAttr(m.content) + '" alt="图片">';
    }
    if (m.kind === 'voice') {
      var dur = voiceMeta(m);
      return quote + '<div class="voice-msg" data-url="' + escapeAttr(m.content) + '" data-duration="' + dur + '">' +
        '<button type="button" class="voice-play">▶</button>' +
        '<div class="voice-bar"><div class="voice-fill"></div></div>' +
        '<span class="voice-dur">' + fmtDuration(dur) + '</span></div>';
    }
    if (m.kind === 'video') {
      var vsize = fmtSize(mediaSize(m));
      return quote + '<video class="msg-video" src="' + escapeAttr(m.content) + '" controls preload="metadata" playsinline></video>' +
        (vsize ? '<div class="msg-video-size">' + vsize + '</div>' : '');
    }
    if (m.kind === 'file') {
      var fm = fileMeta(m);
      return quote + '<a class="file-msg" href="' + escapeAttr(m.content) + '" download="' + escapeAttr(fm.filename) + '">' +
        '<span class="file-icon">📄</span>' +
        '<span class="file-info"><span class="file-name">' + escapeHtmlFull(fm.filename) + '</span>' +
        '<span class="file-size">' + fmtSize(fm.size) + '</span></span></a>';
    }
    return quote + renderTextWithMentions(m);
  }
  // v12：私聊里对方发来的消息，发送者名优先显示我给他起的备注
  // （currentRoom.name 已由后端按备注解析；群聊里不生效，仍用消息自带的群内昵称/全局昵称）
  // v18：发消息人身份徽章（群主金字 / 管理员绿字；样式与群资料成员列表的牌子一致）。
  // v22：用户认证徽章——群聊里 role（群主/管理员）优先，没有 role 时显示用户徽章；
  // 私聊/匹配房后端不下发 role，只显示用户徽章。徽章一律挂在名字后面。
  function nameBadge(m) {
    if (m.role === 'creator') return '<span class="badge-owner">群主</span>';
    if (m.role === 'admin') return '<span class="badge-admin">管理员</span>';
    if (m.badge) return '<span class="badge-admin">' + escapeText(m.badge) + '</span>';
    return '';
  }
  function displayNickForMessage(m) {
    // 机器人（小天值班/萌AV新片）不是私聊对方，显示它自带昵称，
    // 不套对方名字/备注；头像首字也随昵称走。消息结构无 username 字段，按昵称判断。
    if (m.nick === '小天' || m.nick === '萌AV新片') return m.nick;
    if (currentRoom && currentRoom.type === 'private' && m.user_id > 0 && m.user_id !== myUserId) {
      return currentRoom.name || m.nick;
    }
    return m.nick;
  }
  function addMessage(m) {
    var stick = nearBottom();
    maybeTimeSep(m.created_at);
    // v13：已撤回的消息整行变系统样式占位（行保留，内容不再显示）
    if (m.recalled) {
      var ph = document.createElement('div');
      ph.className = 'msg-recalled';
      ph.dataset.id = m.id;
      // nick 是服务端转义过的，直接拼
      ph.innerHTML = (m.nick || '') + ' 撤回了一条消息';
      msgsEl.appendChild(ph);
      if (stick) scrollBottom();
      return;
    }
    var mine = m.user_id > 0 && m.user_id === myUserId;
    var row = document.createElement('div');
    row.className = 'msg-row ' + (mine ? 'sent' : 'recv');
    row.dataset.id = m.id;
    var body = bubbleHTML(m);
    var nick = displayNickForMessage(m);
    if (mine) {
      // 自己：右对齐，蓝色气泡，头像在右（点自己头像进自己的资料页）
      // v28：私聊/匹配房里，自己消息下留一个已读标记位（refreshReadMark 填“已读”）
      var readMark = (currentRoom && (currentRoom.type === 'private' || currentRoom.type === 'match'))
        ? '<div class="msg-read" data-mid="' + m.id + '"></div>' : '';
      row.innerHTML = '<div class="msg-body"><div class="bubble">' + body + '</div>' + readMark + '</div>' +
        avatarHTML(nick, m.avatar, '', m.user_id);
    } else {
      // 别人：左对齐，圆头像 + 昵称 + 身份徽章 + 白色气泡（点头像进资料页）
      row.innerHTML = avatarHTML(nick, m.avatar, '', m.user_id) +
        '<div class="msg-body"><div class="nick">' + nick + nameBadge(m) + '</div>' +
        '<div class="bubble">' + body + '</div></div>';
    }
    msgsEl.appendChild(row);
    bindMsgRowMenu(row, m); // v13：长按/右键菜单（引用/转发/撤回）
    if (stick) scrollBottom();
    if (mine) refreshReadMark(); // v28：自己发的新消息也可能立刻被对方读到（对方在房里）
  }

  // v28：私聊已读回执——刷新当前房里“已读”标记。
  // v30：对方看过的所有自己消息都标“已读”（不只最新一条）。
  function refreshReadMark() {
    if (!currentRoom || (currentRoom.type !== 'private' && currentRoom.type !== 'match')) return;
    var upTo = readUpToByRoom[currentRoom.id] || 0;
    msgsEl.querySelectorAll('.msg-row.sent').forEach(function (row) {
      var mark = row.querySelector('.msg-read');
      if (!mark) return;
      var id = parseInt(row.getAttribute('data-id'), 10);
      mark.textContent = (id && id <= upTo) ? '已读' : '';
    });
  }
  // v28：从一批消息里算对方已读到的最大 id（自己发的、带 read 标记的）。
  function readUpToFromMessages(msgs) {
    var upTo = 0;
    (msgs || []).forEach(function (m) {
      if (m.read && m.user_id === myUserId && m.id > upTo) upTo = m.id;
    });
    return upTo;
  }

  // v13：WS recall 事件——把那条消息实时换成占位（房内所有人）
  function applyRecall(d) {
    var el = msgsEl.querySelector('[data-id="' + d.message_id + '"]');
    if (!el) return;
    var ph = document.createElement('div');
    ph.className = 'msg-recalled';
    ph.dataset.id = d.message_id;
    ph.innerHTML = (d.nick || '') + ' 撤回了一条消息';
    el.replaceWith(ph);
  }

  /* ---------- 图片灯箱 + 语音播放（事件委托，历史消息也生效） ---------- */
  var currentVoice = null; // {audio, box, playBtn, fill, durEl, dur}
  function stopVoice() {
    if (!currentVoice) return;
    try { currentVoice.audio.pause(); } catch (e) {}
    currentVoice.playBtn.textContent = '▶';
    currentVoice.fill.style.width = '0';
    currentVoice.durEl.textContent = fmtDuration(currentVoice.dur);
    currentVoice = null;
  }
  msgsEl.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    // v13：刚长按出过菜单的那次点按不触发图片/语音（避免菜单 + 灯箱同时弹）
    if (longPressFired) { longPressFired = false; return; }
    // v13：点引用块跳到/高亮原消息（原消息已加载时）
    var q = t.closest('.reply-quote');
    if (q) {
      var targetId = q.getAttribute('data-reply-id');
      var target = targetId ? msgsEl.querySelector('[data-id="' + targetId + '"]') : null;
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.remove('flash');
        void target.offsetWidth; // 重启动画
        target.classList.add('flash');
      }
      return;
    }
    // 图片点开放大
    if (t.classList && t.classList.contains('msg-img')) {
      lightboxImgEl.src = t.getAttribute('src');
      lightboxEl.classList.add('on');
      return;
    }
    var box = t.closest('.voice-msg');
    if (!box) return;
    var url = box.getAttribute('data-url');
    var dur = parseFloat(box.getAttribute('data-duration')) || 0;
    var playBtn = t.closest('.voice-play');
    var bar = t.closest('.voice-bar');
    if (playBtn) {
      if (currentVoice && currentVoice.box === box) {
        stopVoice(); // 点正在播的这条：暂停
        return;
      }
      stopVoice(); // 同一时间只播一条
      var audio = new Audio(url);
      var fill = box.querySelector('.voice-fill');
      var durEl = box.querySelector('.voice-dur');
      var cv = { audio: audio, box: box, playBtn: playBtn, fill: fill, durEl: durEl, dur: dur };
      currentVoice = cv;
      playBtn.textContent = '⏸';
      audio.addEventListener('timeupdate', function () {
        if (currentVoice !== cv) return;
        var d = audio.duration || dur;
        if (d > 0) fill.style.width = Math.min(100, audio.currentTime / d * 100) + '%';
        durEl.textContent = fmtDuration(audio.currentTime) + ' / ' + fmtDuration(d);
      });
      audio.addEventListener('ended', function () { if (currentVoice === cv) stopVoice(); });
      audio.addEventListener('error', function () {
        if (currentVoice === cv) stopVoice();
        addNote('语音播放失败', 'err');
      });
      audio.play().catch(function () { if (currentVoice === cv) stopVoice(); });
    } else if (bar) {
      // 点进度条：只对正在播的这条跳转
      if (!currentVoice || currentVoice.box !== box) return;
      var rect = bar.getBoundingClientRect();
      var frac = (ev.clientX - rect.left) / rect.width;
      frac = Math.max(0, Math.min(1, frac));
      var d2 = currentVoice.audio.duration || dur;
      if (d2 > 0) currentVoice.audio.currentTime = frac * d2;
    }
  });
  lightboxEl.addEventListener('click', function () {
    lightboxEl.classList.remove('on');
    lightboxImgEl.removeAttribute('src');
  });

  function addNote(text, cls) {
    var stick = nearBottom();
    var div = document.createElement('div');
    div.className = cls || 'sys';
    div.textContent = text;
    msgsEl.appendChild(div);
    if (stick) scrollBottom();
  }

  /* ---------- v13：统一长按/右键菜单（消息 + 房间行共用一个组件） ---------- */
  function showCtxMenu(x, y, items) {
    ctxMenuEl.innerHTML = '';
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = it.label;
      b.addEventListener('click', function () {
        hideCtxMenu();
        it.onClick();
      });
      ctxMenuEl.appendChild(b);
    });
    ctxMenuEl.classList.add('open');
    // 定位：别出屏幕
    var w = ctxMenuEl.offsetWidth || 150;
    var h = ctxMenuEl.offsetHeight || items.length * 44;
    ctxMenuEl.style.left = Math.max(8, Math.min(x, window.innerWidth - w - 8)) + 'px';
    ctxMenuEl.style.top = Math.max(8, Math.min(y, window.innerHeight - h - 8)) + 'px';
  }
  function hideCtxMenu() { ctxMenuEl.classList.remove('open'); }
  document.addEventListener('click', function (ev) {
    if (ctxMenuEl.classList.contains('open') && !(ev.target && ev.target.closest && ev.target.closest('#ctxMenu'))) {
      hideCtxMenu();
    }
  });
  // 消息的长按/右键菜单：引用 / 转发 / 撤回
  // v18：撤回——自己的 2 分钟内消息，或群主/管理员在群里任何消息上（不受时间限制；后端再验一次）
  function openMsgMenu(x, y, m) {
    if (m.recalled) return;
    var items = [
      { label: '引用', onClick: function () { setReplyTo(m); } },
      { label: '转发', onClick: function () { openForwardPicker(m); } }
    ];
    var mine = m.user_id > 0 && m.user_id === myUserId;
    var withinWindow = (Date.now() / 1000 - (m.created_at || 0)) <= 120;
    var canManage = !!(currentRoom && (currentRoom.type === 'group' || currentRoom.type === 'default') &&
      (currentRoom.is_admin || (currentRoom.creator_id > 0 && currentRoom.creator_id === myUserId)));
    if ((mine && withinWindow) || canManage) {
      items.push({ label: '撤回', onClick: function () { doRecall(m); } });
    }
    // v19：删除——群主/管理员在群里任何消息上（与撤回并列：撤回留占位，删除不留痕迹）
    // 2026-12-24：官方群群主/管理员（王林）在私聊里也能删除任何消息（后端 canModerate 再验一次）；
    // 前端从房间列表推断：默认群里我是群主或管理员即官方管理员。
    var isOfficialMod = rooms.some(function (r) {
      return r.type === 'default' && (r.is_admin || (r.creator_id > 0 && r.creator_id === myUserId));
    });
    if (canManage || isOfficialMod) {
      items.push({ label: '删除', onClick: function () { doDelete(m); } });
    }
    showCtxMenu(x, y, items);
  }
  function bindMsgRowMenu(row, m) {
    row.addEventListener('contextmenu', function (ev) {
      ev.preventDefault();
      openMsgMenu(ev.clientX, ev.clientY, m);
    });
    row.addEventListener('touchstart', function (ev) {
      if (!ev.touches || !ev.touches.length) return;
      longPressFired = false;
      clearTimeout(longPressTimer);
      var t = ev.touches[0];
      longPressTimer = setTimeout(function () {
        longPressFired = true;
        openMsgMenu(t.clientX, t.clientY, m);
      }, 500);
    }, { passive: true });
    row.addEventListener('touchend', function () { clearTimeout(longPressTimer); });
    row.addEventListener('touchmove', function () { clearTimeout(longPressTimer); });
  }
  // 房间行的长按/右键菜单：置顶 / 免打扰
  function openRoomMenu(x, y, r) {
    var items = [
      { label: r.pinned ? '取消置顶' : '置顶', onClick: function () { toggleRoomPin(r); } },
      { label: r.muted ? '取消免打扰' : '消息免打扰', onClick: function () { toggleRoomMute(r); } }
    ];
    showCtxMenu(x, y, items);
  }
  function bindRoomRowMenu(el, r) {
    el.addEventListener('contextmenu', function (ev) {
      ev.preventDefault();
      openRoomMenu(ev.clientX, ev.clientY, r);
    });
    el.addEventListener('touchstart', function (ev) {
      if (!ev.touches || !ev.touches.length) return;
      longPressFired = false;
      clearTimeout(longPressTimer);
      var t = ev.touches[0];
      longPressTimer = setTimeout(function () {
        longPressFired = true;
        openRoomMenu(t.clientX, t.clientY, r);
      }, 500);
    }, { passive: true });
    el.addEventListener('touchend', function () { clearTimeout(longPressTimer); });
    el.addEventListener('touchmove', function () { clearTimeout(longPressTimer); });
  }
  function toggleRoomPin(r) {
    apiPost('/api/room/pin', { room_id: r.id, pinned: r.pinned ? 0 : 1 }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        r.pinned = !r.pinned;
        loadRooms();
      } else {
        addNote(res.body.error || '操作失败', 'err');
      }
    }).catch(function () { addNote('网络错误，请重试', 'err'); });
  }
  function toggleRoomMute(r) {
    apiPost('/api/room/mute', { room_id: r.id, muted: r.muted ? 0 : 1 }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        r.muted = !r.muted;
        loadRooms();
      } else {
        addNote(res.body.error || '操作失败', 'err');
      }
    }).catch(function () { addNote('网络错误，请重试', 'err'); });
  }
  // v13：撤回一条消息（成功后本地先换占位；WS recall 事件到后还会再换一次，无害）
  function doRecall(m) {
    apiPost('/api/message/recall', { message_id: m.id }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        applyRecall({ message_id: m.id, nick: m.nick });
      } else {
        addNote(res.body.error || '撤回失败', 'err');
      }
    }).catch(function () { addNote('网络错误，请重试', 'err'); });
  }
  // v19：群主/管理员删除一条消息（软删除，不留痕迹；成功后本地立即移除，WS deleted 事件到后还会再移一次，无害）
  function doDelete(m) {
    if (!window.confirm('确定删除这条消息吗？删除后所有人都不再看到。')) return;
    apiPost('/api/message/delete', { message_id: m.id }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        var el = msgsEl.querySelector('[data-id="' + m.id + '"]');
        if (el) el.remove();
      } else {
        addNote(res.body.error || '删除失败', 'err');
      }
    }).catch(function () { addNote('网络错误，请重试', 'err'); });
  }
  // v13：引用——输入框上方出现引用预览条
  function setReplyTo(m) {
    replyTo = { id: m.id, nick: displayNickForMessage(m), summary: messageSummary(m), kind: m.kind };
    quoteBarTextEl.textContent = replyTo.nick + '：' + replyTo.summary;
    quoteBarEl.classList.add('on');
    inputEl.focus();
  }
  function clearReplyTo() {
    replyTo = null;
    quoteBarEl.classList.remove('on');
  }
  quoteBarCloseEl.addEventListener('click', clearReplyTo);
  // v13：转发选择器
  function openForwardPicker(m) {
    forwardMsgId = m.id;
    forwardHint.textContent = '';
    var list = rooms.filter(function (r) { return r.id !== m.room_id; });
    forwardListEl.innerHTML = list.map(function (r) {
      return '<label class="fwd-row"><input type="checkbox" value="' + r.id + '">' +
        roomIcon(r) + '<span>' + escapeText(r.name) + '</span></label>';
    }).join('') || '<div class="empty-tip">没有可转发的聊天</div>';
    showModal(forwardModal);
  }
  forwardConfirmBtn.addEventListener('click', function () {
    var ids = [];
    forwardListEl.querySelectorAll('input[type=checkbox]:checked').forEach(function (c) {
      ids.push(parseInt(c.value, 10));
    });
    if (!ids.length) { forwardHint.textContent = '请选择要转发的聊天'; return; }
    forwardConfirmBtn.disabled = true;
    apiPost('/api/message/forward', { message_id: forwardMsgId, room_ids: ids }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        hideModal(forwardModal);
        addNote('已转发', 'sys');
        loadRooms();
      } else {
        forwardHint.textContent = res.body.error || '转发失败';
      }
    }).catch(function () { forwardHint.textContent = '网络错误，请重试'; })
      .finally(function () { forwardConfirmBtn.disabled = false; });
  });

  function setStatus(text, online) {
    statusEl.textContent = text;
    statusEl.className = 'status' + (online ? ' online' : '');
    updateComposerState();
  }

  /* ---------- 在线用户（只记列表，匹配用；v11 起在线人数不再显示在按钮上） ---------- */
  function isMe(u) {
    return u.user_id > 0 && u.user_id === myUserId;
  }
  function renderUsers(users) {
    onlineUsers = users || [];
  }

  /* ---------- 底部 tab 栏（手机）+ 左侧图标栏（电脑）：聊天 / 通讯录 / 发现 / 我 ---------- */
  var currentTab = 'chat';
  function showPanel(which) {
    var chat = which === 'chat';
    chatPanelEl.style.display = chat ? '' : 'none';
    contactsPanelEl.style.display = chat ? 'none' : '';
  }
  function switchTab(tab) {
    currentTab = tab;
    tabbarEl.querySelectorAll('.tab-item').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === tab);
    });
    railEl.querySelectorAll('.rail-item[data-tab]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === tab);
    });
    railAvatarEl.classList.toggle('active', tab === 'me');
    appEl.classList.toggle('tab-chat', tab === 'chat');
    appEl.classList.toggle('tab-contacts', tab === 'contacts');
    appEl.classList.toggle('tab-discover', tab === 'discover');
    appEl.classList.toggle('tab-me', tab === 'me');
    appEl.classList.remove('tab-profile'); // 切回真 tab 时关掉资料页
    appEl.classList.remove('tab-usermoments'); // 切回真 tab 时关掉某人的朋友圈整页（v12.1）
    appEl.classList.remove('tab-search'); // v13：切回真 tab 时关掉搜索页
    appEl.classList.remove('tab-blocked'); // v13：切回真 tab 时关掉黑名单页
    if (tab === 'chat') {
      showPanel('chat');
    } else if (tab === 'contacts') {
      showPanel('contacts');
      loadRequests(); loadFriends();
    } else if (tab === 'discover') {
      showPanel('chat'); // v36：桌面端发现页左侧仍显示会话列表
      loadMoments(true);
    } else if (tab === 'me') {
      showPanel('chat'); // v36：桌面端“我”页左侧仍显示会话列表
      renderMeView();
    }
    exitChatView();
  }
  tabbarEl.querySelectorAll('.tab-item').forEach(function (b) {
    b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); });
  });
  railEl.querySelectorAll('.rail-item[data-tab]').forEach(function (b) {
    b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); });
  });
  railAvatarEl.addEventListener('click', function () { switchTab('me'); });

  /* ---------- 朋友圈 ---------- */
  var momentBefore = 0;   // 分页游标：已加载的最小 id，0 = 第一页
  var momentHasMore = false;
  var momentLoading = false;
  var momentById = {};    // id -> 朋友圈对象（列表里已加载的）
  var momentPending = []; // 待发表的图片 [{file, dataUrl, url}]
  var momentVideo = null; // v13：待发表的视频 {file, previewUrl, url}（与图片二选一）
  var momentUploading = false;

  function momentGridClass(n) {
    if (n <= 1) return 'n1';
    if (n <= 3) return 'n' + n;
    return 'n4';
  }
  function momentLikesHTML(m) {
    if (!m.likes || !m.likes.length) return '';
    var names = m.likes.map(function (l) { return escapeText(l.display_name); });
    return '<div class="moment-likes">❤️ ' + names.join('、') + '</div>';
  }
  function momentCommentHTML(c) {
    var s = '<span class="c-nick" data-reply-user="' + c.user_id + '" data-reply-nick="' + escapeAttr(c.display_name) + '">' + escapeText(c.display_name) + '</span>';
    if (c.reply_to_user_id && c.reply_to_display_name) {
      s += ' 回复 <span class="c-nick" data-reply-user="' + c.reply_to_user_id + '" data-reply-nick="' + escapeAttr(c.reply_to_display_name) + '">' + escapeText(c.reply_to_display_name) + '</span>';
    }
    s += '：' + escapeText(c.content);
    if (c.user_id === myUserId) {
      s += '<span class="c-del" data-del-comment="' + c.id + '">删除</span>';
    }
    return '<div class="moment-comment" data-comment-id="' + c.id + '">' + s + '</div>';
  }
  function momentCardHTML(m) {
    var imgs = '';
    // v13：视频朋友圈——1 个视频用 <video> 播放器（带 controls，不自动播放带声音）
    if (m.media_kind === 'video' && m.images && m.images.length) {
      imgs = '<video class="moment-video" src="' + escapeAttr(m.images[0]) + '" controls preload="metadata" playsinline></video>';
    } else if (m.images && m.images.length) {
      imgs = '<div class="moment-grid ' + momentGridClass(m.images.length) + '">' +
        m.images.map(function (u) {
          return '<img class="moment-img" src="' + escapeAttr(u) + '" alt="朋友圈图片" loading="lazy">';
        }).join('') + '</div>';
    }
    var comments = '';
    if (m.comments && m.comments.length) {
      comments = '<div class="moment-comments">' + m.comments.map(momentCommentHTML).join('') + '</div>';
    }
    var mine = m.user_id === myUserId;
    var delBtn = mine ? '<button type="button" class="moment-del" data-del-moment="' + m.id + '">删除</button>' : '';
    return '<article class="moment" data-moment-id="' + m.id + '">' +
      avatarHTML(m.display_name, m.avatar, '', m.user_id) +
      '<div class="moment-body">' +
      '<div class="moment-head"><span class="moment-nick">' + escapeText(m.display_name) + '</span>' +
      '<span class="moment-time">' + fmtTime(m.created_at) + '</span>' + delBtn + '</div>' +
      (m.content ? '<div class="moment-text">' + escapeText(m.content) + '</div>' : '') +
      imgs +
      '<div class="moment-actions">' +
      '<button type="button" class="moment-act' + (m.liked_by_me ? ' liked' : '') + '" data-like="' + m.id + '">👍 ' + (m.liked_by_me ? '已赞' : '赞') + '</button>' +
      '<button type="button" class="moment-act" data-comment-btn="' + m.id + '">💬 评论</button>' +
      '</div>' +
      momentLikesHTML(m) + comments +
      '<div class="moment-comment-row" data-comment-row="' + m.id + '" style="display:none">' +
      '<input type="text" maxlength="500" placeholder="评论" autocomplete="off">' +
      '<button type="button" data-send-comment="' + m.id + '">发送</button>' +
      '</div>' +
      '</div></article>';
  }
  function refreshMomentCard(mid) {
    var m = momentById[mid];
    if (!m) return;
    // 同一条朋友圈可能同时在发现页、资料页与某人的朋友圈整页里，三边都刷
    [momentListEl, upMomentListEl, umMomentListEl].forEach(function (listEl) {
      if (!listEl) return;
      var el = listEl.querySelector('.moment[data-moment-id="' + mid + '"]');
      if (!el) return;
      var tmp = document.createElement('div');
      tmp.innerHTML = momentCardHTML(m);
      el.replaceWith(tmp.firstChild);
    });
  }
  function loadMoments(reset) {
    if (momentLoading) return;
    momentLoading = true;
    var q = '/api/moments?limit=20';
    if (!reset && momentBefore) q += '&before=' + momentBefore;
    apiGet(q).then(function (res) {
      momentLoading = false;
      if (res.status !== 200 || !res.body.ok) return;
      var list = res.body.moments || [];
      if (reset) {
        momentListEl.innerHTML = '';
        momentById = {};
        momentBefore = 0;
      }
      list.forEach(function (m) {
        momentById[m.id] = m;
        momentListEl.insertAdjacentHTML('beforeend', momentCardHTML(m));
      });
      if (list.length) momentBefore = list[list.length - 1].id;
      momentHasMore = !!res.body.has_more;
      momentMoreWrapEl.style.display = momentHasMore ? '' : 'none';
      momentEmptyEl.style.display = momentListEl.children.length ? 'none' : '';
    }).catch(function () { momentLoading = false; });
  }
  momentMoreBtn.addEventListener('click', function () { loadMoments(false); });

  /* ---------- 用户资料页（点头像进） ---------- */
  var profileReturnTab = 'chat';    // 从哪个 tab 进的资料页
  var profileReturnInChat = false;  // 进资料页时是否在聊天里
  var profileUserId = 0;            // 正在看谁的资料
  var profileUser = null;           // v12：正在看的资料（含备注 / 不看他 / 是否本人 / 是否好友）
  var profileBefore = 0;            // 资料页朋友圈分页游标
  var profileHasMore = false;
  var profileLoading = false;

  function openUserProfile(userId) {
    if (!userId || userId <= 0) return;
    profileReturnTab = currentTab;
    profileReturnInChat = appEl.classList.contains('in-chat');
    profileUserId = userId;
    profileUser = null;
    profileBefore = 0;
    profileHasMore = false;
    // 群资料弹窗可能还开着，先关掉（资料页是全屏视图）
    hideModal(groupInfoModal);
    upMoreMenuEl.classList.remove('open');
    // 退出聊天视图（如果在聊天里），再切到资料页
    exitChatView();
    showPanel('chat'); // v36：桌面端资料页左侧仍显示会话列表（从通讯录进来也一样）
    appEl.classList.remove('tab-chat', 'tab-contacts', 'tab-discover', 'tab-me', 'tab-usermoments');
    appEl.classList.add('tab-profile');
    // 头像 / 名字 / 微信号 / 地区 / 签名 / 三行 / 按钮先占位，再拉资料
    upAvatarEl.innerHTML = '';
    upNameEl.textContent = '加载中…';
    upRealNameEl.style.display = 'none';
    upWxIdEl.textContent = '';
    upRegionEl.textContent = '';
    upSigEl.textContent = '';
    upRowsEl.style.display = 'none';
    upSendMsgBtn.style.display = 'none';
    upEditProfileBtn.style.display = 'none';
    upMoreBtn.style.display = 'none';
    upMomentListEl.innerHTML = '';
    upMomentEmptyEl.style.display = 'none';
    upMomentNoticeEl.style.display = 'none';
    upMomentNoticeEl.textContent = '';
    upMomentMoreWrapEl.style.display = 'none';
    userProfileViewEl.scrollTop = 0;
    loadUserProfile(userId);
    loadUserMoments(true);
  }
  function closeUserProfile() {
    upMoreMenuEl.classList.remove('open');
    appEl.classList.remove('tab-profile');
    switchTab(profileReturnTab);
    if (profileReturnInChat) enterChatView();
  }
  upBackBtn.addEventListener('click', closeUserProfile);
  function loadUserProfile(userId) {
    apiGet('/api/user/profile?user_id=' + userId).then(function (res) {
      if (res.status === 404) {
        upNameEl.textContent = '用户不存在';
        return;
      }
      if (res.status !== 200 || !res.body.ok || !res.body.user) return;
      var u = res.body.user;
      profileUser = {
        user_id: u.user_id, username: u.username, uid: u.uid,
        display_name: u.display_name, avatar: u.avatar, signature: u.signature,
        region: u.region || '', badge: u.badge || '',
        remark: res.body.remark || '', hide_moments: !!res.body.hide_moments,
        is_self: !!res.body.is_self, is_friend: !!res.body.is_friend,
        blocked: !!res.body.blocked, // v13：我是否拉黑了他
        can_grant_badge: !!res.body.can_grant_badge, // v22：我能不能给用户授认证（介绍页“设置认证”入口用）
        can_moderate: !!res.body.can_moderate, // v32：我有没有官方群管理权（介绍页“修改 ID”“封禁用户”入口用）
        disabled: !!(u.disabled) // v32：目标是否已被封禁（只返回给管理员）
      };
      renderProfileHeader();
    }).catch(function () {});
  }
  // 介绍页头部渲染（v12）：名字优先显示备注；微信号 = username；地区没填显示“未设置”。
  // 行与按钮：本人显示“编辑资料”；好友显示三行 + 发消息 + …；陌生人只留朋友圈列表。
  function renderProfileHeader() {
    if (!profileUser) return;
    var u = profileUser;
    upAvatarEl.innerHTML = avatarHTML(u.display_name, u.avatar, '');
    // v22：认证徽章挂在大名后面（有备注时大名是备注，徽章照样跟在后面）。
    upNameEl.innerHTML = escapeText(u.remark || u.display_name || '') + (u.badge ? '<span class="badge-admin">' + escapeText(u.badge) + '</span>' : '');
    if (u.remark) {
      upRealNameEl.textContent = '昵称：' + (u.display_name || '');
      upRealNameEl.style.display = '';
    } else {
      upRealNameEl.style.display = 'none';
    }
    upWxIdEl.textContent = u.username ? '微信号：' + u.username : '';
    upRegionEl.textContent = '地区：' + (u.region || '未设置');
    upSigEl.textContent = u.signature || '';
    if (u.is_self) {
      upRowsEl.style.display = 'none';
      upSendMsgBtn.style.display = 'none';
      // v33：本人资料页也允许官方群管理员改自己的公开 ID（Dario 原话“可以修改 id，也可以修改别的用户 id”；
      // v32 只在好友/陌生人资料页给了入口，本人页把 … 菜单整个藏了，导致王林改不了自己的 ID）。
      // … 菜单里只留“修改 ID”；设置认证/封禁/拉黑/删除好友仍隐藏（不能给自己授认证、不能封自己、不能拉黑自己）。
      upMoreBtn.style.display = u.can_moderate ? '' : 'none';
      upSetBadgeBtn.style.display = 'none';
      upSetUidBtn.style.display = u.can_moderate ? '' : 'none';
      upBanBtn.style.display = 'none';
      upBlockBtn.style.display = 'none';
      upDeleteFriendBtn.style.display = 'none';
      upEditProfileBtn.style.display = '';
    } else if (u.is_friend) {
      upRowsEl.style.display = '';
      upFriendInfoRow.style.display = '';
      upPermRow.style.display = '';
      upMomentsRow.style.display = '';
      upSendMsgBtn.style.display = '';
      upMoreBtn.style.display = '';
      upEditProfileBtn.style.display = 'none';
      // v22：只有群主/管理员能在 … 菜单里看到“设置认证”。
      upSetBadgeBtn.style.display = u.can_grant_badge ? '' : 'none';
      // v32：只有官方群管理员能在 … 菜单里看到“修改 ID”“封禁用户”。
      upSetUidBtn.style.display = u.can_moderate ? '' : 'none';
      upBanBtn.style.display = u.can_moderate ? '' : 'none';
      upBanBtnTextEl.textContent = u.disabled ? '解除封禁' : '封禁用户';
      upBlockBtn.style.display = '';
      upDeleteFriendBtn.style.display = '';
      upPermValEl.textContent = u.hide_moments ? '不看他的朋友圈' : '';
      // v13：… 菜单里的拉黑按钮文案（已拉黑 → 取消拉黑）
      upBlockBtnTextEl.textContent = u.blocked ? '取消拉黑' : '拉黑';
    } else {
      // 陌生人：只留“朋友圈”这一行（v12.1，微信同款：点开看他让陌生人看的朋友圈，
      // 不是好友时整页显示“不是好友，看不到他的朋友圈”）；朋友资料/权限行隐藏。
      // v32：官方群管理员看陌生人时仍可打开 … 菜单改 ID / 封禁（拉黑、删除好友只对好友显示）。
      upRowsEl.style.display = '';
      upFriendInfoRow.style.display = 'none';
      upPermRow.style.display = 'none';
      upMomentsRow.style.display = '';
      upSendMsgBtn.style.display = 'none';
      upMoreBtn.style.display = u.can_moderate ? '' : 'none';
      upSetBadgeBtn.style.display = 'none';
      upSetUidBtn.style.display = u.can_moderate ? '' : 'none';
      upBanBtn.style.display = u.can_moderate ? '' : 'none';
      upBanBtnTextEl.textContent = u.disabled ? '解除封禁' : '封禁用户';
      upBlockBtn.style.display = 'none';
      upDeleteFriendBtn.style.display = 'none';
      upEditProfileBtn.style.display = 'none';
    }
  }
  function loadUserMoments(reset) {
    if (profileLoading) return;
    profileLoading = true;
    var q = '/api/moments/user?user_id=' + profileUserId + '&limit=20';
    if (!reset && profileBefore) q += '&before=' + profileBefore;
    apiGet(q).then(function (res) {
      profileLoading = false;
      if (res.status === 403) {
        upMomentNoticeEl.textContent = '不是好友，看不到他的朋友圈';
        upMomentNoticeEl.style.display = '';
        upMomentEmptyEl.style.display = 'none';
        upMomentMoreWrapEl.style.display = 'none';
        return;
      }
      if (res.status === 404) {
        upMomentNoticeEl.textContent = '用户不存在';
        upMomentNoticeEl.style.display = '';
        upMomentEmptyEl.style.display = 'none';
        upMomentMoreWrapEl.style.display = 'none';
        return;
      }
      if (res.status !== 200 || !res.body.ok) return;
      // v13：拉黑后朋友圈互相不可见，只给提示
      if (res.body.blocked) {
        upMomentNoticeEl.textContent = '你们互相拉黑了，看不到对方的朋友圈';
        upMomentNoticeEl.style.display = '';
        upMomentEmptyEl.style.display = 'none';
        upMomentMoreWrapEl.style.display = 'none';
        return;
      }
      // v12：我设了“不看他”——朋友圈不显示，只给提示
      if (res.body.hidden_by_setting) {
        upMomentNoticeEl.textContent = '你设置了不看他的朋友圈';
        upMomentNoticeEl.style.display = '';
        upMomentEmptyEl.style.display = 'none';
        upMomentMoreWrapEl.style.display = 'none';
        return;
      }
      var list = res.body.moments || [];
      if (reset) {
        upMomentListEl.innerHTML = '';
        profileBefore = 0;
      }
      list.forEach(function (m) {
        momentById[m.id] = m;
        upMomentListEl.insertAdjacentHTML('beforeend', momentCardHTML(m));
      });
      if (list.length) profileBefore = list[list.length - 1].id;
      profileHasMore = !!res.body.has_more;
      upMomentMoreWrapEl.style.display = profileHasMore ? '' : 'none';
      upMomentEmptyEl.style.display = upMomentListEl.children.length ? 'none' : '';
    }).catch(function () { profileLoading = false; });
  }
  upMomentMoreBtn.addEventListener('click', function () { loadUserMoments(false); });

  /* ---------- 某人的朋友圈整页（v12.1）：介绍页点“朋友圈”进 ---------- */
  var umUserId = 0;             // 正在看谁的朋友圈
  var umBefore = 0;             // 分页游标：已加载的最小 id，0 = 第一页
  var umHasMore = false;
  var umLoading = false;

  function openUserMoments(userId) {
    if (!userId || userId <= 0) return;
    umUserId = userId;
    umBefore = 0;
    umHasMore = false;
    // 标题：备注名 / 昵称 + “的朋友圈”（资料已加载时用 profileUser，否则退回“朋友圈”）
    var nm = '';
    if (profileUser && profileUser.user_id === userId) nm = profileUser.remark || profileUser.display_name || '';
    if (!nm && userId === profileUserId) {
      var t = upNameEl.textContent || '';
      if (t && t !== '加载中…') nm = t;
    }
    umTitleEl.textContent = nm ? nm + '的朋友圈' : '朋友圈';
    umMomentListEl.innerHTML = '';
    umMomentEmptyEl.style.display = 'none';
    umMomentNoticeEl.style.display = 'none';
    umMomentNoticeEl.textContent = '';
    umMomentMoreWrapEl.style.display = 'none';
    userMomentsViewEl.scrollTop = 0;
    appEl.classList.remove('tab-profile');
    appEl.classList.add('tab-usermoments');
    loadUserMomentsPage(true);
  }
  function closeUserMoments() {
    appEl.classList.remove('tab-usermoments');
    appEl.classList.add('tab-profile');
    userProfileViewEl.scrollTop = 0;
  }
  umBackBtn.addEventListener('click', closeUserMoments);
  function loadUserMomentsPage(reset) {
    if (umLoading) return;
    umLoading = true;
    var q = '/api/moments/user?user_id=' + umUserId + '&limit=20';
    if (!reset && umBefore) q += '&before=' + umBefore;
    apiGet(q).then(function (res) {
      umLoading = false;
      if (res.status === 403) {
        umMomentNoticeEl.textContent = '不是好友，看不到他的朋友圈';
        umMomentNoticeEl.style.display = '';
        umMomentEmptyEl.style.display = 'none';
        umMomentMoreWrapEl.style.display = 'none';
        return;
      }
      if (res.status === 404) {
        umMomentNoticeEl.textContent = '用户不存在';
        umMomentNoticeEl.style.display = '';
        umMomentEmptyEl.style.display = 'none';
        umMomentMoreWrapEl.style.display = 'none';
        return;
      }
      if (res.status !== 200 || !res.body.ok) return;
      // v13：拉黑后朋友圈互相不可见，只给提示
      if (res.body.blocked) {
        umMomentNoticeEl.textContent = '你们互相拉黑了，看不到对方的朋友圈';
        umMomentNoticeEl.style.display = '';
        umMomentEmptyEl.style.display = 'none';
        umMomentMoreWrapEl.style.display = 'none';
        return;
      }
      // v12：我设了“不看他”——朋友圈不显示，只给提示
      if (res.body.hidden_by_setting) {
        umMomentNoticeEl.textContent = '你设置了不看他的朋友圈';
        umMomentNoticeEl.style.display = '';
        umMomentEmptyEl.style.display = 'none';
        umMomentMoreWrapEl.style.display = 'none';
        return;
      }
      var list = res.body.moments || [];
      if (reset) {
        umMomentListEl.innerHTML = '';
        umBefore = 0;
      }
      list.forEach(function (m) {
        momentById[m.id] = m;
        umMomentListEl.insertAdjacentHTML('beforeend', momentCardHTML(m));
      });
      if (list.length) umBefore = list[list.length - 1].id;
      umHasMore = !!res.body.has_more;
      umMomentMoreWrapEl.style.display = umHasMore ? '' : 'none';
      umMomentEmptyEl.style.display = umMomentListEl.children.length ? 'none' : '';
    }).catch(function () { umLoading = false; });
  }
  umMomentMoreBtn.addEventListener('click', function () { loadUserMomentsPage(false); });

  /* ---------- 介绍页交互（v12）：三行入口 / 发消息 / … 菜单 / 朋友资料 / 权限 ---------- */
  // 朋友圈行：打开这个人的朋友圈整页（v12.1；v12 是滚到下面的列表，列表本来就可见，看起来像没反应）
  upMomentsRow.addEventListener('click', function () {
    openUserMoments(profileUserId);
  });
  // 发消息：进和这个人的私聊
  upSendMsgBtn.addEventListener('click', function () {
    if (!profileUserId) return;
    closeUserProfile();
    openPrivateChat(profileUserId);
  });
  // 本人资料页：编辑资料
  upEditProfileBtn.addEventListener('click', function () { openProfile(); });
  // … 菜单：点 … 开关，点外面收起
  upMoreBtn.addEventListener('click', function (ev) {
    ev.stopPropagation();
    if (!upMoreMenuEl.classList.contains('open')) {
      var r = upMoreBtn.getBoundingClientRect();
      upMoreMenuEl.style.top = (r.bottom + 6) + 'px';
      upMoreMenuEl.style.right = Math.max(8, window.innerWidth - r.right) + 'px';
      upMoreMenuEl.classList.add('open');
    } else {
      upMoreMenuEl.classList.remove('open');
    }
  });
  document.addEventListener('click', function (ev) {
    if (upMoreMenuEl.classList.contains('open') && ev.target !== upMoreBtn && !(ev.target && ev.target.closest && ev.target.closest('#upMoreMenu'))) {
      upMoreMenuEl.classList.remove('open');
    }
  });
  // v13：… 菜单里的拉黑 / 取消拉黑（好友关系不断，只是互相看不到朋友圈、对方发不了私聊）
  upBlockBtn.addEventListener('click', function () {
    upMoreMenuEl.classList.remove('open');
    if (!profileUserId || !profileUser || !profileUser.is_friend) return;
    var toBlock = !profileUser.blocked;
    if (toBlock && !window.confirm('确定拉黑“' + (profileUser.remark || profileUser.display_name || '') + '”吗？拉黑后对方不能给你发私聊，你们互相看不到对方的朋友圈。')) return;
    apiPost('/api/friends/block', { friend_id: profileUserId, blocked: toBlock ? 1 : 0 }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        profileUser.blocked = toBlock;
        upBlockBtnTextEl.textContent = toBlock ? '取消拉黑' : '拉黑';
        addNote(toBlock ? '已拉黑' : '已取消拉黑', 'sys');
        loadUserMoments(true); // 朋友圈列表按新可见性刷新
      } else {
        addNote(res.body.error || '操作失败', 'err');
      }
    }).catch(function () { addNote('网络错误，请重试', 'err'); });
  });
  // … 菜单里的删除好友
  upDeleteFriendBtn.addEventListener('click', function () {
    upMoreMenuEl.classList.remove('open');
    if (!profileUserId || !profileUser || !profileUser.is_friend) return;
    if (!window.confirm('确定删除好友“' + (profileUser.remark || profileUser.display_name || '') + '”吗？私聊记录会保留，但不能再发消息。')) return;
    apiPost('/api/friends/remove', { friend_id: profileUserId }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        closeUserProfile();
        loadRooms(); loadFriends();
        addNote('已删除好友', 'sys');
      } else {
        addNote(res.body.error || '删除失败', 'err');
      }
    }).catch(function () { addNote('网络错误，请重试', 'err'); });
  });
  // v22：… 菜单里的“设置认证”（只有群主/管理员能看到入口；点开弹窗给这个人授认证）。
  var badgeModal = document.getElementById('badgeModal');
  var badgeModalSub = document.getElementById('badgeModalSub');
  var badgeInput = document.getElementById('badgeInput');
  var badgeHint = document.getElementById('badgeHint');
  upSetBadgeBtn.addEventListener('click', function () {
    if (!profileUserId || !profileUser || !profileUser.can_grant_badge) return;
    upMoreMenuEl.classList.remove('open');
    badgeModalSub.textContent = '给“' + (profileUser.remark || profileUser.display_name || '') + '”设置认证（最多 10 个字）';
    badgeInput.value = profileUser.badge || '';
    badgeHint.textContent = '';
    showModal(badgeModal);
    badgeInput.focus();
  });
  document.getElementById('badgePresetAdmin').addEventListener('click', function () {
    badgeInput.value = '管理员';
    badgeInput.focus();
  });
  function saveBadge(value) {
    if (!profileUserId || !profileUser) return;
    badgeHint.textContent = '';
    apiPost('/api/user/badge', { user_id: profileUserId, badge: value }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        profileUser.badge = (res.body.user && res.body.user.badge) || '';
        renderProfileHeader(); // 大名后面的徽章立即更新
        hideModal(badgeModal);
      } else {
        badgeHint.textContent = (res.body && res.body.error) || '设置失败，请重试';
      }
    }).catch(function () { badgeHint.textContent = '网络错误，请重试'; });
  }
  document.getElementById('badgeSaveBtn').addEventListener('click', function () {
    saveBadge(badgeInput.value);
  });
  document.getElementById('badgeClearBtn').addEventListener('click', function () {
    saveBadge('');
  });
  // v32：… 菜单里的“修改 ID”（只有官方群管理员能看到入口；点开弹窗改这个人的公开 ID）。
  // 与后端 validUID 同口径：4-10 位纯数字。
  function isValidUID(s) { return /^[0-9]{4,10}$/.test(s); }
  var uidModal = document.getElementById('uidModal');
  var uidModalSub = document.getElementById('uidModalSub');
  var uidInput = document.getElementById('uidInput');
  var uidHint = document.getElementById('uidHint');
  upSetUidBtn.addEventListener('click', function () {
    if (!profileUserId || !profileUser || !profileUser.can_moderate) return;
    upMoreMenuEl.classList.remove('open');
    uidModalSub.textContent = '给“' + (profileUser.remark || profileUser.display_name || '') + '”改 ID（4-10 位数字）';
    uidInput.value = profileUser.uid || '';
    uidHint.textContent = '';
    showModal(uidModal);
    uidInput.focus();
  });
  document.getElementById('uidSaveBtn').addEventListener('click', function () {
    if (!profileUserId || !profileUser) return;
    var v = uidInput.value.trim();
    if (!isValidUID(v)) { uidHint.textContent = 'ID 须为 4-10 位数字'; return; }
    uidHint.textContent = '';
    apiPost('/api/user/uid', { user_id: profileUserId, uid: v }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        profileUser.uid = res.body.uid || v;
        // v33：改的是自己的 ID 时，“我”页的 ID 也跟着变，不用等下次打开。
        if (me && profileUserId === me.user_id) { me.uid = profileUser.uid; renderMeView(); }
        hideModal(uidModal);
        addNote('ID 已改成 ' + profileUser.uid, 'sys');
        // 朋友资料弹窗里的 ID 跟着变
        loadUserProfile(profileUserId);
        loadFriends();
        // v37：私聊头部/会话列表里的对方 ID 来自 rooms 的 peer_uid，
        // 改完 ID 必须刷新房间列表，否则头部一直显示旧 ID。
        loadRooms();
      } else {
        uidHint.textContent = (res.body && res.body.error) || '保存失败，请重试';
      }
    }).catch(function () { uidHint.textContent = '网络错误，请重试'; });
  });
  // v32：… 菜单里的“封禁用户 / 解除封禁”（只有官方群管理员能看到入口）。
  upBanBtn.addEventListener('click', function () {
    if (!profileUserId || !profileUser || !profileUser.can_moderate) return;
    upMoreMenuEl.classList.remove('open');
    var name = profileUser.remark || profileUser.display_name || '';
    var toBan = !profileUser.disabled;
    if (toBan) {
      if (!window.confirm('确定封禁“' + name + '”吗？封禁后对方不能登录、不能发消息，正在线的连接会被断开。')) return;
    } else {
      if (!window.confirm('确定解除封禁“' + name + '”吗？对方可以重新登录。')) return;
    }
    apiPost('/api/user/ban', { user_id: profileUserId, banned: toBan }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        profileUser.disabled = !!res.body.banned;
        renderProfileHeader(); // 菜单文案跟着变（封禁用户 ↔ 解除封禁）
        addNote(toBan ? '已封禁该用户' : '已解除封禁', 'sys');
      } else {
        addNote((res.body && res.body.error) || '操作失败，请重试', 'err');
      }
    }).catch(function () { addNote('网络错误，请重试', 'err'); });
  });
  // 朋友资料行：打开朋友资料弹窗（详情 + 设备注）
  upFriendInfoRow.addEventListener('click', function () {
    if (!profileUser) return;
    fiAvatarEl.innerHTML = avatarHTML(profileUser.display_name, profileUser.avatar, '');
    fiNameEl.textContent = '昵称：' + (profileUser.display_name || '');
    fiUidEl.textContent = profileUser.uid ? 'ID：' + profileUser.uid : '';
    fiWxIdEl.textContent = profileUser.username ? '微信号：' + profileUser.username : '';
    fiRegionEl.textContent = '地区：' + (profileUser.region || '未设置');
    fiSigEl.textContent = profileUser.signature ? '签名：' + profileUser.signature : '';
    fiRemarkEl.value = profileUser.remark || '';
    fiHint.textContent = '';
    fiHint.className = 'hint';
    showModal(friendInfoModal);
  });
  saveRemarkBtn.addEventListener('click', function () {
    if (!profileUserId) return;
    var remark = fiRemarkEl.value.trim();
    if (remark.length > 20) { fiHint.textContent = '备注最多 20 个字'; return; }
    saveRemarkBtn.disabled = true;
    fiHint.textContent = '';
    apiPost('/api/friends/remark', { friend_id: profileUserId, remark: remark }).then(function (res) {
      saveRemarkBtn.disabled = false;
      if (res.status === 200 && res.body.ok) {
        fiHint.textContent = '已保存';
        fiHint.className = 'hint ok';
        // 备注变了：重拉资料（头部主名跟着变）+ 通讯录 + 房间列表（私聊房名跟着变）
        loadUserProfile(profileUserId);
        loadFriends(); loadRooms();
        setTimeout(function () { hideModal(friendInfoModal); }, 500);
      } else {
        fiHint.textContent = res.body.error || '保存失败';
      }
    }).catch(function () { saveRemarkBtn.disabled = false; fiHint.textContent = '网络错误，请重试'; });
  });
  // 权限行：打开权限弹窗（不看他的朋友圈）
  upPermRow.addEventListener('click', function () {
    if (!profileUser) return;
    permHideMomentsEl.checked = !!profileUser.hide_moments;
    permHint.textContent = '';
    permHint.className = 'hint';
    showModal(friendPermModal);
  });
  savePermBtn.addEventListener('click', function () {
    if (!profileUserId) return;
    var hide = permHideMomentsEl.checked ? 1 : 0;
    savePermBtn.disabled = true;
    permHint.textContent = '';
    apiPost('/api/friends/hide_moments', { friend_id: profileUserId, hide: hide }).then(function (res) {
      savePermBtn.disabled = false;
      if (res.status === 200 && res.body.ok) {
        permHint.textContent = '已保存';
        permHint.className = 'hint ok';
        // 权限变了：重拉资料（权限行文案跟着变）+ 介绍页朋友圈（可能变提示或恢复列表）+ 发现页
        loadUserProfile(profileUserId);
        loadUserMoments(true);
        loadMoments(true);
        setTimeout(function () { hideModal(friendPermModal); }, 500);
      } else {
        permHint.textContent = res.body.error || '保存失败';
      }
    }).catch(function () { savePermBtn.disabled = false; permHint.textContent = '网络错误，请重试'; });
  });

  // 头像点击（全局委托）：聊天 / 通讯录 / 朋友圈 / 群资料四处的头像带 data-user-id，点之进资料页
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var av = t.closest('.avatar[data-user-id]');
    if (!av) return;
    var uid = parseInt(av.getAttribute('data-user-id'), 10);
    if (uid > 0) openUserProfile(uid);
  });

  function sendMomentComment(card, inp) {
    if (!inp) return;
    var mid = parseInt(card.getAttribute('data-moment-id'), 10);
    var content = inp.value.trim();
    if (!content) return;
    var row = card.querySelector('[data-comment-row]');
    var replyTo = row && row.dataset.replyToUser ? parseInt(row.dataset.replyToUser, 10) : 0;
    fetch('/api/moments/' + mid + '/comment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: content, reply_to_user_id: replyTo })
    }).then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) return;
        var m = momentById[mid];
        if (!m || !j.comment) return;
        m.comments = m.comments || [];
        m.comments.push(j.comment);
        refreshMomentCard(mid);
      });
  }
  // 朋友圈列表事件委托（发现页与资料页共用）：点开放大（复用图片灯箱）、点赞、评论、回复、删评论、删朋友圈
  function handleMomentListClick(ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.classList && t.classList.contains('moment-img')) {
      lightboxImgEl.src = t.getAttribute('src');
      lightboxEl.classList.add('on');
      return;
    }
    var card = t.closest('.moment');
    if (!card) return;
    var mid = parseInt(card.getAttribute('data-moment-id'), 10);
    var likeBtn = t.closest('[data-like]');
    if (likeBtn) {
      fetch('/api/moments/' + mid + '/like', { method: 'POST' })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.ok) return;
          var m = momentById[mid];
          if (!m) return;
          m.liked_by_me = j.liked;
          m.likes = j.likes || [];
          refreshMomentCard(mid);
        });
      return;
    }
    var sendBtn2 = t.closest('[data-send-comment]');
    if (sendBtn2) {
      sendMomentComment(card, card.querySelector('.moment-comment-row input'));
      return;
    }
    var cBtn = t.closest('[data-comment-btn]');
    if (cBtn) {
      var row = card.querySelector('[data-comment-row]');
      if (!row) return;
      var show = row.style.display === 'none';
      row.style.display = show ? '' : 'none';
      if (show) {
        delete row.dataset.replyToUser;
        delete row.dataset.replyToNick;
        var inp = row.querySelector('input');
        inp.placeholder = '评论';
        inp.focus();
      }
      return;
    }
    var nick = t.closest('.c-nick');
    if (nick) {
      var row2 = card.querySelector('[data-comment-row]');
      if (!row2) return;
      row2.style.display = '';
      row2.dataset.replyToUser = nick.getAttribute('data-reply-user');
      row2.dataset.replyToNick = nick.getAttribute('data-reply-nick');
      var inp2 = row2.querySelector('input');
      inp2.placeholder = '回复 ' + nick.getAttribute('data-reply-nick') + '：';
      inp2.focus();
      return;
    }
    var delC = t.closest('[data-del-comment]');
    if (delC) {
      var cid = parseInt(delC.getAttribute('data-del-comment'), 10);
      fetch('/api/moments/comment/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment_id: cid })
      }).then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.ok) return;
          var m = momentById[mid];
          if (!m) return;
          m.comments = (m.comments || []).filter(function (c) { return c.id !== cid; });
          refreshMomentCard(mid);
        });
      return;
    }
    var delM = t.closest('[data-del-moment]');
    if (delM) {
      if (!window.confirm('确定删除这条朋友圈吗？')) return;
      fetch('/api/moments/' + mid, { method: 'DELETE' })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.ok) return;
          delete momentById[mid];
          // 删掉的帖子可能同时在发现页、资料页与某人的朋友圈整页里，三边都清
          [momentListEl, upMomentListEl, umMomentListEl].forEach(function (le) {
            if (!le) return;
            var el = le.querySelector('.moment[data-moment-id="' + mid + '"]');
            if (el) el.remove();
          });
          if (!momentListEl.children.length) momentEmptyEl.style.display = '';
          if (!upMomentListEl.children.length) upMomentEmptyEl.style.display = '';
          if (!umMomentListEl.children.length) umMomentEmptyEl.style.display = '';
        });
      return;
    }
  }
  momentListEl.addEventListener('click', handleMomentListClick);
  upMomentListEl.addEventListener('click', handleMomentListClick);
  umMomentListEl.addEventListener('click', handleMomentListClick);
  // 评论输入框回车发送（发现页与资料页共用）
  function handleMomentListKeydown(ev) {
    if (ev.key !== 'Enter') return;
    var inp = ev.target;
    if (!inp || !inp.matches || !inp.matches('.moment-comment-row input')) return;
    var card = inp.closest('.moment');
    if (!card) return;
    sendMomentComment(card, inp);
  }
  momentListEl.addEventListener('keydown', handleMomentListKeydown);
  upMomentListEl.addEventListener('keydown', handleMomentListKeydown);
  umMomentListEl.addEventListener('keydown', handleMomentListKeydown);

  /* ---------- 发朋友圈编辑器 ---------- */
  function resetMomentComposer() {
    momentTextEl.value = '';
    momentCountEl.textContent = '0';
    momentPending = [];
    // v13：清掉待发表的视频
    if (momentVideo && momentVideo.previewUrl) URL.revokeObjectURL(momentVideo.previewUrl);
    momentVideo = null;
    renderMomentPreviews();
    momentHint.textContent = '';
    momentHint.className = 'hint';
    momentFileEl.value = '';
    momentVideoFileEl.value = '';
  }
  function renderMomentPreviews() {
    var html = momentPending.map(function (p, i) {
      return '<div class="moment-preview"><img src="' + escapeAttr(p.dataUrl) + '" alt=""><button type="button" class="rm" data-rm-preview="' + i + '">×</button></div>';
    }).join('');
    // v13：视频预览（静音预览图）
    if (momentVideo) {
      html += '<div class="moment-preview"><video src="' + escapeAttr(momentVideo.previewUrl) + '" muted></video><button type="button" class="rm" data-rm-video="1">×</button></div>';
    }
    momentPreviewsEl.innerHTML = html;
    // v13：图片与视频二选一——选了一种就把另一种入口藏起来
    momentPickBtn.style.display = (momentPending.length >= 9 || momentVideo) ? 'none' : '';
    momentVideoBtn.style.display = (momentPending.length > 0 || momentVideo) ? 'none' : '';
  }
  momentComposeBtn.addEventListener('click', function () {
    resetMomentComposer();
    showModal(momentModal);
  });
  momentTextEl.addEventListener('input', function () {
    momentCountEl.textContent = Array.from(momentTextEl.value).length;
  });
  momentPickBtn.addEventListener('click', function () { momentFileEl.click(); });
  // v13：视频入口（与图片二选一）
  momentVideoBtn.addEventListener('click', function () { momentVideoFileEl.click(); });
  momentVideoFileEl.addEventListener('change', function () {
    var f = momentVideoFileEl.files && momentVideoFileEl.files[0];
    momentVideoFileEl.value = ''; // 同一个视频下次还能再选
    if (!f) return;
    if (momentPending.length) { momentHint.textContent = '已选图片，不能再加视频'; return; }
    if (!f.type || f.type.indexOf('video/') !== 0) { momentHint.textContent = '请选择视频文件'; return; }
    if (f.size > 50 * 1024 * 1024) { momentHint.textContent = '视频不能超过 50MB'; return; }
    if (momentVideo && momentVideo.previewUrl) URL.revokeObjectURL(momentVideo.previewUrl);
    momentVideo = { file: f, previewUrl: URL.createObjectURL(f), url: '' };
    momentHint.textContent = '';
    renderMomentPreviews();
  });
  momentFileEl.addEventListener('change', function () {
    var files = Array.prototype.slice.call(momentFileEl.files || []);
    momentFileEl.value = ''; // 同一批图下次还能再选
    if (!files.length) return;
    var room = 9 - momentPending.length;
    if (files.length > room) {
      momentHint.textContent = '最多只能选 9 张图，已只取前 ' + room + ' 张';
      files = files.slice(0, room);
    } else {
      momentHint.textContent = '';
    }
    files.forEach(function (f) {
      if (!f.type || f.type.indexOf('image/') !== 0) return;
      if (f.size > 10 * 1024 * 1024) { momentHint.textContent = '图片不能超过 10MB'; return; }
      var reader = new FileReader();
      reader.onload = function () {
        momentPending.push({ file: f, dataUrl: reader.result, url: '' });
        renderMomentPreviews();
      };
      reader.readAsDataURL(f);
    });
  });
  momentPreviewsEl.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-rm-preview]');
    if (btn) {
      momentPending.splice(parseInt(btn.getAttribute('data-rm-preview'), 10), 1);
      renderMomentPreviews();
      return;
    }
    // v13：去掉待发表的视频
    var vb = ev.target.closest('[data-rm-video]');
    if (vb) {
      if (momentVideo && momentVideo.previewUrl) URL.revokeObjectURL(momentVideo.previewUrl);
      momentVideo = null;
      renderMomentPreviews();
    }
  });
  momentPostBtn.addEventListener('click', function () {
    if (momentUploading) return;
    var content = momentTextEl.value.trim();
    if (!content && !momentPending.length && !momentVideo) {
      momentHint.textContent = '文字和图片至少得有一样';
      return;
    }
    momentUploading = true;
    momentPostBtn.disabled = true;
    momentPostBtn.textContent = '发表中…';
    // 先把还没上传的图片逐张传上去（复用图片消息的上传接口 /api/upload/image）
    var chain = Promise.resolve();
    momentPending.forEach(function (p) {
      chain = chain.then(function () {
        if (p.url) return;
        var fd = new FormData();
        fd.append('file', p.file);
        return fetch('/api/upload/image', { method: 'POST', body: fd })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!j.ok || !j.url) throw new Error(j.error || '图片上传失败');
            p.url = j.url;
          });
      });
    });
    // v13：选了视频先传视频（/api/upload/video）
    if (momentVideo) {
      chain = chain.then(function () {
        if (momentVideo.url) return;
        var fd = new FormData();
        fd.append('file', momentVideo.file);
        return fetch('/api/upload/video', { method: 'POST', body: fd })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!j.ok || !j.url) throw new Error(j.error || '视频上传失败');
            momentVideo.url = j.url;
          });
      });
    }
    chain.then(function () {
      return fetch('/api/moments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content, images: momentPending.map(function (p) { return p.url; }), video: momentVideo ? momentVideo.url : '' })
      }).then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); });
    }).then(function (res) {
      if (res.status !== 200 || !res.body.ok || !res.body.moment) {
        throw new Error(res.body.error || '发表失败');
      }
      var m = res.body.moment;
      momentById[m.id] = m;
      momentListEl.insertAdjacentHTML('afterbegin', momentCardHTML(m));
      momentEmptyEl.style.display = 'none';
      hideModal(momentModal);
      resetMomentComposer();
    }).catch(function (err) {
      momentHint.textContent = err.message || '发表失败，请重试';
    }).finally(function () {
      momentUploading = false;
      momentPostBtn.disabled = false;
      momentPostBtn.textContent = '发表';
    });
  });

  /* ---------- 手机列表/聊天两屏切换：进房间隐藏 tab 栏，返回再出现 ---------- */
  function enterChatView() { appEl.classList.add('in-chat'); }
  function exitChatView() { appEl.classList.remove('in-chat'); }
  backBtn.addEventListener('click', exitChatView);

  /* ---------- 未读数（v11）：顶栏标题 + 底部 tab 角标 + 房间行角标三处同源 ---------- */
  // 未读数以 rooms 数组为准（每间带 unread，由 /api/rooms 下发、unread 事件更新、
  // 进房间时清零）。三处 UI（顶栏标题、底部 tab 角标、房间行角标）都由 refreshUnreadUI
  // 一起刷，不会出现标题与角标不一致。
  function fmtUnread(n) { return n > 99 ? '99+' : String(n); }
  // v13：总数跳过免打扰的房间（房间行照常记未读、照常显示角标，只是不进总数）
  function totalUnread() {
    var t = 0;
    for (var i = 0; i < rooms.length; i++) {
      if (rooms[i].muted) continue;
      t += rooms[i].unread || 0;
    }
    return t;
  }
  function refreshUnreadUI() {
    var total = totalUnread();
    listTitleEl.textContent = total > 0 ? '微聊（' + total + '）' : '微聊';
    if (total > 0) {
      tabUnreadBadgeEl.textContent = fmtUnread(total);
      tabUnreadBadgeEl.style.display = '';
    } else {
      tabUnreadBadgeEl.style.display = 'none';
    }
    // 逐行刷新角标（不重建整个列表）
    rooms.forEach(function (r) {
      var row = roomListEl.querySelector('.room-row[data-room="' + r.id + '"]');
      if (!row) return;
      var badge = row.querySelector('.unread-badge');
      var n = r.unread || 0;
      if (n > 0) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'unread-badge';
          (row.querySelector('.room-meta') || row).appendChild(badge);
        }
        badge.textContent = fmtUnread(n);
        // v13：免打扰的房间角标变灰
        badge.classList.toggle('muted', !!r.muted);
      } else if (badge) {
        badge.remove();
      }
      // v13：@我 标记（即使免打扰也要显示）
      var tag = row.querySelector('.mention-tag');
      if (r.mentioned && n > 0) {
        if (!tag) {
          tag = document.createElement('span');
          tag.className = 'mention-tag';
          tag.textContent = '@我';
          (row.querySelector('.room-meta') || row).appendChild(tag);
        }
      } else if (tag) {
        tag.remove();
      }
    });
  }

  /* ---------- 房间列表 ---------- */
  function apiGet(path) {
    return fetch(path).then(function (r) {
      return r.json().then(function (j) { return { status: r.status, body: j }; });
    });
  }
  function roomIcon(r) {
    if (r.type === 'default') return '<div class="room-icon official">💬</div>';
    if (r.type === 'match') return '<div class="room-icon match">🎲</div>';
    if (r.type === 'private') return avatarHTML(r.peer_name || r.name, r.peer_avatar || '');
    if (r.avatar) return '<img class="room-icon" src="' + escapeAttr(r.avatar) + '" alt="" onerror="this.outerHTML=\'<div class=&quot;room-icon&quot;>👥</div>\'">';
    return '<div class="room-icon">👥</div>';
  }
  function fmtRoomTime(ts) {
    if (!ts) return '';
    var d = new Date(ts * 1000);
    var now = new Date();
    var h = ('0' + d.getHours()).slice(-2);
    var m = ('0' + d.getMinutes()).slice(-2);
    if (d.toDateString() === now.toDateString()) return h + ':' + m;
    var y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    if (d.toDateString() === y.toDateString()) return '昨天';
    if (d.getFullYear() === now.getFullYear()) return (d.getMonth() + 1) + '月' + d.getDate() + '日';
    return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate();
  }
  function roomSub(r) {
    // v20：有最新消息时显示预览（群聊/官方群带发送者名，私聊/匹配房只显示预览）。
    // sender 与 preview 都是服务端转义过的，直接拼；无消息时显示原来的房间信息。
    if (r.last_msg && r.last_msg.preview) {
      if (r.type === 'group' || r.type === 'default') {
        return (r.last_msg.sender || '') + '：' + r.last_msg.preview;
      }
      return r.last_msg.preview;
    }
    if (r.type === 'default') return '官方群聊 · ' + r.member_count + ' 人';
    if (r.type === 'private') return r.can_chat ? '好友 · ID ' + (r.peer_uid || '') : '已不是好友';
    if (r.type === 'match') return '灵魂匹配' + (r.peer_uid ? ' · ID ' + r.peer_uid : '');
    return '群聊 · ' + r.member_count + ' 人';
  }
  // v20：从 WS 消息事件拼一条 last_msg（preview 优先用服务端给的；没有时按类型兜底）。
  function lastMsgFromEvent(d) {
    var preview = d.preview;
    if (!preview) {
      if (d.kind === 'image') preview = '[图片]';
      else if (d.kind === 'voice') preview = '[语音]';
      else if (d.kind === 'video') preview = '[视频]';
      else if (d.kind === 'file') preview = '[文件]';
      else preview = (d.content || '').slice(0, 30);
    }
    var content = d.content || '';
    if (d.kind === 'text') content = content.slice(0, 30);
    return { id: d.id, user_id: d.user_id, sender: d.nick || '', kind: d.kind || 'text', content: content, created_at: d.created_at || 0, preview: preview };
  }
  // v20：更新某间房的 last_msg 并只刷新该行的第二行小字（不重建整个列表，避免打断长按菜单）。
  // 行不存在时返回 false，调用方再决定是否整列表刷新。
  function refreshRoomSub(roomId) {
    var row = roomListEl.querySelector('.room-row[data-room="' + roomId + '"]');
    if (!row) return false;
    var r = null;
    for (var i = 0; i < rooms.length; i++) { if (rooms[i].id === roomId) { r = rooms[i]; break; } }
    if (!r) return false;
    var sig = row.querySelector('.usig');
    if (sig) sig.innerHTML = roomSub(r);
    var tm = row.querySelector('.room-time');
    if (tm) tm.textContent = fmtRoomTime(r.last_msg && r.last_msg.created_at);
    return true;
  }
  function renderRooms() {
    hideCtxMenu(); // 列表重建时收起长按菜单
    if (!rooms.length) {
      roomListEl.innerHTML = '<div class="empty-tip">暂无房间</div>';
      return;
    }
    var visibleRooms = rooms.filter(function (r) {
      if (roomFilter === 'unread') return (r.unread || 0) > 0;
      if (roomFilter === 'group') return r.type === 'group' || r.type === 'default';
      return true;
    });
    if (!visibleRooms.length) {
      roomListEl.innerHTML = '<div class="empty-tip">' +
        (roomFilter === 'unread' ? '没有未读会话' : '没有群聊') + '</div>';
      return;
    }
    roomListEl.innerHTML = visibleRooms.map(function (r) {
      var badge = r.type === 'default' ? '<span class="badge-official">官方</span>' : '';
      var typeTag = r.type === 'group' ? '<span class="badge-type">群聊</span>'
        : r.type === 'match' ? '<span class="badge-type">匹配</span>' : '';
      // v13：置顶图标 / 免打扰图标 / @我 标记 / 未读角标（免打扰变灰）
      var pinIcon = r.pinned ? '<span class="pin-icon" title="已置顶">📌</span>' : '';
      var muteIcon = r.muted ? '<span class="mute-icon" title="消息免打扰">🔕</span>' : '';
      var mentionTag = (r.mentioned && (r.unread || 0) > 0) ? '<span class="mention-tag">@我</span>' : '';
      var ub = (r.unread || 0) > 0 ? '<span class="unread-badge' + (r.muted ? ' muted' : '') + '">' + fmtUnread(r.unread) + '</span>' : '';
      var roomTime = fmtRoomTime(r.last_msg && r.last_msg.created_at);
      return '<div class="room-row' + (currentRoom && currentRoom.id === r.id ? ' active' : '') + '" data-room="' + r.id + '">' +
        roomIcon(r) +
        '<div class="uinfo"><div class="uname">' + escapeText(r.name) + badge + '</div>' +
        '<div class="usig">' + roomSub(r) + '</div></div>' +
        '<div class="room-meta"><span class="room-time">' + roomTime + '</span>' +
        pinIcon + muteIcon + typeTag + mentionTag + ub + '</div></div>';
    }).join('');
    roomListEl.querySelectorAll('.room-row').forEach(function (el) {
      el.addEventListener('click', function () {
        // v13：刚长按出过菜单的那次点按不进房间
        if (longPressFired) { longPressFired = false; return; }
        switchRoom(parseInt(el.getAttribute('data-room'), 10));
      });
      var rid = parseInt(el.getAttribute('data-room'), 10);
      var r = null;
      for (var i = 0; i < rooms.length; i++) {
        if (rooms[i].id === rid) { r = rooms[i]; break; }
      }
      if (r) bindRoomRowMenu(el, r);
    });
  }
  /* ---------- v27：本地缓存秒开 ---------- */
  // 房间列表 + 最近看过的房间消息存在 localStorage，按用户隔离；进聊天先画缓存，后台再同步。
  var cacheMessages = {}; // room_id -> 该房最近消息（原始对象，按时间升序）
  var cacheSaveTimer = null;
  var hasCache = false; // 本次启动是否画了缓存（决定状态文案用“同步中…”还是“连接中…”）
  var historyRoomId = 0; // 最近一次收到 history 的房间 id（防并行启动时 loadRooms 清掉已渲染的历史）
  var cacheRoomId = 0; // 本次启动缓存画出来的房间 id（同上，防 loadRooms 清掉缓存画的消息）
  var readUpToByRoom = {}; // v28：私聊已读回执——每房对方已读到的最大消息 id
  function cacheKey() { return 'chatroom_cache_v1_' + (myUserId || (me && me.user_id) || 0); }
  function saveCacheSoon() {
    if (cacheSaveTimer) return;
    cacheSaveTimer = setTimeout(function () { cacheSaveTimer = null; saveCache(); }, 1000);
  }
  function saveCache() {
    try {
      if (!me || !rooms.length) return;
      var msgs = {};
      var ids = Object.keys(cacheMessages);
      // 最多留 8 个房：当前房优先保留，其余按 key 顺序取满
      var cur = currentRoom ? String(currentRoom.id) : '';
      ids.sort(function (a, b) {
        if (a === cur) return -1;
        if (b === cur) return 1;
        return 0;
      });
      if (ids.length > 8) ids = ids.slice(0, 8);
      ids.forEach(function (id) { msgs[id] = (cacheMessages[id] || []).slice(-50); });
      localStorage.setItem(cacheKey(), JSON.stringify({ v: 1, savedAt: Date.now(), rooms: rooms, currentRoomId: currentRoom ? currentRoom.id : 0, messages: msgs }));
    } catch (e) {}
  }
  function loadCache() {
    try {
      var raw = localStorage.getItem(cacheKey());
      if (!raw) return false;
      var c = JSON.parse(raw);
      if (!c || c.v !== 1 || !c.rooms || !c.rooms.length) return false;
      if (Date.now() - (c.savedAt || 0) > 7 * 24 * 3600 * 1000) return false; // 超过 7 天不用
      rooms = c.rooms;
      cacheMessages = c.messages || {};
      var cur = null;
      for (var i = 0; i < rooms.length; i++) { if (rooms[i].id === c.currentRoomId) { cur = rooms[i]; break; } }
      currentRoom = cur || rooms[0];
      if (!currentRoom) return false;
      renderCachedRoom(currentRoom.id); // v29：进聊天先画这房的缓存（有就立即显示）
      renderRooms();
      renderRoomHeader();
      refreshUnreadUI();
      return true;
    } catch (e) { return false; }
  }
  // v29：切房/进房时先画这房的缓存（有就立即显示，不用等历史；没缓存返回 false，调用方留空等历史）。
  function renderCachedRoom(roomId) {
    var cached = cacheMessages[String(roomId)] || [];
    if (!cached.length) return false;
    msgsEl.innerHTML = '';
    lastChatTs = 0;
    cacheRoomId = roomId;
    cached.forEach(addMessage);
    scrollBottom();
    var sUpTo = readUpToFromMessages(cached);
    if (sUpTo) readUpToByRoom[roomId] = Math.max(readUpToByRoom[roomId] || 0, sUpTo);
    refreshReadMark();
    return true;
  }
  function clearAllCache() {
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('chatroom_cache_v1_') === 0) keys.push(k); }
      keys.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  }
  // v31：启动一次拿齐——/api/boot 一次返回 rooms/friends/incoming/outgoing。
  // 成功时按原先各接口的口径分别填好；失败（旧服务端/网络）时回退到原来 3 个并行请求。
  function loadBoot() {
    return apiGet('/api/boot').then(function (res) {
      if (res.status === 200 && res.body.ok) {
        rooms = res.body.rooms || [];
        if (currentRoom) {
          for (var i = 0; i < rooms.length; i++) {
            if (rooms[i].id === currentRoom.id) { currentRoom = rooms[i]; break; }
          }
        }
        friends = res.body.friends || [];
        renderFriends();
        renderRequests(res.body.incoming || [], res.body.outgoing || []);
        renderRooms();
        renderRoomHeader();
        refreshUnreadUI();
        saveCacheSoon(); // v27：房间列表变了就存一份，供下次秒开
        afterRoomsLoaded();
        return true;
      }
      return loadBootFallback();
    }).catch(function () { return loadBootFallback(); });
  }
  function loadBootFallback() {
    loadRooms().then(afterRoomsLoaded);
    loadFriends();
    loadRequests();
    return false;
  }
  // 房间列表到手后的公共收尾（v27 逻辑原样搬出）：定当前房、别清已画的消息、聚焦输入框。
  function afterRoomsLoaded() {
    var def = null;
    for (var i = 0; i < rooms.length; i++) {
      if (rooms[i].type === 'default') { def = rooms[i]; break; }
    }
    if (!currentRoom) {
      currentRoom = def || rooms[0] || null;
    } else {
      var found = false;
      for (var j = 0; j < rooms.length; j++) {
        if (rooms[j].id === currentRoom.id) { currentRoom = rooms[j]; found = true; break; }
      }
      if (!found) currentRoom = def || rooms[0] || null;
    }
    if (currentRoom) {
      // 历史或缓存若已画出当前房的消息，别清掉（历史到了由 history 处理替换）
      if (historyRoomId !== currentRoom.id && cacheRoomId !== currentRoom.id) {
        msgsEl.innerHTML = '';
        lastChatTs = 0;
      }
      renderRooms();
      renderRoomHeader();
    }
    inputEl.focus();
  }
  function loadRooms() {
    return apiGet('/api/rooms').then(function (res) {
      if (res.status === 200 && res.body.ok) {
        rooms = res.body.rooms || [];
        if (currentRoom) {
          for (var i = 0; i < rooms.length; i++) {
            if (rooms[i].id === currentRoom.id) { currentRoom = rooms[i]; break; }
          }
        }
        renderRooms();
        renderRoomHeader();
        refreshUnreadUI();
        saveCacheSoon(); // v27：房间列表变了就存一份，供下次秒开
      }
      return rooms;
    }).catch(function () { return rooms; });
  }
  function updateComposerState() {
    var canChat = !currentRoom || currentRoom.can_chat !== false;
    var on = joined && canChat;
    sendBtn.disabled = !on;
    inputEl.disabled = !on;
    imgBtn.disabled = !on;
    videoBtn.disabled = !on;
    fileBtn.disabled = !on;
    voiceBtn.disabled = !on;
    plusBtn.disabled = !on;
    capsuleEmojiBtn.disabled = !on;
    if (!on) { plusPanel.classList.remove('open'); emojiPanel.classList.remove('open'); }
    inputEl.placeholder = currentRoom && !canChat ? '已不是好友，无法发送消息' : '消息';
    updateSendState();
  }
  // 微信式：输入框有文字时右侧显示“发送”，没文字时显示麦克风
  function updateSendState() {
    var hasText = inputEl.value.trim().length > 0;
    var canSend = joined && (!currentRoom || currentRoom.can_chat !== false);
    var showSend = hasText && canSend;
    sendBtn.style.display = showSend ? '' : 'none';
    voiceBtn.style.display = showSend ? 'none' : '';
  }
  function renderRoomHeader() {
    if (!currentRoom) return;
    roomTitleEl.textContent = currentRoom.name;
    var c = '';
    if (currentRoom.type === 'default' || currentRoom.type === 'group') {
      c = currentRoom.member_count + ' 人';
    } else if (currentRoom.peer_uid) {
      c = 'ID ' + currentRoom.peer_uid;
    }
    countEl.textContent = c;
    // v13：群公告横幅（群聊有公告时显示在群名下方，截断；点一下展开/收起全文）
    // v16：默认群也能设公告，横幅同样显示
    var ann = currentRoom.announcement || '';
    if ((currentRoom.type === 'group' || currentRoom.type === 'default') && ann) {
      announceBannerEl.textContent = '📢 ' + ann;
      announceBannerEl.classList.add('on');
      announceBannerEl.classList.remove('expanded');
    } else {
      announceBannerEl.classList.remove('on');
      announceBannerEl.classList.remove('expanded');
      announceBannerEl.textContent = '';
    }
    // 群聊与默认群：顶部显示群头像（有则显示图片，否则 👥），群名可点进群资料
    if (currentRoom.type === 'group' || currentRoom.type === 'default') {
      roomAvatarEl.style.display = 'flex';
      if (currentRoom.avatar) {
        roomAvatarEl.innerHTML = '<img src="' + escapeAttr(currentRoom.avatar) + '" alt="" onerror="this.style.display=\'none\'">';
      } else {
        roomAvatarEl.innerHTML = '👥';
      }
      roomTitleEl.classList.add('clickable');
    } else {
      roomAvatarEl.style.display = 'none';
      roomAvatarEl.innerHTML = '';
      roomTitleEl.classList.remove('clickable');
    }
    updateComposerState();
  }
  announceBannerEl.addEventListener('click', function () {
    announceBannerEl.classList.toggle('expanded');
  });
  // 点聊天顶部群头像或群名 → 打开群资料（群聊与默认群）
  roomAvatarEl.addEventListener('click', function () {
    if (currentRoom && (currentRoom.type === 'group' || currentRoom.type === 'default')) openGroupInfo();
  });
  roomTitleEl.addEventListener('click', function () {
    if (currentRoom && (currentRoom.type === 'group' || currentRoom.type === 'default')) openGroupInfo();
  });
  function switchRoom(roomId) {
    var r = null;
    for (var i = 0; i < rooms.length; i++) {
      if (rooms[i].id === roomId) { r = rooms[i]; break; }
    }
    if (!r) return;
    // v36：桌面端在“我/发现/资料页”等视图点左侧会话时，先切回聊天视图；
    // 只 add in-chat 在桌面端压不过 tab-me 等视图类，右侧会停在原页面。
    switchTab('chat');
    if (recState) stopRecording(false); // 切房间时取消正在录的语音
    stopVoice(); // 切房间时停掉正在播的语音
    hidePanels(); // 切房间时收起 [+] 面板与表情面板
    clearReplyTo(); // v13：切房间时清掉引用预览
    hideMentionPopup(); // v13：切房间时收起 @ 弹出层
    mentionIds = [];
    currentRoom = r;
    // 进房间即清未读（本地先清；服务端由 /api/rooms/read 与 WS join 标已读）
    if (currentRoom.unread) {
      currentRoom.unread = 0;
      currentRoom.mentioned = false; // v13：进房间也清 @我 标记
      refreshUnreadUI();
    }
    apiPost('/api/rooms/read', { room_id: roomId }).catch(function () {});
    // v29：切房时先画这房的缓存（有就立即显示，不用等历史；没缓存才留空等历史）
    if (!renderCachedRoom(roomId)) {
      msgsEl.innerHTML = '';
      lastChatTs = 0;
    }
    renderRooms();
    renderRoomHeader();
    enterChatView(); // 手机进房间：隐藏 tab 栏，显示聊天；电脑端无影响
    if (joined) sendJoin(roomId); // v29：已连上才发 join（没连上时 onopen 会按当前房补发）
  }
  function openPrivateChat(friendId, tried) {
    var r = null;
    for (var i = 0; i < rooms.length; i++) {
      if (rooms[i].type === 'private' && rooms[i].peer_id === friendId) { r = rooms[i]; break; }
    }
    if (r) { switchTab('chat'); switchRoom(r.id); return; }
    if (!tried) { loadRooms().then(function () { openPrivateChat(friendId, true); }); }
  }

  /* ---------- 通讯录 ---------- */
  function loadFriends() {
    return apiGet('/api/friends').then(function (res) {
      if (res.status === 200 && res.body.ok) {
        friends = res.body.friends || [];
        renderFriends();
      }
      return friends;
    }).catch(function () { return friends; });
  }
  function renderFriends() {
    friendNumEl.textContent = friends.length ? friends.length + ' 人' : '';
    if (!friends.length) {
      friendListEl.innerHTML = '<div class="empty-tip">暂无好友，去搜索添加吧</div>';
      return;
    }
    friendListEl.innerHTML = friends.map(function (f) {
      // v12：有备注时通讯录显示备注名，没有备注时显示昵称
      // v22：有认证徽章时挂在名字后面
      var name = f.remark || f.display_name;
      return '<div class="user-row friend-row" data-fid="' + f.user_id + '">' + avatarHTML(f.display_name, f.avatar, '', f.user_id) +
        '<div class="uinfo"><div class="uname">' + escapeText(name) + (f.badge ? '<span class="badge-admin">' + escapeText(f.badge) + '</span>' : '') + '</div>' +
        '<div class="usig">ID ' + escapeText(f.uid || '') + (f.signature ? ' · ' + escapeText(f.signature) : '') + '</div></div></div>';
    }).join('');
    friendListEl.querySelectorAll('.friend-row').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        // 点头像进资料页（全局头像点击处理接管）；点行里别处也进介绍页，不直接私聊（v12）
        if (ev.target && ev.target.closest && ev.target.closest('.avatar[data-user-id]')) return;
        openUserProfile(parseInt(el.getAttribute('data-fid'), 10));
      });
    });
  }
  function loadRequests() {
    return apiGet('/api/friends/requests').then(function (res) {
      if (res.status === 200 && res.body.ok) {
        renderRequests(res.body.incoming || [], res.body.outgoing || []);
      }
    }).catch(function () {});
  }
  function renderRequests(incoming, outgoing) {
    var n = incoming.length + outgoing.length;
    reqNumEl.textContent = n ? n + ' 条' : '';
    var html = '';
    incoming.forEach(function (fr) {
      html += '<div class="req-card"><div class="req-head">' + avatarHTML(fr.from_display_name, fr.from_avatar) +
        '<div class="uinfo"><div class="uname">' + escapeText(fr.from_display_name) + '</div>' +
        '<div class="uid">ID ' + escapeText(fr.from_uid || '') + ' · @' + escapeText(fr.from_username) + '</div></div></div>' +
        '<div class="req-msg">“' + escapeText(fr.message) + '”</div>' +
        '<div class="req-actions"><button class="btn-accept" data-accept="' + fr.id + '">同意</button>' +
        '<button class="btn-decline" data-decline="' + fr.id + '">拒绝</button></div></div>';
    });
    outgoing.forEach(function (fr) {
      html += '<div class="req-card"><div class="req-head">' + avatarHTML(fr.to_display_name, fr.to_avatar) +
        '<div class="uinfo"><div class="uname">' + escapeText(fr.to_display_name) + '</div>' +
        '<div class="uid">ID ' + escapeText(fr.to_uid || '') + ' · @' + escapeText(fr.to_username) + '</div></div></div>' +
        '<div class="req-msg">“' + escapeText(fr.message) + '”</div>' +
        '<div class="req-wait">等待对方通过…</div></div>';
    });
    requestListEl.innerHTML = html || '<div class="empty-tip">暂无好友申请</div>';
    requestListEl.querySelectorAll('[data-accept]').forEach(function (b) {
      b.addEventListener('click', function () { acceptRequest(parseInt(b.getAttribute('data-accept'), 10)); });
    });
    requestListEl.querySelectorAll('[data-decline]').forEach(function (b) {
      b.addEventListener('click', function () { declineRequest(parseInt(b.getAttribute('data-decline'), 10)); });
    });
  }
  function acceptRequest(id) {
    apiPost('/api/friends/accept', { request_id: id }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        loadRequests(); loadFriends();
        loadRooms().then(function () {
          if (res.body.room_id) { switchTab('chat'); switchRoom(res.body.room_id); }
        });
        addNote('已添加好友，可以开始聊天了', 'sys');
      } else {
        addNote(res.body.error || '操作失败', 'err');
      }
    }).catch(function () { addNote('网络错误，请重试', 'err'); });
  }
  function declineRequest(id) {
    apiPost('/api/friends/decline', { request_id: id }).then(function (res) {
      if (res.status === 200 && res.body.ok) { loadRequests(); }
      else { addNote(res.body.error || '操作失败', 'err'); }
    }).catch(function () { addNote('网络错误，请重试', 'err'); });
  }

  /* ---------- 搜索并添加好友 ---------- */
  function doSearch() {
    var q = friendSearchEl.value.trim();
    if (!q) { searchResultsEl.innerHTML = ''; return; }
    apiGet('/api/search?q=' + encodeURIComponent(q)).then(function (res) {
      if (res.status !== 200 || !res.body.ok) {
        searchResultsEl.innerHTML = '<div class="empty-tip">搜索失败，请重试</div>';
        return;
      }
      var list = res.body.users || [];
      if (!list.length) {
        searchResultsEl.innerHTML = '<div class="empty-tip">没有找到这个用户</div>';
        return;
      }
      searchResultsEl.innerHTML = list.map(function (u) {
        var btn = '';
        if (u.is_self) btn = '<span class="badge-type">这是你</span>';
        else if (u.is_friend) btn = '<span class="badge-type">已是好友</span>';
        else if (u.has_pending) btn = '<span class="badge-type">等待通过</span>';
        else btn = '<button class="side-action" data-add="' + u.user_id + '" style="flex:none;padding:6px 12px;">添加好友</button>';
        return '<div class="user-row">' + avatarHTML(u.display_name, u.avatar) +
          '<div class="uinfo"><div class="uname">' + escapeText(u.display_name) + '</div>' +
          '<div class="usig">@' + escapeText(u.username) + ' · ID ' + escapeText(u.uid || '') + '</div></div>' + btn + '</div>';
      }).join('');
      searchResultsEl.querySelectorAll('[data-add]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = parseInt(b.getAttribute('data-add'), 10);
          var target = null;
          list.forEach(function (u) { if (u.user_id === id) target = u; });
          if (target) openAddFriend(target);
        });
      });
    }).catch(function () {
      searchResultsEl.innerHTML = '<div class="empty-tip">搜索失败，请重试</div>';
    });
  }
  friendSearchBtn.addEventListener('click', doSearch);
  friendSearchEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') doSearch(); });

  /* ---------- v13：搜索页（消息 / 联系人 / 朋友圈三组结果） ---------- */
  function openSearch() {
    appEl.classList.remove('tab-profile', 'tab-usermoments', 'tab-blocked');
    appEl.classList.add('tab-search');
    searchViewResultsEl.innerHTML = '';
    searchEmptyEl.style.display = 'none';
    searchInputEl.value = '';
    setTimeout(function () { searchInputEl.focus(); }, 50);
  }
  function closeSearch() {
    appEl.classList.remove('tab-search');
    switchTab('chat');
  }
  roomSearchEntryEl.addEventListener('click', openSearch);
  if (roomFilterChipsEl) {
    roomFilterChipsEl.querySelectorAll('.room-filter-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        roomFilter = chip.getAttribute('data-filter') || 'all';
        roomFilterChipsEl.querySelectorAll('.room-filter-chip').forEach(function (c) {
          c.classList.toggle('active', c === chip);
        });
        renderRooms();
        refreshUnreadUI();
      });
    });
  }
  searchBackBtn.addEventListener('click', closeSearch);
  searchInputEl.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(doSearchAll, 300); // 输入防抖 300ms
  });
  searchInputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { clearTimeout(searchTimer); doSearchAll(); }
  });
  function doSearchAll() {
    var q = searchInputEl.value.trim();
    if (!q) {
      searchViewResultsEl.innerHTML = '';
      searchEmptyEl.style.display = 'none';
      return;
    }
    apiGet('/api/search?q=' + encodeURIComponent(q)).then(function (res) {
      if (res.status !== 200 || !res.body.ok) {
        searchViewResultsEl.innerHTML = '<div class="search-empty">搜索失败，请重试</div>';
        return;
      }
      var msgs = res.body.messages || [];
      var users = res.body.users || [];
      var moms = res.body.moments || [];
      var html = '';
      if (msgs.length) {
        html += '<div class="search-group-title">消息</div>' + msgs.map(function (m) {
          return '<button type="button" class="search-row-item" data-search-msg="' + m.message_id + '" data-search-room="' + m.room_id + '">' +
            '<div class="s-main"><div class="s-title">' + escapeText(m.summary || '') + '</div>' +
            '<div class="s-sub">' + escapeText(m.sender_nick || '') + ' · ' + escapeText(m.room_name || '') + ' · ' + fmtTime(m.created_at) + '</div></div></button>';
        }).join('');
      }
      if (users.length) {
        html += '<div class="search-group-title">联系人</div>' + users.map(function (u) {
          return '<button type="button" class="search-row-item" data-search-user="' + u.user_id + '">' +
            avatarHTML(u.display_name, u.avatar, '', u.user_id) +
            '<div class="s-main"><div class="s-title">' + escapeText(u.display_name || '') + '</div>' +
            '<div class="s-sub">@' + escapeText(u.username || '') + (u.uid ? ' · ID ' + escapeText(u.uid) : '') + '</div></div></button>';
        }).join('');
      }
      if (moms.length) {
        html += '<div class="search-group-title">朋友圈</div>' + moms.map(function (m) {
          return '<button type="button" class="search-row-item" data-search-moment-user="' + m.user_id + '">' +
            avatarHTML(m.nick, m.avatar, '', m.user_id) +
            '<div class="s-main"><div class="s-title">' + escapeText(m.summary || '') + '</div>' +
            '<div class="s-sub">' + escapeText(m.nick || '') + ' · ' + fmtTime(m.created_at) + '</div></div></button>';
        }).join('');
      }
      searchViewResultsEl.innerHTML = html;
      searchEmptyEl.style.display = (msgs.length || users.length || moms.length) ? 'none' : '';
      // 点消息结果 → 跳到那个房间（消息在已加载的历史里就高亮它）
      searchViewResultsEl.querySelectorAll('[data-search-msg]').forEach(function (b) {
        b.addEventListener('click', function () {
          var roomId = parseInt(b.getAttribute('data-search-room'), 10);
          var msgId = parseInt(b.getAttribute('data-search-msg'), 10);
          closeSearch();
          switchRoom(roomId);
          setTimeout(function () {
            var target = msgsEl.querySelector('[data-id="' + msgId + '"]');
            if (target) {
              target.scrollIntoView({ behavior: 'smooth', block: 'center' });
              target.classList.remove('flash');
              void target.offsetWidth;
              target.classList.add('flash');
            }
          }, 800); // 等历史经 WS 到达
        });
      });
      // 点联系人结果 → 打开他的介绍页
      searchViewResultsEl.querySelectorAll('[data-search-user]').forEach(function (b) {
        b.addEventListener('click', function () {
          var uid = parseInt(b.getAttribute('data-search-user'), 10);
          closeSearch();
          openUserProfile(uid);
        });
      });
      // 点朋友圈结果 → 打开那人的朋友圈整页（v12.1 视图）
      searchViewResultsEl.querySelectorAll('[data-search-moment-user]').forEach(function (b) {
        b.addEventListener('click', function () {
          var uid = parseInt(b.getAttribute('data-search-moment-user'), 10);
          closeSearch();
          openUserMoments(uid);
        });
      });
    }).catch(function () {
      searchViewResultsEl.innerHTML = '<div class="search-empty">搜索失败，请重试</div>';
    });
  }

  function openAddFriend(target) {
    addTarget = target;
    addFriendSub.textContent = '向 ' + target.display_name + ' 发送好友申请';
    addFriendTarget.innerHTML = '<div class="user-row" style="cursor:default;padding:4px 0 12px;">' +
      avatarHTML(target.display_name, target.avatar) +
      '<div class="uinfo"><div class="uname">' + escapeText(target.display_name) + '</div>' +
      '<div class="usig">@' + escapeText(target.username) + ' · ID ' + escapeText(target.uid || '') + '</div></div></div>';
    greetMsgEl.value = '';
    addFriendHint.textContent = '';
    addFriendHint.className = 'hint';
    showModal(addFriendModal);
    greetMsgEl.focus();
  }
  sendReqBtn.addEventListener('click', function () {
    if (!addTarget) return;
    var msg = greetMsgEl.value.trim();
    if (msg.length < 1 || msg.length > 200) {
      addFriendHint.textContent = '打招呼需 1-200 个字';
      return;
    }
    sendReqBtn.disabled = true;
    addFriendHint.textContent = '';
    apiPost('/api/friends/request', { to: addTarget.username, message: msg }).then(function (res) {
      if (res.status === 201 && res.body.ok) {
        hideModal(addFriendModal);
        loadRequests();
        doSearch();
        addNote('好友申请已发送，对方通过后才能继续聊天', 'sys');
      } else {
        addFriendHint.textContent = res.body.error || '发送失败';
      }
    }).catch(function () { addFriendHint.textContent = '网络错误，请重试'; })
      .finally(function () { sendReqBtn.disabled = false; });
  });

  /* ---------- 创建群聊 ---------- */
  function openCreateGroup() {
    groupNameEl.value = '';
    createGroupHint.textContent = '';
    createGroupHint.className = 'hint';
    if (!friends.length) {
      groupFriendListEl.innerHTML = '<div class="empty-tip">暂无好友，先去添加好友吧</div>';
    } else {
      groupFriendListEl.innerHTML = friends.map(function (f) {
        return '<label class="check-row"><input type="checkbox" value="' + f.user_id + '"> ' +
          avatarHTML(f.display_name, f.avatar, 'sm') +
          '<span class="uname">' + escapeText(f.display_name) + '</span></label>';
      }).join('');
    }
    showModal(createGroupModal);
    groupNameEl.focus();
  }
  createGroupConfirm.addEventListener('click', function () {
    var name = groupNameEl.value.trim();
    if (name.length < 1 || name.length > 20) {
      createGroupHint.textContent = '群名需 1-20 个字';
      return;
    }
    var ids = [];
    groupFriendListEl.querySelectorAll('input[type=checkbox]:checked').forEach(function (c) {
      ids.push(parseInt(c.value, 10));
    });
    createGroupConfirm.disabled = true;
    createGroupHint.textContent = '';
    apiPost('/api/rooms', { name: name, member_ids: ids }).then(function (res) {
      if ((res.status === 201 || res.status === 200) && res.body.ok) {
        hideModal(createGroupModal);
        loadRooms().then(function () {
          if (res.body.room_id) { switchTab('chat'); switchRoom(res.body.room_id); }
        });
      } else {
        createGroupHint.textContent = res.body.error || '创建失败';
      }
    }).catch(function () { createGroupHint.textContent = '网络错误，请重试'; })
      .finally(function () { createGroupConfirm.disabled = false; });
  });

  /* ---------- 群资料 / 群管理（仅群聊；点聊天顶部群名或群头像打开） ---------- */
  function loadGroupInfo() {
    if (!currentRoom || (currentRoom.type !== 'group' && currentRoom.type !== 'default')) return Promise.resolve(false);
    var roomId = currentRoom.id;
    return Promise.all([
      apiGet('/api/room/info?room_id=' + roomId),
      apiGet('/api/room/members?room_id=' + roomId)
    ]).then(function (results) {
      var infoRes = results[0];
      var memRes = results[1];
      if (infoRes.status !== 200 || !infoRes.body.ok) {
        giHint.textContent = infoRes.body.error || '群资料加载失败';
        giHint.className = 'hint';
        return false;
      }
      groupInfo = infoRes.body;
      groupMembers = (memRes.status === 200 && memRes.body.ok) ? (memRes.body.members || []) : [];
      renderGroupInfo();
      return true;
    }).catch(function () {
      giHint.textContent = '网络错误，请重试';
      giHint.className = 'hint';
      return false;
    });
  }
  function openGroupInfo() {
    if (!currentRoom || (currentRoom.type !== 'group' && currentRoom.type !== 'default')) return;
    giHint.textContent = '';
    giHint.className = 'hint';
    giRenameRowEl.classList.remove('open');
    loadGroupInfo().then(function (ok) {
      if (ok) showModal(groupInfoModal);
    });
  }
  function creatorName() {
    for (var i = 0; i < groupMembers.length; i++) {
      if (groupMembers[i].is_creator) return groupMembers[i].group_nick || groupMembers[i].display_name;
    }
    return '';
  }
  function renderGroupInfo() {
    if (!groupInfo) return;
    var room = groupInfo.room;
    var isCreator = !!groupInfo.is_creator;
    var isAdmin = !!groupInfo.is_admin;
    var canManage = isCreator || isAdmin; // v16：群主或管理员都能管群
    // 群头像（管理者点之换头像）
    giAvatarEl.innerHTML = avatarHTML(room.name, room.avatar, '');
    var av = giAvatarEl.querySelector('.avatar');
    if (av) { av.style.width = '72px'; av.style.height = '72px'; av.style.fontSize = '28px'; }
    giAvatarWrapEl.classList.toggle('editable', canManage);
    giAvatarWrapEl.title = canManage ? '点击更换群头像' : '群头像';
    giNameEl.textContent = room.name;
    giRenameBtn.style.display = canManage ? '' : 'none';
    giMetaEl.textContent = room.member_count + ' 人 · ' + (isCreator ? '你是群主' : isAdmin ? '你是管理员' : '群主是 ' + creatorName());
    // v13：群公告行（有公告显示全文；没公告时管理者看到“点一下设置”，其他成员看不到这行）
    var ann = room.announcement || '';
    if (ann) {
      giAnnounceTextEl.textContent = ann;
      giAnnounceEl.style.display = '';
    } else if (canManage) {
      giAnnounceTextEl.textContent = '暂无群公告，点一下设置';
      giAnnounceEl.style.display = '';
    } else {
      giAnnounceEl.style.display = 'none';
    }
    giAnnounceEditEl.style.display = 'none';
    if (canManage) giAnnounceInputEl.value = ann;
    // 成员列表（群内昵称优先，没有用全局昵称；群主挂“群主”牌，管理员挂“管理员”牌）
    // v16：管理者能踢人（不踢自己）；只有群主能任命/撤销管理员（不对自己、群主显示）
    giMembersEl.innerHTML = groupMembers.map(function (m) {
      var name = m.group_nick || m.display_name;
      // v22：群主/管理员挂房间角色牌；普通成员有用户认证时挂认证牌（都在名字后面）
      var badge = m.is_creator ? '<span class="badge-owner">群主</span>'
        : (m.is_admin ? '<span class="badge-admin">管理员</span>'
        : (m.badge ? '<span class="badge-admin">' + escapeText(m.badge) + '</span>' : ''));
      var kick = (canManage && m.user_id !== myUserId)
        ? '<button class="kick-btn" data-kick="' + m.user_id + '" data-name="' + escapeAttr(name) + '">踢出</button>' : '';
      var adminBtn = (isCreator && m.user_id !== myUserId && !m.is_creator)
        ? '<button class="admin-btn" data-admin="' + m.user_id + '" data-name="' + escapeAttr(name) + '" data-isadmin="' + (m.is_admin ? '1' : '0') + '">' + (m.is_admin ? '撤销管理员' : '设为管理员') + '</button>' : '';
      return '<div class="gi-member">' + avatarHTML(name, m.avatar, 'sm', m.user_id) +
        '<div class="uinfo"><div class="uname">' + escapeText(name) + badge + '</div>' +
        '<div class="usig">ID ' + escapeText(m.uid || '') + (m.group_nick ? ' · @' + escapeText(m.username) : '') + '</div></div>' + adminBtn + kick + '</div>';
    }).join('') || '<div class="empty-tip">暂无成员</div>';
    giMembersEl.querySelectorAll('[data-kick]').forEach(function (b) {
      b.addEventListener('click', function () {
        var uid = parseInt(b.getAttribute('data-kick'), 10);
        var nm = b.getAttribute('data-name') || '';
        kickMember(uid, nm);
      });
    });
    giMembersEl.querySelectorAll('[data-admin]').forEach(function (b) {
      b.addEventListener('click', function () {
        var uid = parseInt(b.getAttribute('data-admin'), 10);
        var nm = b.getAttribute('data-name') || '';
        var cur = b.getAttribute('data-isadmin') === '1';
        toggleAdmin(uid, nm, cur);
      });
    });
    // v26：已移出成员（只给群主/管理员看；空名单时整段隐藏）
    if (canManage) {
      loadKickedList();
    } else {
      if (giKickedSecEl) giKickedSecEl.style.display = 'none';
      if (giKickedEl) giKickedEl.innerHTML = '';
    }
    // 邀请链接（全部成员可见可复制；默认群没有邀请码，整段隐藏）
    var hasInvite = !!(room.invite_code || '');
    giInviteSecEl.style.display = hasInvite ? '' : 'none';
    giInviteRowEl.style.display = hasInvite ? '' : 'none';
    if (hasInvite) giInviteLinkEl.value = location.origin + '/join/' + room.invite_code;
    // 我在本群的昵称
    giNickInputEl.value = groupInfo.my_nick || '';
    giNickInputEl.placeholder = '不填则显示“' + (me ? me.display_name : '') + '”';
  }
  function kickMember(userId, name) {
    if (!groupInfo) return;
    if (!confirm('确定把 ' + name + ' 移出群聊吗？')) return;
    giHint.textContent = '';
    giHint.className = 'hint';
    apiPost('/api/room/kick', { room_id: groupInfo.room.id, user_id: userId }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        giHint.textContent = '已将 ' + name + ' 移出群聊';
        giHint.className = 'hint ok';
        loadRooms();
        loadGroupInfo(); // 刷新成员列表与人数（不清空提示）
      } else {
        giHint.textContent = res.body.error || '操作失败';
        giHint.className = 'hint';
      }
    }).catch(function () { giHint.textContent = '网络错误，请重试'; });
  }
  // v26：已移出成员列表（群主/管理员可见；点“重新加回”直接恢复成员身份）
  function loadKickedList() {
    if (!groupInfo || !giKickedEl) return;
    apiGet('/api/room/kicked?room_id=' + groupInfo.room.id).then(function (res) {
      if (res.status !== 200 || !res.body.ok || !groupInfo) {
        if (giKickedSecEl) giKickedSecEl.style.display = 'none';
        giKickedEl.innerHTML = '';
        return;
      }
      var list = res.body.kicked || [];
      if (!list.length) {
        if (giKickedSecEl) giKickedSecEl.style.display = 'none';
        giKickedEl.innerHTML = '';
        return;
      }
      if (giKickedSecEl) giKickedSecEl.style.display = '';
      giKickedEl.innerHTML = list.map(function (m) {
        return '<div class="gi-member">' + avatarHTML(m.display_name, m.avatar, 'sm', m.user_id) +
          '<div class="uinfo"><div class="uname">' + escapeText(m.display_name) + '</div>' +
          '<div class="usig">ID ' + escapeText(m.uid || '') + ' · 已移出</div></div>' +
          '<button class="admin-btn" data-unkick="' + m.user_id + '" data-name="' + escapeAttr(m.display_name) + '">重新加回</button></div>';
      }).join('');
      giKickedEl.querySelectorAll('[data-unkick]').forEach(function (b) {
        b.addEventListener('click', function () {
          var uid = parseInt(b.getAttribute('data-unkick'), 10);
          var nm = b.getAttribute('data-name') || '';
          unkickMember(uid, nm);
        });
      });
    }).catch(function () {
      if (giKickedSecEl) giKickedSecEl.style.display = 'none';
      giKickedEl.innerHTML = '';
    });
  }
  function unkickMember(userId, name) {
    if (!groupInfo) return;
    if (!confirm('确定把 ' + name + ' 重新加回群聊吗？')) return;
    giHint.textContent = '';
    giHint.className = 'hint';
    apiPost('/api/room/unkick', { room_id: groupInfo.room.id, user_id: userId }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        giHint.textContent = '已将 ' + name + ' 重新加回群聊';
        giHint.className = 'hint ok';
        loadRooms();
        loadGroupInfo(); // 刷新成员列表与移出名单（不清空提示）
      } else {
        giHint.textContent = res.body.error || '操作失败';
        giHint.className = 'hint';
      }
    }).catch(function () { giHint.textContent = '网络错误，请重试'; });
  }
  // v16：任命/撤销管理员（只有群主能操作；对已是管理员的显示撤销）
  function toggleAdmin(userId, name, currentlyAdmin) {
    if (!groupInfo) return;
    if (!confirm(currentlyAdmin ? ('确定撤销 ' + name + ' 的管理员身份吗？') : ('确定把 ' + name + ' 设为管理员吗？'))) return;
    giHint.textContent = '';
    giHint.className = 'hint';
    apiPost('/api/room/admin', { room_id: groupInfo.room.id, user_id: userId, is_admin: currentlyAdmin ? 0 : 1 }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        giHint.textContent = currentlyAdmin ? ('已撤销 ' + name + ' 的管理员身份') : ('已将 ' + name + ' 设为管理员');
        giHint.className = 'hint ok';
        loadRooms();
        loadGroupInfo(); // 刷新成员列表里的管理员标记与按钮（不清空提示）
      } else {
        giHint.textContent = res.body.error || '操作失败';
        giHint.className = 'hint';
      }
    }).catch(function () { giHint.textContent = '网络错误，请重试'; });
  }
  giRenameBtn.addEventListener('click', function () {
    if (!groupInfo) return;
    giNameInputEl.value = groupInfo.room.name;
    giRenameRowEl.classList.add('open');
    giNameInputEl.focus();
  });
  // v13：群公告——管理者点公告行打开编辑框，保存后刷新群资料与聊天顶部横幅
  giAnnounceEl.addEventListener('click', function () {
    if (!groupInfo || (!groupInfo.is_creator && !groupInfo.is_admin)) return;
    giAnnounceEditEl.style.display = '';
    giAnnounceInputEl.focus();
  });
  giAnnounceSaveBtn.addEventListener('click', function () {
    if (!groupInfo) return;
    var content = giAnnounceInputEl.value.trim();
    if (content.length > 500) { giHint.textContent = '群公告最多 500 字'; return; }
    giAnnounceSaveBtn.disabled = true;
    giHint.textContent = '';
    giHint.className = 'hint';
    apiPost('/api/room/announcement', { room_id: groupInfo.room.id, content: content }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        groupInfo.room.announcement = content;
        giAnnounceEditEl.style.display = 'none';
        giHint.textContent = content ? '群公告已设置' : '群公告已清除';
        giHint.className = 'hint ok';
        renderGroupInfo();
        loadRooms(); // 刷新聊天顶部横幅
      } else {
        giHint.textContent = res.body.error || '保存失败';
        giHint.className = 'hint';
      }
    }).catch(function () { giHint.textContent = '网络错误，请重试'; })
      .finally(function () { giAnnounceSaveBtn.disabled = false; });
  });
  giRenameSaveBtn.addEventListener('click', function () {
    if (!groupInfo) return;
    var name = giNameInputEl.value.trim();
    if (name.length < 1 || name.length > 20) {
      giHint.textContent = '群名需 1-20 个字';
      return;
    }
    giRenameSaveBtn.disabled = true;
    giHint.textContent = '';
    giHint.className = 'hint';
    apiPost('/api/room/rename', { room_id: groupInfo.room.id, name: name }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        groupInfo.room.name = res.body.name || name;
        giNameEl.textContent = groupInfo.room.name;
        giRenameRowEl.classList.remove('open');
        giHint.textContent = '群名已修改';
        giHint.className = 'hint ok';
        loadRooms();
      } else {
        giHint.textContent = res.body.error || '修改失败';
        giHint.className = 'hint';
      }
    }).catch(function () { giHint.textContent = '网络错误，请重试'; })
      .finally(function () { giRenameSaveBtn.disabled = false; });
  });
  giAvatarWrapEl.addEventListener('click', function () {
    if (!groupInfo || (!groupInfo.is_creator && !groupInfo.is_admin)) return;
    giAvatarFileEl.click();
  });
  giAvatarFileEl.addEventListener('change', function () {
    var f = giAvatarFileEl.files && giAvatarFileEl.files[0];
    giAvatarFileEl.value = '';
    if (!f || !groupInfo) return;
    if (f.size > 2 * 1024 * 1024) {
      giHint.textContent = '图片不能超过 2MB';
      return;
    }
    var fd = new FormData();
    fd.append('room_id', String(groupInfo.room.id));
    fd.append('file', f);
    giHint.textContent = '上传中…';
    giHint.className = 'hint';
    fetch('/api/room/avatar', { method: 'POST', body: fd })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
      .then(function (res) {
        if (res.status === 200 && res.body.ok) {
          groupInfo.room.avatar = res.body.avatar;
          renderGroupInfo();
          loadRooms();
          giHint.textContent = '群头像已更新';
          giHint.className = 'hint ok';
        } else {
          giHint.textContent = res.body.error || '上传失败';
          giHint.className = 'hint';
        }
      })
      .catch(function () { giHint.textContent = '网络错误，请重试'; });
  });
  giCopyInviteBtn.addEventListener('click', function () {
    var link = giInviteLinkEl.value;
    if (!link) return;
    function done() {
      giHint.textContent = '邀请链接已复制';
      giHint.className = 'hint ok';
    }
    function fallbackCopy() {
      giInviteLinkEl.select();
      try { document.execCommand('copy'); done(); }
      catch (e) { giHint.textContent = '复制失败，请长按链接手动复制'; giHint.className = 'hint'; }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(done, function () { fallbackCopy(); });
    } else {
      fallbackCopy();
    }
  });
  giNickSaveBtn.addEventListener('click', function () {
    if (!groupInfo) return;
    var nick = giNickInputEl.value.trim();
    if (nick.length > 20) {
      giHint.textContent = '群内昵称最多 20 个字';
      return;
    }
    giNickSaveBtn.disabled = true;
    giHint.textContent = '';
    giHint.className = 'hint';
    apiPost('/api/room/nick', { room_id: groupInfo.room.id, nick: nick }).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        groupInfo.my_nick = res.body.nick || '';
        giHint.textContent = nick ? '群内昵称已保存' : '已清除群内昵称，改用全局昵称';
        giHint.className = 'hint ok';
        loadRooms();
        loadGroupInfo(); // 刷新成员列表里的显示（不清空提示）
      } else {
        giHint.textContent = res.body.error || '保存失败';
        giHint.className = 'hint';
      }
    }).catch(function () { giHint.textContent = '网络错误，请重试'; })
      .finally(function () { giNickSaveBtn.disabled = false; });
  });

  /* ---------- 灵魂匹配 ---------- */
  function startMatch() {
    matchBodyEl.innerHTML = '<div class="match-spin">🎲</div><p class="sub">正在为你寻找在线的灵魂…</p>';
    matchHint.textContent = '';
    matchHint.className = 'hint';
    showModal(matchModal);
    apiPost('/api/match', {}).then(function (res) {
      if (res.status === 200 && res.body.ok) {
        var p = res.body.partner || {};
        matchBodyEl.innerHTML = '<div style="font-size:40px;margin:8px 0 4px;">🎉</div>' +
          '<p class="sub">已为你匹配到 ' + escapeText(p.display_name || '一位灵魂') + '</p>';
        loadRooms().then(function () {
          setTimeout(function () {
            hideModal(matchModal);
            if (res.body.room_id) { switchTab('chat'); switchRoom(res.body.room_id); }
          }, 900);
        });
      } else {
        matchBodyEl.innerHTML = '<div style="font-size:40px;margin:8px 0 4px;">😴</div>' +
          '<p class="sub">' + escapeText(res.body.error || '暂时没有可匹配的在线用户') + '</p>';
      }
    }).catch(function () {
      matchBodyEl.innerHTML = '<p class="sub">网络错误，请重试</p>';
    });
  }

  /* ---------- 右上角 + 号菜单（v11） ---------- */
  // 菜单：发起群聊 / 添加朋友 / 灵魂匹配（都复用现有流程与弹窗）。
  // 点 + 号开关菜单；点菜单项执行后收起；点外面收起。
  function toggleTopPlusMenu(show) {
    var open = show !== undefined ? show : !topPlusMenuEl.classList.contains('open');
    if (open) {
      var rect = topPlusBtnEl.getBoundingClientRect();
      topPlusMenuEl.style.top = (rect.bottom + 8) + 'px';
      topPlusMenuEl.style.right = Math.max(8, window.innerWidth - rect.right) + 'px';
      topPlusMenuEl.classList.add('open');
    } else {
      topPlusMenuEl.classList.remove('open');
    }
  }
  topPlusBtnEl.addEventListener('click', function (e) {
    e.stopPropagation();
    toggleTopPlusMenu();
  });
  document.addEventListener('click', function (e) {
    if (topPlusMenuEl.classList.contains('open') && !topPlusMenuEl.contains(e.target) && !topPlusBtnEl.contains(e.target)) {
      toggleTopPlusMenu(false);
    }
  });
  topPlusMenuEl.querySelectorAll('button[data-act]').forEach(function (b) {
    b.addEventListener('click', function () {
      toggleTopPlusMenu(false);
      var act = b.getAttribute('data-act');
      if (act === 'create') openCreateGroup();
      else if (act === 'add') { switchTab('contacts'); if (friendSearchEl) friendSearchEl.focus(); }
      else if (act === 'match') startMatch();
    });
  });

  /* ---------- “我”视图：个人资料页 ---------- */
  function renderMeView() {
    if (!me) return;
    meAvatarEl.innerHTML = avatarHTML(me.display_name, me.avatar, '');
    // v23：自己的资料页名字后面也挂认证徽章（复用 v22 的 nameBadge；me 没有 role，只认 badge）。
    meNameEl.innerHTML = escapeText(me.display_name || '') + nameBadge(me);
    meUidEl.textContent = 'ID：' + (me.uid || '') + (me.username ? ' · @' + me.username : '') + (me.region ? ' · ' + me.region : '');
    meSigEl.textContent = me.signature || '这个人很懒，什么都没留下';
  }
  function renderRailAvatar() {
    if (!me) return;
    railAvatarEl.innerHTML = avatarHTML(me.display_name, me.avatar, '');
  }
  meAvatarEl.addEventListener('click', function () { avatarFileEl.click(); });
  meEditBtn.addEventListener('click', function () { openProfile(); });
  // v13：黑名单入口（“我” tab）与黑名单视图
  meBlockRowEl.addEventListener('click', function () {
    appEl.classList.remove('tab-profile', 'tab-usermoments', 'tab-search');
    appEl.classList.add('tab-blocked');
    loadBlockedList();
  });
  blockedBackBtn.addEventListener('click', function () {
    appEl.classList.remove('tab-blocked');
    switchTab('me');
  });
  function loadBlockedList() {
    apiGet('/api/friends/blocked').then(function (res) {
      if (res.status !== 200 || !res.body.ok) return;
      var list = res.body.blocked || [];
      blockedListEl.innerHTML = list.map(function (u) {
        return '<div class="blocked-row">' + avatarHTML(u.display_name, u.avatar, '', u.user_id) +
          '<span class="b-name">' + escapeText(u.display_name || '') + '</span>' +
          '<button type="button" data-unblock="' + u.user_id + '">取消拉黑</button></div>';
      }).join('');
      blockedEmptyEl.style.display = list.length ? 'none' : '';
      blockedListEl.querySelectorAll('[data-unblock]').forEach(function (b) {
        b.addEventListener('click', function () {
          var fid = parseInt(b.getAttribute('data-unblock'), 10);
          b.disabled = true;
          apiPost('/api/friends/block', { friend_id: fid, blocked: 0 }).then(function (res2) {
            if (res2.status === 200 && res2.body.ok) loadBlockedList();
            else { b.disabled = false; addNote(res2.body.error || '操作失败', 'err'); }
          }).catch(function () { b.disabled = false; addNote('网络错误，请重试', 'err'); });
        });
      });
    }).catch(function () {});
  }
  function doLogout() {
    clearAllCache(); // v27：退出登录清掉本地缓存，别让下一个人看到
    fetch('/api/logout', { method: 'POST' }).finally(function () { location.reload(); });
  }
  meLogoutBtn.addEventListener('click', doLogout);

  /* ---------- 表情面板（280 个系统原生 Unicode 表情，分 9 类，无图片资源） ---------- */
  var EMOJI_CATS = [
    { name: '笑脸', icon: '😀', list: ['😀','😁','😂','🤣','😃','😄','😅','😆','😉','😊','😋','😎','😍','😘','🥰','😗','😙','😚','🙂','🤗','🤩','🥳','🤠','😺','😸','😹','😻','😼','😽'] },
    { name: '情绪', icon: '😢', list: ['🤔','🤨','😐','😑','😶','😏','😒','🙄','😬','😌','😔','😪','🤤','😴','😷','🤒','🤕','🤢','🤮','🤧','🥵','🥶','🥴','😵','🤯','😕','😟','🙁','☹️'] },
    { name: '手势', icon: '👍', list: ['👍','👎','👌','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','👇','☝️','✋','🤚','🖐','🖖','👋','🤏','💪','🙏','✍️','👏','🙌','👐','🤲','🤝','💅','👊','✊','🤛','🤜'] },
    { name: '人物', icon: '👨', list: ['👨','👩','👧','👦','👴','👵','👶','👱','👮','👷','💂','🕵️','🎅','🤶','🦸','🦹','🧙','🧚','🧛','🧜','🧝','🧞','👼','💃','🕺','🛀','🛌'] },
    { name: '动物', icon: '🐶', list: ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🐦','🦆','🦅','🦉','🐺','🐗','🐴','🦄','🐝','🦋','🐌','🐞','🐢','🐍','🐙','🦀','🐡','🐠','🐟','🐬','🐳','🐋','🦈'] },
    { name: '食物', icon: '🍎', list: ['🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🍒','🍑','🍍','🍅','🥑','🌶','🌽','🥕','🍞','🧀','🥚','🍗','🍔','🍟','🍕','🍜','🍣','🍱','🍙','🍧','🍨','🍦'] },
    { name: '运动', icon: '⚽', list: ['⚽','🏀','🏈','⚾','🎾','🏐','🏉','🎱','🏓','🏸','🏒','🥅','⛳','🏹','🎣','🥊','🥋','🎽','🛹','⛸️','🎿','⛷️','🏂','🏋️','🤸','🏄','🏊','🚣','🧗','🚴','🏆','🥇'] },
    { name: '物品', icon: '🎁', list: ['🎁','🎀','🎈','🎏','🎉','🎊','✉️','💌','📦','🏷️','📱','☎️','🔋','💻','🖥️','⌨️','🖱️','💽','📀','🎥','📺','📷','📸','🔍','💡','🔦','📔','📕','📖','📚','💰','💳'] },
    { name: '爱心', icon: '❤️', list: ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❣️','💕','💞','💓','💗','💖','💘','💝','💟','💯','💢','💥','💫','💦','💨','💣','💬','💭','💤'] }
  ];
  function hidePanels() { plusPanel.classList.remove('open'); emojiPanel.classList.remove('open'); }
  function insertEmoji(e) {
    var start = inputEl.selectionStart || inputEl.value.length;
    var end = inputEl.selectionEnd || inputEl.value.length;
    inputEl.value = inputEl.value.slice(0, start) + e + inputEl.value.slice(end);
    inputEl.focus();
    var pos = start + e.length;
    try { inputEl.setSelectionRange(pos, pos); } catch (err) {}
    updateSendState(); // 插了表情就有了文字，右侧切成“发送”
  }
  function renderEmojiCat(idx) {
    emojiCatsEl.querySelectorAll('button').forEach(function (b, i) {
      b.classList.toggle('active', i === idx);
    });
    emojiGridEl.innerHTML = '';
    EMOJI_CATS[idx].list.forEach(function (e) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = e;
      b.addEventListener('click', function () { insertEmoji(e); });
      emojiGridEl.appendChild(b);
    });
  }
  EMOJI_CATS.forEach(function (c, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = c.icon + ' ' + c.name;
    b.addEventListener('click', function () { renderEmojiCat(i); });
    emojiCatsEl.appendChild(b);
  });
  renderEmojiCat(0);
  // [+] 按钮：开关 [+] 面板（图片 / 视频 / 文件）
  plusBtn.addEventListener('click', function () {
    var opening = !plusPanel.classList.contains('open');
    hidePanels();
    if (opening) plusPanel.classList.add('open');
    inputEl.focus();
  });
  // 输入框右侧的表情按钮：开关表情面板（与 [+] 里的表情入口同面板）
  capsuleEmojiBtn.addEventListener('click', function () {
    var opening = !emojiPanel.classList.contains('open');
    hidePanels();
    if (opening) emojiPanel.classList.add('open');
    inputEl.focus();
  });
  /* ---------- 图片 / 语音消息 ---------- */
  function canSendMedia() {
    if (!ws || ws.readyState !== WebSocket.OPEN || !joined) return false;
    if (currentRoom && currentRoom.can_chat === false) return false;
    return true;
  }
  function sendMedia(kind, content, meta) {
    if (!canSendMedia()) return;
    // v13：图片/语音也能带引用与 @（与文字同一条 WS 协议）
    var payload = { type: 'chat', kind: kind, content: content, meta: meta || '' };
    if (replyTo) payload.reply_to_id = replyTo.id;
    if (mentionIds.length) payload.mentions = mentionIds.slice();
    ws.send(JSON.stringify(payload));
    clearReplyTo();
    mentionIds = [];
  }
  // 图片：点 [+] 面板里的图片 → 选图 → 上传 → 发成图片消息
  imgBtn.addEventListener('click', function () {
    hidePanels();
    if (!canSendMedia()) { addNote('当前房间无法发送消息', 'err'); return; }
    imgFileEl.click();
  });
  imgFileEl.addEventListener('change', function () {
    var f = imgFileEl.files && imgFileEl.files[0];
    imgFileEl.value = ''; // 同一张图下次还能再选
    if (!f) return;
    if (f.type && f.type.indexOf('image/') !== 0) { addNote('请选择图片文件', 'err'); return; }
    if (f.size > 10 * 1024 * 1024) { addNote('图片不能超过 10MB', 'err'); return; }
    var fd = new FormData();
    fd.append('file', f);
    fetch('/api/upload/image', { method: 'POST', body: fd })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
      .then(function (res) {
        if (res.status === 200 && res.body.ok && res.body.url) {
          sendMedia('image', res.body.url, '');
        } else {
          addNote(res.body.error || '图片上传失败', 'err');
        }
      })
      .catch(function () { addNote('图片上传失败，请重试', 'err'); });
  });

  // v15 视频：点 [+] 面板里的视频 → 选视频 → 上传（复用朋友圈视频接口，≤50MB）→ 发成视频消息
  videoBtn.addEventListener('click', function () {
    hidePanels();
    if (!canSendMedia()) { addNote('当前房间无法发送消息', 'err'); return; }
    videoFileEl.click();
  });
  videoFileEl.addEventListener('change', function () {
    var f = videoFileEl.files && videoFileEl.files[0];
    videoFileEl.value = ''; // 同一个视频下次还能再选
    if (!f) return;
    if (f.type && f.type.indexOf('video/') !== 0) { addNote('请选择视频文件', 'err'); return; }
    if (f.size > 50 * 1024 * 1024) { addNote('视频不能超过 50MB', 'err'); return; }
    var fd = new FormData();
    fd.append('file', f);
    fetch('/api/upload/video', { method: 'POST', body: fd })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
      .then(function (res) {
        if (res.status === 200 && res.body.ok && res.body.url) {
          sendMedia('video', res.body.url, JSON.stringify({ size: res.body.size || f.size }));
        } else {
          addNote(res.body.error || '视频上传失败', 'err');
        }
      })
      .catch(function () { addNote('视频上传失败，请重试', 'err'); });
  });

  // v15 文件：点 [+] 面板里的文件 → 选文件 → 上传（≤50MB，可执行类型服务端挡）→ 发成文件消息
  fileBtn.addEventListener('click', function () {
    hidePanels();
    if (!canSendMedia()) { addNote('当前房间无法发送消息', 'err'); return; }
    docFileEl.click();
  });
  docFileEl.addEventListener('change', function () {
    var f = docFileEl.files && docFileEl.files[0];
    docFileEl.value = ''; // 同一个文件下次还能再选
    if (!f) return;
    if (f.size > 50 * 1024 * 1024) { addNote('文件不能超过 50MB', 'err'); return; }
    var fd = new FormData();
    fd.append('file', f);
    fetch('/api/upload/file', { method: 'POST', body: fd })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
      .then(function (res) {
        if (res.status === 200 && res.body.ok && res.body.url) {
          sendMedia('file', res.body.url, JSON.stringify({ filename: res.body.filename, size: res.body.size }));
        } else {
          addNote(res.body.error || '文件上传失败', 'err');
        }
      })
      .catch(function () { addNote('文件上传失败，请重试', 'err'); });
  });

  // 语音：MediaRecorder 录音，最长 60 秒（到点自动停并发），再点一下停止并发送；可取消。
  var recState = null; // {recorder, chunks, stream, startAt, timer}
  function showRecBar(on) { recBarEl.classList.toggle('on', !!on); }
  function updateRecTime() {
    if (!recState) return;
    var el = (Date.now() - recState.startAt) / 1000;
    recTimeEl.textContent = fmtDuration(Math.min(el, 60));
    if (el >= 60) stopRecording(true); // 60 秒到自动停并发
  }
  function startRecording() {
    if (recState) return;
    if (!canSendMedia()) { addNote('当前房间无法发送消息', 'err'); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      addNote('当前浏览器不支持录音', 'err');
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var mime = '';
      var cands = ['audio/webm', 'audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'];
      for (var i = 0; i < cands.length; i++) {
        try {
          if (MediaRecorder.isTypeSupported(cands[i])) { mime = cands[i]; break; }
        } catch (e) {}
      }
      var rec;
      try {
        rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      } catch (e) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        addNote('录音启动失败', 'err');
        return;
      }
      var chunks = [];
      rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
      recState = { recorder: rec, chunks: chunks, stream: stream, startAt: Date.now(), timer: null };
      try { rec.start(250); } catch (e) {
        recState = null;
        stream.getTracks().forEach(function (t) { t.stop(); });
        addNote('录音启动失败', 'err');
        return;
      }
      showRecBar(true);
      recTimeEl.textContent = '0:00';
      recState.timer = setInterval(updateRecTime, 250);
    }).catch(function () {
      addNote('无法使用麦克风，请检查浏览器权限', 'err');
    });
  }
  function stopRecording(sendIt) {
    if (!recState) return;
    var st = recState;
    recState = null;
    if (st.timer) clearInterval(st.timer);
    showRecBar(false);
    var rec = st.recorder;
    if (rec.state === 'inactive') {
      // 还没真正开始录（点得太快）：只关麦克风，不发
      st.stream.getTracks().forEach(function (t) { t.stop(); });
      return;
    }
    var dur = (Date.now() - st.startAt) / 1000;
    dur = Math.round(Math.min(dur, 60) * 10) / 10; // 保留 1 位小数，上限 60
    rec.onstop = function () {
      st.stream.getTracks().forEach(function (t) { t.stop(); });
      if (!sendIt) return; // 取消：丢弃
      if (!st.chunks.length) { addNote('录音太短了', 'err'); return; }
      var blob = new Blob(st.chunks, { type: rec.mimeType || 'audio/webm' });
      var fd = new FormData();
      fd.append('file', blob, 'voice.webm');
      fd.append('duration', String(dur));
      fetch('/api/upload/voice', { method: 'POST', body: fd })
        .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
        .then(function (res) {
          if (res.status === 200 && res.body.ok && res.body.url) {
            sendMedia('voice', res.body.url, JSON.stringify({ duration: res.body.duration }));
          } else {
            addNote(res.body.error || '语音上传失败', 'err');
          }
        })
        .catch(function () { addNote('语音上传失败，请重试', 'err'); });
    };
    try { rec.stop(); } catch (e) {
      st.stream.getTracks().forEach(function (t) { t.stop(); });
    }
  }
  voiceBtn.addEventListener('click', function () {
    if (recState) stopRecording(true); // 再点一下：停止并发送
    else startRecording();
  });
  recCancelBtn.addEventListener('click', function () { stopRecording(false); });
  recStopBtn.addEventListener('click', function () { stopRecording(true); });

  /* ---------- 弹窗通用 ---------- */
  function showModal(el) { el.classList.add('open'); }
  function hideModal(el) { el.classList.remove('open'); }
  function hideAllModals() {
    [registerModal, loginModal, profileModal, addFriendModal, createGroupModal, matchModal, groupInfoModal, joinModal, momentModal].forEach(hideModal);
  }
  /* ---------- 聊天页显隐：登录态未确认前不显示，避免首页闪一下 ---------- */
  function showApp() {
    appEl.classList.add('on');
    if (bootEl) bootEl.style.display = 'none';
  }
  function hideApp() { appEl.classList.remove('on'); }
  function hideBoot() { if (bootEl) bootEl.style.display = 'none'; }
  // 登录/注册弹窗没有关闭按钮（未登录时不可关闭，必须登录才能进聊天室）；
  // 仅资料页有关闭按钮。
  document.querySelectorAll('[data-close]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      hideModal(document.getElementById(btn.getAttribute('data-close')));
    });
  });
  document.getElementById('regToLogin').addEventListener('click', function () {
    hideModal(registerModal); openLogin();
  });
  document.getElementById('loginToReg').addEventListener('click', function () {
    hideModal(loginModal); openRegister();
  });

  /* ---------- 顶栏账号区 ---------- */
  function renderAuthArea() {
    if (me) {
      authAreaEl.innerHTML = '';
      var chip = document.createElement('button');
      chip.className = 'user-chip';
      chip.innerHTML = avatarHTML(me.display_name, me.avatar, 'sm') +
        '<span class="uname">' + escapeText(me.display_name) + '</span>';
      chip.addEventListener('click', function () { switchTab('me'); });
      authAreaEl.appendChild(chip);
    } else {
      authAreaEl.innerHTML = '';
      var b = document.createElement('button');
      b.className = 'auth-btn';
      b.textContent = '注册 / 登录';
      b.addEventListener('click', function () { openLogin(); });
      authAreaEl.appendChild(b);
    }
  }

  /* ---------- 登录/注册弹窗开关 ---------- */
  function openLogin() {
    loginHint.textContent = '';
    loginHint.className = 'hint';
    showModal(loginModal);
    loginUserEl.focus();
  }

  /* ---------- Turnstile（仅注册页用，懒加载） ---------- */
  var tsWidgetId = null;
  var tsToken = '';
  var tsLoading = false;
  function ensureTurnstile(cb) {
    if (window.turnstile) return cb();
    if (tsLoading) {
      var t = setInterval(function () {
        if (window.turnstile) { clearInterval(t); cb(); }
      }, 200);
      setTimeout(function () { clearInterval(t); }, 10000);
      return;
    }
    tsLoading = true;
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.defer = true;
    s.onload = function () { cb(); };
    s.onerror = function () { cb(); };
    document.head.appendChild(s);
  }
  function openRegister() {
    regHint.textContent = '';
    regHint.className = 'hint';
    showModal(registerModal);
    ensureTurnstile(function () {
      if (window.turnstile && tsWidgetId === null) {
        try {
          tsWidgetId = turnstile.render('#tsWidget', {
            sitekey: TURNSTILE_SITEKEY,
            callback: function (t) { tsToken = t; regHint.textContent = ''; },
            'expired-callback': function () { tsToken = ''; },
            'error-callback': function () { tsToken = ''; }
          });
        } catch (e) {}
      }
    });
    regUserEl.focus();
  }
  function resetTurnstile() {
    tsToken = '';
    if (window.turnstile && tsWidgetId !== null) {
      try { turnstile.reset(tsWidgetId); } catch (e) {}
    }
  }

  /* ---------- 注册 / 登录 ---------- */
  function apiPost(path, body) {
    return fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.json().then(function (j) { return { status: r.status, body: j }; });
    });
  }

  function enterAs(user) {
    me = user;
    myNick = user.display_name;
    myAvatar = user.avatar || '';
    myUserId = user.user_id;
    hideAllModals();
    showApp();
    renderAuthArea();
    renderRailAvatar();
    wantConnect = true;
    // v27：缓存秒开——先画上次的列表与消息，再后台同步；状态文案也相应改成“同步中…”
    hasCache = loadCache();
    setStatus(hasCache ? '同步中…' : '连接中…', false);
    // v31：启动一次拿齐（/api/boot），同时连 WS，互不等；失败时 loadBoot 内部回退到原来 3 个并行请求
    loadBoot();
    connect();
    // 打开的是邀请链接：登录后自动回到加入确认
    handlePendingJoin();
  }

  regBtn.addEventListener('click', function () {
    var username = regUserEl.value.trim();
    var password = regPassEl.value;
    if (!/^[\u4e00-\u9fa5a-zA-Z0-9_]{2,20}$/.test(username)) {
      regHint.textContent = '用户名需 2-20 位汉字、字母、数字或下划线';
      return;
    }
    if (password.length < 6 || password.length > 64) {
      regHint.textContent = '密码需 6-64 位';
      return;
    }
    if (!tsToken) {
      regHint.textContent = '请先完成下方的人机验证';
      return;
    }
    regBtn.disabled = true;
    regHint.textContent = '';
    apiPost('/api/register', { username: username, password: password, turnstile_token: tsToken })
      .then(function (res) {
        if (res.status === 201 && res.body.ok) {
          resetTurnstile();
          enterAs(res.body.user);
        } else {
          regHint.textContent = res.body.error || '注册失败';
          resetTurnstile();
        }
      })
      .catch(function () { regHint.textContent = '网络错误，请重试'; resetTurnstile(); })
      .finally(function () { regBtn.disabled = false; });
  });
  regPassEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') regBtn.click(); });

  loginBtn.addEventListener('click', function () {
    var username = loginUserEl.value.trim();
    var password = loginPassEl.value;
    if (!username || !password) {
      loginHint.textContent = '请输入用户名和密码';
      return;
    }
    loginBtn.disabled = true;
    loginHint.textContent = '';
    apiPost('/api/login', { username: username, password: password })
      .then(function (res) {
        if (res.status === 200 && res.body.ok) {
          enterAs(res.body.user);
        } else {
          loginHint.textContent = res.body.error || '登录失败';
        }
      })
      .catch(function () { loginHint.textContent = '网络错误，请重试'; })
      .finally(function () { loginBtn.disabled = false; });
  });
  loginPassEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') loginBtn.click(); });

  /* ---------- 资料页 ---------- */
  function renderProfileAvatar() {
    profileAvatarEl.innerHTML = avatarHTML(me ? me.display_name : '?', me ? me.avatar : '', '') +
      '<span class="cam">📷</span>';
    // avatarHTML 默认 lg（36px），资料页需要 72px：覆盖尺寸
    var av = profileAvatarEl.querySelector('.avatar');
    if (av) { av.style.width = '72px'; av.style.height = '72px'; av.style.fontSize = '28px'; }
  }
  function renderProfileUidField() {
    if (!me) return;
    myUidLine.textContent = me.uid ? ('ID：' + me.uid) : '';
    if (profileCanModerate) {
      profUidEl.value = me.uid || '';
      profUidEl.style.display = '';
      myUidLine.style.display = 'none';
    } else {
      profUidEl.style.display = 'none';
      myUidLine.style.display = '';
    }
  }
  function openProfile() {
    if (!me) return;
    profHint.textContent = '';
    profHint.className = 'hint';
    renderProfileAvatar();
    profNameEl.value = me.display_name;
    profSigEl.value = me.signature || '';
    profRegionEl.value = me.region || '';
    sigCountEl.textContent = (me.signature || '').length;
    // v36：先按已知的本人资料状态显示，再用同一个资料接口刷新 can_moderate；
    // 普通用户始终只看到只读 ID，管理员确认后才出现输入框。
    profileCanModerate = !!(profileUser && profileUser.is_self && profileUser.user_id === me.user_id && profileUser.can_moderate);
    renderProfileUidField();
    showModal(profileModal);
    profNameEl.focus();
    var checkSeq = ++profileUidCheckSeq;
    var checkUserId = me.user_id;
    saveProfileBtn.disabled = true;
    apiGet('/api/user/profile?user_id=' + checkUserId).then(function (res) {
      if (checkSeq !== profileUidCheckSeq || !me || me.user_id !== checkUserId) return;
      if (res.status === 200 && res.body.ok) {
        profileCanModerate = !!res.body.can_moderate;
        if (res.body.user && res.body.user.uid) me.uid = res.body.user.uid;
        renderProfileUidField();
        renderMeView();
      }
    }).catch(function () {}).finally(function () {
      if (checkSeq === profileUidCheckSeq) saveProfileBtn.disabled = false;
    });
  }
  profSigEl.addEventListener('input', function () {
    sigCountEl.textContent = profSigEl.value.length;
  });
  profileAvatarEl.addEventListener('click', function () { avatarFileEl.click(); });
  avatarFileEl.addEventListener('change', function () {
    var f = avatarFileEl.files && avatarFileEl.files[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) {
      profHint.textContent = '图片不能超过 2MB';
      avatarFileEl.value = '';
      return;
    }
    var fd = new FormData();
    fd.append('file', f);
    profHint.textContent = '上传中…';
    profHint.className = 'hint';
    fetch('/api/avatar', { method: 'POST', body: fd })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
      .then(function (res) {
        if (res.status === 200 && res.body.ok) {
          me.avatar = res.body.avatar;
          myAvatar = res.body.avatar;
          renderProfileAvatar();
          renderAuthArea();
          renderRailAvatar();
          renderMeView();
          renderUsers(onlineUsers);
          profHint.textContent = '头像已更新';
          profHint.className = 'hint ok';
        } else {
          profHint.textContent = res.body.error || '上传失败';
        }
      })
      .catch(function () { profHint.textContent = '网络错误，请重试'; })
      .finally(function () { avatarFileEl.value = ''; });
  });
  saveProfileBtn.addEventListener('click', function () {
    if (!me) return;
    var name = profNameEl.value.trim();
    var sig = profSigEl.value;
    var region = profRegionEl.value.trim();
    var uid = profileCanModerate ? profUidEl.value.trim() : '';
    var uidChanged = profileCanModerate && uid !== String(me.uid || '');
    if (name.length < 1 || name.length > 20) {
      profHint.textContent = '显示名需 1-20 个字';
      profHint.className = 'hint';
      return;
    }
    if (sig.length > 100) {
      profHint.textContent = '签名最多 100 个字';
      profHint.className = 'hint';
      return;
    }
    if (region.length > 50) {
      profHint.textContent = '地区最多 50 个字';
      profHint.className = 'hint';
      return;
    }
    if (uidChanged && !isValidUID(uid)) {
      profHint.textContent = 'ID 须为 4-10 位数字';
      profHint.className = 'hint';
      profUidEl.focus();
      return;
    }
    saveProfileBtn.disabled = true;
    profHint.textContent = '';
    profHint.className = 'hint';
    // v36：先保存显示名/签名/地区，再改 ID。改 ID 失败时资料不丢，
    // 提示会明确说清是哪一部分没成功，弹窗不关，可改完 ID 再保存重试。
    apiPost('/api/profile', { display_name: name, signature: sig, region: region })
      .then(function (res) {
        if (res.status !== 200 || !res.body.ok) {
          throw new Error((res.body && res.body.error) || '保存失败');
        }
        me = res.body.user;
        myNick = me.display_name;
        myAvatar = me.avatar || '';
        renderAuthArea();
        renderRailAvatar();
        renderMeView();
        renderUsers(onlineUsers);
        if (!uidChanged) {
          renderProfileUidField();
          profHint.textContent = '已保存';
          profHint.className = 'hint ok';
          return null;
        }
        return apiPost('/api/user/uid', { user_id: me.user_id, uid: uid }).then(function (uidRes) {
          if (uidRes.status !== 200 || !uidRes.body.ok) {
            throw new Error('资料已保存，但 ID 修改失败：' + ((uidRes.body && uidRes.body.error) || '保存失败，请重试'));
          }
          me.uid = uidRes.body.uid || uid;
          profUidEl.value = me.uid;
          myUidLine.textContent = 'ID：' + me.uid;
          if (profileUser && profileUser.user_id === me.user_id) {
            profileUser.uid = me.uid;
            profileUser.can_moderate = true;
            renderProfileHeader();
          }
          renderMeView();
          loadFriends();
          profHint.textContent = '已保存，ID 已改成 ' + me.uid;
          profHint.className = 'hint ok';
        }, function () {
          throw new Error('资料已保存，但 ID 修改失败：网络错误，请重试');
        });
      }, function () {
        throw new Error('网络错误，请重试');
      })
      .catch(function (err) {
        profHint.textContent = (err && err.message) || '网络错误，请重试';
        profHint.className = 'hint';
      })
      .finally(function () { saveProfileBtn.disabled = false; });
  });
  logoutBtn.addEventListener('click', doLogout);

  /* ---------- WebSocket ---------- */
  // v29：发 join（记下房间 id，供 join 回执判断是不是旧的）
  function sendJoin(roomId) {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    lastJoinRoomId = roomId;
    ws.send(JSON.stringify({ type: 'join', room_id: roomId }));
  }
  // v29：join 回执的房间处理：回执房间与当前房一致（或当前房为空）才认；
  // 不一致且当前房还没发过 join → 补发；不一致但新 join 已在路上 → 等它的回执。
  function joinedRoomAction(dRoomId) {
    if (!dRoomId || !currentRoom || dRoomId === currentRoom.id) return 'adopt';
    if (lastJoinRoomId !== currentRoom.id) return 'resend';
    return 'wait';
  }
  function connect() {
    if (!wantConnect) return;
    // v27：已有连接或正在连就别再开一个（online/切回前台触发的重连可能撞上正在进行的连接）
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;
    setStatus(hasCache ? '同步中…' : '连接中…', false);
    var proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
    ws = new WebSocket(proto + location.host + '/ws');
    ws.onopen = function () {
      // 服务端以会话 cookie 鉴权；join 带房间 id（未指定则进默认群聊）
      sendJoin(currentRoom ? currentRoom.id : 0);
    };
    ws.onmessage = function (ev) {
      ev.data.split('\n').forEach(function (part) {
        if (!part) return;
        var d;
        try { d = JSON.parse(part); } catch (e) { return; }
        if (d.type === 'joined') {
          myNick = d.nick;
          myAvatar = d.avatar || '';
          myUserId = d.user_id || 0;
          joined = true;
          reconnectDelay = 0; // v27：连上就清掉退避，下次断线先立即重连
          // 服务端回的 room_id 为准，同步当前房间
          if (d.room_id) {
            var jact = joinedRoomAction(d.room_id);
            if (jact === 'adopt') {
              for (var i = 0; i < rooms.length; i++) {
                if (rooms[i].id === d.room_id) { currentRoom = rooms[i]; break; }
              }
              // 进房间即清未读（服务端 join 时已标已读）
              if (currentRoom && currentRoom.unread) {
                currentRoom.unread = 0;
                refreshUnreadUI();
              }
              renderRooms();
              renderRoomHeader();
            } else if (jact === 'resend') {
              // v29：旧 join 的回执（切房时旧 join 还在路上）：别把当前房间拉回去，补发当前房的 join
              sendJoin(currentRoom.id);
            }
            // 'wait'：新 join 已在路上，等它的回执
          }
          setStatus('已连接', true);
          renderUsers(onlineUsers);
        } else if (d.type === 'history') {
          // 只渲染当前房间的历史（切换房间时旧房历史可能晚到）
          if (d.room_id && currentRoom && d.room_id !== currentRoom.id) return;
          lastChatTs = 0;
          msgsEl.innerHTML = ''; // v27：缓存秒开后历史到达时清掉缓存画的消息，避免重复
          (d.messages || []).forEach(addMessage);
          scrollBottom();
          // v27：这房的历史已到手，记下来存缓存；loadRooms 回来时别再清
          if (d.room_id) {
            cacheMessages[d.room_id] = (d.messages || []).slice(-50);
            historyRoomId = d.room_id;
            saveCacheSoon();
          }
          // v28：历史里自己消息的 read 标记 → 对方已读水位，刷新“已读”
          var hUpTo = readUpToFromMessages(d.messages);
          if (hUpTo) readUpToByRoom[d.room_id] = Math.max(readUpToByRoom[d.room_id] || 0, hUpTo);
          refreshReadMark();
        } else if (d.type === 'message') {
          // v20：任何房间的新消息都更新列表预览（只刷新该行小字，不刷整个页面）
          if (d.room_id) {
            for (var i = 0; i < rooms.length; i++) {
              if (rooms[i].id === d.room_id) {
                rooms[i].last_msg = lastMsgFromEvent(d);
                refreshRoomSub(d.room_id);
                break;
              }
            }
            // v27：新消息也写进该房的缓存（去重，最多留 50 条），下次秒开用
            var carr = cacheMessages[d.room_id] || (cacheMessages[d.room_id] = []);
            var dup = false;
            for (var ci = 0; ci < carr.length; ci++) { if (carr[ci].id === d.id) { dup = true; break; } }
            if (!dup) {
              carr.push(d);
              if (carr.length > 50) carr.splice(0, carr.length - 50);
              saveCacheSoon();
            }
          }
          if (d.room_id && currentRoom && d.room_id !== currentRoom.id) return;
          addMessage(d);
        } else if (d.type === 'recall') {
          // v13：有人撤回消息——当前房间里的那条实时换成占位
          if (d.room_id && currentRoom && d.room_id !== currentRoom.id) return;
          applyRecall(d);
          // v27：缓存里同一条也标成已撤回，下次秒开不再显示原文
          var rarr = cacheMessages[d.room_id];
          if (rarr) {
            for (var ri = 0; ri < rarr.length; ri++) {
              if (rarr[ri].id === d.message_id) { rarr[ri].recalled = true; break; }
            }
            saveCacheSoon();
          }
          // v20：被撤的可能是最新一条，刷新列表让预览回到上一条
          loadRooms();
        } else if (d.type === 'unread') {
          // 别的房间来了新消息：未读数是服务端算好的权威计数，直接覆盖
          // （正在看的房间不会收到本事件；万一收到旧事件也按 0 处理）
          if (!d.room_id) return;
          for (var i = 0; i < rooms.length; i++) {
            if (rooms[i].id === d.room_id) {
              rooms[i].unread = (currentRoom && d.room_id === currentRoom.id) ? 0 : (d.unread || 0);
              // v13：@我 标记（水位之后有 @ 我的未读消息；进房间后清）
              rooms[i].mentioned = (currentRoom && d.room_id === currentRoom.id) ? false : !!d.mentioned;
              // v20：未读事件带最新消息摘要，顺手更新列表预览
              if (d.last_msg) { rooms[i].last_msg = d.last_msg; refreshRoomSub(d.room_id); }
              break;
            }
          }
          refreshUnreadUI();
        } else if (d.type === 'read') {
          // v28：私聊已读回执——对方已读水位推进（只认对方的；自己的忽略）
          if (!d.room_id || d.user_id === myUserId) {
            // ignore
          } else {
            readUpToByRoom[d.room_id] = Math.max(readUpToByRoom[d.room_id] || 0, d.last_read_msg_id || 0);
            if (currentRoom && d.room_id === currentRoom.id) refreshReadMark();
            // 缓存里同一房的消息也标上已读，下次秒开直接显示
            var rarr = cacheMessages[d.room_id];
            if (rarr) {
              var changed = false;
              for (var i = 0; i < rarr.length; i++) {
                if (rarr[i].user_id === myUserId && rarr[i].id <= (d.last_read_msg_id || 0) && !rarr[i].read) {
                  rarr[i].read = 1;
                  changed = true;
                }
              }
              if (changed) saveCacheSoon();
            }
          }
        } else if (d.type === 'users') {
          renderUsers(d.users || []);
        } else if (d.type === 'system') {
          if (d.room_id && currentRoom && d.room_id !== currentRoom.id) return;
          addNote(d.content, 'sys');
        } else if (d.type === 'error') {
          addNote(d.content, 'err');
        } else if (d.type === 'deleted') {
          if (d.room_id && currentRoom && d.room_id !== currentRoom.id) return;
          var el = msgsEl.querySelector('[data-id="' + d.id + '"]');
          if (el) el.remove();
          // v27：缓存里同一条也删掉
          var darr = cacheMessages[d.room_id];
          if (darr) {
            for (var di = 0; di < darr.length; di++) {
              if (darr[di].id === d.id) { darr.splice(di, 1); break; }
            }
            saveCacheSoon();
          }
          // v20：被删的可能是最新一条，刷新列表让预览回到上一条
          loadRooms();
        } else if (d.type === 'friend_request' || d.type === 'requests_changed') {
          loadRequests();
        } else if (d.type === 'friend_accepted' || d.type === 'rooms_changed') {
          loadRooms(); loadFriends(); loadRequests();
        } else if (d.type === 'friend_removed') {
          loadRooms(); loadFriends();
          addNote('对方已将你从好友列表中移除', 'sys');
        } else if (d.type === 'banned') {
          // v32：被官方群管理员封禁——会话已被删，连接随后断开，onclose 会因 /api/me 401 回到登录页
          addNote('账号已被封禁', 'err');
        } else if (d.type === 'kicked') {          // 被移出群：刷新房间列表；若正处在该群里，退回默认群聊并提示（踢人者可能是群主或管理员）
          loadRooms().then(function () {
            if (currentRoom && d.room_id === currentRoom.id) {
              var def = null;
              for (var i = 0; i < rooms.length; i++) {
                if (rooms[i].type === 'default') { def = rooms[i]; break; }
              }
              if (def) {
                switchRoom(def.id);
                addNote('你已被移出该群聊', 'err');
              } else {
                currentRoom = null;
                msgsEl.innerHTML = '';
                exitChatView();
                renderRooms();
              }
            }
          });
        }
      });
    };
    ws.onclose = function () {
      joined = false;
      setStatus(hasCache ? '同步中…' : '连接中…', false);
      // v27：先立即重连，不等 /api/me；会话若已过期，/api/me 的 401 会在下面叫停
      scheduleReconnect();
      fetch('/api/me')
        .then(function (r) { return r.status; })
        .then(function (status) {
          if (status === 401) {
            wantConnect = false;
            if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
            try { if (ws) ws.close(); } catch (e) {}
            me = null;
            myUserId = 0;
            hideApp();
            renderAuthArea();
            openLogin();
          }
        })
        .catch(function () {});
    };
    ws.onerror = function () {
      try { ws.close(); } catch (e) {}
    };
  }

  var reconnectDelay = 0; // v27：断线先立即重连，连续失败再退避（1s→2s→3s 封顶）
  function scheduleReconnect() {
    if (!wantConnect || reconnectTimer) return;
    var d = reconnectDelay;
    reconnectTimer = setTimeout(function () {
      reconnectTimer = null;
      connect();
    }, d);
    reconnectDelay = d === 0 ? 1000 : Math.min(d * 2, 3000);
  }

  // v27：网络恢复 / 切回前台时立即重连，不等退避定时器
  function reconnectNow() {
    if (!wantConnect || joined) return;
    if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
    connect();
  }
  window.addEventListener('online', reconnectNow);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) reconnectNow(); });

  /* ---------- v13：@ 群成员（群聊里打 @ 弹成员列表） ---------- */
  var mentionMembersCache = {}; // room_id -> 成员列表（按需加载）
  function isGroupChat() {
    return currentRoom && (currentRoom.type === 'group' || currentRoom.type === 'default');
  }
  function hideMentionPopup() {
    mentionPopupEl.classList.remove('on');
    mentionPopupEl.innerHTML = '';
    mentionAtPos = -1;
  }
  function checkMentionPopup() {
    if (!isGroupChat()) { hideMentionPopup(); return; }
    var val = inputEl.value;
    var pos = val.lastIndexOf('@');
    if (pos < 0) { hideMentionPopup(); return; }
    // @ 前面必须是开头或空白（避免正文里的 @ 被误认）
    if (pos > 0 && !/\s/.test(val[pos - 1])) { hideMentionPopup(); return; }
    var query = val.slice(pos + 1);
    // @ 后面一有空格，说明这次 @ 已打完，不再弹
    if (/\s/.test(query)) { hideMentionPopup(); return; }
    mentionAtPos = pos;
    renderMentionPopup(query);
  }
  function renderMentionPopup(query) {
    var roomId = currentRoom.id;
    var cached = mentionMembersCache[roomId];
    if (!cached) {
      // 成员还没加载过：先拉一次（群成员不多，直接全拉）
      apiGet('/api/room/members?room_id=' + roomId).then(function (res) {
        if (res.status === 200 && res.body.ok) {
          mentionMembersCache[roomId] = res.body.members || [];
          if (mentionAtPos >= 0) renderMentionPopup(inputEl.value.slice(mentionAtPos + 1));
        }
      }).catch(function () {});
      return;
    }
    var q = (query || '').toLowerCase();
    var list = cached.filter(function (m) {
      if (m.user_id === myUserId) return false; // 不 @ 自己
      var name = (m.group_nick || m.display_name || '');
      return !q || name.toLowerCase().indexOf(q) !== -1 || (m.username || '').toLowerCase().indexOf(q) !== -1;
    });
    if (!list.length) { hideMentionPopup(); return; }
    mentionPopupEl.innerHTML = list.map(function (m) {
      var name = m.group_nick || m.display_name;
      return '<button type="button" class="mp-item" data-mention-id="' + m.user_id + '" data-mention-name="' + escapeAttr(name) + '">' +
        avatarHTML(name, m.avatar, 'sm', m.user_id) + '<span>' + escapeText(name) + '</span></button>';
    }).join('');
    mentionPopupEl.classList.add('on');
    mentionPopupEl.querySelectorAll('.mp-item').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = parseInt(b.getAttribute('data-mention-id'), 10);
        var name = b.getAttribute('data-mention-name') || '';
        insertMention(id, name);
      });
    });
  }
  function insertMention(userId, name) {
    if (mentionAtPos < 0) { hideMentionPopup(); return; }
    var val = inputEl.value;
    var before = val.slice(0, mentionAtPos);
    var after = val.slice(mentionAtPos + 1);
    // 去掉 @ 后面已打的筛选字（到下一个空格为止）
    after = after.replace(/^[^\s]*/, '');
    inputEl.value = before + '@' + name + ' ' + after;
    if (mentionIds.indexOf(userId) === -1) mentionIds.push(userId);
    mentionMap[userId] = name;
    hideMentionPopup();
    updateSendState();
    inputEl.focus();
  }

  function send() {
    var text = inputEl.value.trim();
    if (!text || !ws || ws.readyState !== WebSocket.OPEN || !joined) return;
    if (currentRoom && currentRoom.can_chat === false) return;
    // v13：带上引用与 @（@ 只在群聊有效，私聊里服务端会忽略）
    var payload = { type: 'chat', content: text };
    if (replyTo) payload.reply_to_id = replyTo.id;
    if (mentionIds.length) payload.mentions = mentionIds.slice();
    ws.send(JSON.stringify(payload));
    inputEl.value = '';
    clearReplyTo();
    mentionIds = [];
    hideMentionPopup();
    hidePanels();
    updateSendState(); // 发完清空，右侧变回麦克风
    inputEl.focus();
    scrollBottom(); // v21：发完滚到底，最新消息不被键盘遮住
  }

  sendBtn.addEventListener('click', send);
  inputEl.addEventListener('input', function () { updateSendState(); checkMentionPopup(); }); // 打字时切换麦克风/发送 + 检测 @
  inputEl.addEventListener('click', hidePanels); // 点输入框收起 [+] 面板 / 表情面板（微信式）
  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') send();
  });

  // v21：点输入框弹出虚拟键盘时，消息列表不被键盘遮住
  // focus 后等键盘动画（约 200-300ms）再滚到底，补一次防键盘动画慢
  inputEl.addEventListener('focus', function () {
    if (!currentRoom) return; // 只在聊天房里滚，列表页/发现页不乱滚
    setTimeout(scrollBottom, 300);
    setTimeout(scrollBottom, 700);
  });
  // 键盘开合会改变可视高度：visualViewport resize 时滚到底
  var lastViewportH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  function onViewportResize() {
    if (!currentRoom) return;
    var h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    if (h === lastViewportH) return; // 高度没变不滚（防宽度变化等无关 resize）
    lastViewportH = h;
    scrollBottom();
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', onViewportResize);
  } else {
    window.addEventListener('resize', onViewportResize);
  }

  /* ---------- 邀请链接加入群聊（/join/<邀请码>） ---------- */
  function parseJoinCode() {
    var m = location.pathname.match(/^\/join\/([A-Za-z0-9]+)\/?$/);
    if (m && m[1]) {
      pendingJoinCode = m[1];
      return true;
    }
    return false;
  }
  function clearPendingJoin() {
    pendingJoinCode = '';
    if (location.pathname.indexOf('/join/') === 0) {
      try { history.replaceState(null, '', '/'); } catch (e) {}
    }
  }
  function cancelJoin() {
    clearPendingJoin();
    hideModal(joinModal);
  }
  joinCancelBtn.addEventListener('click', cancelJoin);
  joinCloseX.addEventListener('click', cancelJoin);
  function handlePendingJoin() {
    if (!pendingJoinCode || !me) return;
    var code = pendingJoinCode;
    joinHint.textContent = '';
    joinHint.className = 'hint';
    joinConfirmBtn.disabled = false;
    joinConfirmBtn.textContent = '加入群聊';
    joinBodyEl.innerHTML = '<p class="sub">正在加载群聊信息…</p>';
    showModal(joinModal);
    apiGet('/api/room/invite?code=' + encodeURIComponent(code)).then(function (res) {
      if (res.status === 401) {
        // 会话过期：去登录，登录后自动回到加入确认
        hideModal(joinModal);
        me = null;
        openLogin();
        return;
      }
      if (res.status !== 200 || !res.body.ok) {
        joinBodyEl.innerHTML = '<p class="sub">' + escapeText(res.body.error || '邀请链接无效') + '</p>';
        joinConfirmBtn.disabled = true;
        return;
      }
      var room = res.body.room;
      joinBodyEl.innerHTML = '<div class="join-room">' + avatarHTML(room.name, room.avatar, '') +
        '<div class="name">' + escapeText(room.name) + '</div>' +
        '<div class="meta">' + room.member_count + ' 人 · 通过邀请链接加入</div></div>';
      if (res.body.already_member) {
        joinConfirmBtn.textContent = '进入群聊';
        joinHint.textContent = '你已经在这个群里了';
        joinHint.className = 'hint ok';
      }
      joinConfirmBtn.onclick = function () {
        joinConfirmBtn.disabled = true;
        joinHint.textContent = '';
        apiPost('/api/room/join', { code: code }).then(function (r2) {
          if (r2.status === 200 && r2.body.ok) {
            var rid = r2.body.room_id;
            cancelJoin();
            loadRooms().then(function () {
              if (rid) { switchTab('chat'); switchRoom(rid); }
            });
          } else {
            joinHint.textContent = r2.body.error || '加入失败';
            joinConfirmBtn.disabled = false;
          }
        }).catch(function () {
          joinHint.textContent = '网络错误，请重试';
          joinConfirmBtn.disabled = false;
        });
      };
    }).catch(function () {
      joinBodyEl.innerHTML = '<p class="sub">网络错误，请重试</p>';
      joinConfirmBtn.disabled = true;
    });
  }

  /* ---------- 启动：先查登录态 ---------- */
  // 打开的是邀请链接 /join/<邀请码>：记下来；登录后 enterAs 会自动弹出加入确认
  parseJoinCode();
  renderAuthArea();
  fetch('/api/me')
    .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
    .then(function (res) {
      if (res.status === 200 && res.body.ok) {
        enterAs(res.body.user);
      } else {
        // 未登录：显示登录界面（可切换到注册），必须登录才能进聊天室
        hideBoot();
        openLogin();
      }
    })
    .catch(function () {
      hideBoot();
      openLogin();
    });
})();
