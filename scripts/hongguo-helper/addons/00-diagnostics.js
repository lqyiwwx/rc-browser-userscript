// 附加功能 00：诊断面板。只读观察，不改动原版任何行为。
// 左下角的「🩺」按钮展开后可查看：运行环境、原版脚本的报错/警告、原版的提示条、
// 以及每次点击选集按钮后 0.1s / 1.5s / 6s 的状态（是否被原版接管、有无弹窗、视频是否在播）。
// 「复制」可一键复制全部内容发给开发者；「测试接口」会直接调用原版的 App 接口取剧集列表。
(function () {
  'use strict';
  if (window.top !== window.self) return;

  const W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  const MAX = 300;
  const lines = [];
  let errCount = 0;
  let pre = null, badge = null, panel = null;

  const t0 = Date.now();
  function ts() { return ((Date.now() - t0) / 1000).toFixed(1).padStart(6) + 's'; }
  function str(v) {
    try {
      if (v instanceof Error) return v.name + ': ' + v.message;
      if (typeof v === 'string') return v;
      return JSON.stringify(v);
    } catch (e) { return String(v); }
  }
  function log(level, msg) {
    lines.push(ts() + ' [' + level + '] ' + msg);
    if (lines.length > MAX) lines.shift();
    if (level === 'ERR') errCount++;
    render();
  }

  // ---------- 环境 ----------
  function envInfo() {
    let info = {};
    try { info = (typeof GM_info !== 'undefined' && GM_info) ? GM_info : {}; } catch (e) {}
    const sc = info.script || {};
    log('ENV', '脚本 ' + (sc.name || '?') + ' v' + (sc.version || '?') + ' | 管理器 ' + (info.scriptHandler || '?') + ' ' + (info.version || ''));
    log('ENV', 'UA ' + navigator.userAgent);
    log('ENV', 'URL ' + location.href);
    log('ENV', '原版 __hg2 ' + (W.__hg2 ? '已加载' : '缺失（原版未运行或被其他脚本覆盖）') + ' | __hg2Net ' + (W.__hg2Net ? '已安装' : '否'));
  }

  // ---------- 捕获报错 ----------
  window.addEventListener('error', (e) => {
    log('ERR', 'window.error ' + (e.message || '') + ' @' + String(e.filename || '').slice(-60) + ':' + (e.lineno || 0));
  }, true);
  window.addEventListener('unhandledrejection', (e) => {
    log('ERR', 'unhandledrejection ' + str(e.reason));
  });
  ['warn', 'error'].forEach((k) => {
    const orig = console[k];
    console[k] = function () {
      try {
        const msg = Array.prototype.map.call(arguments, str).join(' ');
        if (/红果助手|hg2/.test(msg)) log(k === 'error' ? 'ERR' : 'WARN', 'console.' + k + ' ' + msg.slice(0, 300));
      } catch (e) {}
      return orig.apply(this, arguments);
    };
  });

  // ---------- 原版的提示条（如“无法加载 App 源：…”） ----------
  function watchToasts() {
    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        m.addedNodes.forEach((n) => {
          if (n.nodeType !== 1) return;
          const el = n.classList && n.classList.contains('hg2-toast') ? n : (n.querySelector && n.querySelector('.hg2-toast'));
          if (el) setTimeout(() => { if (el.textContent) log('TOAST', el.textContent.trim().slice(0, 200)); }, 30);
        });
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }

  // ---------- 点击选集后的状态 ----------
  function visibleDialogs() {
    const out = [];
    document.querySelectorAll('[class*="dialog"],[class*="Dialog"],[class*="modal"],[class*="Modal"],[class*="download"],[class*="login"]').forEach((e) => {
      if (panel && panel.contains(e)) return;
      const r = e.getBoundingClientRect();
      if (r.width < 120 || r.height < 120 || !e.getClientRects().length) return;
      const cs = getComputedStyle(e);
      if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) return;
      out.push(String(e.className).split(/\s+/)[0].slice(0, 40) + '「' + (e.textContent || '').replace(/\s+/g, '').slice(0, 24) + '」');
    });
    return out.slice(0, 4);
  }
  function snap() {
    let s = null;
    try { s = W.__hg2 && W.__hg2.snapshot ? JSON.parse(W.__hg2.snapshot()) : null; } catch (e) {}
    const v = document.querySelector('video');
    return {
      hg2: !!W.__hg2,
      active: s ? s.active : null,
      ep: s && s.ep ? s.ep.index : null,
      ready: s ? s.ready : null,
      frames: s ? s.frames : null,
      video: v ? { t: +v.currentTime.toFixed(1), paused: v.paused, muted: v.muted } : null,
      activeBtn: (document.querySelector('.hg2-ep-active') || {}).ariaLabel || null,
      styleCopies: document.querySelectorAll('#hg2-style').length,
      dialogs: visibleDialogs(),
    };
  }
  function onClick(ev) {
    if (panel && ev.composedPath && ev.composedPath().indexOf(panel) >= 0) return;
    const t = ev.target && ev.target.closest ? ev.target.closest('button,div[class*="pc-episode-cell"]') : null;
    if (!t) return;
    const label = t.getAttribute('aria-label') || (t.textContent || '').trim().slice(0, 12);
    if (!/^第?\s*\d+\s*集?$/.test((label || '').replace(/\s+/g, '')) && !/pc-episode|m-episode/.test(String(t.className))) return;
    log('CLICK', '点击「' + label + '」 href=' + location.pathname + location.search + ' trusted=' + ev.isTrusted + ' class=' + String(t.className).slice(0, 40));
    setTimeout(() => log('CLICK', '+0.1s 默认行为已被阻止(说明被脚本接管)=' + ev.defaultPrevented + ' ' + str(snap())), 100);
    setTimeout(() => log('CLICK', '+1.5s ' + str(snap())), 1500);
    setTimeout(() => log('CLICK', '+6s ' + str(snap())), 6000);
  }
  // window 捕获阶段早于 document 捕获阶段：在原版脚本接管/阻断事件之前先记录
  window.addEventListener('click', onClick, true);

  // ---------- 接口测试 ----------
  async function probe() {
    let m = location.pathname.match(/\/player\/(\d+)/) || location.search.match(/series_id=(\d+)/);
    if (!m) {
      let sid = null;
      try { const s = W.__hg2 && W.__hg2.snapshot ? JSON.parse(W.__hg2.snapshot()) : null; sid = s && s.seriesId; } catch (e) {}
      if (sid) m = [null, sid];
    }
    if (!m) { log('PROBE', '无法从地址栏识别剧 ID。当前 href=' + location.href + ' | pathname=' + location.pathname + ' | search=' + location.search + ' | title=' + document.title); return; }
    if (!W.__hg2 || !W.__hg2.detail) { log('PROBE', '原版 __hg2.detail 不可用'); return; }
    const t = Date.now();
    log('PROBE', '请求 App 剧集详情 series=' + m[1] + ' ...');
    try {
      const d = JSON.parse(await W.__hg2.detail(m[1]));
      log('PROBE', '成功，用时 ' + (Date.now() - t) + 'ms，共 ' + (d.eps ? d.eps.length : '?') + ' 集，第 6 集=' + (d.eps && d.eps[5] ? d.eps[5].vid : '无'));
    } catch (e) {
      log('ERR', 'PROBE 失败（用时 ' + (Date.now() - t) + 'ms）：' + str(e));
    }
  }

  // ---------- 面板 ----------
  function render() {
    if (badge) badge.textContent = '🩺' + (errCount ? ' ' + errCount : '');
    if (badge) badge.style.background = errCount ? '#c0392b' : 'rgba(30,30,32,.85)';
    if (pre && panel && panel.style.display !== 'none') {
      pre.textContent = lines.join('\n');
      pre.scrollTop = pre.scrollHeight;
    }
  }
  function copyAll() {
    const text = lines.join('\n');
    const done = () => log('UI', '已复制 ' + lines.length + ' 行到剪贴板');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, fallback); return; }
    } catch (e) {}
    fallback();
    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { log('UI', '复制失败，请手动选中文字复制'); }
      ta.remove();
    }
  }
  function mkBtn(text, fn) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = text;
    b.style.cssText = 'margin-right:6px;padding:2px 8px;font-size:12px;border:1px solid #666;border-radius:4px;background:#2a2a2e;color:#eee;cursor:pointer;';
    b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
    return b;
  }
  function buildUi() {
    if (document.getElementById('hgx-diag-root')) return;
    const root = document.createElement('div');
    root.id = 'hgx-diag-root';
    root.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:2147483647;font:12px/1.4 monospace;color:#eee;';
    badge = document.createElement('div');
    badge.style.cssText = 'display:inline-block;padding:3px 8px;border-radius:12px;background:rgba(30,30,32,.85);cursor:pointer;user-select:none;border:1px solid #555;';
    badge.textContent = '🩺';
    panel = document.createElement('div');
    panel.style.cssText = 'display:none;width:560px;max-width:92vw;margin-bottom:6px;padding:8px;border-radius:8px;background:rgba(20,20,22,.96);border:1px solid #555;';
    const bar = document.createElement('div');
    bar.style.marginBottom = '6px';
    bar.appendChild(mkBtn('复制全部', copyAll));
    bar.appendChild(mkBtn('测试接口', probe));
    bar.appendChild(mkBtn('清空', () => { lines.length = 0; errCount = 0; envInfo(); }));
    bar.appendChild(mkBtn('关闭', () => { panel.style.display = 'none'; }));
    pre = document.createElement('pre');
    pre.style.cssText = 'margin:0;height:260px;overflow:auto;white-space:pre-wrap;word-break:break-all;user-select:text;font:11px/1.35 monospace;';
    panel.appendChild(bar); panel.appendChild(pre);
    root.appendChild(panel); root.appendChild(badge);
    badge.addEventListener('click', (e) => {
      e.stopPropagation();
      panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
      render();
    });
    (document.body || document.documentElement).appendChild(root);
    render();
  }

  // 记录地址变化（SPA 路由切换不会刷新页面）
  let lastHref = location.href;
  setInterval(() => { if (location.href !== lastHref) { lastHref = location.href; log('URL', '→ ' + lastHref); } }, 300);

  envInfo();
  watchToasts();
  buildUi();
  // 路由切换 / 水合可能移除节点，定时补回
  setInterval(() => { const r = document.getElementById('hgx-diag-root'); if (!r || !r.isConnected) { badge = panel = pre = null; buildUi(); } }, 1500);
})();
