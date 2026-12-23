// 附加功能 02：推荐页 / 详情页的锁定分集（第 6 集及之后）改用原版的 App 源播放。
// 不改动原版任何代码：只拦截站点「下载 App / 免费试看已结束」的弹窗点击，
// 然后跳转到原版可接管的 /player/{seriesId}/{vid}?from=recommend&feed_series_id=... 路由，
// 由原版 checkRoute() 自动调用 activateEpisode() 播 App 源。
(function () {
  'use strict';
  if (window.top !== window.self) return;

  var W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  var FREE_LIMIT = 5; // 与原版一致
  var LS_EPISODES = 'hg_helper_episode_memory'; // 原版剧集记忆 key，仅用于兜底恢复
  var handling = false;

  function isFeedOrDetail() {
    var p = location.pathname || '/';
    return p === '/' || p === '/home' || p === '/detail';
  }

  function getSeriesId() {
    var q = new URLSearchParams(location.search || '');
    var sid = q.get('feed_series_id') || q.get('series_id');
    if (sid && /^\d+$/.test(sid)) return sid;
    var el = document.querySelector('[data-series-id], a[href*="feed_series_id="], a[href*="series_id="], a[href*="/player/"]');
    if (!el) return null;
    var href = el.getAttribute('href') || el.getAttribute('data-series-id') || '';
    var m = href.match(/feed_series_id=(\d+)/) || href.match(/series_id=(\d+)/) || href.match(/\/player\/(\d+)/) || href.match(/^\d+$/);
    return m ? m[1] : null;
  }

  function currentFeedEpisode() {
    var q = new URLSearchParams(location.search || '');
    var v = Number(q.get('feed_episode') || 0);
    if (v >= 1) return v;
    var t = (document.querySelector('.feed-episode-heading strong, .recommend-feed-episode') || {}).textContent || '';
    var m = String(t).match(/第\s*(\d+)\s*集/);
    if (m) return Number(m[1]);
    var b = document.querySelector('[aria-current="true"][aria-label*="集"]');
    if (b) {
      var mm = String(b.getAttribute('aria-label') || '').match(/(\d+)/);
      if (mm) return Number(mm[1]);
    }
    return 1;
  }

  function episodeFromText(txt) {
    var s = String(txt || '').replace(/\s+/g, '');
    var m = s.match(/第(\d+)集/) || s.match(/^(\d{1,4})$/);
    return m ? Number(m[1]) : 0;
  }

  async function resolveEpisodeIndex(sid, vid) {
    if (!W.__hg2 || typeof W.__hg2.detail !== 'function') return 0;
    try {
      var d = await Promise.race([
        W.__hg2.detail(String(sid)),
        new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 6000); }),
      ]);
      var eps = (JSON.parse(d) || {}).eps || [];
      var hit = eps.find(function (e) { return String(e.vid) === String(vid); });
      return hit ? Number(hit.index) : 0;
    } catch (e) { return 0; }
  }

  function rememberForRestore(sid, idx, vid) {
    try {
      var raw = localStorage.getItem(LS_EPISODES) || '{}';
      var map = JSON.parse(raw);
      if (!map || typeof map !== 'object' || Array.isArray(map)) map = {};
      map[sid] = { index: Number(idx), vid: String(vid || ''), ts: Date.now() };
      localStorage.setItem(LS_EPISODES, JSON.stringify(map));
    } catch (e) {}
  }

  async function resolveVid(sid, idx) {
    if (!W.__hg2 || typeof W.__hg2.detail !== 'function') return '';
    try {
      var d = await Promise.race([
        W.__hg2.detail(String(sid)),
        new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 6000); }),
      ]);
      var o = JSON.parse(d);
      var eps = (o && o.eps) || [];
      var hit = eps.find(function (e) { return Number(e.index) === idx; }) || eps[idx - 1];
      return hit ? String(hit.vid || '') : '';
    } catch (e) { return ''; }
  }

  async function goToPlayerEpisode(sid, idx) {
    if (handling) return;
    handling = true;
    setTimeout(function () { handling = false; }, 8000);
    var vid = await resolveVid(sid, idx);
    rememberForRestore(sid, idx, vid);
    // 站点服务端对 /player/{sid}/{锁定集vid} 直接返回 404 Not Found，不能在地址栏带锁定集 vid。
    // 若当前页已经是播放页（有 xgplayer），直接调用原版 activateEpisode 原地播 App 源；
    // 否则跳转到不带 vid 的 /player/{sid}，原版 checkRoute() 会按上面的剧集记忆恢复到第 idx 集。
    if (W.__hg2 && typeof W.__hg2.activateEpisode === 'function' && document.querySelector('.xgplayer')) {
      try { await W.__hg2.activateEpisode(idx, { autoplay: true }); return; } catch (e) {}
    }
    var url = '/player/' + encodeURIComponent(sid) +
      '?from=recommend&feed_series_id=' + encodeURIComponent(sid);
    try { location.href = url; } catch (e) {}
  }

  function classify(el) {
    if (!el || !el.closest) return 0;
    var cls = String(el.className || '');
    var aria = String(el.getAttribute('aria-label') || '');
    var txt = String(el.textContent || '').replace(/\s+/g, '');
    var a = el.closest('a[aria-label^="第"],button[aria-label*="观看第"],button.episode-locked,button[class*="episode-locked"]');
    if (a) {
      var n = episodeFromText(a.getAttribute('aria-label') || a.textContent);
      if (n > FREE_LIMIT) return n;
      return 0;
    }
    // 推荐页 5 集快捷选集（a[aria-label="第N集"] 已覆盖上面）；此处处理无 aria 的数字链接
    var shortcut = el.closest('.pc-recommend-episodes a, .pc-recommend-episodes button');
    if (shortcut) {
      var k = episodeFromText(shortcut.getAttribute('aria-label') || shortcut.textContent);
      if (k > FREE_LIMIT) return k;
    }
    // 「下载 App 看全集」「免费试看已结束」「下载App观看第N集」等按钮
    var proxy = el.closest('button, a');
    if (proxy && (
      /pc-recommend-feed-more|media-status|episode-locked/.test(cls) ||
      /下载\s*App|免费试看已结束|看全集|下载App观看/.test(aria + txt)
    )) {
      var m = aria.match(/(\d+)/);
      return m ? Number(m[1]) : Math.max(currentFeedEpisode() + 1, FREE_LIMIT + 1);
    }
    return 0;
  }

  document.addEventListener('click', function (ev) {
    if (!isFeedOrDetail() || handling) return;
    var target = ev.target && ev.target.closest ? ev.target.closest('a, button') : null;
    var idx = classify(target);
    if (idx <= FREE_LIMIT) return;
    var sid = getSeriesId();
    if (!sid) return;
    ev.preventDefault(); ev.stopPropagation();
    if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
    goToPlayerEpisode(sid, idx);
  }, true);

  // 兜底：若站点从其它入口（滚轮/方向键/评论下载入口）弹出了「下载红果短剧」弹窗，
  // 则自动关闭弹窗并跳转原版播放页。
  var lastModal = 0;
  setInterval(function () {
    if (!isFeedOrDetail() || handling || Date.now() - lastModal < 4000) return;
    var modal = document.querySelector('[aria-label="关闭下载弹窗"], [class*="download-modal"], [class*="DownloadModal"]');
    if (!modal) return;
    var box = modal.closest('[role="dialog"], [class*="dialog"], [class*="modal"]') || modal;
    var text = String(box.textContent || '').replace(/\s+/g, '');
    if (!/下载红果短剧|App免费看全集|下载App/.test(text)) return;
    var sid = getSeriesId();
    if (!sid) return;
    lastModal = Date.now();
    var closeBtn = box.querySelector('[aria-label="关闭下载弹窗"], button[class*="close"]');
    if (closeBtn) { try { closeBtn.click(); } catch (e) {} }
    goToPlayerEpisode(sid, Math.max(currentFeedEpisode() + 1, FREE_LIMIT + 1));
  }, 500);

  // 兼容 1.4.3 生成的 404 URL（/player/{sid}/{锁定集vid}）：自动记忆该集并跳回有效播放页恢复
  setTimeout(function () {
    var m = (location.pathname || '').match(/^\/player\/(\d+)\/([^\/?#]+)/);
    if (!m) return;
    var body = (document.body && document.body.innerText || '').trim();
    if (!/^Not Found/i.test(body) && document.title !== 'Not Found') return;
    var sid = m[1], vid = m[2];
    resolveEpisodeIndex(sid, vid).then(function (idx) {
      if (idx > FREE_LIMIT) rememberForRestore(sid, idx, vid);
      try { location.href = '/player/' + encodeURIComponent(sid) + '?from=recommend&feed_series_id=' + encodeURIComponent(sid); } catch (e) {}
    });
  }, 1500);

  W.__hgFeed = { classify: classify, seriesId: getSeriesId, currentEpisode: currentFeedEpisode, go: goToPlayerEpisode };
})();
