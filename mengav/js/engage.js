// engage.js — 阶段 2C：影片评分 + 追剧订阅（详情页）。
// ES5 plain JS；接口请求用 XMLHttpRequest；不用新式 API，
// 不用 localStorage（用户手机老 XWeb 内核）。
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

  function loginNext() {
    return '/login?next=' + encodeURIComponent(location.pathname + location.search);
  }

  function askLogin(msg) {
    alert(msg);
    location.href = loginNext();
  }

  function paintStars(box, n) {
    var stars = box.getElementsByClassName('star');
    var i;
    for (i = 0; i < stars.length; i++) {
      if (i < n) {
        stars[i].className = 'star on';
      } else {
        stars[i].className = 'star';
      }
    }
  }

  function paintAvg(el, avg, count) {
    if (!el) return;
    if (count > 0) {
      el.textContent = '站内评分 ' + avg.toFixed(1) + '（' + count + ' 人）';
    } else {
      el.textContent = '站内评分 暂无评分';
    }
  }

  function paintFollow(btn, on) {
    if (!btn) return;
    btn.setAttribute('data-on', on ? '1' : '0');
    if (on) {
      btn.className = 'favbtn on';
      btn.textContent = '✓ 已追剧';
    } else {
      btn.className = 'favbtn';
      btn.textContent = '＋ 追剧';
    }
  }

  // initDetail(videoId, loggedIn)：详情页入口，由 detail.html 内联调用。
  // 评分平均分由服务端直出；这里只补“我的打分”高亮与订阅状态，
  // 再绑星星点选与订阅切换。
  function initDetail(videoId, loggedIn) {
    var rateBox = document.getElementById('rateBox');
    var avgEl = document.getElementById('rateAvg');
    var tipEl = document.getElementById('rateTip');
    var followBtn = document.getElementById('followBtn');
    var i, stars;

    if (rateBox) {
      // 读我打过的分（游客返回 mine:null，只是不高亮）。
      ajax('GET', '/api/rate?video_id=' + videoId, null, 5000, function (ok, status, text) {
        var d = ok ? parseJSON(text) : null;
        if (!d) return;
        paintAvg(avgEl, d.avg, d.count);
        if (d.mine) {
          paintStars(rateBox, d.mine);
          if (tipEl) tipEl.textContent = '我的评分：' + d.mine + ' 星（点星星可改分）';
        }
      });
      stars = rateBox.getElementsByClassName('star');
      for (i = 0; i < stars.length; i++) {
        (function (btn) {
          btn.onclick = function () {
            if (!loggedIn) {
              askLogin('请先登录后再评分');
              return;
            }
            var n = parseInt(btn.getAttribute('data-star'), 10);
            if (tipEl) tipEl.textContent = '提交中…';
            ajax('POST', '/api/rate', JSON.stringify({ video_id: videoId, stars: n }), 8000, function (ok, status, text) {
              var d = ok ? parseJSON(text) : null;
              if (status === 401) {
                askLogin('请先登录后再评分');
                return;
              }
              if (!d) {
                if (tipEl) tipEl.textContent = '提交失败，请重试';
                return;
              }
              paintAvg(avgEl, d.avg, d.count);
              paintStars(rateBox, d.mine);
              if (tipEl) tipEl.textContent = '我的评分：' + d.mine + ' 星（点星星可改分）';
            });
          };
        })(stars[i]);
      }
    }

    if (followBtn) {
      ajax('GET', '/api/follows?video_id=' + videoId, null, 5000, function (ok, status, text) {
        var d = ok ? parseJSON(text) : null;
        paintFollow(followBtn, !!(d && d.on));
      });
      followBtn.onclick = function () {
        if (!loggedIn) {
          askLogin('请先登录后再追剧');
          return;
        }
        followBtn.disabled = true;
        ajax('POST', '/api/follow', JSON.stringify({ video_id: videoId }), 8000, function (ok, status, text) {
          followBtn.disabled = false;
          var d = ok ? parseJSON(text) : null;
          if (status === 401) {
            askLogin('请先登录后再追剧');
            return;
          }
          if (d) paintFollow(followBtn, !!d.on);
        });
      };
    }
  }

  window.VSEngage = { initDetail: initDetail };
})();
