# 🍎红果短剧助手

适配 [红果短剧网页版](https://hongguoduanju.com/) 的增强脚本。**原版代码（GreasyFork [612172](https://greasyfork.org/scripts/612172)）保持不变**，所有新功能都以独立附加模块的方式追加在原版代码之后。

## 功能

### 原版功能（未改动）
- 解锁红果网页版锁定剧集，在网页原生 `xgplayer` 中播放（第 6 集及以后走 App 免费源）。
- 清晰度切换、评论/回复/弹幕、滚轮/方向键切集、自动连播、剧集记忆与音量记忆。

### 附加功能
| 编号 | 模块 | 说明 |
| --- | --- | --- |
| 00 | `addons/00-diagnostics.js` | 左下角 🩺 诊断面板（只读观察）：显示运行环境、原版脚本的报错/提示、点击选集后的接管状态与弹窗；可一键复制、测试 App 接口 |
| 01 | `addons/01-remove-lock-icons.js` | 隐藏每一集选集按钮左上角的锁图标（标准选集、摘要缩略图、新版/推荐流栅格、详情页分集格、移动端布局） |
| 02 | `addons/02-recommend-feed.js` | 推荐页（`/`、`/home`、`?feed_view=inner&feed_series_id=...`）与详情页第 6 集及以后：拦截「下载 App 看全集 / 免费试看已结束」弹窗，通过原版剧集记忆跳转到 `/player/{sid}?from=recommend&feed_series_id=...` 恢复 App 源播放；兼容旧版 404 地址 |
| 03 | `addons/03-smooth-playback.js` | 高倍速（≥1.5x）自动从 1080P 切到 720P 避免软件 HEVC 解码卡顿，倍速回到 1x 后恢复原画质；可用 `window.__hgSmooth.setEnabled(false)` 关闭 |
| 04 | `addons/04-account-sync.js` | 账号级「追剧/收藏」与「喜欢/爱心」与红果 App 双向同步：读取 `GM_cookie` 登录态，复用原版签名算法调用 App 接口，拦截网页下载弹窗并同步状态；右下角 🔄 徽标显示同步状态，点击可手动同步 |
| 05 | `addons/05-webcodecs-hevc.js` | WebCodecs 硬件 HEVC 解码（方案A）：替换上游 Worker 的解码后端，支持真 1080P + 高倍速；需要 Chrome/Windows 支持 HEVC 硬解，不支持时自动无缝回退原版 libde265 软件解码 |

## 仓库内文件结构

```text
scripts/hongguo-helper/
├── upstream/hongguo-helper.612172.user.js   # 原版脚本快照（只读，不要修改）
├── meta.txt                                  # 发布用的 UserScript 元信息
├── addons/                                   # 附加功能，每个文件是独立 IIFE，按文件名顺序拼接
├── hongguo-helper.user.js                    # 构建产物 = meta + 原版正文(逐字) + addons（GreasyFork 同步此文件）
└── README.md
```

修改附加功能后运行 `npm run build` 重新生成产物；`npm run check` 会校验产物是最新的、且原版正文未被改动。

> 账号同步（04）需要支持 `GM_cookie` 的脚本管理器（Tampermonkey / ScriptCat），且必须先在同一浏览器登录 `hongguoduanju.com`。写入是否成功还取决于红果账号与 App 设备风控策略；右下角徽标和提示条会显示同步结果。

## 开源协议

GPL-3.0-or-later
