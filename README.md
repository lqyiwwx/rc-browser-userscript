# rc-browser-userscript

个人油猴脚本（Userscript）集合仓库，按「**一脚本一目录**」组织，方便通过 GitHub Raw URL 导入或配置 **GreasyFork 自动同步（Webhook）**。

## 目录结构与文件放置规则

```text
rc-browser-userscript/
├── README.md
├── LICENSE
├── package.json
├── tools/
│   ├── build.mjs               # 构建「原版 + 附加功能」类脚本；--check 校验原版未被改动
│   └── check-scripts.mjs       # 校验所有脚本语法与 UserScript 元信息
└── scripts/
    └── <script-slug>/          # 每个脚本独占一个 kebab-case 目录
        ├── <script-slug>.user.js   # 发布文件（GreasyFork 同步此文件）
        ├── README.md               # 脚本说明（同步到 GreasyFork 详情页）
        └── （基于他人脚本二次开发时）
            ├── upstream/           # 原版快照，只读
            ├── meta.txt            # 发布用元信息
            └── addons/             # 附加功能模块（独立 IIFE），不改动原版代码
```

### 规则

1. 脚本目录：`scripts/<kebab-case-slug>/`；主文件必须是 `<slug>.user.js`。
2. 基于他人脚本二次开发时：原版放 `upstream/` 不改动，新功能写在 `addons/`，用 `npm run build` 生成发布文件。
3. 元信息必须包含 `@name`、`@namespace`、`@version`、`@description`、`@license`、`@match`；不要硬编码他人的 `@downloadURL` / `@updateURL`。
4. 需要额外权限（`GM_xmlhttpRequest` 等）要列出 `@grant` / `@connect`，并在脚本 `README.md` 中说明用途。
5. 提交前运行 `npm run check`。

## 发布到 GreasyFork

- 脚本同步地址：`https://raw.githubusercontent.com/lqyiwwx/rc-browser-userscript/main/scripts/hongguo-helper/hongguo-helper.user.js`
- 附加信息同步地址：`https://raw.githubusercontent.com/lqyiwwx/rc-browser-userscript/main/scripts/hongguo-helper/README.md`
- 在 GitHub 仓库 `Settings → Webhooks` 配置 GreasyFork 提供的 Webhook（Content type 选 `application/json`，Secret 与 GreasyFork 页面一致），之后每次 `git push` 自动同步。

## 脚本列表

| 脚本 | 目录 | 站点 | 协议 | 说明 |
| --- | --- | --- | --- | --- |
| 🍎红果短剧助手 | [`scripts/hongguo-helper/`](./scripts/hongguo-helper/) | `hongguoduanju.com` | GPL-3.0-or-later | 原版(612172)解锁播放 + 附加：移除选集锁图标 |
