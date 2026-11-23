#!/usr/bin/env node
/**
 * check-derivative-leftovers.mjs — 跨病种/底本残留强特征词门禁（小兰宝 VagiPal 阴道癌工作台版）。
 *
 * 覆盖全部家族前序与并列病种底本：
 * MH/HeatPal、NK/NeuroPal、LSCD/LimbalPal、FHL/PhagoPal、TIO/PhosPal/TioPal、
 * VWD/VwdPal、CerviPal、PinkyPal、VulvaPal、FibroPal、GranPal、UroPal、EndoPal、
 * RenalPal、StarPal、HepPal、MolePal、MyeloPal、AnalPal 等。
 *
 * 用法：
 *   node scripts/check-derivative-leftovers.mjs [项目目录]
 *   node scripts/check-derivative-leftovers.mjs --self-test
 */
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const LEFTOVER_PATTERNS = [
  [/\bHeatPal\b/, 'MH 工作台品牌名'],
  [/小温宝/, 'MH 工作台品牌名（中文）'],
  [/mh-workbench/, 'MH 工作台仓库名'],
  [/恶性高热|丹曲林|咬肌痉挛/, 'MH 病种特征词'],
  [/\bNeuroPal\b/, 'NK 工作台品牌名'],
  [/小经宝/, 'NK 工作台品牌名（中文）'],
  [/nk-workbench/, 'NK 工作台仓库名'],
  [/神经营养性角膜炎/, 'NK 病种特征词'],
  [/\bLimbalPal\b/, 'LSCD 工作台品牌名'],
  [/小膜宝/, 'LSCD 工作台品牌名（中文）'],
  [/lscd-workbench/, 'LSCD 工作台仓库名'],
  [/\bLSCD\b/, 'LSCD 缩写'],
  [/角膜缘干细胞|角膜缘|眼表/, '眼科底本病种词'],
  [/\bPhagoPal\b/, 'FHL 工作台品牌名'],
  [/小噬宝/, 'FHL 工作台品牌名（中文）'],
  [/fhl-workbench/, 'FHL 工作台仓库名'],
  [/\bFHL\b/, 'FHL 缩写'],
  [/噬血细胞综合征|噬血|骨髓噬血活检|血清铁蛋白/, 'FHL 特征词'],
  [/\bPhosPal\b|\bTioPal\b/, 'TIO 工作台品牌名'],
  [/小磷宝/, 'TIO 工作台品牌名（中文）'],
  [/tio-workbench/, 'TIO 工作台仓库名'],
  [/\bTIO\b/, 'TIO 缩写'],
  [/\bVwdPal\b/, 'VWD 工作台品牌名'],
  [/小凝宝/, 'VWD 工作台品牌名（中文）'],
  [/vwd-workbench/, 'VWD 工作台仓库名'],
  [/\bVWD\b/, 'VWD 缩写'],
  [/血管性血友病/, 'VWD 特征词'],
  [/\bPinkyPal\b/, '乳腺癌工作台品牌名'],
  [/小粉宝/, '乳腺癌工作台品牌名（中文）'],
  [/breast-cancer-workbench/, '乳腺癌工作台仓库名'],
  [/\bVulvaPal\b/, '外阴癌工作台品牌名'],
  [/小槿宝/, '外阴癌工作台品牌名（中文）'],
  [/vulvar-cancer-workbench/, '外阴癌工作台仓库名'],
  [/\bCerviPal\b/, '宫颈工作台品牌名'],
  [/小莲宝/, '宫颈工作台品牌名（中文）'],
  [/cervical-workbench/, '宫颈工作台仓库名'],
  [/\bcervical\b/i, '宫颈病种词（英文）'],
  [/宫颈癌|宫颈/, '宫颈病种词（中文）'],
  [/\bFibroPal\b/, '神经纤维瘤工作台品牌名'],
  [/小纤宝/, '神经纤维瘤工作台品牌名（中文）'],
  [/\bGranPal\b/, '慢粒工作台品牌名'],
  [/小粒宝/, '慢粒工作台品牌名（中文）'],
  [/\bUroPal\b/, '膀胱工作台品牌名'],
  [/小泉宝/, '膀胱工作台品牌名（中文）'],
  [/\bEndoPal\b/, '子宫内膜工作台品牌名'],
  [/小内宝/, '子宫内膜工作台品牌名（中文）'],
  [/\bRenalPal\b/, '肾工作台品牌名'],
  [/小肾宝/, '肾工作台品牌名（中文）'],
  [/\bStarPal\b/, '胶质母细胞瘤工作台品牌名'],
  [/小星宝/, '胶质母细胞瘤工作台品牌名（中文）'],
  [/\bHepPal\b/, '肝癌工作台品牌名'],
  [/小甘宝/, '肝癌工作台品牌名（中文）'],
  [/\bMolePal\b/, '黑色素瘤工作台品牌名'],
  [/小痣宝/, '黑色素瘤工作台品牌名（中文）'],
  [/\bMyeloPal\b/, '骨髓瘤工作台品牌名'],
  [/小浆宝/, '骨髓瘤工作台品牌名（中文）'],
  [/\bAnalPal\b/, '肛管癌工作台品牌名'],
  [/小萌宝/, '肛管癌工作台品牌名（中文）'],
];

