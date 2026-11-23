/**
 * MinerU 六部件（18 号 v2）：导入 → 队列 → 解析 → 候选 → 核对 → 归档（小兰宝 VagiPal 阴道癌工作台）。
 *
 * Token 解析：本机密钥文件优先、环境变量 MINERU_TOKEN 兜底；未配置时云解析如实返回 needsSetup。
 * 指标字典：与阴道癌 metric_defs（8 项核心指标）同源。
 */
import { readFileSync as readFileSyncFn, writeFileSync as writeFileSyncFn, mkdirSync, chmodSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { readZip } from '../lib/zip.js';

export const MINERU_TOKEN_URL = 'https://mineru.net/apiManage/token';
export const SECRETS_FILE = '.secrets/mineru-token';
export function defaultTokenFile() {
  return join(homedir(), '.vaginal-cancer-workbench', 'mineru-token');
}

export function resolveToken({ readFileFn, env } = {}) {
  return resolveMineruToken({ readFileFn, env });
}

export function resolveMineruToken({ readFileFn, env, tokenFile } = {}) {
  const read = readFileFn || ((p) => { try { return readFileSyncFn(p, 'utf8'); } catch { return null; } });
  const secretFile = tokenFile || defaultTokenFile();
  const fromFile = read(secretFile);
  if (fromFile && typeof fromFile === 'string' && fromFile.trim()) return { source: 'file', token: fromFile.trim() };
  const fromEnv = env?.MINERU_TOKEN ?? process.env.MINERU_TOKEN;
  if (fromEnv && String(fromEnv).trim()) return { source: 'env', token: String(fromEnv).trim() };
  return null;
}

export function saveMineruToken(token, { writeFileFn, tokenFile } = {}) {
  const t = String(token || '').trim();
  if (!t) return { saved: false, reason: 'empty-token' };
  if (t.length > 4096) return { saved: false, reason: 'token-too-long' };
  const file = tokenFile || defaultTokenFile();
  const write = writeFileFn || ((p, s) => {
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSyncFn(p, s, 'utf8');
    try { chmodSync(p, 0o600); } catch { /* 权限收紧失败不阻塞保存 */ }
    return true;
  });
  write(file, t);
  return { saved: true, path: file };
}

export function importFiles(files, { maxBytes = 50 * 1024 * 1024 } = {}) {
  const supported = ['.txt', '.md', '.csv', '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.docx', '.xlsx'];
  const accepted = [];
  const rejected = [];
  for (const f of files || []) {
    const name = String(f?.name || '');
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase();
    if (!supported.includes(ext)) rejected.push({ name, reason: 'unsupported-type' });
    else if ((f?.size ?? 0) > maxBytes) rejected.push({ name, reason: 'too-large' });
    else accepted.push({ name, ext, size: f?.size ?? null, localOnly: ['.txt', '.md', '.csv'].includes(ext) });
  }
  return { batchId: 'batch-' + Date.now().toString(36), accepted, rejected };
}

export function enqueue(batch) {
  const jobs = (batch?.accepted || []).map((f, i) => ({
    jobId: `${batch.batchId}-${i}`,
    file: f.name,
    channel: f.localOnly ? 'local' : 'mineru-cloud',
    status: f.localOnly ? 'ready' : 'queued',
  }));
  return { batchId: batch?.batchId ?? null, jobs };
}

export function parseJob(job, { token } = {}) {
  if (job.channel === 'mineru-cloud' && !token) {
    return { ...job, status: 'needsSetup', reason: 'MINERU_TOKEN 未配置（设置页填 Token 后启用云解析）', tokenUrl: MINERU_TOKEN_URL };
  }
  return { ...job, status: job.status === 'ready' || token ? 'parsing' : job.status };
}

const NUM = /^[<>≥≤]?\s*\d+(?:\.\d+)?$/;

/** 阴道癌 4 组 8 项核心指标字典（与 metric_defs 同源） */
export const METRIC_DICT = [
  { code: 'SCC_AG', names: ['鳞状细胞癌抗原', 'SCC-Ag', 'SCC_AG', 'SCCA', 'SCC'] },
  { code: 'EQD2_CUM', names: ['HR-CTV D90 累计 EQD2', '累计EQD2', 'EQD2_CUM', 'EQD2'] },
  { code: 'RTT_DAYS', names: ['放疗总历时天数', '放疗总历时', '放疗总疗程', 'RTT_DAYS'] },
  { code: 'CR', names: ['血清肌酐', '血肌酐', '肌酐', 'SCr', 'Cr', 'CR', 'Creatinine'] },
  { code: 'HB', names: ['血红蛋白', 'HGB', 'Hb', 'HB', 'Hemoglobin'] },
  { code: 'ANC', names: ['中性粒细胞绝对值', '中性粒细胞计数', 'ANC', 'NEUT#'] },
  { code: 'DIL_DIAMETER', names: ['扩张器舒适耐受直径', '扩张器耐受直径', '扩张器直径', 'DIL_DIAMETER'] },
  { code: 'PELVIC_NRS', names: ['盆底疼痛自评', '盆底不适NRS', 'PELVIC_NRS'] },
];

export function parseLocalText(text, { dateHint } = {}) {
  const out = [];
  let currentDate = dateHint ?? null;
  const lines = String(text || '').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const dm = line.match(/(\d{4}[-/年]\d{1,2}[-/月]\d{1,2})/);
    if (dm) currentDate = dm[1].replace(/年|月|\//g, '-').replace(/日/g, '');
    for (const entry of METRIC_DICT) {
      for (const name of entry.names) {
        const re = new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[:：]?\\s*([<>≥≤]?\\s*\\d+(?:\\.\\d+)?)\\s*([a-zA-Z×⁹/μµ%·天分]+.*)?$');
        const m = line.match(re);
        if (m && NUM.test(m[1])) {
          out.push({ code: entry.code, matchedName: name, date: currentDate, valueText: m[1], unit: (m[2] || '').trim() || null, kind: 'metric' });
        }
      }
    }
  }
  return out;
}

export function toCandidates(parsed, { sourceNote = '文档解析（本地抽取）' } = {}) {
  return (parsed || []).map((c, i) => ({
    id: 'cand-' + (i + 1),
    kind: c.kind,
    code: c.code,
    date: c.date,
    valueText: c.valueText,
    unit: c.unit,
    from: sourceNote,
    inUse: false,
    rejected: false,
  }));
}

export function verifyCandidates(cands, { acceptIds = [], rejectIds = [] } = {}) {
  const now = new Date().toISOString().slice(0, 10);
  return (cands || []).map((c) => {
    if (acceptIds.includes(c.id)) return { ...c, inUse: true, verifiedOn: now };
    if (rejectIds.includes(c.id)) return { ...c, rejected: true };
    return c;
  });
}

export function archiveBatch(batchId, verifiedCount) {
  return { batchId, archivedAt: new Date().toISOString(), verifiedCount: verifiedCount ?? 0, originalsKept: true };
}

export const MINERU_BASE_URL = 'https://mineru.net/api/v4';
export const MINERU_MODEL_DEFAULT = 'pipeline';
export const MINERU_MODEL_FALLBACK = 'vlm';

const supported = new Set(['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx']);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class MineruError extends Error {
  constructor(code, message, detail = null) {
    super(message);
    this.name = 'MineruError';
    this.code = code;
    this.detail = detail;
  }
}

export function modelFallbackWorthy(error) {
  if (!error) return false;
  if (!['API_ERROR', 'BAD_INPUT'].includes(error.code)) return false;
  return /model|模型|version|版本|参数|param|unsupported|not supported|不支持|invalid/iu.test(String(error.message ?? ''));
}

function authRejected(error) {
  return error?.code === 'UNAUTHORIZED';
}

function safeDetail(error) {
  return String(error?.message || '').slice(0, 260);
}

async function requestJson(fetchImpl, url, { method = 'GET', token, tokenSource = '', body = null, timeoutMs = 60000 } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== null) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetchImpl(url, {
      method,
      headers,
      body: body === null ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      throw new MineruError('TIMEOUT', 'MinerU 请求超时；原件仍保存在本机，可稍后重试。', { url });
    }
    throw new MineruError('NETWORK', `无法连接 MinerU：${error?.message || error}`, { url });
  }

  if (response.status === 401 || response.status === 403) {
    let apiMessage = '';
    try {
      const text = await response.text();
      apiMessage = String(JSON.parse(text)?.msg || '').trim();
    } catch { /* ignore */ }
    const from = tokenSource === 'file' ? '本次使用的是你在设置里保存的 Token。' : '';
    throw new MineruError('UNAUTHORIZED', `MinerU 拒绝了这个 Token（HTTP ${response.status}${apiMessage ? `，${apiMessage}` : ''}）。${from}可在设置中替换，或到 ${MINERU_TOKEN_URL} 申请。`, { status: response.status });
  }

  let json = null;
  try {
    json = await response.json();
  } catch {
    throw new MineruError('BAD_RESPONSE', `MinerU 返回的不是 JSON（HTTP ${response.status}）`, { url });
  }
  if (json?.code !== 0) {
    const message = String(json?.msg ?? '未知错误');
    const code = /token|auth|权限|登录/iu.test(message) ? 'UNAUTHORIZED' : 'API_ERROR';
    throw new MineruError(code, `MinerU 接口报错（code=${json?.code}）：${message}`, { apiCode: json?.code });
  }
  return json;
}

