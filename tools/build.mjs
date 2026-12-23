// 构建 scripts/<slug>/<slug>.user.js
//   = meta.txt（UserScript 元信息）
//   + upstream/*.user.js 的脚本正文（原版，逐字节原样保留）
//   + addons/*.js（附加功能，按文件名排序，每个都是独立的 IIFE）
// 用法：node tools/build.mjs          生成
//       node tools/build.mjs --check  仅校验产物是最新的，且原版正文未被改动
import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');
const scriptsDir = path.join(rootDir, 'scripts');
const checkOnly = process.argv.includes('--check');
const END_MARK = '// ==/UserScript==';
let failed = false;

for (const d of fs.readdirSync(scriptsDir, { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  const slug = d.name;
  const dir = path.join(scriptsDir, slug);
  const metaPath = path.join(dir, 'meta.txt');
  const upDir = path.join(dir, 'upstream');
  if (!fs.existsSync(metaPath) || !fs.existsSync(upDir)) continue; // 非“原版 + 附加”结构的脚本跳过

  const upFile = fs.readdirSync(upDir).find((f) => f.endsWith('.user.js'));
  if (!upFile) { console.error(`[FAIL] ${slug}: upstream/ 下没有 .user.js`); failed = true; continue; }
  const upstream = fs.readFileSync(path.join(upDir, upFile), 'utf8');
  const at = upstream.indexOf(END_MARK);
  if (at < 0) { console.error(`[FAIL] ${slug}: upstream 缺少 ${END_MARK}`); failed = true; continue; }
  const bodyStart = upstream.indexOf('\n', at) + 1;
  const body = upstream.slice(bodyStart); // 原版正文，原样

  const meta = fs.readFileSync(metaPath, 'utf8').replace(/\r\n/g, '\n').replace(/\n*$/, '\n');
  const addonDir = path.join(dir, 'addons');
  const addons = fs.existsSync(addonDir)
    ? fs.readdirSync(addonDir).filter((f) => f.endsWith('.js')).sort()
    : [];

  let out = meta + body.replace(/\n*$/, '\n');
  out += '\n// ============================================================\n';
  out += '// 以上为 GreasyFork 612172 原版代码（未改动）。以下为附加功能。\n';
  out += '// ============================================================\n';
  for (const f of addons) {
    out += `\n// ---- addon: ${f} ----\n` + fs.readFileSync(path.join(addonDir, f), 'utf8').replace(/\r\n/g, '\n').replace(/\n*$/, '\n');
  }

  const target = path.join(dir, `${slug}.user.js`);
  // 校验：产物里必须逐字包含原版正文
  if (!out.includes(body.replace(/\n*$/, '\n'))) { console.error(`[FAIL] ${slug}: 原版正文未被原样保留`); failed = true; continue; }

  if (checkOnly) {
    const cur = fs.existsSync(target) ? fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n') : '';
    if (cur !== out) { console.error(`[FAIL] ${slug}: ${slug}.user.js 不是最新构建产物，请运行 node tools/build.mjs`); failed = true; }
    else console.log(`[OK] ${slug}: build up-to-date, upstream body preserved, ${addons.length} addon(s)`);
  } else {
    fs.writeFileSync(target, out, 'utf8');
    console.log(`[BUILT] ${slug}/${slug}.user.js  (${addons.length} addon(s))`);
  }
}
if (failed) process.exit(1);
