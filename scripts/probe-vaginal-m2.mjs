#!/usr/bin/env node
/**
 * 小兰宝 VagiPal · 阴道癌工作台全量真机/原型浏览器探针（M2/M3/M5 共用）。
 *
 * 覆盖：
 *  1. 全部 23 条叶子路由 × A/B 档案（林婉清 / 周素芳）零控制台报错、非空渲染；
 *  2. 4 组 8 项 194px 定高 3D 翻转指标卡 + 点击翻转状态；
 *  3. 病情一图秀核心契约：
 *     - 数值曲线独立归一化 + smoothPath 绘制；
 *     - PELVIC_NRS 盆底自评只画节点不连线（0 条 path[data-series="PELVIC_NRS"]）；
 *     - 档案 A 的 DIL_DIAMETER 单点记录只画节点不连线；
 *     - 开关顶部「治疗节点」轨道前后，数据曲线 path[d] 先证非空再比字节完全不变；
 *  4. 私密三出口隔离：林婉清私密感受「很怕耽误总时间超过8周」在看板、复诊一页纸导出预览、AI 草稿预览三处全部 0 泄露；
 *  5. 临床试验四段链路（432 条实测快照口径、筛选、收藏 saved_trial）；
 *  6. 新建真实患者档案（is_demo=0）交互闭环；
 *  7. --self-test 注入缺陷必须报红。
 *
 * 用法：
 *   node scripts/probe-vaginal-m2.mjs --url http://127.0.0.1:8125/prototypes/v0.2/index.html
 *   node scripts/probe-vaginal-m2.mjs --self-test
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const argOf = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const SELF_TEST = args.includes('--self-test');
const PORT = Number(argOf('--port') || 0);

const LEAF_ROUTES = [
  'dash',
  'labs/cards',
  'labs/manage',
  'onechart',
  'treatment/pathology',
  'treatment/ebrt',
  'treatment/brachy',
  'treatment/chemo',
  'rehab/dilation',
  'rehab/toxicity',
  'rehab/feelings',
  'clinical/search',
  'clinical/saved',
  'reports/list',
  'reports/labs-table',
  'reports/mineru',
  'visits/prep',
  'visits/hospitals',
  'visits/export',
  'settings/storage',
  'settings/display',
  'settings/privacy',
  'settings/trials',
];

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

const results = [];
const check = (id, name, ok, detail = '') => {
  results.push({ id, name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}  ${name}${detail ? '  — ' + detail : ''}`);
};

async function main() {
  const chrome = findChrome();
  if (!chrome) { console.error('找不到 Chrome'); process.exit(2); }
  const require = createRequire('/Users/qinxiaoqiang/.workbuddy/binaries/node/workspace/');
  const puppeteer = require('puppeteer-core');

  const explicitUrl = argOf('--url');
  const server = explicitUrl ? null : await serve();
  const actualPort = server ? server.address().port : PORT;
  const baseUrl = explicitUrl || `http://127.0.0.1:${actualPort}/prototypes/v0.2/index.html`;

  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.setViewport({ width: 1280, height: 860 });
    await page.goto(baseUrl, { waitUntil: 'networkidle0' });

    const brand = await page.evaluate(() => ({
      mark: document.querySelector('#brand-mark')?.textContent?.trim(),
      title: document.title,
    }));
    check('B1', '品牌标识单字「兰」与小兰宝标题', brand.mark === '兰' && /小兰宝/.test(brand.title), `${brand.mark} | ${brand.title}`);

    /* 全量 23 条叶子路由 × A 档案（林婉清）渲染 */
    let okA = 0;
    for (const r of LEAF_ROUTES) {
      const len = await page.evaluate((rt) => {
        window.VAGINAL_APP.navigate(rt);
        return (document.querySelector('#main')?.textContent || '').trim().length;
      }, r);
      if (len > 40) okA++;
    }
    check('R1', `档案 A（林婉清）全部 ${LEAF_ROUTES.length} 条叶子路由非空渲染`, okA === LEAF_ROUTES.length, `${okA}/${LEAF_ROUTES.length}`);

    /* 4 组 8 项 3D 翻转指标卡 */
    await page.evaluate(() => window.VAGINAL_APP.navigate('labs/cards'));
    const cardStats = await page.evaluate(() => {
      const groups = document.querySelectorAll('.metric-group').length;
      const cards = document.querySelectorAll('.mcard');
      const h0 = cards[0] ? Math.round(cards[0].getBoundingClientRect().height) : 0;
      cards[0]?.click();
      const pressed = cards[0]?.getAttribute('aria-pressed');
      return { groups, count: cards.length, h0, pressed };
    });
    check('L1', '4 组 8 项 194px 定高 3D 翻转指标卡', cardStats.groups === 4 && cardStats.count === 8 && cardStats.h0 === 194 && cardStats.pressed === 'true', JSON.stringify(cardStats));

    /* 病情一图秀：独立归一化样条曲线与分层治疗节点规则 */
    await page.evaluate(() => {
      window.VAGINAL_APP.state.profileId = 'lin_wanqing';
      window.VAGINAL_APP.state.range = 'all';
      window.VAGINAL_APP.state.sel = ['SCC_AG', 'EQD2_CUM', 'DIL_DIAMETER', 'PELVIC_NRS'];
      window.VAGINAL_APP.state.toggles.treatment = true;
      window.VAGINAL_APP.navigate('onechart');
    });
    if (SELF_TEST) {
      /* 故意破坏曲线以验证探针能抓到缺陷 */
      await page.evaluate(() => {
        const p = document.querySelector('path[data-series="SCC_AG"]');
        if (p) p.setAttribute('d', '');
      });
    }
    const ocA = await page.evaluate(() => {
      const sccPath = document.querySelector('path[data-series="SCC_AG"]')?.getAttribute('d') || '';
      const eqdPath = document.querySelector('path[data-series="EQD2_CUM"]')?.getAttribute('d') || '';
      const dilPath = document.querySelector('path[data-series="DIL_DIAMETER"]');
      const dilDots = document.querySelectorAll('circle[data-code="DIL_DIAMETER"]').length;
      const nrsPath = document.querySelector('path[data-series="PELVIC_NRS"]');
      const nrsDots = document.querySelectorAll('circle[data-code="PELVIC_NRS"]').length;
      const txBands = document.querySelectorAll('.tx-band, .tx-event').length;
      return { sccPath, eqdPath, hasDilPath: !!dilPath, dilDots, hasNrsPath: !!nrsPath, nrsDots, txBands };
    });
    check('C1', '一图秀数值曲线非空且含平滑三次样条 C 指令', ocA.sccPath.length > 0 && ocA.sccPath.includes('C ') && ocA.eqdPath.length > 0, `sccLen=${ocA.sccPath.length}`);
    check('C2', '自评指标 PELVIC_NRS 只画节点不连线', !ocA.hasNrsPath && ocA.nrsDots === 4, `dots=${ocA.nrsDots}`);
    check('C3', '单点指标 DIL_DIAMETER（档案A）只画节点不连线', !ocA.hasDilPath && ocA.dilDots === 1, `dots=${ocA.dilDots}`);
    check('C4', '顶部独立治疗阶段轨道渲染（色带 + 插植菱形节点）', ocA.txBands >= 3, `txElements=${ocA.txBands}`);

    /* 开关治疗节点前后，数据曲线 path[d] 非空且字节完全不变 */
    const beforeD = ocA.sccPath;
    await page.evaluate(() => document.querySelector('[data-toggle="treatment"]')?.click());
    const afterD = await page.evaluate(() => document.querySelector('path[data-series="SCC_AG"]')?.getAttribute('d') || '');
    const nonEmptyGuard = beforeD.length > 0 && afterD.length > 0;
    check('C5', '关闭「治疗节点」轨道后数据曲线 path[d] 非空且完全不变', nonEmptyGuard && beforeD === afterD, `len=${beforeD.length}`);

    /* 私密三出口隔离（林婉清私密感受 & 扩张器细节） */
    const secretNeedle = '很怕耽误总时间超过8周';
    const privCheck = await page.evaluate((needle) => {
      window.VAGINAL_APP.navigate('dash');
      const dashHas = (document.querySelector('#main')?.textContent || '').includes(needle);
      window.VAGINAL_APP.navigate('visits/export');
      const exportHas = (document.querySelector('#export-preview')?.textContent || '').includes(needle);
      const aiText = window.VAGINAL_APP.buildAgentContextText(window.DEMO_DATA.profiles[0]);
      const aiHas = aiText.includes(needle);
      window.VAGINAL_APP.navigate('rehab/feelings');
      const rehabHas = (document.querySelector('#main')?.textContent || '').includes(needle);
      return { dashHas, exportHas, aiHas, rehabHas };
    }, secretNeedle);
    check('P1', '私密感受三出口零泄露（看板/导出/AI 均为 false，隐私区可见为 true）',
      !privCheck.dashHas && !privCheck.exportHas && !privCheck.aiHas && privCheck.rehabHas, JSON.stringify(privCheck));

    /* 切换到档案 B（周素芳）并验证全部 23 条路由与 8 点 SCC-Ag / 6 点扩张轨迹 */
    await page.evaluate(() => {
      window.VAGINAL_APP.state.profileId = 'zhou_sufang';
      window.VAGINAL_APP.render();
    });
    let okB = 0;
    for (const r of LEAF_ROUTES) {
      const len = await page.evaluate((rt) => {
        window.VAGINAL_APP.navigate(rt);
        return (document.querySelector('#main')?.textContent || '').trim().length;
      }, r);
      if (len > 40) okB++;
    }
    check('R2', `档案 B（周素芳）全部 ${LEAF_ROUTES.length} 条叶子路由非空渲染`, okB === LEAF_ROUTES.length, `${okB}/${LEAF_ROUTES.length}`);

    await page.evaluate(() => {
      window.VAGINAL_APP.state.range = 'all';
      window.VAGINAL_APP.state.sel = ['SCC_AG', 'DIL_DIAMETER', 'PELVIC_NRS'];
      window.VAGINAL_APP.navigate('onechart');
    });
    const ocB = await page.evaluate(() => ({
      sccDots: document.querySelectorAll('circle[data-code="SCC_AG"]').length,
      dilDots: document.querySelectorAll('circle[data-code="DIL_DIAMETER"]').length,
      nrsDots: document.querySelectorAll('circle[data-code="PELVIC_NRS"]').length,
      hasNrsPath: !!document.querySelector('path[data-series="PELVIC_NRS"]'),
      hasDilPct: [...document.querySelectorAll('.delta-tag')].some((el) => /%/.test(el.textContent) && el.getAttribute('fill') === '#8f5d9d'),
    }));
    check('C6', '档案 B 18 个月曲线：8点SCC-Ag + 6点扩张mm不标% + 5点自评不连线',
      ocB.sccDots === 8 && ocB.dilDots === 6 && ocB.nrsDots === 5 && !ocB.hasNrsPath && !ocB.hasDilPct, JSON.stringify(ocB));

    /* 临床试验四段链路 */
    await page.evaluate(() => window.VAGINAL_APP.navigate('clinical/search'));
    const trialRes = await page.evaluate(() => {
      const txt = document.querySelector('#main')?.textContent || '';
      return {
        has432: txt.includes('432'),
        hasChinaTrial: txt.includes('NCT06292689'),
        hasSaveBtn: document.querySelectorAll('[data-action="save-trial"]').length > 0,
      };
    });
    check('T1', '临床试验接入 432 条快照、中国中心 NCT06292689 与收藏入口',
      trialRes.has432 && trialRes.hasChinaTrial && trialRes.hasSaveBtn, JSON.stringify(trialRes));

    /* 新建真实档案（兼容同步演示态与异步真实 SQLite POST 产物态） */
    await page.evaluate(() => {
      document.querySelector('[data-action="create-subject"]')?.click();
      const form = document.querySelector('#form-create-subject');
      if (!form) return;
      form.querySelector('input[name="name"]').value = '测试真实档案';
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await new Promise((r) => setTimeout(r, 250));
    const created = await page.evaluate(() => {
      const cur = window.DEMO_DATA.profiles.find((p) => p.id === window.VAGINAL_APP.state.profileId);
      return { ok: !!cur && cur.name === '测试真实档案' && cur.isDemo === false };
    });
    check('S1', '支持新建真实患者档案（isDemo=false）并自动切换', created.ok);

    check('E1', '全流程零控制台报错与未捕获异常', errors.length === 0, errors.slice(0, 3).join('; '));

    const failed = results.filter((r) => !r.ok);
    if (SELF_TEST) {
      const caught = failed.some((r) => r.id === 'C1' || r.id === 'C5');
      console.log(`\n${caught ? 'PASS' : 'FAIL'}  --self-test 缺陷注入拦截：${caught ? '成功拦截 C1/C5' : '未能拦截'}`);
      process.exit(caught ? 0 : 1);
    }
    console.log(`\n${failed.length ? 'FAIL' : 'PASS'}  probe-vaginal-m2 ${results.length - failed.length}/${results.length}`);
    process.exit(failed.length ? 1 : 0);
  } finally {
    await browser.close();
    if (server) server.close();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