const SCAN_DIRS = ['dsh', 'lib', 'public', 'src', 'demo', 'scripts', 'test', 'prototypes'];
const SCAN_ROOT_FILES = ['README.md'];
const EXTS = new Set(['.js', '.mjs', '.cjs', '.ts', '.html', '.css', '.md', '.json', '.sql']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'release', 'docs/screenshots', 'docs/shots']);

function walk(dir, out = []) {
  let entries;
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (SKIP_DIRS.has(e.name)) continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (EXTS.has(extname(e.name))) out.push(full);
  }
  return out;
}

export function scanText(text, file = '<inline>') {
  const hits = [];
  const lines = String(text).split('\n');
  lines.forEach((raw, i) => {
    if (/leftover-allow/.test(raw)) return;
    for (const [re, reason] of LEFTOVER_PATTERNS) {
      const m = raw.match(re);
      if (m) hits.push({ file, line: i + 1, text: raw.trim().slice(0, 140), reason, hit: m[0] });
    }
  });
  return hits;
}

export function scanProject(root = process.cwd()) {
  const files = [];
  for (const d of SCAN_DIRS) {
    const p = join(root, d);
    if (existsSync(p) && statSync(p).isDirectory()) files.push(...walk(p));
  }
  for (const f of SCAN_ROOT_FILES) {
    const p = join(root, f);
    if (existsSync(p)) files.push(p);
  }
  const hits = [];
  for (const f of files) {
    if (resolve(f) === fileURLToPath(import.meta.url)) continue;
    let text;
    try { text = readFileSync(f, 'utf8'); } catch { continue; }
    hits.push(...scanText(text, relative(root, f)));
  }
  return { files: files.length, hits };
}

function selfTest() {
  let fail = 0;
  const t = (name, ok) => { if (!ok) { console.error('FAIL self-test: ' + name); fail++; } };

  const dirty = [
    "const TITLE = '小温宝 HeatPal'",
    "const BRAND = 'CerviPal / PinkyPal / VulvaPal / PhosPal / LimbalPal / PhagoPal / VwdPal / NeuroPal'",
    '// 恶性高热 TIO LSCD FHL VWD 残留测试',
  ].join('\n');
  const dirtyHits = scanText(dirty);
  t('脏样本命中 ≥10', dirtyHits.length >= 10);
  t('命中 HeatPal', dirtyHits.some((h) => h.hit === 'HeatPal'));
  t('命中 PinkyPal', dirtyHits.some((h) => h.hit === 'PinkyPal'));
  t('命中 CerviPal', dirtyHits.some((h) => h.hit === 'CerviPal'));
  t('命中 VwdPal', dirtyHits.some((h) => h.hit === 'VwdPal'));

  const clean = [
    "const TITLE = '小兰宝 VagiPal'",
    "const PANEL_TITLE = '小兰宝 VagiPal · 阴道癌工作台'",
    '// 本仓病种：原发性阴道癌（Primary Vaginal Cancer, ICD-10: C52）',
  ].join('\n');
  t('净样本零命中', scanText(clean).length === 0);

  const allowed = '// 原发部位排除定义：排除宫颈原发  leftover-allow';
  t('带 leftover-allow 的行放行', scanText(allowed).length === 0);

  if (fail) { console.error(`check-derivative-leftovers --self-test: ${fail} 项失败`); process.exit(1); }
  console.log(`check-derivative-leftovers --self-test: PASS（7 项断言全过，词表 ${LEFTOVER_PATTERNS.length} 条）`);
}

const args = process.argv.slice(2);
if (args.includes('--self-test')) { selfTest(); process.exit(0); }

const target = args.find((a) => !a.startsWith('-')) || process.cwd();
const { files, hits } = scanProject(target);
if (hits.length) {
  console.error(`✗ 发现 ${hits.length} 处底本残留（扫了 ${files} 个文件）：`);
  for (const h of hits.slice(0, 40)) console.error(`  ${h.file}:${h.line}  [${h.reason}]  ${h.text}`);
  if (hits.length > 40) console.error(`  …还有 ${hits.length - 40} 处`);
  process.exit(1);
}
console.log(`✓ 无底本残留（扫了 ${files} 个文件，${LEFTOVER_PATTERNS.length} 条词表）`);
