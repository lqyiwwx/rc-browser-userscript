# rc-browser-userscript

个人油猴脚本（Userscript）集合仓库，按「**一脚本一目录**」的规范组织，方便直接通过 GitHub Raw URL 导入或配置 **GreasyFork 自动同步（Webhook / URL 同步）**。

## 目录结构与文件放置规则

```text
rc-browser-userscript/
├── README.md                              # 仓库总览与脚本索引
├── LICENSE                                # GPL-3.0 开源协议
├── package.json                           # 校验脚本配置
├── .gitignore
├── .editorconfig
├── tools/
│   └── check-scripts.mjs                  # 校验所有脚本语法与 UserScript 元信息
└── scripts/                               # 所有用户脚本统一放在 scripts/ 下
    └── <script-slug>/                     # 每个脚本独占一个 kebab-case 目录
        ├── <script-slug>.user.js          # 主脚本文件（必须与目录同名且以 .user.js 结尾）
        ├── README.md                      # 脚本说明文档（直接同步到 GreasyFork 脚本详情页）
        └── assets/                        # （可选）截图或静态资源
```

### 放置与命名规范

1. **脚本目录**：每个独立脚本必须在 `scripts/` 下建立独立目录，使用小写英文与连字符（`kebab-case`），例如 `scripts/hongguo-helper/`。
2. **脚本文件**：主文件命名必须为 `<script-slug>.user.js`（例如 `scripts/hongguo-helper/hongguo-helper.user.js`），以便油猴管理器和 GreasyFork 识别。
3. **说明文档**：同目录下放置 `README.md`，用于 GreasyFork 的「附加信息 / 说明」同步。
4. **元信息规范（GreasyFork 兼容）**：
   - 必须包含 `@name`、`@namespace`、`@version`、`@description`、`@license`、`@match`。
   - 源代码中**不要**硬编码他人的 `@downloadURL` / `@updateURL`；提交到 GreasyFork 时由 GreasyFork 自动生成或绑定当前脚本 ID 的更新地址。
   - 若脚本需要额外权限（如 `GM_xmlhttpRequest`、`GM_cookie`），需明确列出 `@grant` 和 `@connect` 域名，并在 `README.md` 中说明用途（GreasyFork 审核要求）。
5. **本地校验**：新增或修改脚本后，运行 `npm run check`（即 `node tools/check-scripts.mjs`）校验所有脚本的 JS 语法和 `==UserScript==` 头字段。

## 发布到 GreasyFork 指南

1. 仓库地址：`https://github.com/lqyiwwx/rc-browser-userscript`
2. 登录 [GreasyFork](https://greasyfork.org/) → 点击 **发布你编写的脚本** → **从 URL 导入**（或创建后在 **管理 → 同步** 中绑定）：
   - **脚本同步地址**：
     `https://raw.githubusercontent.com/lqyiwwx/rc-browser-userscript/main/scripts/hongguo-helper/hongguo-helper.user.js`
   - **附加信息（Markdown）同步地址**：
     `https://raw.githubusercontent.com/lqyiwwx/rc-browser-userscript/main/scripts/hongguo-helper/README.md`
3. 建议在 GitHub 仓库的 `Settings → Webhooks` 中添加 GreasyFork 提供的 Webhook，后续每次 `git push` 即可自动触发 GreasyFork 更新。

## 脚本列表

| 脚本名称 | 目录 | 目标站点 | 协议 | 说明 |
| --- | --- | --- | --- | --- |
| 🍎红果短剧助手 | [`scripts/hongguo-helper/`](./scripts/hongguo-helper/) | `hongguoduanju.com` | GPL-3.0-or-later | 解锁全集播放、移除每集左上角锁图标、账号云端同步追剧与点赞 |
