/* 深色模式（阶段 2 之 D）：localStorage 键 vs_theme；首次访问跟随系统
   prefers-color-scheme；点按页眉按钮即换肤并保存选择。
   本文件在 <head> 里同步加载：主题属性在首个样式应用前就定好，
   避免浅色闪一下再变深。切换按钮在 DOM 就绪后绑定。
   全 ES5 plain，无新 Web API；localStorage 读写全包 try/catch。 */
(function () {
  var KEY = 'vs_theme';
  function stored() {
    try { return window.localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function store(v) {
    try { window.localStorage.setItem(KEY, v); } catch (e) {}
  }
  function systemDark() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    } catch (e) { return false; }
  }
  function current() {
    var s = stored();
    if (s === 'dark' || s === 'light') { return s; }
    return systemDark() ? 'dark' : 'light';
  }
  function apply(theme) {
    var root = document.documentElement;
    if (theme === 'dark') { root.setAttribute('data-theme', 'dark'); }
    else { root.removeAttribute('data-theme'); }
    var btn = document.getElementById('themeBtn');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀' : '🌙';
      btn.setAttribute('aria-label', theme === 'dark' ? '切换浅色模式' : '切换深色模式');
    }
  }
  function bind() {
    /* DOM 已就绪：先把按钮图标与当前主题同步，再挂点按切换。 */
    apply(current());
    var btn = document.getElementById('themeBtn');
    if (!btn) { return; }
    btn.onclick = function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      store(next);
      apply(next);
    };
  }
  apply(current());
  if (document.readyState === 'loading') {
    if (document.addEventListener) { document.addEventListener('DOMContentLoaded', bind, false); }
    else if (document.attachEvent) {
      document.attachEvent('onreadystatechange', function () {
        if (document.readyState !== 'loading') { bind(); }
      });
    }
  } else { bind(); }
})();
