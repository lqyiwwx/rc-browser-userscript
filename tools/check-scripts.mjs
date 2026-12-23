import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const rootDir = path.resolve(import.meta.dirname, '..');
const scriptsDir = path.join(rootDir, 'scripts');

if (!fs.existsSync(scriptsDir)) {
  console.error('Missing scripts/ directory');
  process.exit(1);
}

const entries = fs.readdirSync(scriptsDir, { withFileTypes: true }).filter((d) => d.isDirectory());
if (!entries.length) {
  console.error('No script directories found under scripts/');
  process.exit(1);
}

const requiredMeta = ['name', 'namespace', 'version', 'description', 'license', 'match'];
let failed = false;

for (const dir of entries) {
  const slug = dir.name;
  const scriptPath = path.join(scriptsDir, slug, `${slug}.user.js`);
  const readmePath = path.join(scriptsDir, slug, 'README.md');

  if (!fs.existsSync(scriptPath)) {
    console.error(`[FAIL] ${slug}: missing ${slug}.user.js`);
    failed = true;
    continue;
  }
  if (!fs.existsSync(readmePath)) {
    console.warn(`[WARN] ${slug}: missing README.md (recommended for GreasyFork sync)`);
  }

  const content = fs.readFileSync(scriptPath, 'utf8');
  const headerMatch = content.match(/\/\/ ==UserScript==([\s\S]*?)\/\/ ==\/UserScript==/);
  if (!headerMatch) {
    console.error(`[FAIL] ${slug}: missing ==UserScript== metadata block`);
    failed = true;
    continue;
  }

  const metaKeys = new Set();
  for (const line of headerMatch[1].split(/\r?\n/)) {
    const m = line.match(/^\/\/\s+@(\S+)\s+(.+)$/);
    if (m) metaKeys.add(m[1]);
  }

  for (const req of requiredMeta) {
    if (!metaKeys.has(req)) {
      console.error(`[FAIL] ${slug}: missing @${req} in metadata block`);
      failed = true;
    }
  }

  try {
    execFileSync(process.execPath, ['--check', scriptPath], { stdio: 'pipe' });
    console.log(`[OK] ${slug}/${slug}.user.js`);
  } catch (err) {
    console.error(`[FAIL] ${slug}: syntax error\n${err.stderr?.toString() || err.message}`);
    failed = true;
  }
}

if (failed) process.exit(1);