async function createUploadBatch(fetchImpl, baseUrl, token, tokenSource, { name, modelVersion, language, timeoutMs }) {
  const body = { enable_formula: true, enable_table: true, language, files: [{ name }] };
  if (modelVersion) body.model_version = modelVersion;
  const json = await requestJson(fetchImpl, `${baseUrl}/file-urls/batch`, { method: 'POST', token, tokenSource, body, timeoutMs });
  const batchId = json?.data?.batch_id;
  const urls = json?.data?.file_urls;
  if (!batchId || !Array.isArray(urls) || urls.length !== 1) {
    throw new MineruError('BAD_RESPONSE', '申请上传链接的返回不完整（缺 batch_id 或 file_urls 数量对不上）');
  }
  return { batchId, uploadUrl: urls[0] };
}

async function uploadFile(fetchImpl, uploadUrl, bytes, timeoutMs) {
  let response;
  try {
    response = await fetchImpl(uploadUrl, { method: 'PUT', headers: {}, body: bytes, signal: AbortSignal.timeout(timeoutMs) });
  } catch (error) {
    throw new MineruError('UPLOAD_FAILED', `上传原件失败：${error?.message || error}`);
  }
  if (!response.ok) throw new MineruError('UPLOAD_FAILED', `上传原件失败：HTTP ${response.status}`);
}

