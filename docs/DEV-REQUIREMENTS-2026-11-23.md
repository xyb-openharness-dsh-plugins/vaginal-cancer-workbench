# 强约束清单（DEV-REQUIREMENTS-2026-11-23）· 小兰宝 VagiPal v0.1.0

1. **版本四处同源**：`VERSION`、`package.json`、`lib/version.js`、`public/index.html`（占位符注入）同源 `0.1.0`。验证：`npm run check:version-literal` + `node scripts/build-version.mjs --check`。
2. **零判读列与文案红线**：数据库 `schema/*.sql` 无判读列；患者可见面无诊断/分级/预后/用药建议/匹配百分比禁词。验证：`node scripts/check-schema-words.mjs .` + `node scripts/check-wording.mjs .`。
3. **跨病种零残留**：全仓扫描禁词表（含 MH/NK/LSCD/FHL/TIO/VWD/CerviPal/PinkyPal 等）0 命中。验证：`node scripts/check-derivative-leftovers.mjs --self-test` + `node scripts/check-derivative-leftovers.mjs .`。
4. **私密三出口隔离**：`is_private=1`、扩张器康复日志与私密感受在看板摘要、复诊导出、AI 对话上下文三大出口全部过滤。验证：`test/readmodels.test.mjs` + `scripts/probe-vaginal-m2.mjs`。
5. **一图秀小粉宝风格对齐**：数值曲线全期独立归一化 + `smoothPath` 样条；单点与 `PELVIC_NRS` 分类自评只画节点不连线；顶部治疗节点独立轨道关闭后曲线 `path[d]` 不变。验证：`scripts/probe-vaginal-m2.mjs` + `docs/shots/v0.1/*.png`。
6. **DSH 原生 AI 面板 12 条契约与宿主注册红线**：`customFrame: true`、`businessSide: 'left'`、`businessWidth: 0.65 <= 0.7`、`--dsh-frame-leading-clearance`、`ownsSession` / `currentSession` / `newSession` / `agent-draft`。验证：`node scripts/check-agent-pane-contract.mjs .` + `node scripts/check-host-contract.mjs` + `node scripts/smoke-activate.mjs`。
7. **临床试验四段链路 + 实测快照**：432 条实测快照、四段链路齐备、待确认按 0 计。验证：`node scripts/check-trial-snapshot.mjs .` + `node scripts/check-trial-chain.mjs .`。
8. **真实多档案与本机 SQLite 持久化**：支持新建真实患者档案（`is_demo=0`）与 2 套合成演示档案并存。验证：`node scripts/check-patient-create.mjs .` + `npm test`。
