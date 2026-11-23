/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（家族口径，小兰宝 VagiPal 阴道癌工作台）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（vaginal-main）。
 * API_PREFIX 是宿主挂载前缀；宿主里 API_BASE='/api/vaginal'，页面拼 `${API_BASE}/api/bootstrap`。
 * 守卫只禁「交界处重复 /api」，不许 includes('/api') 一刀切。
 */
export const PLUGIN_ID = 'vaginal-main';
export const PACKAGE_NAME = '@xyb-community/vaginal-cancer-workbench';
export const API_PREFIX = 'vaginal';
export const HOME_DIR = 'vaginal';
export const DB_FILE = 'vaginal_workbench.sqlite';
export const UI_ENTRY = 'index.html';
export const DEV_PORT = 7820;