async function waitForBatch(fetchImpl, baseUrl, token, tokenSource, batchId, { intervalMs, timeoutMs }) {
  const startedAt = Date.now();
  for (;;) {
    const json = await requestJson(fetchImpl, `${baseUrl}/extract-results/batch/${batchId}`, { token, tokenSource, timeoutMs: 30000 });
    const results = json?.data?.extract_result;
    if (!Array.isArray(results)) throw new MineruError('BAD_RESPONSE', '批次结果里没有 extract_result 数组');
    const pending = results.filter((r) => r.state !== 'done' && r.state !== 'failed');
    if (pending.length === 0) return results[0];
    if (Date.now() - startedAt > timeoutMs) {
      throw new MineruError('TIMEOUT', `等了 ${Math.round(timeoutMs / 1000)} 秒还没解析完`);
    }
    await sleep(intervalMs);
  }
}

async function downloadMarkdown(fetchImpl, zipUrl, timeoutMs) {
  let response;
  try {
    response = await fetchImpl(zipUrl, { signal: AbortSignal.timeout(timeoutMs) });
  } catch (error) {
    throw new MineruError('NETWORK', `下载解析结果失败：${error?.message || error}`);
  }
  if (!response.ok) throw new MineruError('DOWNLOAD_FAILED', `下载解析结果失败：HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  let zip;
  try {
    zip = readZip(buffer);
  } catch (error) {
    throw new MineruError('BAD_ZIP', `解析结果不是可读的 ZIP：${error.message}`);
  }
  if (!zip.has('full.md')) throw new MineruError('NO_MARKDOWN', `解析结果里没有 full.md`);
  return zip.text('full.md');
}

export async function extractWithMineru(bytes, extension, {
  token = '',
  tokenSource = '',
  model = MINERU_MODEL_DEFAULT,
  fetchImpl = null,
  baseUrl = MINERU_BASE_URL,
  language = 'ch',
  intervalMs = 3000,
  timeoutMs = 300000,
  requestTimeoutMs = 60000,
} = {}) {
  if (!supported.has(extension)) throw new Error('MinerU 当前不支持此文件类型；可保留原件并手工录入。');
  if (!bytes || bytes.byteLength === 0) throw new Error('文件内容为空，不提交解析。');
  if (bytes.byteLength > 200 * 1024 * 1024) throw new Error('单份资料超过 MinerU 支持的 200 MB 上限。');
  if (!String(token || '').trim()) {
    throw new Error(`没有可用的 MinerU Token：请在设置中填写，或到 ${MINERU_TOKEN_URL} 申请后重试。`);
  }
  const useFetch = fetchImpl ?? globalThis.fetch;
  const entry = String(token).trim();
  const preferred = model === MINERU_MODEL_FALLBACK ? MINERU_MODEL_FALLBACK : MINERU_MODEL_DEFAULT;
  const attempts = preferred === MINERU_MODEL_FALLBACK ? [MINERU_MODEL_FALLBACK] : [MINERU_MODEL_DEFAULT, MINERU_MODEL_FALLBACK];

  let lastError = null;
  for (const modelVersion of attempts) {
    try {
      const name = `source${extension}`;
      const { batchId, uploadUrl } = await createUploadBatch(useFetch, baseUrl, entry, tokenSource, { name, modelVersion, language, timeoutMs: requestTimeoutMs });
      await uploadFile(useFetch, uploadUrl, bytes, Math.max(requestTimeoutMs, 300000));
      const result = await waitForBatch(useFetch, baseUrl, entry, tokenSource, batchId, { intervalMs, timeoutMs });
      if (result.state !== 'done') throw new MineruError('TASK_FAILED', `MinerU 解析失败：${result.err_msg || result.state}`);
      if (!result.full_zip_url) throw new MineruError('BAD_RESPONSE', '解析完成但没有返回 full_zip_url');
      const markdown = String(await downloadMarkdown(useFetch, result.full_zip_url, Math.max(requestTimeoutMs, 120000)) || '').trim();
      if (!markdown) throw new MineruError('NO_MARKDOWN', 'MinerU 没有返回可读取的文本');
      return { markdown, engine: `mineru-api-${modelVersion}` };
    } catch (error) {
      lastError = error;
      if (authRejected(error)) throw error;
      if (modelVersion === MINERU_MODEL_DEFAULT && modelFallbackWorthy(error)) continue;
      throw error;
    }
  }
  throw lastError ?? new MineruError('UNKNOWN', 'MinerU 解析未能完成');
}

export function describeMineruFailure(error) {
  if (error instanceof MineruError) {
    if (error.code === 'UNAUTHORIZED') return { kind: 'UNAUTHORIZED', message: error.message };
    if (error.code === 'TIMEOUT') return { kind: 'TIMEOUT', message: 'MinerU 解析超时；原件仍保存在本机，可稍后重试。' };
    if (error.code === 'NO_TOKEN') return { kind: 'NO_TOKEN', message: error.message };
    return { kind: error.code || 'TASK_FAILED', message: `MinerU 解析失败：${safeDetail(error)}` };
  }
  return { kind: 'NETWORK', message: `MinerU 解析失败：${error?.message || error}` };
}
