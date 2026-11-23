#!/usr/bin/env node
/**
 * 截图墙生成器（小兰宝 VagiPal · docs/shots/v0.1/*.png）。
 * 启动本地临时静态服务，使用 headless Chrome 捕获 8 张 1280×860 @2x 高清真机渲染截图。
 */
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'docs', 'shots', 'v0.1');
const PORT = 0;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
};

function serve() {
  return new Promise((res) => {
    const server = createServer(async (req, rsp) => {
      const p = decodeURIComponent((req.url || '/').split('?')[0]);
      if (p === '/favicon.ico') { rsp.writeHead(204).end(); return; }
      const file = join(ROOT, normalize(p).replace(/^([/\\])+/, ''));
      if (!file.startsWith(ROOT)) { rsp.writeHead(403).end(); return; }
      try {
        const body = await readFile(file);
        rsp.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(body);
      } catch { rsp.writeHead(404).end('not found'); }
    });
    server.listen(PORT, '127.0.0.1', () => res(server));
  });
}

function findChrome() {
  return [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ].filter(Boolean).find((p) => existsSync(p)) || null;
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const chrome = findChrome();
  if (!chrome) { console.error('找不到 Chrome'); process.exit(2); }
  const require = createRequire('/Users/qinxiaoqiang/.workbuddy/binaries/node/workspace/');
  const puppeteer = require('puppeteer-core');

  await mkdir(OUT_DIR, { recursive: true });
  const server = await serve();
  const actualPort = server.address().port;
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 860, deviceScaleFactor: 2 });
    await page.goto(`http://127.0.0.1:${actualPort}/prototypes/v0.2/index.html`, { waitUntil: 'networkidle0' });
    await wait(300);

    const shot = async (name) => {
      const target = join(OUT_DIR, name);
      await page.screenshot({ path: target, fullPage: false });
      console.log('✓ 截图已保存：docs/shots/v0.1/' + name);
    };

    /* 1. 档案 A 看板 */
    await page.evaluate(() => { window.VAGINAL_APP.state.profileId = 'lin_wanqing'; window.VAGINAL_APP.navigate('dash'); });
    await wait(200);
    await shot('01-dashboard-A.png');

    /* 2. 4 组 8 项 3D 翻转指标卡（翻开 SCC-Ag 卡背面） */
    await page.evaluate(() => {
      window.VAGINAL_APP.navigate('labs/cards');
      document.querySelector('.mcard[data-code="SCC_AG"]')?.click();
    });
    await wait(550);
    await shot('02-labs-cards-A.png');

    /* 3. 档案 B 18个月病情一图秀（独立归一化样条 + 盆底自评仅节点 + 顶部治疗阶段轨道） */
    await page.evaluate(() => {
      window.VAGINAL_APP.state.profileId = 'zhou_sufang';
      window.VAGINAL_APP.state.range = 'all';
      window.VAGINAL_APP.state.sel = ['SCC_AG', 'EQD2_CUM', 'HB', 'PELVIC_NRS'];
      window.VAGINAL_APP.state.toggles = { treatment: true, keypoints: true, changes: true };
      window.VAGINAL_APP.navigate('onechart');
    });
    await wait(650);
    await shot('03-onechart-B.png');

    /* 4. 档案 A 近距离插植放疗与 OAR D2cc 限量对照条 */
    await page.evaluate(() => {
      window.VAGINAL_APP.state.profileId = 'lin_wanqing';
      window.VAGINAL_APP.navigate('treatment/brachy');
    });
    await wait(200);
    await shot('04-treatment-brachy-A.png');

    /* 5. 档案 B 阴道扩张器私密康复日记（18 -> 28 mm） */
    await page.evaluate(() => {
      window.VAGINAL_APP.state.profileId = 'zhou_sufang';
      window.VAGINAL_APP.navigate('rehab/dilation');
    });
    await wait(200);
    await shot('05-rehab-dilation-B.png');

    /* 6. 临床试验四段链路（432 条实测快照） */
    await page.evaluate(() => {
      window.VAGINAL_APP.state.profileId = 'lin_wanqing';
      window.VAGINAL_APP.navigate('clinical/search');
    });
    await wait(200);
    await shot('06-clinical-trials.png');

    /* 7. 复诊一页纸脱敏导出 */
    await page.evaluate(() => {
      window.VAGINAL_APP.navigate('visits/export');
    });
    await wait(200);
    await shot('07-visits-export-A.png');

    /* 8. 整页疾病概要（顶栏 ? 入口） */
    await page.evaluate(() => {
      window.VAGINAL_APP.navigate('dash');
      document.querySelector('[data-primer-open]')?.click();
    });
    await wait(350);
    await shot('08-disease-primer.png');

    console.log('\n✓ 共生成 8 张高清截图 → docs/shots/v0.1/');
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
