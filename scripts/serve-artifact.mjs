#!/usr/bin/env node
/**
 * 将装机副本（或解压后的 tgz 包目录）的 UI + API 挂到本地端口，供真浏览器验收。
 * 用法：node scripts/serve-artifact.mjs [--port 5188] [--root /tmp/vaginal-artifact] [包目录]
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdtempSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { homedir, tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const PROJECT = resolve(HERE, '..');
const argv = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : dflt;
};
const positional = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) { i++; continue; }
  positional.push(argv[i]);
}

const pkg = JSON.parse(await readFile(join(PROJECT, 'package.json'), 'utf8'));
const profileNodeModules = join(
  homedir(),
  'Library/Application Support/dsh-desktop/harness/profiles/web/node_modules',
);
const installed = join(profileNodeModules, pkg.name);
const pkgDir = resolve(positional[0] || (existsSync(installed) ? installed : PROJECT));

if (!existsSync(join(pkgDir, 'dsh/workbench.js'))) {
  console.error(`✗ ${pkgDir} 里没有 dsh/workbench.js`);
  process.exit(1);
}

const port = Number(opt('port', 5188));
const root = opt('root', mkdtempSync(join(tmpdir(), 'vaginal-artifact-')));

const { Workbench } = await import(pathToFileURL(join(pkgDir, 'dsh/workbench.js')).href);
const { createHandler } = await import(pathToFileURL(join(pkgDir, 'dsh/server.js')).href);
const { API_PREFIX } = await import(pathToFileURL(join(pkgDir, 'lib/identity.js')).href);
const { version, displayVersion, build: buildDate } = await import(pathToFileURL(join(pkgDir, 'lib/version.js')).href);

const wb = new Workbench({ root });
wb.open();

const apiBase = `/api/${API_PREFIX}`;
const services = {
  version,
  displayVersion,
  buildDate,
  capabilities: ['bootstrap', 'health', 'data-root', 'subjects', 'records', 'trials', 'mineru'],
  bootstrap: (exit) => wb.bootstrap(exit),
  trialMatch: (keyword, opts) => wb.trialMatch(keyword, opts),
  dataRoot: () => wb.dataRoot,
  setDataRoot: (dir) => wb.setDataRoot(dir),
  mineruStatus: () => wb.mineruStatus(),
  saveMineruToken: (input) => wb.saveMineruToken(input),
  mineruImport: (input) => wb.mineruImport(input),
  mineruExtractLocal: (input) => wb.mineruExtractLocal(input),
  mineruCloudExtract: (input) => wb.mineruCloudExtract(input),
  mineruVerify: (input) => wb.mineruVerify(input),
  saveHospital: (input) => wb.saveHospital(input),
  listSubjects: () => wb.listSubjects(),
  createSubject: (input) => wb.createSubject(input),
  deleteSubject: (key) => wb.deleteSubject(key),
  addRecord: (input) => wb.addRecord(input),
};
const handler = createHandler({ apiBase, publicDir: join(pkgDir, 'public'), services });

const server = createServer((req, res) => {
  Promise.resolve(handler(req, res)).catch((err) => {
    res.writeHead(500, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'handler_threw', message: String(err?.message) }));
  });
});

process.on('SIGINT', () => { wb.close(); server.close(() => process.exit(0)); });
process.on('SIGTERM', () => { wb.close(); server.close(() => process.exit(0)); });

server.listen(port, '127.0.0.1', () => {
  console.log(`产物服务：http://127.0.0.1:${port}/${API_PREFIX}/`);
  console.log(`包目录：${pkgDir}`);
  console.log(`数据根：${root}`);
});
