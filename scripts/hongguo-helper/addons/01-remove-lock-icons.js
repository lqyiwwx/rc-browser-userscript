// 附加功能 01：移除每一集选集按钮左上角的锁图标。
// 纯 CSS 注入，不读取、不修改原版脚本的任何变量与函数；原版的点击接管逻辑（FREE_LIMIT）不受影响。
(function () {
  'use strict';

  const STYLE_ID = 'hgx-remove-lock-icons';
  const CSS = [
    // 标准 / 摘要缩略图选集（pc-episode-*）
    'button[class*="pc-episode"] [class*="pc-lock"]',
    'button[class*="pc-episode"] [class*="pc-episodeLock"]',
    'button[class*="pc-episode"] [class*="pc-episodeSummaryLock"]',
    'button[class*="pc-episode"] img[alt="已锁定"]',
    'button[class*="pc-episode"] img[src*="lock."]',
    // 新版 / 推荐流选集栅格（按钮本身不带 pc-episode 类名）
    '[class*="pc-episodes-"] [class*="pc-lock"]',
    '[class*="pc-episodes-"] [class*="pc-episodeLock"]',
    '[class*="pc-episodes-"] img[alt="已锁定"]',
    '[class*="pc-episodeLock"]',
    '[class*="pc-episodeSummaryLock"]',
    // 详情页分集格
    'div[class*="pc-episode-cell"] img[alt="已锁定"]',
    'div[class*="pc-episode-cell"] [class*="pc-lock"]',
    // 窄屏 / 移动端布局
    '[class*="m-episode"] [class*="m-lock-"]',
    '[class*="m-episode"] img[alt="已锁定"]',
    '[class*="m-lock-container"]',
    // 推荐页 / 详情页内嵌选集目录的锁定角标
    'button.episode-locked [class*="lock"]',
    '.pc-recommend-episodes [class*="lock"]',
    '.watch-episodes [class*="lock"]',
    '.episode-grid [class*="lock"]',
    '[class*="episode-cell"] [class*="lock"]',
    '[class*="episode-cell"] svg[aria-hidden="true"]',
  ].join(',\n') + ' { display: none !important; }';

  function ensureStyle() {
    const old = document.getElementById(STYLE_ID);
    if (old && old.isConnected) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  }

  ensureStyle();
  // 框架水合 / 路由切换可能清掉 <head> 中的样式，定时保活
  setInterval(ensureStyle, 1000);
})();
