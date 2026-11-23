#!/usr/bin/env node
/**
 * ui-parity 闸门：public/ 与 prototypes/v0.2 的移植一致性。
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FILES, expected, OUT } from './migrate-public.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const BYTE_COPY = FILES.filter((f) => f !== 'index.html' && f !== 'app.js' && existsSync(join(ROOT, 'prototypes/v0.2', f)));
const problems = [];

for (const f of BYTE_COPY) {
  const proto = readFileSync(join(ROOT, 'prototypes/v0.2', f));
  let pub = null;
  try { pub = readFileSync(join(OUT, f)); } catch { problems.push(`public/${f} 缺失`); continue; }
  if (!proto.equals(pub)) problems.push(`public/${f} 与原型逐字节不一致`);
}
for (const f of FILES) {
  let pub = '';
  try { pub = readFileSync(join(OUT, f), 'utf8'); } catch { problems.push(`public/${f} 缺失`); continue; }
  if (pub !== expected(f)) problems.push(`public/${f} 与定点移植产物不一致（白名单之外被改动）`);
}

if (problems.length) {
  console.error('✗ ui-parity 不一致：\n  ' + problems.join('\n  '));
  process.exit(1);
}
console.log(`✓ ui-parity：public/ ${FILES.length} 件与 prototypes/v0.2 定点移植一致（${BYTE_COPY.length} 件逐字节、2 件仅白名单替换点）`);
