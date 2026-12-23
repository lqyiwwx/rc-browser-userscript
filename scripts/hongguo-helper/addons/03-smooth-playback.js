// 附加功能 03：高倍速下自动平衡画质，避免 1080P + 2x 时软件 HEVC 解码跟不上导致卡顿/频繁缓冲。
// 原版使用单线程 WASM libde265 解码，1080P 2x 所需解码吞吐量超过其上限；
// 倍速 >= 1.5x 时自动切到 720P（像素量与帧 IPC 均降约 55%），恢复 1x 后自动回到用户原本的 1080P。
// 不改动原版任何代码，仅通过原版公开的 __hg2.reloadWithQuality / __hg2.snapshot 接口操作。
(function () {
  'use strict';
  if (window.top !== window.self) return;

  var W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  var PREF_KEY = 'hgx_smooth_quality_pref';
  var HIGH_RATE = 1.5;
  var COOLDOWN = 12000;
  var enabled = true;
  var switching = false;
  var lastSwitch = 0;
  var lowSince = 0;
  var lastRate = 1;

  function getPref() {
    try { return localStorage.getItem(PREF_KEY) || ''; } catch (e) { return ''; }
  }
  function setPref(q) {
    try { localStorage.setItem(PREF_KEY, q); } catch (e) {}
  }
  // 首次运行时记住用户原本选择的画质（原版保存在 hg_helper_quality）
  (function initPref() {
    if (getPref()) return;
    var q = '';
    try { q = localStorage.getItem('hg_helper_quality') || ''; } catch (e) {}
    if (q === '1080p' || q === '720p' || q === '480p' || q === '540p') setPref(q);
    else setPref('1080p');
  })();

  function toast(msg) {
    var id = 'hgx-smooth-toast';
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.style.cssText = 'position:fixed;right:16px;top:60px;z-index:2147483646;padding:8px 14px;border-radius:8px;background:rgba(20,20,22,.9);color:#fff;font:13px/1.5 -apple-system,BlinkMacSystemFont,"Microsoft YaHei",sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.4);pointer-events:none;transition:opacity .25s;';
      (document.body || document.documentElement).appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.style.opacity = '0'; }, 2600);
  }

  function snapshot() {
    try { return W.__hg2 && W.__hg2.snapshot ? JSON.parse(W.__hg2.snapshot()) : null; } catch (e) { return null; }
  }

  function applyQuality(q, reason) {
    if (switching || !W.__hg2 || typeof W.__hg2.reloadWithQuality !== 'function') return;
    switching = true;
    lastSwitch = Date.now();
    try {
      var v = document.querySelector('.xgplayer video');
      var at = v ? v.currentTime : 0;
      var rate = v ? v.playbackRate : 1;
      var p = W.__hg2.reloadWithQuality(q, { autoplay: true, startAt: at });
      Promise.resolve(p).catch(function () {}).then(function () {
        // 重载后 xgplayer 可能把倍速重置为 1x，恢复原来的倍速
        setTimeout(function () {
          var v2 = document.querySelector('.xgplayer video');
          if (v2 && rate > 1 && Math.abs(v2.playbackRate - rate) > 0.05) {
            try { v2.playbackRate = rate; } catch (e) {}
          }
          switching = false;
        }, 300);
      });
      toast('红果助手：' + reason + '，已切至 ' + q.toUpperCase());
    } catch (e) { switching = false; }
  }

  setInterval(function () {
    var s = snapshot();
    if (!enabled || !s || !s.active || !s.ep || !s.ready) return;
    var v = document.querySelector('.xgplayer video');
    if (!v) return;
    var rate = v.playbackRate || 1;
    if (rate !== lastRate) { lastRate = rate; lowSince = 0; }
    var now = Date.now();
    if (now - lastSwitch < COOLDOWN || switching) return;
    var pref = getPref() || '1080p';
    var actual = s.actualQuality || s.quality || '';
    if (rate >= HIGH_RATE && actual === '1080p') {
      applyQuality('720p', rate + 'x 倍速下 1080P 软件解码易卡顿');
      return;
    }
    if (rate < HIGH_RATE && actual !== pref && pref === '1080p') {
      if (!lowSince) lowSince = now;
      if (now - lowSince >= 3000) { applyQuality(pref, '已恢复 ' + rate + 'x 倍速'); lowSince = 0; }
    }
  }, 500);

  W.__hgSmooth = {
    setEnabled: function (v) { enabled = !!v; return enabled; },
    setPreferredQuality: function (q) { setPref(q); return q; },
    getPreferredQuality: getPref,
    snapshot: snapshot,
  };
})();
