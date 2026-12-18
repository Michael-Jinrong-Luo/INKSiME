/* Boot watchdog — plain ES5 on purpose: it has to run even when the module
   bundle cannot, and even in a browser too old to parse modern syntax. */
(function () {
  // 标签页图标：先按本机缓存摆好，别等解锁之后才换（默认是先生那版）
  try {
    // 默认英文；访问者之前主动切过中文时，启动页标语也换回中文
    if (localStorage.getItem('inksime.lang') === 'zh') {
      var bt = document.querySelector('.boot-tag');
      if (bt) bt.textContent = '私人记录馆';
    }
  } catch (e) {}
  try {
    var ic = {};
    if (localStorage.getItem('inksime.icon') === 'female') {
      var f = document.getElementById('appFavicon');
      var t = document.getElementById('appTouchIcon');
      var assetBase = './';
      if (location.protocol !== 'file:') {
        assetBase = String(location.pathname || '/').replace(/[^/]*$/, '').replace(/guest\/$/i, '');
      }
      if (f) f.href = assetBase + 'favicon2.ico';
      if (t) t.href = assetBase + 'icon-180-2.png';
    }
  } catch (e) { /* 隐私模式 */ }

  var KEY = 'inksime.boot.attempts';
  var failed = false;
  var errText = '';
  var root = document.getElementById('boot');
  var isFile = location.protocol === 'file:';
  var isStandalone = /inksime-standalone\.html?$/i.test(location.pathname);
  var attempts = 0;
  try { attempts = Number(sessionStorage.getItem(KEY) || '0') || 0; } catch (e) {}

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c];
    });
  }

  window.addEventListener('error', function (e) {
    if (errText) return;
    var t = e && e.target;
    if (t && t.tagName === 'SCRIPT') errText = '脚本加载失败：' + (t.getAttribute('src') || 'inline');
    else if (e && e.message) errText = e.message + (e.filename ? '（' + String(e.filename).split('/').pop() + '）' : '');
  }, true);

  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason;
    if (!errText) errText = '启动异常：' + ((r && (r.message || r)) || 'unknown');
  });

  function diag() {
    return [
      '地址: ' + location.href,
      '协议: ' + location.protocol,
      '脚本是否执行: ' + (window.__inksimeLoaded ? '是' : '否'),
      '错误: ' + (errText || '（无）'),
      '加密能力: ' + (window.crypto && window.crypto.subtle ? '可用' : '不可用'),
      '离线缓存: ' + (navigator.serviceWorker && navigator.serviceWorker.controller ? '有' : '无'),
      '页面: ' + (isStandalone ? 'inksime-standalone' : 'index'),
      '尝试次数: ' + attempts,
      '浏览器: ' + navigator.userAgent
    ].join('\n');
  }

  /* 版本错位：旧的 views.js 配新的 relgraph.js 之类，模块对不上。
     这不是真的出错，是缓存串版本了 —— 清掉缓存重来一次就好。 */
  function versionMix() {
    return /does not provide an export named|Importing a module script failed|Failed to fetch dynamically imported module|Unexpected token 'export'|Cannot use import statement outside a module/i.test(errText || '');
  }

  function heal() {
    if (root) {
      root.className = 'boot boot-fail';
      root.innerHTML = '<div class="boot-shell">'
        + '<div class="boot-mark">INKS<span class="bi">ı<span class="idot"></span></span>ME</div>'
        + '<p class="boot-lead">正在清掉旧缓存，然后重新载入…</p>'
        + '</div>';
    }
    var jobs = [];
    try {
      if (window.caches && caches.keys) {
        jobs.push(caches.keys().then(function (keys) {
          return Promise.all(keys.map(function (k) { return caches.delete(k); }));
        }));
      }
    } catch (e) {}
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        jobs.push(navigator.serviceWorker.getRegistrations().then(function (regs) {
          return Promise.all(regs.map(function (r) { return r.unregister(); }));
        }));
      }
    } catch (e) {}
    var go = function () {
      var p = location.pathname || '/';
      location.replace(p + (p.indexOf('?') < 0 ? '?' : '&') + '_r=' + Date.now());
    };
    if (!jobs.length) { go(); return; }
    Promise.all(jobs).then(go, go);
  }

  function fail(msg) {
    if (failed || document.documentElement.dataset.booted === '1' || !root) return;
    failed = true;
    attempts += 1;
    try { sessionStorage.setItem(KEY, String(attempts)); } catch (e) {}

    // 版本错位 → 第一次就自己修，不用人点。修完还错，说明是真 bug，正常报错
    if (!isFile && versionMix() && attempts <= 1) { heal(); return; }

    var title, lead, actions, alt = '';
    if (isFile && !isStandalone) {
      title = '换成单文件版就能打开';
      lead = '你现在是<b>双击 index.html</b> 打开的。浏览器出于安全限制，不允许这种打开方式加载脚本，'
           + '所以页面停在这里——<b>刷新多少次都是同一个结果</b>。'
           + '<br><br>同目录下的 <b>inksime-standalone.html</b> 已经把脚本内联进页面，双击它即可，数据同样只存在本机。';
      actions = '<a class="primary" href="./inksime-standalone.html">打开单文件版 →</a>';
      alt = '想用正式版？在 inksime 目录执行 <code>python -m http.server 8765</code>，再访问 <code>http://localhost:8765</code>；或部署到 GitHub Pages。';
    } else if (isFile && isStandalone) {
      title = '没能启动';
      lead = '单文件版也没跑起来。多半是浏览器太旧（需要 2020 年后的 Chrome / Edge / Safari），或者被扩展拦住了。';
      actions = '<button class="primary" data-a="retry">重新加载</button>';
    } else {
      title = '没能启动';
      lead = '脚本没有加载成功，或者启动被卡住了。'
           + (versionMix() ? '<br><br>看起来是<b>缓存串了版本</b>（旧脚本配新脚本）：点下面第二个按钮，清一次缓存就好，数据不会丢。' : '');
      actions = '<button class="primary" data-a="retry">重新加载</button>'
              + '<button data-a="heal">修复缓存并重载</button>'
              + '<button data-a="reset">清除本机连接配置</button>';
    }

    root.className = 'boot boot-fail';
    root.innerHTML =
      '<div class="boot-shell">' +
        '<div class="boot-mark">INKS<span class="bi">ı<span class="idot"></span></span>ME</div>' +
        '<p class="boot-err">' + esc(title) + '</p>' +
        (msg && !(isFile && !isStandalone) ? '<p class="boot-msg">' + esc(msg) + '</p>' : '') +
        '<p class="boot-lead">' + lead + '</p>' +
        (attempts >= 2 ? '<p class="boot-attempt">这已经是第 ' + attempts + ' 次尝试失败了。</p>' : '') +
        '<div class="boot-actions">' + actions + '</div>' +
        (alt ? '<p class="boot-alt">' + alt + '</p>' : '') +
        '<details class="boot-diag"><summary>诊断信息</summary>' +
          '<pre>' + esc(diag()) + '</pre>' +
          '<button type="button" data-a="copy">复制诊断信息</button>' +
        '</details>' +
      '</div>';

    var retry = root.querySelector('[data-a="retry"]');
    if (retry) retry.addEventListener('click', function () { location.reload(); });

    var healBtn = root.querySelector('[data-a="heal"]');
    if (healBtn) healBtn.addEventListener('click', heal);

    var reset = root.querySelector('[data-a="reset"]');
    if (reset) reset.addEventListener('click', function () {
      try { localStorage.removeItem('inksime.backend.v1'); localStorage.removeItem('inksime.lastUser'); } catch (e) {}
      location.reload();
    });

    var copy = root.querySelector('[data-a="copy"]');
    if (copy) copy.addEventListener('click', function () {
      var text = diag();
      var btn = copy;
      var done = function () {
        btn.textContent = '已复制';
        setTimeout(function () { btn.textContent = '复制诊断信息'; }, 1600);
      };
      var legacy = function () {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(ta);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, legacy);
      } else legacy();
    });
  }

  window.__inksimeBootFail = fail;
  window.__inksimeBootDone = function () { failed = true; };

  // module never executed (wrong protocol, 404, blocked script)
  setTimeout(function () { if (!window.__inksimeLoaded) fail(''); }, isFile ? 2000 : 8000);
  // module ran but never rendered (hung request, blocked storage)
  setTimeout(function () {
    if (window.__inksimeLoaded && document.documentElement.dataset.booted !== '1') {
      fail('启动超时，可能是网络或浏览器存储被拦住了。');
    }
  }, 14000);
})();
