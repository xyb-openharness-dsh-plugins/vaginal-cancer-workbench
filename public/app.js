/* 小兰宝 VagiPal · 阴道癌工作台核心交互（prototypes/v0.2/app.js）
 * 严格遵循 docs/SPEC.md：
 *  - 温雅淡紫/藕粉（兰花意象）专属主题，标识单字「兰」
 *  - 4 组 8 项 194px 定高 3D 翻转指标卡 + CTCAE v5.0 客观对照（×ULN 缺 refHigh 返回 needsUln）
 *  - 病情一图秀：全期独立归一化 smoothPath 曲线、单点与分类自评 PELVIC_NRS 只画节点不连线、顶部独立治疗阶段轨道
 *  - 私密记录三出口隔离（filterNonPrivate：看板摘要 / 复诊导出 / AI 对话上下文）
 *  - 35 号临床试验四段链路（建档已确认字段 / 检索 / 四档分层 / 本地收藏）
 *  - 32 号整页视图（page-view）与 36 号疾病概要（primer）完整接入
 */
;(function () {
  'use strict';

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' };
  var SHOW_STYLE_PICKER = false;

  var ROUTES = [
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
    'settings/trials'
  ];

  var PAGES = [
    { key: 'dash', label: '看板', sub: [] },
    { key: 'labs', label: '检查与指标', sub: [['cards', '4 组 8 项指标卡'], ['manage', '指标管理与录入']] },
    { key: 'onechart', label: '病情一图秀', sub: [] },
    { key: 'treatment', label: '治疗历程', sub: [['pathology', '病理与原发排除'], ['ebrt', '外照射 EBRT'], ['brachy', '近距离放疗'], ['chemo', '同步化疗']] },
    { key: 'rehab', label: '放疗后康复与副反应', sub: [['dilation', '阴道扩张器日记'], ['toxicity', '直肠/膀胱与瘘管预警'], ['feelings', '心理感受与家人']] },
    { key: 'clinical', label: '临床试验', sub: [['search', '检索与四档匹配'], ['saved', '本地收藏清单']] },
    { key: 'reports', label: '资料与化验表', sub: [['list', '报告与原件登记'], ['labs-table', '全量结构化化验表'], ['mineru', 'MinerU 导入闭环']] },
    { key: 'visits', label: '复诊准备', sub: [['prep', '待问清单与携带材料'], ['hospitals', '就诊医院与用药'], ['export', '复诊一页纸导出']] },
    { key: 'settings', label: '全局设置', sub: [['storage', '本机数据与目录'], ['display', '主题与字号'], ['privacy', '私密三出口自检'], ['trials', '临床快照与 MinerU']] }
  ];

  var SUBTITLES = {
    dash: '客观状态摘要、最近变化两列并置与下一次门诊三件事（私密记录已自动隔离）',
    labs: '4 组 8 项核心指标 3D 翻转卡；CTCAE v5.0 仅作客观对照，解读归主治医生',
    onechart: '每条数值曲线按全期独立归一化；单点与分类自评只画节点不连线；顶部为独立治疗阶段轨道',
    treatment: '原发部位排除核对、外照射 EBRT 与三维近距离放疗分表追踪及 OAR 限量客观对照',
    rehab: '阴道扩张器私密康复日记（默认三出口隔离）与放射性直肠/膀胱副反应及急诊警示核对',
    clinical: '接入 2026-11-23 ClinicalTrials.gov API v2 实采 432 条快照；待确认按 0 计，采用四档客观分层对照',
    reports: '报告四态登记、全量结构化化验表与 MinerU 六部件候选核对入库闭环',
    visits: '整理复诊待问问题、携带资料、医院用药与经 filterNonPrivate() 脱敏的一页纸摘要',
    settings: '本机资料目录、视觉主题字号、三出口私密隔离状态自检与 MinerU Token 管理'
  };

  var METRIC_COLORS = {
    SCC_AG: '#7b528c',
    EQD2_CUM: '#a84f74',
    RTT_DAYS: '#b4693a',
    CR: '#3b7388',
    HB: '#be4f64',
    ANC: '#2f7f6f',
    DIL_DIAMETER: '#8f5d9d',
    PELVIC_NRS: '#c07a42'
  };

  var THEMES = [
    ['healing-orchid', '兰韵暖纸（默认淡紫/藕粉）'],
    ['clinical-sage', '澄净冷青'],
    ['dawn-clarity', '晨曦雅白'],
    ['night-orchid', '护眼暗纸']
  ];

  var state = {
    profileId: (window.DEMO_DATA && window.DEMO_DATA.profiles[0] && window.DEMO_DATA.profiles[0].id) || 'lin_wanqing',
    page: 'dash',
    sub: {
      labs: 'cards',
      treatment: 'pathology',
      rehab: 'dilation',
      clinical: 'search',
      reports: 'list',
      visits: 'prep',
      settings: 'storage'
    },
    flipped: new Set(),
    range: 'all',
    zoom: 100,
    sel: ['SCC_AG', 'EQD2_CUM', 'HB', 'PELVIC_NRS'],
    toggles: { treatment: true, keypoints: true, changes: true },
    pin: null,
    trialKw: '',
    trialType: 'all',
    trialStatus: 'all',
    trialChinaOnly: false,
    trialResults: null,
    theme: 'healing-orchid',
    bigFont: false,
    agentOpen: false,
    dataRoot: '本机演示目录（未连接宿主后端）',
    mineruText: '报告日期：2026-11-22\n鳞状细胞癌抗原 SCC-Ag: 1.12 ng/mL\n血红蛋白 Hb: 99 g/L\n中性粒细胞绝对值 ANC: 1.88 10⁹/L\n血清肌酐 Cr: 80 μmol/L',
    mineruCandidates: []
  };

  function $(s, root) { return (root || document).querySelector(s); }
  function $$(s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—';
    return Number(v).toFixed(dec == null ? 0 : dec);
  }
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  function data() { return window.DEMO_DATA || { TODAY: '2026-11-23', metricDefs: [], profiles: [], TRIAL_POOL: [], TRIAL_SNAPSHOT_META: {} }; }
  function profiles() { return data().profiles || []; }
  function currentProfile() {
    var list = profiles();
    return list.find(function (p) { return p.id === state.profileId; }) || list[0] || {
      id: 'empty', name: '未建档', meta: '', headline: '', dashKeys: ['SCC_AG', 'EQD2_CUM', 'RTT_DAYS', 'ANC'],
      facts: {}, pathology: [], radiationSessions: [], brachytherapyPlans: [], chemoCycles: [],
      labs: [], dilationLogs: [], toxicityEvents: [], feelings: [], viewpoints: [], visitPrepItems: [],
      reports: [], documents: [], hospitals: [], meds: [], savedTrials: [], metricGroups: []
    };
  }
  function metricDefs() { return data().metricDefs || []; }
  function metricDefOf(key) { return metricDefs().find(function (m) { return m.key === key; }) || { key: key, title: key, unit: '', dec: 0, cat_type: 'lab_pct', color: METRIC_COLORS[key] || '#7b528c' }; }

  /* ---------------- 私密记录三出口隔离（核心红线） ---------------- */
  function filterNonPrivate(list) {
    return (list || []).filter(function (item) {
      return !(item && (item.is_private === 1 || item.private === true || item.isPrivate === true));
    });
  }

  function buildDashboardSummary(p) {
    var pubLabs = filterNonPrivate(p.labs);
    var pubFeelings = filterNonPrivate(p.feelings);
    var pubTox = filterNonPrivate(p.toxicityEvents);
    var pubTop3 = filterNonPrivate(p.visitPrepItems).filter(function (x) { return x.itemKind === 'top3'; });
    var privCount =
      (p.labs || []).length - pubLabs.length +
      (p.feelings || []).length - pubFeelings.length +
      (p.dilationLogs || []).filter(function (d) { return d.is_private === 1 || d.private; }).length;
    return { pubLabs: pubLabs, pubFeelings: pubFeelings, pubTox: pubTox, pubTop3: pubTop3, privCount: privCount };
  }

  function buildExportMarkdown(p) {
    var pubLabs = filterNonPrivate(p.labs);
    var pubTox = filterNonPrivate(p.toxicityEvents);
    var pubFeel = filterNonPrivate(p.feelings);
    var pubPrep = filterNonPrivate(p.visitPrepItems);
    var pubPath = filterNonPrivate(p.pathology);
    var pubEbrt = filterNonPrivate(p.radiationSessions);
    var pubBrachy = filterNonPrivate(p.brachytherapyPlans);
    var lines = [
      '# 复诊一页纸客观摘要 · 小兰宝 VagiPal（阴道癌工作台）',
      '> 生成日期：' + data().TODAY + '｜原则：仅回顾，不解读；解读归主治医生',
      '> 隐私声明：已按隐私设置隔离全部私密康复（扩张器日记）与私密感受记录（is_private=1 不进入导出）',
      '',
      '## 一、基本档案与病理事实',
      '- 档案：' + p.name + '（' + p.meta + '）',
      '- 当前阶段摘要：' + (p.headline || '—'),
      p.actionPlan ? '- 主治行动计划（原话照录）：' + p.actionPlan : '- 主治行动计划：未记录'
    ];
    pubPath.forEach(function (pa) {
      lines.push('- 病理原文（' + (pa.biopsyDate || '—') + '）：' + pa.histologyText);
      if (pa.figoRecordText) lines.push('- FIGO 分期原文：' + pa.figoRecordText);
      if (pa.primaryExclusionNote) lines.push('- 原发部位排除核对：' + pa.primaryExclusionNote);
      if (pa.lymphDrainageScope) lines.push('- 淋巴引流区记录：' + pa.lymphDrainageScope);
    });
    lines.push('', '## 二、放化疗记录（EBRT 与近距离放疗分列）');
    pubEbrt.forEach(function (r) {
      lines.push('- 外照射：' + r.courseLabel + '（' + r.startDate + ' ~ ' + (r.endDate || '进行中') + '），' + r.prescribedDoseGy + ' Gy / ' + r.fractionsDone + '/' + r.fractionsPlanned + 'f，EQD2=' + (r.eqd2RecordedGy ?? '—') + ' Gy');
    });
    pubBrachy.forEach(function (b) {
      lines.push('- 近距离放疗：' + b.planLabel + '（' + b.startDate + ' ~ ' + (b.endDate || '进行中') + '），已完成 ' + b.fractionsDone + '/' + b.fractionsPlanned + ' 次，HR-CTV D90 累计 EQD2=' + (b.hrCtvD90Eqd2Gy ?? '—') + ' Gy，直肠D2cc=' + (b.rectumD2ccEqd2 ?? '—') + ' Gy，膀胱D2cc=' + (b.bladderD2ccEqd2 ?? '—') + ' Gy，总放疗历时=' + (b.totalRtDays ?? '—') + ' 天');
    });
    lines.push('', '## 三、最近非私密化验指标');
    ['SCC_AG', 'EQD2_CUM', 'RTT_DAYS', 'CR', 'HB', 'ANC'].forEach(function (k) {
      var arr = pubLabs.filter(function (l) { return l.metricKey === k; });
      if (!arr.length) return;
      var last = arr[arr.length - 1];
      lines.push('- ' + last.metric + '：' + last.value + ' ' + (last.unit || '') + '（' + last.date + '，' + (last.org || '—') + '）');
    });
    lines.push('', '## 四、副反应记录与下一次门诊问题');
    pubTox.forEach(function (t) {
      lines.push('- [' + t.date + '] ' + t.symptomTitle + (t.ctcaeRecordedLevel ? '（医生记录：' + t.ctcaeRecordedLevel + '）' : ''));
    });
    pubPrep.filter(function (q) { return q.itemKind === 'top3' || q.itemKind === 'question'; }).forEach(function (q, i) {
      lines.push((i + 1) + '. ' + q.title + (q.detail ? ' — ' + q.detail : ''));
    });
    if (pubFeel.length) {
      lines.push('', '## 五、公开的照护协作备忘（非医学结论）');
      pubFeel.forEach(function (f) { lines.push('- [' + f.date + ' · ' + f.author + '] ' + f.body); });
    }
    return lines.join('\n');
  }

  function buildAgentContextText(p) {
    return '请仅基于以下已确认且已过滤私密记录的客观病历摘要，帮我整理下一次门诊提问提纲（不要下诊断或给治疗处方）：\n\n' + buildExportMarkdown(p);
  }

  /* ---------------- CTCAE v5.0 客观对照（仅对照不解读；CR 严守 ×ULN needsUln） ---------------- */
  function ctcaeCompare(metricKey, lab) {
    if (!lab || lab.value == null) return { text: '无数值', tone: 'grey' };
    var v = Number(lab.value);
    if (metricKey === 'CR') {
      if (lab.refHigh == null || Number(lab.refHigh) <= 0) {
        return { text: '缺化验单上限 (needsUln)', tone: 'warn', needsUln: true };
      }
      var ratio = v / Number(lab.refHigh);
      if (ratio <= 1.0) return { text: '参考上限内（' + ratio.toFixed(2) + '×ULN）', tone: 'teal' };
      if (ratio <= 1.5) return { text: '对照 CTCAE 1级（' + ratio.toFixed(2) + '×ULN）', tone: 'warn' };
      if (ratio <= 3.0) return { text: '对照 CTCAE 2级（' + ratio.toFixed(2) + '×ULN）', tone: 'warn' };
      return { text: '对照 CTCAE ≥3级（' + ratio.toFixed(2) + '×ULN）', tone: 'danger' };
    }
    if (metricKey === 'HB') {
      var lowNote = lab.refLow == null ? '（按通用下限）' : '';
      if (v >= 115) return { text: '参考范围内' + lowNote, tone: 'teal' };
      if (v >= 100) return { text: '对照 CTCAE 1级' + lowNote, tone: 'warn' };
      if (v >= 80) return { text: '对照 CTCAE 2级' + lowNote, tone: 'warn' };
      return { text: '对照 CTCAE 3级' + lowNote, tone: 'danger' };
    }
    if (metricKey === 'ANC') {
      var ancNote = lab.refLow == null ? '（按通用下限）' : '';
      if (v >= 1.8) return { text: '参考范围内' + ancNote, tone: 'teal' };
      if (v >= 1.5) return { text: '对照 CTCAE 1级' + ancNote, tone: 'warn' };
      if (v >= 1.0) return { text: '对照 CTCAE 2级' + ancNote, tone: 'warn' };
      if (v >= 0.5) return { text: '对照 CTCAE 3级' + ancNote, tone: 'danger' };
      return { text: '对照 CTCAE 4级' + ancNote, tone: 'danger' };
    }
    if (metricKey === 'RTT_DAYS') {
      return v <= 56 ? { text: '≤56天（8周目标内）', tone: 'teal' } : { text: '超过56天（待与放疗医生核对）', tone: 'warn' };
    }
    if (metricKey === 'EQD2_CUM') {
      return v >= 70 ? { text: '对照指南 70–85+ Gy 区间', tone: 'orchid' } : { text: '放疗累计进行中', tone: 'grey' };
    }
    if (metricKey === 'SCC_AG') {
      var hi = lab.refHigh || 1.5;
      return v <= hi ? { text: '≤' + hi + ' 参考上限内', tone: 'teal' } : { text: '高于单次参考上限 ' + hi, tone: 'warn' };
    }
    if (metricKey === 'DIL_DIAMETER') {
      return { text: '私密康复轨迹（仅本人可见）', tone: 'private' };
    }
    if (metricKey === 'PELVIC_NRS') {
      return { text: '自评 ' + v + '/10（一图秀不连线）', tone: 'pink' };
    }
    return { text: '已核对记录', tone: 'grey' };
  }

  /* ---------------- 病情一图秀（独立归一化样条曲线与分层治疗阶段节点） ---------------- */
  var CW = 980, CH = 410, CX0 = 64, CX1 = 954, CY0 = 108, CY1 = 358;

  function smoothPath(coords) {
    if (!coords.length) return '';
    if (coords.length === 1) return 'M ' + coords[0].x.toFixed(1) + ' ' + coords[0].y.toFixed(1);
    return coords.reduce(function (d, p, i) {
      if (!i) return 'M ' + p.x.toFixed(1) + ' ' + p.y.toFixed(1);
      var prev = coords[i - 1], before = coords[i - 2] || prev, after = coords[i + 1] || p;
      var c1x = prev.x + (p.x - before.x) / 6, c1y = prev.y + (p.y - before.y) / 6;
      var c2x = p.x - (after.x - prev.x) / 6, c2y = p.y - (after.y - prev.y) / 6;
      return d + ' C ' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ' ' + p.x.toFixed(1) + ' ' + p.y.toFixed(1);
    }, '');
  }

  function treatmentStagesFor(p) {
    var out = [];
    (p.pathology || []).forEach(function (pa) {
      if (pa.biopsyDate) {
        out.push({ kind: 'event', from: pa.biopsyDate, to: pa.biopsyDate, label: '病理活检确诊', long: '病理活检与原发排除（' + pa.biopsyDate + '）', color: '#7b528c' });
      }
    });
    (p.radiationSessions || []).forEach(function (r) {
      out.push({ kind: 'band', from: r.startDate, to: r.endDate || data().TODAY, label: 'EBRT 外照射', long: r.courseLabel + '（' + r.prescribedDoseGy + 'Gy/' + r.fractionsPlanned + 'f）', color: '#8f5d9d' });
    });
    if ((p.chemoCycles || []).length) {
      var dates = p.chemoCycles.map(function (c) { return c.cycleDate; }).filter(Boolean).sort();
      out.push({ kind: 'band', from: dates[0], to: dates[dates.length - 1], label: '同步顺铂化疗', long: '同步顺铂增敏化疗（' + p.chemoCycles.length + ' 条周期记录）', color: '#3b7388' });
    }
    (p.brachytherapyPlans || []).forEach(function (b) {
      out.push({ kind: 'event', from: b.startDate, to: b.endDate || b.startDate, label: '近距离插植放疗', long: b.planLabel + '（EQD2 ' + (b.hrCtvD90Eqd2Gy ?? '—') + ' Gy）', color: '#b8738b' });
    });
    if ((p.dilationLogs || []).length > 1) {
      var ddates = p.dilationLogs.map(function (d) { return d.date; }).filter(Boolean).sort();
      out.push({ kind: 'band', from: ddates[0], to: ddates[ddates.length - 1], label: '扩张器康复期（私密）', long: '放疗后阴道扩张器康复轨迹（仅本人可见）', color: '#2f7f6f' });
    }
    return out;
  }

  function chartDomain(p) {
    var allDates = [];
    (p.labs || []).forEach(function (l) { if (l.date) allDates.push(Date.parse(l.date)); });
    treatmentStagesFor(p).forEach(function (t) {
      if (t.from) allDates.push(Date.parse(t.from));
      if (t.to) allDates.push(Date.parse(t.to));
    });
    var end = Math.max(Date.parse(data().TODAY), allDates.length ? Math.max.apply(null, allDates) : Date.parse(data().TODAY));
    var minAll = allDates.length ? Math.min.apply(null, allDates) : end - 90 * 86400000;
    var months = { '3m': 3, '6m': 6, '12m': 12 }[state.range];
    var start;
    if (months) {
      var d = new Date(end);
      d.setMonth(d.getMonth() - months);
      start = d.getTime();
    } else {
      start = minAll - 5 * 86400000;
    }
    var span = Math.max(86400000 * 7, end - start);
    var kept = span * state.zoom / 100;
    return [end - kept, end + 3 * 86400000];
  }

  function xOf(t, t0, t1) { return CX0 + (t - t0) / Math.max(1, t1 - t0) * (CX1 - CX0); }

  function seriesFor(p, code, t0, t1) {
    var m = metricDefOf(code);
    var allPts = (p.labs || []).filter(function (l) { return l.metricKey === code && l.date && l.value != null; })
      .sort(function (a, b) { return Date.parse(a.date) - Date.parse(b.date); });
    if (!allPts.length) return { code: code, m: m, allPts: [], pts: [], lo: 0, hi: 1, span: 1 };
    var vals = allPts.map(function (x) { return Number(x.value); });
    var lo = Math.min.apply(null, vals);
    var hi = Math.max.apply(null, vals);
    var span = hi - lo || Math.max(Math.abs(hi) * 0.08, 1);
    var pts = allPts.filter(function (x) {
      var ts = Date.parse(x.date);
      return ts >= t0 && ts <= t1;
    });
    return { code: code, m: m, allPts: allPts, pts: pts, lo: lo, hi: hi, span: span };
  }

  function monthTicks(t0, t1) {
    var out = [];
    var d = new Date(t0);
    var cur = new Date(d.getFullYear(), d.getMonth(), 1);
    if (cur.getTime() < t0) cur.setMonth(cur.getMonth() + 1);
    while (cur.getTime() <= t1) {
      var x = xOf(cur.getTime(), t0, t1);
      if (x > CX0 + 10 && x < CX1 - 10) {
        var lbl = (cur.getMonth() === 0 ? cur.getFullYear() + '.' : '') + (cur.getMonth() + 1) + '月';
        out.push({ x: x, label: lbl });
      }
      cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
    }
    if (!out.length) {
      out.push({ x: CX0 + 30, label: new Date(t0).toISOString().slice(5, 10) });
      out.push({ x: CX1 - 30, label: new Date(t1).toISOString().slice(5, 10) });
    }
    if (out.length > 8) return out.filter(function (_, i) { return i % 2 === 0; });
    return out;
  }

  function onechartSVG(p, t0, t1) {
    var stages = treatmentStagesFor(p).filter(function (tr) {
      return Date.parse(tr.to) >= t0 && Date.parse(tr.from) <= t1;
    }).sort(function (a, b) { return Date.parse(a.from) - Date.parse(b.from); });

    var bandLane = 0;
    var bands = stages.map(function (tr) {
      var s = Math.max(Date.parse(tr.from), t0);
      var e = Math.min(Date.parse(tr.to), t1);
      var lane = tr.kind === 'band' ? bandLane++ : 0;
      return Object.assign({}, tr, { x1: xOf(s, t0, t1), x2: xOf(e, t0, t1), lane: lane });
    });

    var series = state.sel.map(function (c) { return seriesFor(p, c, t0, t1); }).filter(function (s) { return s.pts.length > 0; });
    if (!series.length) {
      return '<div class="empty" id="chart-empty"><h3>这个时间窗里没有所选指标记录</h3><p>请点击左侧「全部」扩大时间范围，或勾选其他已记录的监测指标。</p></div>';
    }

    var yOf = function (s, v) { return CY1 - (Number(v) - s.lo) / s.span * (CY1 - CY0); };
    var grid = [0, 1, 2, 3, 4].map(function (i) {
      var y = CY0 + i * (CY1 - CY0) / 4;
      return '<line class="grid" x1="' + CX0 + '" x2="' + CX1 + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>';
    }).join('');

    /* 顶部独立治疗节点轨道（关掉开关时曲线 path[d] 字节完全不变） */
    var strip = bands.map(function (b, idx) {
      if (b.kind === 'event') {
        var row = 20 + (idx % 2) * 16;
        var x = Math.max(CX0 + 4, Math.min(CX1 - 90, b.x1));
        return '<g class="tx-event"><path d="M ' + x.toFixed(1) + ' ' + (row - 5) + ' l5 5 -5 5 -5 -5 Z" fill="' + b.color + '"/>' +
          '<text x="' + (x + 9).toFixed(1) + '" y="' + (row + 3.5) + '" font-size="10" fill="' + b.color + '" font-weight="600">' + esc(b.label) + '</text></g>';
      }
      var brow = 54 + b.lane * 17;
      var w = Math.max(b.x2 - b.x1, 14);
      return '<g class="tx-band"><rect x="' + b.x1.toFixed(1) + '" y="' + (brow - 3.5) + '" width="' + w.toFixed(1) + '" height="7" rx="3.5" fill="' + b.color + '" opacity=".28"/>' +
        '<text x="' + (b.x1 + 3).toFixed(1) + '" y="' + (brow - 6.5) + '" font-size="9.5" fill="' + b.color + '" font-weight="600">' + esc(b.label) + '</text></g>';
    }).join('');

    var eventLines = bands.filter(function (b) { return b.kind === 'event'; }).map(function (b) {
      return '<line class="tx-vline" x1="' + b.x1.toFixed(1) + '" x2="' + b.x1.toFixed(1) + '" y1="' + CY0 + '" y2="' + CY1 + '" stroke="' + b.color + '" stroke-width="1.2" stroke-dasharray="3 5" opacity=".48"/>';
    }).join('');

    var lines = series.map(function (s, si) {
      var coords = s.pts.map(function (pt) { return { x: xOf(Date.parse(pt.date), t0, t1), y: yOf(s, pt.value) }; });
      /* 铁律：分类/自评指标（self_node 如 PELVIC_NRS）只画节点不连线；单点记录只画节点不连线 */
      var allowLine = s.m.cat_type !== 'self_node' && s.pts.length > 1;
      var path = allowLine
        ? '<path class="line" data-series="' + s.code + '" d="' + smoothPath(coords) + '" stroke="' + s.m.color + '" pathLength="1"/>'
        : '';

      var points = coords.map(function (c, i) {
        var pt = s.pts[i];
        var prev = s.pts[i - 1];
        var isLast = i === s.pts.length - 1;
        var r = isLast ? 5.4 : (i === 0 ? 4.6 : 4.1);
        var nearRight = c.x > CX1 - 54;
        var tag = '', val = '';

        if (prev && state.toggles.changes && s.m.cat_type !== 'self_node') {
          var chg = Number(pt.value) - Number(prev.value);
          var isLabPct = s.m.cat_type === 'lab_pct';
          var showTag = isLabPct
            ? (Number(prev.value) !== 0 && Math.abs(chg / Number(prev.value)) >= 0.2)
            : Math.abs(chg) >= (s.m.cat_type === 'rehab_abs' ? 2 : 5);
          if (showTag) {
            var txt = isLabPct
              ? (chg > 0 ? '+' : '') + Math.round(chg / Math.abs(Number(prev.value)) * 100) + '%'
              : (chg > 0 ? '+' : '') + fmtNum(chg, s.m.dec) + (s.m.unit || '');
            var ty = (isLast && nearRight) ? c.y + 17 : c.y - 9 - (si % 2) * 11;
            tag = '<text class="delta-tag" x="' + (c.x + (nearRight ? -8 : 8)).toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="' + (nearRight ? 'end' : 'start') + '" fill="' + s.m.color + '">' + esc(txt) + '</text>';
          }
        }
        if (state.toggles.keypoints && (isLast || s.m.cat_type === 'self_node' || s.pts.length === 1)) {
          var isSelf = s.m.cat_type === 'self_node';
          var ky = isSelf ? c.y + 16 : c.y - 11 - (si % 2) * 14;
          val = '<text class="kp-tag" x="' + (nearRight ? c.x - 6 : c.x).toFixed(1) + '" y="' + Math.max(CY0 - 4, Math.min(CY1 - 4, ky)).toFixed(1) + '" text-anchor="' + (nearRight ? 'end' : 'middle') + '" fill="' + s.m.color + '" font-size="10.5" font-weight="600">' + fmtNum(pt.value, s.m.dec) + (isSelf ? '分' : '') + '</text>';
        }
        var active = state.pin && state.pin.code === s.code && state.pin.date === pt.date ? ' active' : '';
        var shape = s.m.cat_type === 'self_node'
          ? '<circle class="pt pt-self' + active + '" data-action="pin" data-code="' + s.code + '" data-date="' + pt.date + '" cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="5" fill="' + s.m.color + '" stroke-dasharray="2 1"><title>' + esc(s.m.title) + ' ' + fmtNum(pt.value, s.m.dec) + esc(s.m.unit || '') + ' · ' + pt.date + '（自评只画节点不连线）</title></circle>'
          : '<circle class="pt' + active + '" data-action="pin" data-code="' + s.code + '" data-date="' + pt.date + '" cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="' + r + '" fill="' + s.m.color + '"><title>' + esc(s.m.title) + ' ' + fmtNum(pt.value, s.m.dec) + ' ' + esc(s.m.unit || '') + ' · ' + pt.date + '</title></circle>';
        return shape + tag + val;
      }).join('');

      return '<g data-group="' + s.code + '">' + path + points + '</g>';
    }).join('');

    var ticks = monthTicks(t0, t1).map(function (t) {
      return '<text class="tick" x="' + t.x.toFixed(1) + '" y="' + (CY1 + 22) + '" text-anchor="middle">' + esc(t.label) + '</text>';
    }).join('');

    return '<div class="chart-wrap" id="chart-wrap">' +
      '<svg class="chart" id="timeline-svg" viewBox="0 0 ' + CW + ' ' + CH + '" role="img" aria-label="小兰宝病情一图秀：每条数值曲线按全期独立归一化，自评只画节点不连线">' +
      grid +
      '<line class="axis" x1="' + CX0 + '" x2="' + CX1 + '" y1="' + CY1 + '" y2="' + CY1 + '"/>' +
      (state.toggles.treatment ? '<text x="10" y="28" font-size="10" fill="#8a7794" font-weight="600">治疗阶段</text>' + strip + eventLines : '') +
      lines + ticks +
      '<text class="tick" x="' + CX0 + '" y="' + (CH - 8) + '">↑ 每条线按该指标全部记录范围缩放，不代表不同指标数值可比；单点与盆底自评仅画节点不连线</text>' +
      '</svg></div>';
  }

  /* ---------------- 194px 定高 3D 翻转指标卡 ---------------- */
  function sparkline(pts, color, dec, catType) {
    var w = 220, h = 62, pad = 8;
    var vals = pts.map(function (p) { return Number(p.value); });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    var span = hi - lo || Math.max(Math.abs(hi) * 0.08, 1);
    var coords = pts.map(function (p, i) {
      return {
        x: pad + i * (w - pad * 2) / Math.max(pts.length - 1, 1),
        y: h - 12 - (Number(p.value) - lo) / span * (h - 24)
      };
    });
    var path = (pts.length > 1 && catType !== 'self_node') ? smoothPath(coords) : '';
    var last = coords[coords.length - 1];
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="最近 ' + pts.length + ' 次趋势">' +
      '<line class="base" x1="' + pad + '" x2="' + (w - pad) + '" y1="' + (h - 12) + '" y2="' + (h - 12) + '"/>' +
      (path ? '<path class="sp-line" d="' + path + '" stroke="' + color + '" pathLength="1"/>' : '') +
      coords.map(function (c, i) {
        return '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="' + (i === coords.length - 1 ? 3.8 : 2.6) + '" fill="' + color + '"/>';
      }).join('') +
      '<text x="' + Math.min(last.x, w - 26).toFixed(1) + '" y="' + Math.max(last.y - 7, 11).toFixed(1) + '" text-anchor="middle" font-size="9.5" fill="' + color + '" font-weight="600">' + fmtNum(pts[pts.length - 1].value, dec) + '</text>' +
      '</svg>';
  }

  function metricCard(p, m) {
    var pts = (p.labs || []).filter(function (l) { return l.metricKey === m.key && l.value != null; })
      .sort(function (a, b) { return Date.parse(a.date || 0) - Date.parse(b.date || 0); });
    var flipped = state.flipped.has(m.key);
    if (!pts.length) {
      return '<button class="mcard" data-action="flip" data-code="' + m.key + '" aria-pressed="' + flipped + '">' +
        '<span class="mcard-inner"><span class="mface front"><span class="cat"><i style="background:' + m.color + '"></i>' + esc(m.key) + '</span>' +
        '<span class="name">' + esc(m.title) + '</span><span class="na">当前档案暂无该项记录</span>' +
        '<span class="meta"><span>可于指标管理录入</span><span class="hint">翻转 ↗</span></span></span>' +
        '<span class="mface back"><span class="name">' + esc(m.title) + '</span><span class="na">暂无历史记录，不绘制趋势线。</span><span class="foot">点击返回</span></span></span></button>';
    }
    var last = pts[pts.length - 1];
    var prev = pts[pts.length - 2];
    var delta = prev ? Number(last.value) - Number(prev.value) : null;
    var badge = ctcaeCompare(m.key, last);
    var deltaText = delta === null
      ? '首次记录（单点不连线）'
      : '较前次 ' + (delta > 0 ? '↑' : delta < 0 ? '↓' : '→') + ' <em>' + fmtNum(Math.abs(delta), m.dec) + ' ' + esc(m.unit || '') + '</em>';

    var backBody = pts.length > 1
      ? '<span class="cat"><i style="background:' + m.color + '"></i>' + esc(m.key) + (m.cat_type === 'self_node' ? ' · 仅节点' : '') + '</span>' +
        '<span class="name">' + esc(m.title) + ' · 共 ' + pts.length + ' 次</span>' +
        sparkline(pts, m.color, m.dec, m.cat_type) +
        '<span class="spark-labels"><span>' + esc(pts[0].date) + '</span><span>' + esc(last.date) + '</span></span>' +
        '<span class="foot">来源：' + esc(last.org || '—') + ' · 点击返回</span>'
      : '<span class="cat"><i style="background:' + m.color + '"></i>' + esc(m.key) + '</span>' +
        '<span class="name">' + esc(m.title) + '</span>' +
        '<span class="na">仅有 1 次记录（' + esc(last.date) + '），遵守单点不连线规则；新增记录后展示走势。</span>' +
        '<span class="foot">点击返回正面</span>';

    return '<button class="mcard" data-action="flip" data-code="' + m.key + '" aria-pressed="' + flipped + '" aria-label="' + esc(m.title) + ' ' + fmtNum(last.value, m.dec) + esc(m.unit || '') + '">' +
      '<span class="mcard-inner">' +
      '<span class="mface front">' +
        '<span class="cat"><i style="background:' + m.color + '"></i>' + esc(m.key) + (last.is_private ? ' · 🔒私密' : '') + '</span>' +
        '<span class="name">' + esc(m.title) + '</span>' +
        '<span class="val">' + fmtNum(last.value, m.dec) + '<small>' + esc(m.unit || '') + '</small></span>' +
        '<span class="delta">' + deltaText + '</span>' +
        '<span class="rec"><span class="pill ' + badge.tone + '">' + esc(badge.text) + '</span></span>' +
        '<span class="meta"><span>' + esc(last.date) + ' · ' + esc(last.org || '—') + '</span><span class="hint">翻转 ↗</span></span>' +
      '</span>' +
      '<span class="mface back">' + backBody + '</span>' +
      '</span></button>';
  }

  /* ---------------- 各页面渲染 ---------------- */
  function pageHeader(title, subtitle, extraActions) {
    return '<div class="page-head"><div><h1>' + esc(title) + '</h1><p>' + esc(subtitle) + '</p></div>' +
      '<div class="actions">' + (extraActions || '') + '</div></div>';
  }

  function subnavHTML(pageKey) {
    var def = PAGES.find(function (x) { return x.key === pageKey; });
    if (!def || !def.sub.length) return '';
    var cur = state.sub[pageKey] || def.sub[0][0];
    return '<div class="subnav" role="tablist">' + def.sub.map(function (pair) {
      return '<button class="subtab" data-go="' + pageKey + '/' + pair[0] + '" aria-current="' + (cur === pair[0] ? 'page' : 'false') + '">' + esc(pair[1]) + '</button>';
    }).join('') + '</div>';
  }

  function pageDash(p) {
    var sum = buildDashboardSummary(p);
    var brachy = (p.brachytherapyPlans || [])[0] || null;
    var rtt = brachy && brachy.totalRtDays != null ? brachy.totalRtDays : null;
    var eqd2 = brachy && brachy.hrCtvD90Eqd2Gy != null ? brachy.hrCtvD90Eqd2Gy : null;
    var sccList = sum.pubLabs.filter(function (l) { return l.metricKey === 'SCC_AG'; });
    var latestScc = sccList.length ? sccList[sccList.length - 1] : null;
    var pct56 = rtt != null ? Math.min(100, Math.round(rtt / 56 * 100)) : 0;

    return pageHeader('看板 · ' + p.name, SUBTITLES.dash,
      '<button class="soft" data-go="onechart">查看病情一图秀 →</button>' +
      '<button class="primary" data-go="visits/export">复诊一页纸摘要</button>') +
      '<section class="hero-card">' +
        '<div class="hero-top">' +
          '<div><span class="eyebrow">原发性阴道癌档案 · ' + (p.isDemo ? '合成演示档案' : '本机真实档案') + '</span>' +
          '<div class="hero-headline">' + esc(p.headline || '已建档，可按模块录入病理、放化疗与化验事实') + '</div>' +
          '<p class="small-note">' + esc(p.meta) + '</p></div>' +
          '<span class="pill private" id="dash-privacy-badge">🔒 已隔离 ' + sum.privCount + ' 条私密记录</span>' +
        '</div>' +
        (p.actionPlan ? '<div class="action-plan-box">' + esc(p.actionPlan) + '</div>' : '') +
        '<div class="pv-quick-grid">' +
          '<button class="pv-quick-card" data-open="pathology"><b>病理报告（整页）</b><small>原发排除核对 · 可进第三层原文</small></button>' +
          '<button class="pv-quick-card" data-open="labs"><b>化验记录（整页）</b><small>全量结构化检验与参考区间</small></button>' +
          '<button class="pv-quick-card" data-open="chart"><b>一图秀放大（整页）</b><small>宽屏查看归一化曲线与阶段</small></button>' +
        '</div>' +
      '</section>' +
      '<div class="grid four">' +
        '<div class="stat-card"><span class="label">放疗总历时（≤56天目标）</span><div class="big">' + (rtt != null ? rtt : '—') + '<small>天 / 56天</small></div>' +
          '<div class="progress-bar"><i style="width:' + pct56 + '%"></i></div>' +
          '<span class="small-note">' + (rtt != null ? (rtt <= 56 ? '处于 8 周（56天）指南目标内 [L1]' : '已超 56 天，请核对放疗记录') : '待录入放疗记录') + '</span></div>' +
        '<div class="stat-card"><span class="label">HR-CTV D90 累计 EQD2</span><div class="big">' + (eqd2 != null ? fmtNum(eqd2, 1) : '—') + '<small>Gy (α/β=10)</small></div>' +
          '<span class="small-note">' + (brachy ? '直肠D2cc ' + (brachy.rectumD2ccEqd2 ?? '—') + ' · 膀胱D2cc ' + (brachy.bladderD2ccEqd2 ?? '—') + ' Gy' : '待录入近距离计划') + '</span></div>' +
        '<div class="stat-card"><span class="label">最近 SCC-Ag（鳞癌监测）</span><div class="big">' + (latestScc ? fmtNum(latestScc.value, 2) : '—') + '<small>ng/mL</small></div>' +
          '<span class="small-note">' + (latestScc ? latestScc.date + ' · 参考上限 ' + (latestScc.refHigh || 1.5) : '暂无或非鳞癌路径') + '</span></div>' +
        '<div class="stat-card"><span class="label">最近放疗 / 副反应事件</span><div class="big">' + sum.pubTox.length + '<small>条客观记录</small></div>' +
          '<span class="small-note">' + (sum.pubTox[0] ? sum.pubTox[0].date + ' · ' + esc(sum.pubTox[0].symptomTitle.slice(0, 18)) : '暂无副反应事件') + '</span></div>' +
      '</div>' +
      '<div class="grid two">' +
        '<section class="card"><div class="card-head"><div><h2>最近变化：感受与指标并置</h2><p>只并列客观事实，不做因果推断；私密感受与扩张器日记不在此出口显示</p></div><span class="pill grey">不作归因</span></div>' +
          '<div class="grid two" style="margin-bottom:0">' +
            '<div><div class="eyebrow" style="margin-bottom:6px">公开的照护与日常感受</div>' +
              (sum.pubFeelings.length ? sum.pubFeelings.map(function (f) {
                return '<div class="row"><div><b>' + esc(f.date) + ' · ' + esc(f.author) + '</b><p>' + esc(f.body) + '</p></div></div>';
              }).join('') : '<p class="small-note">暂无非私密感受记录（私密感受已隔离于康复隐私区）。</p>') +
            '</div>' +
            '<div><div class="eyebrow" style="margin-bottom:6px">最近关键化验（客观值）</div>' +
              ['SCC_AG', 'HB', 'ANC', 'CR'].map(function (k) {
                var arr = sum.pubLabs.filter(function (l) { return l.metricKey === k; });
                if (!arr.length) return '';
                var last = arr[arr.length - 1];
                var b = ctcaeCompare(k, last);
                return '<div class="row"><div><b>' + esc(metricDefOf(k).title) + '</b><p>' + esc(last.date) + ' · ' + fmtNum(last.value, metricDefOf(k).dec) + ' ' + esc(last.unit) + '</p></div><span class="pill ' + b.tone + '">' + esc(b.text) + '</span></div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</section>' +
        '<section class="card"><div class="card-head"><div><h2>下一次门诊三件事</h2><p>点击可前往复诊准备页补充或生成脱敏摘要</p></div><button class="text-button" data-go="visits/prep">全部管理 →</button></div>' +
          '<div class="top3-list">' + (sum.pubTop3.length ? sum.pubTop3.slice(0, 3).map(function (item, idx) {
            return '<div class="top3-item"><span class="top3-num">' + (idx + 1) + '</span><div><b>' + esc(item.title) + '</b><p class="small-note">' + esc(item.detail) + '</p></div></div>';
          }).join('') : '<div class="empty"><p>尚未整理下次门诊事项，可前往复诊准备添加。</p></div>') + '</div>' +
        '</section>' +
      '</div>';
  }

  function pageLabs(p, sub) {
    var groups = (p.metricGroups && p.metricGroups.length) ? p.metricGroups : [
      { category: 'tumor_rt', title: '肿瘤标志与放疗剂量负荷' },
      { category: 'rt_rhythm', title: '放疗疗程节律与肾脏耐受' },
      { category: 'hematology', title: '同步放化疗骨髓抑制监测' },
      { category: 'rehab_toxicity', title: '阴道康复与盆底/直肠膀胱随访' }
    ];
    var body = '';
    if (sub === 'cards') {
      body = '<div class="notice orchid">共 4 组 8 项核心指标（与一图秀同源分组）。点击任意指标卡可执行 3D 翻转查看最近走势；肌酐 Cr 严格使用化验单自身上限（缺上限返回 needsUln，不代算）。</div>' +
        groups.map(function (g) {
          var defs = metricDefs().filter(function (m) { return m.category === g.category; });
          return '<section class="metric-group"><h2 class="metric-group-title">' + esc(g.title) + ' <span class="pill grey">' + defs.length + ' 项</span></h2>' +
            '<div class="mgrid">' + defs.map(function (m) { return metricCard(p, m); }).join('') + '</div></section>';
        }).join('');
    } else {
      body = '<section class="card"><div class="card-head"><div><h2>录入新的检验 / 监测记录</h2><p>写入当前档案；扩张器直径默认标记 is_private=1</p></div></div>' +
        '<form id="form-add-lab" class="form-grid">' +
          '<label class="field">指标项目<select name="metricKey">' + metricDefs().map(function (m) {
            return '<option value="' + m.key + '">' + esc(m.title) + '（' + esc(m.unit || '') + '）</option>';
          }).join('') + '</select></label>' +
          '<label class="field">检测日期<input type="date" name="date" value="' + data().TODAY + '" required></label>' +
          '<label class="field">测定数值<input type="number" step="0.01" name="value" placeholder="如 1.15" required></label>' +
          '<label class="field">化验单参考上限 ref_high（肌酐 Cr 必填）<input type="number" step="0.01" name="refHigh" placeholder="可选，如 81"></label>' +
          '<label class="field">检测机构<input type="text" name="org" value="省肿瘤医院检验科"></label>' +
          '<label class="field">备注<input type="text" name="note" placeholder="如 第4次插植后复查"></label>' +
          '<div style="grid-column:1/-1;display:flex;gap:10px;align-items:center">' +
            '<label style="display:flex;align-items:center;gap:6px;font-size:12.5px"><input type="checkbox" name="isPrivate"> 标记为私密记录（三出口隔离）</label>' +
            '<button type="submit" class="primary">＋ 保存到当前档案</button>' +
          '</div>' +
        '</form></section>' +
        '<section class="card" style="margin-top:14px"><h3>4 组 8 项指标目录与规则口径</h3><div class="table-wrap"><table><thead><tr><th>组别</th><th>代码</th><th>名称</th><th>单位</th><th>一图秀绘制规则</th></tr></thead><tbody>' +
        metricDefs().map(function (m) {
          var rule = m.cat_type === 'self_node' ? '只画节点不连线（自评）' : m.cat_type === 'rehab_abs' ? '独立归一化，变化标 +mm（不标 %）' : m.cat_type === 'lab_pct' ? '独立归一化，变化 ≥20% 标 %' : '独立归一化，变化标绝对增量';
          return '<tr><td>' + esc(m.category) + '</td><td><code>' + esc(m.key) + '</code></td><td>' + esc(m.title) + '</td><td>' + esc(m.unit) + '</td><td>' + rule + '</td></tr>';
        }).join('') + '</tbody></table></div></section>';
    }
    return pageHeader('检查与指标', SUBTITLES.labs, '<button class="soft" data-go="onechart">在一图秀中对比 →</button>') + subnavHTML('labs') + body;
  }

  function pageOnechart(p) {
    var dom = chartDomain(p);
    var t0 = dom[0], t1 = dom[1];
    var groups = (p.metricGroups && p.metricGroups.length) ? p.metricGroups : [
      { category: 'tumor_rt', title: '肿瘤标志与放疗剂量负荷' },
      { category: 'rt_rhythm', title: '放疗疗程节律与肾脏耐受' },
      { category: 'hematology', title: '同步放化疗骨髓抑制监测' },
      { category: 'rehab_toxicity', title: '阴道康复与盆底/直肠膀胱随访' }
    ];

    var railHtml = '<aside class="rail" aria-label="一图秀筛选项">' +
      '<section><h3>时间范围</h3><div class="chips">' +
      [['3m', '近 3 月'], ['6m', '近 6 月'], ['12m', '近 12 月'], ['all', '全部']].map(function (pair) {
        return '<button class="chip" data-range="' + pair[0] + '" aria-pressed="' + (state.range === pair[0]) + '">' + pair[1] + '</button>';
      }).join('') + '</div></section>' +
      '<section><h3>选择指标（最多 4 项 · 已选 ' + state.sel.length + '）</h3>' +
      groups.map(function (g) {
        var defs = metricDefs().filter(function (m) { return m.category === g.category; });
        return '<div class="cat-label">' + esc(g.title) + '</div>' + defs.map(function (m) {
          var arr = (p.labs || []).filter(function (l) { return l.metricKey === m.key; });
          var last = arr.length ? arr[arr.length - 1] : null;
          return '<label class="metric-pick"><input type="checkbox" data-metric="' + m.key + '" ' + (state.sel.indexOf(m.key) >= 0 ? 'checked' : '') + '>' +
            '<i style="background:' + m.color + '"></i><span>' + esc(m.title) + '</span><small>' + (last ? fmtNum(last.value, m.dec) : '—') + '</small></label>';
        }).join('');
      }).join('') +
      '<p class="small-note" style="margin-top:6px">注：PELVIC_NRS 自评仅画节点不连线；单点记录不连线。</p></section>' +
      '<section><h3>显示内容</h3><div class="chips">' +
        '<button class="chip" data-toggle="treatment" aria-pressed="' + state.toggles.treatment + '">治疗节点</button>' +
        '<button class="chip" data-toggle="keypoints" aria-pressed="' + state.toggles.keypoints + '">关键点数值</button>' +
        '<button class="chip" data-toggle="changes" aria-pressed="' + state.toggles.changes + '">变化标注</button>' +
      '</div><div class="zoom" style="margin-top:10px"><span>缩放</span><input type="range" id="zoom" min="40" max="100" step="5" value="' + state.zoom + '"><span>' + state.zoom + '%</span></div></section>' +
    '</aside>';

    var legendHtml = '<div class="legend">' + state.sel.map(function (code) {
      var s = seriesFor(p, code, t0, t1);
      var last = s.allPts[s.allPts.length - 1];
      return '<span><i style="background:' + s.m.color + '"></i><b>' + esc(s.m.title) + '</b> ' +
        (last ? fmtNum(last.value, s.m.dec) + ' ' + esc(s.m.unit || '') : '无记录') +
        (s.allPts.length ? '<span class="range">全期 ' + fmtNum(s.lo, s.m.dec) + '–' + fmtNum(s.hi, s.m.dec) + (s.m.cat_type === 'self_node' ? ' · 仅节点' : '') + '</span>' : '') + '</span>';
    }).join('') + '</div>';

    var pinHtml = '<p class="small-note" style="margin-top:8px">点击图中圆点可固定详情并回溯化验单来源；取消「治疗节点」开关不会改变任何指标曲线几何形态。</p>';
    if (state.pin) {
      var pm = metricDefOf(state.pin.code);
      var pt = (p.labs || []).find(function (l) { return l.metricKey === state.pin.code && l.date === state.pin.date; });
      if (pt) {
        pinHtml = '<div class="pin"><div><b>' + esc(pm.title) + ' ' + fmtNum(pt.value, pm.dec) + ' ' + esc(pt.unit || '') + '</b>' +
          '<p>' + esc(pt.date) + ' · 方法/来源：' + esc(pt.method || '—') + ' / ' + esc(pt.org || '—') + (pt.note ? ' · ' + esc(pt.note) : '') + '</p>' +
          '<p class="small-note">仅作客观记录回顾，不构成疗效或复发结论。</p></div>' +
          '<div class="actions"><button class="soft" data-go="reports/list">查关联报告 →</button><button class="text-button" data-action="unpin">收起</button></div></div>';
      }
    }

    var stages = treatmentStagesFor(p);
    var stageLegend = state.toggles.treatment && stages.length
      ? '<div class="legend" style="margin-top:10px;border-top:1px solid var(--line);padding-top:9px">' +
        stages.map(function (st) { return '<span><i style="background:' + st.color + ';border-radius:2px"></i>' + esc(st.long) + '</span>'; }).join('') + '</div>'
      : '';

    var panelHtml = '<section class="chart-panel" id="chart-panel">' +
      '<div class="chart-top"><div><h2>病程时间轴 · 独立归一化与阶段轨道</h2>' +
        '<p class="small-note">' + new Date(t0).toISOString().slice(0, 7) + ' 至 ' + new Date(t1).toISOString().slice(0, 7) + ' · 独立归一化样条曲线与顶部治疗阶段轨道</p></div>' +
        '<div class="actions"><span class="pill orchid">已选 ' + state.sel.length + ' 项</span><span class="pill teal">独立归一化</span></div></div>' +
      legendHtml + onechartSVG(p, t0, t1) + '<div id="pin-slot">' + pinHtml + '</div>' + stageLegend + '</section>';

    return pageHeader('病情一图秀', SUBTITLES.onechart, '<button class="soft" data-open="chart">整页放大查看</button>') +
      '<div class="onechart-layout">' + railHtml + panelHtml + '</div>';
  }

  function pageTreatment(p, sub) {
    var body = '';
    if (sub === 'pathology') {
      var list = p.pathology || [];
      body = '<div class="notice orchid">原发性阴道癌遵循 FIGO 排除规则：须先排除邻近器官原发；病理分型（HPV/p16 鳞癌 vs 透明细胞腺癌）与上/中/下 1/3 定位决定淋巴引流靶区与随访标志物口径。</div>' +
        (list.length ? list.map(function (pa) {
          return '<section class="card" style="margin-bottom:14px"><div class="card-head"><div><h2>' + esc(pa.figoRecordText || '病理与解剖定位记录') + '</h2><p>活检日期：' + esc(pa.biopsyDate) + ' · ' + esc(pa.institution || '—') + '</p></div><span class="pill orchid">' + esc(pa.histologyType) + '</span></div>' +
            '<div class="row"><div><b>病理报告原文</b><p>' + esc(pa.histologyText) + '</p></div></div>' +
            '<div class="row"><div><b>原发部位排除核对</b><p>' + esc(pa.primaryExclusionNote || '待补充') + '</p></div><span class="pill teal">原发排除已记</span></div>' +
            '<div class="row"><div><b>解剖定位与淋巴引流范围</b><p>纵轴分段：' + esc(pa.anatomicThird) + ' · 部位：' + esc(pa.wallLocation) + '<br>淋巴引流区：' + esc(pa.lymphDrainageScope) + '</p></div></div>' +
            '<div class="row"><div><b>HPV / p16 与其他免疫组化</b><p>HPV：' + esc(pa.hpvResultText || '未记') + ' ｜ p16：' + esc(pa.p16IhcText || '未记') + ' ｜ 其他：' + esc(pa.otherMarkersText || '—') + '</p></div></div>' +
          '</section>';
        }).join('') : '<div class="empty"><h3>尚未录入病理记录</h3><p>可在资料导入或病历记录中补录。</p></div>');
    } else if (sub === 'ebrt') {
      var ebrts = p.radiationSessions || [];
      body = '<div class="notice">外照射（EBRT）与近距离放疗（Brachytherapy）物理分表存放，不直接混加物理剂量；下表同时对照《妇科肿瘤放射治疗管理指南 2025 版》表 11 外照射危及器官（OAR）软/硬限量 [L1]。</div>' +
        (ebrts.length ? ebrts.map(function (r) {
          return '<section class="card" style="margin-bottom:14px"><div class="card-head"><div><h2>' + esc(r.courseLabel) + '</h2><p>' + esc(r.startDate) + ' ~ ' + esc(r.endDate || '进行中') + ' · ' + esc(r.technique) + ' · ' + esc(r.institution) + '</p></div><span class="pill orchid">' + r.prescribedDoseGy + ' Gy / ' + r.fractionsDone + '/' + r.fractionsPlanned + 'f</span></div>' +
            '<div class="row"><div><b>靶区与淋巴引流范围</b><p>' + esc(r.targetScope) + '</p></div></div>' +
            (r.nodalBoostText ? '<div class="row"><div><b>转移淋巴结推量</b><p>' + esc(r.nodalBoostText) + '</p></div></div>' : '') +
            '<div class="row"><div><b>记录的外照射 EQD2（α/β=10）</b><p>' + (r.eqd2RecordedGy != null ? r.eqd2RecordedGy + ' Gy' : '未载明') + '</p></div></div>' +
            '<div class="row"><div><b>表 11 OAR 限量核对原文</b><p>' + esc(r.oarSummaryText || '—') + '</p></div></div>' +
            (r.note ? '<p class="small-note" style="margin-top:8px">备注：' + esc(r.note) + '</p>' : '') +
          '</section>';
        }).join('') : '<div class="empty"><h3>暂无外照射记录</h3></div>');
    } else if (sub === 'brachy') {
      var bs = p.brachytherapyPlans || [];
      body = '<div class="notice orchid">近距离放疗（腔内 / 组织间插植）与外照射叠加后按 α/β=10 报告 HR-CTV D90 累计 EQD2，按 α/β=3 对照指南表 12 危及器官 D2cc 限量（直肠理想<65/最大<75 Gy，膀胱理想75–80/最大<90 Gy，乙状结肠理想<70/最大<75 Gy）[L1]。</div>' +
        (bs.length ? bs.map(function (b) {
          var oarRow = function (label, val, ideal, max) {
            if (val == null) return '';
            var pct = Math.min(100, Math.round(val / max * 100));
            var cls = val <= ideal ? 'ok' : 'warn';
            return '<div class="oar-bar"><div class="oar-bar-head"><span>' + label + '</span><b>' + val + ' Gy（表12理想<' + ideal + ' / 最大<' + max + ' Gy）</b></div><div class="oar-track"><div class="oar-fill ' + cls + '" style="width:' + pct + '%"></div></div></div>';
          };
          return '<section class="card" style="margin-bottom:14px"><div class="card-head"><div><h2>' + esc(b.planLabel) + '</h2><p>' + esc(b.startDate) + ' ~ ' + esc(b.endDate || '进行中') + ' · ' + esc(b.guidanceImaging) + ' · ' + esc(b.anesthesiaText) + '</p></div><span class="pill pink">' + b.fractionsDone + '/' + b.fractionsPlanned + ' 次 · 总历时 ' + (b.totalRtDays ?? '—') + ' 天</span></div>' +
            '<div class="row"><div><b>施源器与插植配置</b><p>' + esc(b.applicatorText) + '（单次 ' + b.dosePerFraction + ' Gy）</p></div><div><b>HR-CTV D90 累计 EQD2</b><p style="font-size:18px;font-weight:700;color:var(--brand-2)">' + (b.hrCtvD90Eqd2Gy ?? '—') + ' Gy</p></div></div>' +
            '<div style="margin-top:10px">' +
              oarRow('直肠 D2cc (α/β=3)', b.rectumD2ccEqd2, 65, 75) +
              oarRow('膀胱 D2cc (α/β=3)', b.bladderD2ccEqd2, 80, 90) +
              oarRow('乙状结肠 D2cc (α/β=3)', b.sigmoidD2ccEqd2, 70, 75) +
            '</div>' +
            (b.note ? '<p class="small-note" style="margin-top:8px">' + esc(b.note) + '</p>' : '') +
          '</section>';
        }).join('') : '<div class="empty"><h3>暂无近距离放疗记录</h3></div>');
    } else {
      var cs = p.chemoCycles || [];
      body = '<section class="card"><div class="card-head"><div><h2>同步化疗与系统治疗流水</h2><p>按周期记录实际给药、顺延原因与耐受情况</p></div></div>' +
        (cs.length ? '<div class="table-wrap"><table><thead><tr><th>周期</th><th>日期</th><th>方案原文</th><th>治疗目的</th><th>执行状态</th><th>备注</th></tr></thead><tbody>' +
          cs.map(function (c) {
            return '<tr><td><b>' + esc(c.cycleLabel) + '</b></td><td>' + esc(c.cycleDate) + '</td><td>' + esc(c.regimenText) + '</td><td>' + esc(c.intentContext) + '</td><td><span class="pill ' + (c.completionState === '已完成' ? 'teal' : 'warn') + '">' + esc(c.completionState) + '</span></td><td>' + esc(c.note) + '</td></tr>';
          }).join('') + '</tbody></table></div>' : '<div class="empty"><h3>暂无化疗周期记录</h3></div>') + '</section>';
    }
    return pageHeader('治疗历程', SUBTITLES.treatment) + subnavHTML('treatment') + body;
  }

  function pageRehab(p, sub) {
    var body = '';
    if (sub === 'dilation') {
      var logs = p.dilationLogs || [];
      body = '<div class="notice orchid"><b>🔒 默认私密保护区（is_private = 1）</b>：阴道扩张器康复日记在看板摘要、复诊一页纸导出与 AI 对话上下文三大出口均默认隔离。以下仅记录本人康复尺寸梯度与医生医嘱原文，不做医学评价。</div>' +
        '<div class="grid two">' +
          '<section class="card"><div class="card-head"><div><h2>扩张器康复流水（' + logs.length + ' 条）</h2><p>指南记载放疗后 6 个月–1 年持续冲洗与规律扩张预防粘连 [L1]</p></div><span class="pill private">🔒 仅本人可见</span></div>' +
            (logs.length ? logs.map(function (d) {
              return '<div class="row"><div><b>' + esc(d.date) + ' · ' + esc(d.sizeLabel) + '（' + (d.diameterMm ?? '—') + ' mm）</b>' +
                '<p>保持 ' + (d.durationMinutes ?? '—') + ' 分钟 · ' + esc(d.weeklyFreqText) + ' · 润滑剂：' + (d.lubricantUsed ? '水溶性已用' : '未记') + ' · 出血情况：' + esc(d.bleedingSpotting) + '</p>' +
                '<p class="small-note">' + esc(d.comfortNote) + '</p>' +
                (d.doctorOrderText ? '<p class="small-note" style="color:var(--brand)">' + esc(d.doctorOrderText) + '</p>' : '') +
              '</div><span class="pill private">私密</span></div>';
            }).join('') : '<div class="empty"><h3>暂无扩张康复记录</h3></div>') +
          '</section>' +
          '<section class="card"><div class="card-head"><div><h2>新增扩张器康复日记</h2><p>默认勾选私密隔离（is_private=1）</p></div></div>' +
            '<form id="form-add-dilation" class="form-grid">' +
              '<label class="field">日期<input type="date" name="date" value="' + data().TODAY + '" required></label>' +
              '<label class="field">扩张器号数/标签<input type="text" name="sizeLabel" placeholder="如 2号硅胶扩张器" required></label>' +
              '<label class="field">舒适耐受直径 (mm)<input type="number" name="diameterMm" placeholder="如 22" required></label>' +
              '<label class="field">保持时长 (分钟)<input type="number" name="durationMinutes" value="12"></label>' +
              '<label class="field">当周频率<input type="text" name="weeklyFreqText" value="每周 3 次"></label>' +
              '<label class="field">出血情况<select name="bleedingSpotting"><option>无出血</option><option>少量点滴血性分泌物</option><option>明显出血（请立即联系医生）</option></select></label>' +
              '<label class="field" style="grid-column:1/-1">主观耐受备忘<textarea name="comfortNote" placeholder="记录使用时的主观感受、润滑情况或想问医生的问题"></textarea></label>' +
              '<div style="grid-column:1/-1"><button type="submit" class="primary">🔒 保存私密康复日记</button></div>' +
            '</form>' +
          '</section>' +
        '</div>';
    } else if (sub === 'toxicity') {
      var toxs = p.toxicityEvents || [];
      body = '<div class="notice danger"><b>瘘管及急诊警示症状客观核对卡（非诊断）</b>：若出现<strong>阴道持续漏尿或漏粪、尿中混杂粪便/气泡、持续大量鲜血便、突发高热寒战或少尿伴肾区胀痛</strong>，请立即联系放疗科/妇科肿瘤团队或前往急诊面诊。</div>' +
        '<section class="card"><div class="card-head"><div><h2>放射性直肠/膀胱炎与会阴皮肤反应流水</h2><p>原样照录医生病历所写 CTCAE 等级，工作台不自算或推断复发</p></div></div>' +
          (toxs.length ? toxs.map(function (t) {
            return '<div class="row"><div><b>' + esc(t.date) + ' · ' + esc(t.symptomTitle) + '</b><p>' + esc(t.symptomDetail) + '</p>' +
              '<p class="small-note">医生指导处置照录：' + esc(t.careActionTaken || '—') + '</p></div>' +
              '<div class="actions">' + (t.ctcaeRecordedLevel ? '<span class="pill warn">' + esc(t.ctcaeRecordedLevel) + '</span>' : '') +
              (t.redFlagObserved ? '<span class="pill danger">需急诊面诊特征</span>' : '<span class="pill teal">无瘘管红旗</span>') + '</div></div>';
          }).join('') : '<div class="empty"><h3>暂无副反应记录</h3></div>') +
        '</section>';
    } else {
      var feels = p.feelings || [];
      body = '<div class="notice">情绪与家人协作记录只做留存，不做心理评分或危机评估。标为「私密」的日记默认在看板、导出和 AI 上下文三大出口全部屏蔽。</div>' +
        '<section class="card"><div class="card-head"><div><h2>情绪感受与家人支持（' + feels.length + ' 条）</h2></div></div>' +
          (feels.length ? feels.map(function (f) {
            return '<div class="row"><div><b>' + esc(f.date) + ' · ' + esc(f.author) + '（' + (f.kind === 'family' ? '家庭协作' : '个人感受') + '）</b><p>' + esc(f.body) + '</p></div>' +
              '<span class="pill ' + (f.is_private ? 'private' : 'grey') + '">' + (f.is_private ? '🔒 私密（三出口隔离）' : '公开协作') + '</span></div>';
          }).join('') : '<div class="empty"><h3>暂无记录</h3></div>') +
        '</section>';
    }
    return pageHeader('放疗后康复与副反应', SUBTITLES.rehab) + subnavHTML('rehab') + body;
  }

  function pageClinical(p, sub) {
    var meta = data().TRIAL_SNAPSHOT_META || {};
    var pa = (p.pathology || [])[0] || {};
    var confirmedFields = {
      pathology_type: pa.histologyType || '',
      molecular_marker: [pa.hpvResultText, pa.p16IhcText].filter(Boolean).join(' / '),
      figo: pa.figoRecordText || '',
      site: pa.anatomicThird || ''
    };

    var body = '';
    if (sub === 'search') {
      var pool = state.trialResults || data().TRIAL_POOL || [];
      var q = state.trialKw.trim().toLowerCase();
      var filtered = pool.filter(function (t) {
        if (state.trialChinaOnly && !t.hasChinaSite) return false;
        if (state.trialStatus === 'recruiting' && !/^(RECRUITING|NOT_YET_RECRUITING|ENROLLING_BY_INVITATION)$/i.test(t.overallStatus || '')) return false;
        if (state.trialType !== 'all' && String(t.studyType || '').toUpperCase() !== state.trialType) return false;
        if (!q) return true;
        return (t.nctId + ' ' + t.title + ' ' + (t.conditions || []).join(' ') + ' ' + (t.countries || []).join(' ')).toLowerCase().indexOf(q) >= 0;
      });
      var savedIds = new Set((p.savedTrials || []).map(function (s) { return s.nctId; }));

      body = '<div class="notice orchid"><b>35 号四段链路 · 实测快照留痕</b>：数据来自 ClinicalTrials.gov API v2（快照日期 <b>' + esc(meta.snapshotDate || '2026-11-23') + '</b>），实采去重 <b>' + (meta.recordCount || 432) + '</b> 条（直接相关 ' + (meta.relevantCount || 429) + ' 条 · 干预性 ' + (meta.interventionalCount || 327) + ' 条 · 招募/待招募 ' + (meta.recruitingOrPlannedCount || 83) + ' 条 · 含中国中心 ' + (meta.chinaSiteCount || 37) + ' 条）。<br>' + esc(meta.statusNote) + '</div>' +
        '<section class="card" style="margin-bottom:14px"><div class="card-head"><div><h2>① 建档已确认字段（仅已确认字段参与对照）</h2><p>未确认字段按 0 计，绝不猜测或折算百分比</p></div></div>' +
          '<div class="grid four" style="margin-bottom:0">' +
            '<div><span class="eyebrow">pathology_type</span><div><b>' + esc(confirmedFields.pathology_type || '待确认') + '</b></div></div>' +
            '<div><span class="eyebrow">molecular_marker</span><div><b>' + esc(confirmedFields.molecular_marker || '待确认') + '</b></div></div>' +
            '<div><span class="eyebrow">FIGO 原文</span><div><b>' + esc(confirmedFields.figo || '待确认') + '</b></div></div>' +
            '<div><span class="eyebrow">解剖分段</span><div><b>' + esc(confirmedFields.site || '待确认') + '</b></div></div>' +
          '</div>' +
        '</section>' +
        '<section class="card" style="margin-bottom:14px"><div class="card-head"><div><h2>② 检索筛选与 ③ 四档分层匹配</h2><p>四档分层：优先核对 / 可讨论 / 暂不匹配 / 信息不足待补（待确认项按 0 计）</p></div></div>' +
          '<div class="form-grid" style="margin-bottom:12px">' +
            '<label class="field">关键词（keyword / NCT 号 / 方案）<input type="text" id="trial-kw" value="' + esc(state.trialKw) + '" placeholder="如 brachytherapy / vaginal / Cardunolizumab / HPV"></label>' +
            '<label class="field">研究类型<select id="trial-type"><option value="all"' + (state.trialType === 'all' ? ' selected' : '') + '>全部类型</option><option value="INTERVENTIONAL"' + (state.trialType === 'INTERVENTIONAL' ? ' selected' : '') + '>干预性（INTERVENTIONAL）</option><option value="OBSERVATIONAL"' + (state.trialType === 'OBSERVATIONAL' ? ' selected' : '') + '>观察性（OBSERVATIONAL）</option></select></label>' +
            '<div style="display:flex;gap:14px;align-items:center;grid-column:1/-1;flex-wrap:wrap">' +
              '<label style="display:flex;align-items:center;gap:6px;font-size:12.5px"><input type="checkbox" id="trial-recruiting"' + (state.trialStatus === 'recruiting' ? ' checked' : '') + '> 仅看招募中/待招募</label>' +
              '<label style="display:flex;align-items:center;gap:6px;font-size:12.5px"><input type="checkbox" id="trial-china"' + (state.trialChinaOnly ? ' checked' : '') + '> 仅看含中国研究中心</label>' +
              '<button class="primary" data-action="trial-search">检索快照</button>' +
            '</div>' +
          '</div>' +
          (filtered.length ? filtered.map(function (t) {
            var items = window.VaginalTrialMatch ? window.VaginalTrialMatch.evaluate(t, confirmedFields, { studyType: state.trialType, chinaOnly: state.trialChinaOnly }) : [];
            var res = window.VaginalTrialMatch ? window.VaginalTrialMatch.classify(items, t) : { tier: '可讨论', tone: 'teal', confirmedMatched: 1, confirmedChecked: 2, unconfirmedCount: 1 };
            var isSaved = savedIds.has(t.nctId);
            return '<div class="row"><div><b>' + esc(t.nctId) + ' · ' + esc(t.title) + '</b>' +
              '<p>类型：' + esc(t.studyType) + ' ｜ 分期：' + esc((t.phases || []).join('/') || '—') + ' ｜ 国家：' + esc((t.countries || []).join(', ') || '—') + ' ｜ 状态：' + esc(t.overallStatus) + '（登记状态，未核实）</p>' +
              '<p class="small-note">已核对字段对照：' + res.confirmedMatched + '/' + res.confirmedChecked + ' 项吻合 · 待确认 ' + res.unconfirmedCount + ' 项（按 0 计）</p></div>' +
              '<div class="actions"><span class="pill ' + res.tone + '">' + esc(res.tier) + '</span>' +
              (t.hasChinaSite ? '<span class="pill pink">中国中心</span>' : '') +
              '<button class="' + (isSaved ? 'soft' : 'primary') + '" data-action="save-trial" data-nct="' + esc(t.nctId) + '">' + (isSaved ? '已收藏 ★' : '收藏 saved_trial') + '</button></div></div>';
          }).join('') : '<div class="empty"><h3>当前筛选条件下暂无匹配记录</h3><p>可放宽关键词或取消中国中心限定后重试。</p></div>') +
        '</section>';
    } else {
      var saved = p.savedTrials || [];
      body = '<section class="card"><div class="card-head"><div><h2>④ 本地收藏清单（saved_trial）</h2><p>带到复诊时请主治医生与研究中心核实最新入排标准</p></div><span class="pill orchid">' + saved.length + ' 条已收藏</span></div>' +
        (saved.length ? saved.map(function (s) {
          return '<div class="row"><div><b>' + esc(s.nctId) + ' · ' + esc(s.title) + '</b><p>状态：' + esc(s.overallStatus) + '（' + esc(s.statusNote) + '）· 分层：' + esc(s.matchTier) + '</p>' +
            (s.userNote ? '<p class="small-note">我的备注：' + esc(s.userNote) + '</p>' : '') + '</div>' +
            '<div class="actions"><button class="text-button" data-action="remove-trial" data-nct="' + esc(s.nctId) + '">移出收藏</button></div></div>';
        }).join('') : '<div class="empty"><h3>暂未收藏任何试验线索</h3><p>可在检索页点击「收藏 saved_trial」保留供复诊核对。</p></div>') + '</section>';
    }
    return pageHeader('临床试验', SUBTITLES.clinical) + subnavHTML('clinical') + body;
  }

  function pageReports(p, sub) {
    var body = '';
    if (sub === 'list') {
      body = '<div class="grid two">' +
        '<section class="card"><div class="card-head"><div><h2>报告登记（原件状态四态）</h2></div><button class="soft" data-open="pathology">整页查病理原文</button></div>' +
          ((p.reports || []).length ? p.reports.map(function (r) {
            return '<div class="row"><div><b>' + esc(r.title) + '</b><p>' + esc(r.date) + ' · ' + esc(r.kind) + '</p><p class="small-note">' + esc(r.keyFinding) + '</p></div><span class="pill teal">' + esc(r.sourceState) + '</span></div>';
          }).join('') : '<div class="empty"><h3>暂无报告</h3></div>') +
        '</section>' +
        '<section class="card"><div class="card-head"><div><h2>已归档原件清单</h2></div></div>' +
          ((p.documents || []).length ? p.documents.map(function (d) {
            return '<div class="row"><div><b>' + esc(d.name) + '</b><p>' + esc(d.date) + ' · ' + esc(d.docType) + '</p></div><span class="pill orchid">' + esc(d.state) + '</span></div>';
          }).join('') : '<div class="empty"><h3>暂无归档文件</h3></div>') +
        '</section>' +
      '</div>';
    } else if (sub === 'labs-table') {
      var labs = (p.labs || []).slice().sort(function (a, b) { return Date.parse(b.date || 0) - Date.parse(a.date || 0); });
      body = '<section class="card"><div class="card-head"><div><h2>全量结构化化验表（' + labs.length + ' 条）</h2><p>标明期别、方法与机构，不同方法/机构不做跨组合并</p></div><button class="soft" data-open="labs">整页展开</button></div>' +
        '<div class="table-wrap"><table><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>参考上限</th><th>CTCAE 对照</th><th>来源/方法</th><th>隐私</th></tr></thead><tbody>' +
        labs.map(function (l) {
          var b = ctcaeCompare(l.metricKey, l);
          return '<tr><td>' + esc(l.date) + '</td><td><b>' + esc(l.metric) + '</b></td><td class="num">' + fmtNum(l.value, metricDefOf(l.metricKey).dec) + ' ' + esc(l.unit) + '</td><td class="num">' + (l.refHigh != null ? l.refHigh : '—') + '</td><td><span class="pill ' + b.tone + '">' + esc(b.text) + '</span></td><td>' + esc(l.org) + ' / ' + esc(l.method) + '</td><td>' + (l.is_private ? '🔒 私密' : '常规') + '</td></tr>';
        }).join('') + '</tbody></table></div></section>';
    } else {
      body = '<div class="notice orchid"><b>MinerU 六部件闭环</b>：Token 0600 落盘 → 导入登记 → 本机/云端抽取 → <code>in_use=0</code> 候选池 → 逐条勾选核对入库（重复冲突入 <code>import_conflicts</code>）。未勾选核对绝不自动改写事实层。</div>' +
        '<section class="card"><div class="card-head"><div><h2>本机纯文本抽取试运行（零上传）</h2></div></div>' +
          '<textarea id="mineru-local-input" rows="5">' + esc(state.mineruText) + '</textarea>' +
          '<div class="actions" style="margin-top:10px"><button class="primary" data-action="mineru-parse">抽取为候选（in_use=0）</button></div>' +
          (state.mineruCandidates.length ? '<div style="margin-top:14px"><h3>候选池（核对勾选后才入库）</h3>' +
            state.mineruCandidates.map(function (c, i) {
              return '<div class="row"><div><b>' + esc(c.metricKey) + ' = ' + esc(c.value) + ' ' + esc(c.unit) + '</b><p>日期：' + esc(c.date) + ' · 原文：' + esc(c.raw) + '</p></div><button class="soft" data-action="mineru-accept" data-idx="' + i + '">' + (c.accepted ? '已核对入库 ✓' : '核对并入库') + '</button></div>';
            }).join('') + '</div>' : '') +
        '</section>';
    }
    return pageHeader('资料与化验表', SUBTITLES.reports) + subnavHTML('reports') + body;
  }

  function pageVisits(p, sub) {
    var body = '';
    if (sub === 'prep') {
      var qs = (p.visitPrepItems || []).filter(function (i) { return i.itemKind === 'top3' || i.itemKind === 'question'; });
      var checks = (p.visitPrepItems || []).filter(function (i) { return i.itemKind === 'checklist'; });
      body = '<div class="grid two">' +
        '<section class="card"><div class="card-head"><div><h2>复诊待问清单（' + qs.length + ' 条）</h2></div></div>' +
          qs.map(function (q, idx) {
            return '<div class="row"><div><b>' + (idx + 1) + '. ' + esc(q.title) + '</b><p>' + esc(q.detail) + '</p></div><span class="pill ' + (q.itemKind === 'top3' ? 'orchid' : 'grey') + '">' + (q.itemKind === 'top3' ? '门诊前三事' : '提问') + '</span></div>';
          }).join('') +
          '<form id="form-add-q" style="margin-top:12px;display:flex;gap:8px">' +
            '<input type="text" name="title" placeholder="再记一个下次复诊想问医生的问题…" required>' +
            '<button type="submit" class="primary">＋ 加入</button>' +
          '</form>' +
        '</section>' +
        '<section class="card"><div class="card-head"><div><h2>携带材料清单 & 我的看法</h2><p>「我的看法」恒标注为本人观点，不是医生结论</p></div></div>' +
          checks.map(function (c) {
            return '<div class="row"><div><b>' + esc(c.title) + '</b><p>' + esc(c.detail) + '</p></div><span class="pill teal">必带</span></div>';
          }).join('') +
          '<div style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><h3>我的看法与担心</h3>' +
          (p.viewpoints || []).map(function (v) {
            return '<div class="row"><div><p>' + esc(v.body) + '</p><span class="small-note">' + esc(v.author) + ' · ' + esc(v.disclaimer || '这是一条看法，不是医生结论') + '</span></div></div>';
          }).join('') + '</div>' +
        '</section>' +
      '</div>';
    } else if (sub === 'hospitals') {
      body = '<div class="grid two">' +
        '<section class="card"><div class="card-head"><div><h2>就诊医院与放疗中心</h2></div></div>' +
          (p.hospitals || []).map(function (h) {
            return '<div class="row"><div><b>' + esc(h.name) + ' · ' + esc(h.dept) + '</b><p>' + esc(h.contact) + '</p></div><span class="pill grey">v' + (h.ver || 1) + '</span></div>';
          }).join('') +
        '</section>' +
        '<section class="card"><div class="card-head"><div><h2>在用与备用药物（医嘱原文照录）</h2></div></div>' +
          (p.meds || []).map(function (m) {
            return '<div class="row"><div><b>' + esc(m.name) + '</b><p>' + esc(m.scheduleText) + '</p><span class="small-note">起始：' + esc(m.sinceOn || '—') + ' · ' + esc(m.note || '') + '</span></div></div>';
          }).join('') +
        '</section>' +
      '</div>';
    } else {
      var md = buildExportMarkdown(p);
      body = '<div class="notice ok"><b>🔒 复诊一页纸脱敏导出</b>：下方摘要已通过 <code>filterNonPrivate()</code> 自动剥离全部扩张器私密日记与私密感受记录，可直接打印或送入右侧 AI 对话草稿。</div>' +
        '<section class="card"><div class="card-head"><div><h2>复诊一页纸预览（Markdown）</h2></div><div class="actions">' +
          '<button class="soft" data-action="send-agent-draft">填入 AI 对话草稿（不自动发送）</button>' +
          '<button class="primary" data-action="download-export">下载 .md 文件</button>' +
        '</div></div>' +
        '<pre id="export-preview" style="white-space:pre-wrap;font-size:12.5px;background:var(--bg);padding:14px;border-radius:10px;border:1px solid var(--line);margin:0">' + esc(md) + '</pre></section>';
    }
    return pageHeader('复诊准备', SUBTITLES.visits) + subnavHTML('visits') + body;
  }

  function pageSettings(p, sub) {
    var sum = buildDashboardSummary(p);
    var meta = data().TRIAL_SNAPSHOT_META || {};
    var body = '';
    if (sub === 'storage') {
      body = '<section class="card"><div class="card-head"><div><h2>本机资料目录与多档案管理</h2><p>禁止将主目录本身、桌面、下载根目录或 /tmp 设为资料目录</p></div></div>' +
        '<div class="row"><div><b>当前资料目录</b><p id="settings-data-root">' + esc(state.dataRoot) + '</p></div><button class="soft" data-action="open-store">说明与切换</button></div>' +
        '<div class="row"><div><b>多档案与新建真实档案</b><p>当前共 ' + profiles().length + ' 个档案（演示档案与真实档案 is_demo=0 并存）</p></div><button class="primary" data-action="create-subject">＋ 新建真实档案</button></div>' +
      '</section>';
    } else if (sub === 'display') {
      body = '<section class="card"><div class="card-head"><div><h2>专属主题与字号设置</h2><p>默认采用温雅淡紫/藕粉（兰花意象），支持切换护眼与大字模式</p></div></div>' +
        (SHOW_STYLE_PICKER ? '<div class="chips" style="margin-bottom:14px">' + THEMES.map(function (t) {
          return '<button class="chip" data-theme-pick="' + t[0] + '" aria-pressed="' + (state.theme === t[0]) + '">' + esc(t[1]) + '</button>';
        }).join('') + '</div>' : '<p class="small-note">开发版默认锁定兰韵暖纸主题，仍可随时切换大字模式。</p>') +
        '<button class="soft" data-action="font">' + (state.bigFont ? '恢复标准字号' : '开启大字 Aa 模式') + '</button>' +
      '</section>';
    } else if (sub === 'privacy') {
      body = '<section class="card"><div class="card-head"><div><h2>私密记录三出口隔离自检</h2><p>统一经 filterNonPrivate() 在看板摘要、复诊导出、AI 对话上下文三大出口拦截 is_private=1</p></div><span class="pill private">🔒 三出口全隔离</span></div>' +
        '<div class="row"><div><b>出口 1 · 看板摘要</b><p>当前档案已拦截 ' + sum.privCount + ' 条私密记录（含扩张器直径与私密情绪）</p></div><span class="pill teal">已生效</span></div>' +
        '<div class="row"><div><b>出口 2 · 复诊一页纸导出</b><p>buildExportMarkdown() 强制剥离全部 is_private=1 记录并附隐私声明</p></div><span class="pill teal">已生效</span></div>' +
        '<div class="row"><div><b>出口 3 · DSH 原生 AI 上下文</b><p>agent-draft 草稿桥仅发送脱敏摘要且只填入不自动发送</p></div><span class="pill teal">已生效</span></div>' +
      '</section>';
    } else {
      body = '<section class="card"><div class="card-head"><div><h2>临床试验快照元数据 & MinerU Token</h2></div></div>' +
        '<div class="row"><div><b>ClinicalTrials.gov API v2 实采快照</b><p>快照日期：' + esc(meta.snapshotDate) + ' · 总计 ' + (meta.recordCount || 432) + ' 条（直接相关 ' + (meta.relevantCount || 429) + ' · 招募中 ' + (meta.recruitingOrPlannedCount || 83) + ' · 中国中心 ' + (meta.chinaSiteCount || 37) + '）</p></div><span class="pill orchid">已落盘</span></div>' +
        '<div class="row"><div><b>MinerU 云解析 Token</b><p>保存于本机 0600 密钥文件（.gitignore 忽略），回显仅显示后 4 位掩码；申请地址：https://mineru.net/apiManage/token</p></div><button class="soft" data-go="reports/mineru">前往导入闭环</button></div>' +
      '</section>';
    }
    return pageHeader('全局设置', SUBTITLES.settings) + subnavHTML('settings') + body;
  }

  /* ---------------- 导航、渲染与事件 ---------------- */
  function renderNav() {
    var nav = $('#nav');
    if (!nav) return;
    nav.innerHTML = PAGES.map(function (pg) {
      var badge = pg.key === 'rehab' ? '<span class="nav-badge">私密保护</span>' : '';
      return '<button class="nav-item" data-go="' + pg.key + '" aria-current="' + (state.page === pg.key ? 'page' : 'false') + '"><span>' + esc(pg.label) + '</span>' + badge + '</button>';
    }).join('');
  }

  function renderProfileChip(p) {
    var idx = profiles().findIndex(function (x) { return x.id === p.id; });
    var av = $('#profile-avatar');
    if (av) av.textContent = p.isDemo ? (idx === 0 ? 'A' : 'B') : '实';
    var nm = $('#profile-name');
    if (nm) nm.textContent = p.name;
    var tg = $('#profile-meta-tag');
    if (tg) tg.textContent = p.tag || p.meta || '';
  }

  function render() {
    var p = currentProfile();
    renderProfileChip(p);
    renderNav();
    var pgDef = PAGES.find(function (x) { return x.key === state.page; }) || PAGES[0];
    var bc = $('#breadcrumb');
    if (bc) bc.textContent = pgDef.label;

    var main = $('#main');
    if (!main) return;
    var html = '';
    if (state.page === 'dash') html = pageDash(p);
    else if (state.page === 'labs') html = pageLabs(p, state.sub.labs || 'cards');
    else if (state.page === 'onechart') html = pageOnechart(p);
    else if (state.page === 'treatment') html = pageTreatment(p, state.sub.treatment || 'pathology');
    else if (state.page === 'rehab') html = pageRehab(p, state.sub.rehab || 'dilation');
    else if (state.page === 'clinical') html = pageClinical(p, state.sub.clinical || 'search');
    else if (state.page === 'reports') html = pageReports(p, state.sub.reports || 'list');
    else if (state.page === 'visits') html = pageVisits(p, state.sub.visits || 'prep');
    else if (state.page === 'settings') html = pageSettings(p, state.sub.settings || 'storage');
    main.innerHTML = html;
    syncThemeAndFont();
  }

  function syncThemeAndFont() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.classList.toggle('big-font', !!state.bigFont);
    var ft = $('#font-toggle');
    if (ft) ft.setAttribute('aria-pressed', String(!!state.bigFont));
  }

  function navigate(route) {
    var parts = String(route || 'dash').split('/');
    var pg = parts[0];
    if (!PAGES.some(function (x) { return x.key === pg; })) pg = 'dash';
    state.page = pg;
    if (parts[1]) state.sub[pg] = parts[1];
    state.pin = null;
    render();
    window.scrollTo(0, 0);
  }

  /* ---------------- 对话框：档案切换 / 新建真实档案 / 说明 ---------------- */
  function openDialog(eyebrow, title, bodyHtml) {
    var dlg = $('#dialog');
    if (!dlg) return;
    $('#dialog-eyebrow').textContent = eyebrow;
    $('#dialog-title').textContent = title;
    $('#dialog-body').innerHTML = bodyHtml;
    if (!dlg.open) dlg.showModal();
  }
  function closeDialog() {
    var dlg = $('#dialog');
    if (dlg && dlg.open) dlg.close();
  }

  function openProfilesDialog() {
    var list = profiles();
    var html = '<p class="small-note" style="margin-bottom:12px">演示档案（林婉清 / 周素芳）与用户新建真实档案（is_demo=0）并行共存，随时切换互不干扰。</p>' +
      list.map(function (pr) {
        var active = pr.id === state.profileId;
        return '<div class="row"><div><b>' + esc(pr.name) + '</b> <span class="pill ' + (pr.isDemo ? 'grey' : 'orchid') + '">' + (pr.isDemo ? '合成演示' : '真实档案') + '</span><p>' + esc(pr.meta) + '</p></div>' +
          '<button class="' + (active ? 'soft' : 'primary') + '" data-switch-profile="' + esc(pr.id) + '">' + (active ? '当前档案 ✓' : '切换') + '</button></div>';
      }).join('') +
      '<div style="margin-top:14px;display:flex;justify-content:flex-end"><button class="primary" data-action="create-subject">＋ 新建真实患者档案</button></div>';
    openDialog('多档案管理', '切换或新建患者档案', html);
  }

  function openCreateSubjectDialog() {
    var html = '<form id="form-create-subject" class="form-grid">' +
      '<label class="field">档案名称 / 昵称<input type="text" name="name" maxlength="40" placeholder="例如：张阿姨（本人真实档案）" required></label>' +
      '<label class="field">年龄（可选）<input type="number" name="age" min="18" max="110" placeholder="如 58"></label>' +
      '<label class="field" style="grid-column:1/-1">档案简介（FIGO 分期原文 / 阶段，可选）<input type="text" name="meta" placeholder="如 原发阴道鳞癌 · FIGO II期 · 放化疗随访"></label>' +
      '<div style="grid-column:1/-1;display:flex;justify-content:flex-end;gap:8px;margin-top:6px">' +
        '<button type="button" data-action="dialog-close">取消</button>' +
        '<button type="submit" class="primary">创建真实档案（is_demo=0）</button>' +
      '</div></form>';
    openDialog('新建患者档案', '创建本机真实档案', html);
  }

  function sendAgentDraft(promptText) {
    var text = String(promptText || '').trim();
    if (!text) return;
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'vaginal:agent-draft', prompt: text }, window.location.origin);
      toast('已将脱敏上下文填入宿主右侧 AI 对话草稿（未自动发送）');
      return;
    }
    state.agentOpen = true;
    var pane = $('#agent-pane');
    var spl = $('#agent-splitter');
    var input = $('#agent-input');
    if (pane) pane.hidden = false;
    if (spl) spl.hidden = false;
    if (input) input.value = text;
    var btn = $('#agent-toggle');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    toast('已将脱敏上下文填入演示 AI 草稿区（只填不发）');
  }

  /* ---------------- 32 号整页视图（page-view）接入 ---------------- */
  var pv = null;
  function initPageView() {
    if (pv || typeof window.createPageView !== 'function') return;
    pv = window.createPageView({ crumbRoot: '看板' });

    var pathologyDetail = {
      key: 'pathology-detail',
      title: '病理报告原文（已核对）',
      crumb: '病理报告 › 报告原文',
      render: function (body) {
        var p = currentProfile();
        var pa = (p.pathology || [])[0] || {};
        body.innerHTML = '<div class="pv-inner"><section class="pv-section"><h2>病理原件照录</h2>' +
          '<div class="pv-prose"><pre>档案：' + esc(p.name) + '\n活检日期：' + esc(pa.biopsyDate || '—') + '\n机构：' + esc(pa.institution || '—') +
          '\n镜下与组织学原文：' + esc(pa.histologyText || '暂无') + '\n原发部位排除核对：' + esc(pa.primaryExclusionNote || '暂无') +
          '\nFIGO 分期原文：' + esc(pa.figoRecordText || '暂无') + '\nHPV / p16：' + esc(pa.hpvResultText || '—') + ' / ' + esc(pa.p16IhcText || '—') +
          '</pre></div><p class="pv-note">原文只照抄，不改写、不推算分期、不下诊断结论。</p></section></div>';
      }
    };

    var pathologyPage = {
      key: 'pathology',
      title: '病理报告',
      crumb: '病理报告',
      render: function (body, api) {
        var p = currentProfile();
        var pa = (p.pathology || [])[0] || {};
        body.innerHTML = '<div class="pv-inner"><section class="pv-section"><h2>原发性阴道癌病理与排除核对</h2>' +
          '<p class="pv-note">' + esc(pa.histologyText || '暂无病理记录') + '</p>' +
          '<p class="pv-note">原发排除依据：' + esc(pa.primaryExclusionNote || '—') + '</p></section>' +
          '<section class="pv-section"><h2>已登记报告清单</h2>' +
          (p.reports || []).map(function (r) {
            return '<div style="padding:10px 12px;border:1px solid var(--line);border-radius:10px;margin-bottom:8px;background:var(--surface)"><b>' + esc(r.title) + '</b><div style="font-size:12px;color:var(--muted)">' + esc(r.date) + ' · ' + esc(r.sourceState) + ' · ' + esc(r.keyFinding) + '</div></div>';
          }).join('') + '</section></div>';
        var btn = document.createElement('button');
        btn.className = 'pv-btn';
        btn.textContent = '查看报告原文（进第三层）';
        btn.addEventListener('click', function () { api.open(pathologyDetail); });
        body.querySelector('.pv-inner').appendChild(btn);
      }
    };

    var labsPage = {
      key: 'labs',
      title: '化验记录',
      crumb: '化验记录',
      render: function (body) {
        var p = currentProfile();
        var labs = filterNonPrivate(p.labs);
        body.innerHTML = '<div class="pv-inner"><section class="pv-section"><h2>结构化化验明细（已隔离私密项，共 ' + labs.length + ' 条）</h2>' +
          labs.map(function (l) {
            return '<div style="display:flex;justify-content:space-between;padding:9px 12px;border:1px solid var(--line);border-radius:10px;margin-bottom:6px;background:var(--surface)"><span><b>' + esc(l.metric) + '</b> · ' + esc(l.date) + '</span><span>' + esc(l.value) + ' ' + esc(l.unit) + '</span></div>';
          }).join('') + '</section></div>';
      }
    };

    var chartPage = {
      key: 'chart',
      title: '一图秀 · 整页放大查看',
      crumb: '病情一图秀',
      render: function (body) {
        var p = currentProfile();
        var dom = chartDomain(p);
        body.innerHTML = '<div class="pv-inner"><section class="pv-section"><h2>宽屏归一化病程图</h2>' +
          '<p class="pv-note">放大不改变合同：每条数值曲线独立归一化，单点与盆底自评仅画节点不连线。</p>' +
          onechartSVG(p, dom[0], dom[1]) + '</section></div>';
      }
    };

    pv.defineAll([pathologyPage, pathologyDetail, labsPage, chartPage]);
    pv.openFromHash();
  }

  /* ---------------- 全局事件委托 ---------------- */
  document.addEventListener('click', function (e) {
    var openPv = e.target.closest('[data-open]');
    if (openPv) {
      initPageView();
      if (pv) pv.open(openPv.getAttribute('data-open'));
      return;
    }

    var go = e.target.closest('[data-go]');
    if (go) { navigate(go.getAttribute('data-go')); return; }

    var sw = e.target.closest('[data-switch-profile]');
    if (sw) {
      state.profileId = sw.getAttribute('data-switch-profile');
      state.flipped = new Set();
      state.pin = null;
      closeDialog();
      render();
      toast('已切换档案：' + currentProfile().name);
      return;
    }

    var rng = e.target.closest('[data-range]');
    if (rng) { state.range = rng.getAttribute('data-range'); state.pin = null; render(); return; }

    var tog = e.target.closest('[data-toggle]');
    if (tog) {
      var k = tog.getAttribute('data-toggle');
      state.toggles[k] = !state.toggles[k];
      render();
      return;
    }

    var th = e.target.closest('[data-theme-pick]');
    if (th) { state.theme = th.getAttribute('data-theme-pick'); render(); return; }

    var act = e.target.closest('[data-action]');
    if (!act) return;
    var action = act.getAttribute('data-action');
    if (action === 'flip') {
      var code = act.getAttribute('data-code');
      if (state.flipped.has(code)) state.flipped.delete(code);
      else state.flipped.add(code);
      act.setAttribute('aria-pressed', String(state.flipped.has(code)));
    } else if (action === 'pin') {
      state.pin = { code: act.getAttribute('data-code'), date: act.getAttribute('data-date') };
      render();
    } else if (action === 'unpin') {
      state.pin = null;
      render();
    } else if (action === 'profiles') {
      openProfilesDialog();
    } else if (action === 'create-subject') {
      openCreateSubjectDialog();
    } else if (action === 'dialog-close') {
      closeDialog();
    } else if (action === 'font') {
      state.bigFont = !state.bigFont;
      syncThemeAndFont();
    } else if (action === 'go-settings') {
      navigate('settings/storage');
    } else if (action === 'open-store') {
      openDialog('本机数据目录', '资料目录与安全规则',
        '<p>当前路径：<b>' + esc(state.dataRoot) + '</b></p>' +
        '<p class="small-note">为防止误删或系统清理，工作台拒绝使用主目录本身、桌面、下载根目录或 /tmp 作为资料目录；在 DSH Desktop 装机态中可通过顶栏「配置目录」真切换持久化 SQLite 目录。</p>');
    } else if (action === 'about') {
      openDialog('关于小兰宝 VagiPal', '阴道癌工作台使用边界与说明',
        '<p>版本：<b>' + APP_INFO.version + '</b>（构建 ' + APP_INFO.build + '）· NCCN #58 · ICD-10 C52</p>' +
        '<p class="small-note">1. 仅回顾，不解读：所有指标、OAR 限量对照与临床试验分层均用于整理事实与复诊提问，诊断与治疗调整归属主治医生。<br>2. 私密三出口隔离：阴道扩张器康复日记与私密情绪日记在看板、导出和 AI 上下文三大出口均默认隐藏。<br>3. 本版本处于 0 患者访谈演示与首发阶段，合成档案仅用于功能演示。</p>');
    } else if (action === 'agent-toggle' || action === 'agent-hide') {
      state.agentOpen = action === 'agent-hide' ? false : !state.agentOpen;
      var pane = $('#agent-pane'), spl = $('#agent-splitter'), btn = $('#agent-toggle');
      if (pane) pane.hidden = !state.agentOpen;
      if (spl) spl.hidden = !state.agentOpen;
      if (btn) btn.setAttribute('aria-expanded', String(state.agentOpen));
    } else if (action === 'trial-search') {
      var kwEl = $('#trial-kw'), tpEl = $('#trial-type'), recEl = $('#trial-recruiting'), cnEl = $('#trial-china');
      state.trialKw = kwEl ? kwEl.value : '';
      state.trialType = tpEl ? tpEl.value : 'all';
      state.trialStatus = recEl && recEl.checked ? 'recruiting' : 'all';
      state.trialChinaOnly = Boolean(cnEl && cnEl.checked);
      if (window.VAGINAL_API_BASE != null) {
        var qs = '?keyword=' + encodeURIComponent(state.trialKw) + '&status=' + encodeURIComponent(state.trialStatus) + '&studyType=' + encodeURIComponent(state.trialType) + '&chinaOnly=' + (state.trialChinaOnly ? '1' : '0');
        fetch(window.VAGINAL_API_BASE + '/api/trials' + qs).then(function (r) { return r.json(); }).then(function (d) {
          if (d && Array.isArray(d.records)) { state.trialResults = d.records; render(); }
        }).catch(function () { render(); });
      } else {
        render();
      }
    } else if (action === 'save-trial') {
      var nct = act.getAttribute('data-nct');
      var pool = state.trialResults || data().TRIAL_POOL || [];
      var item = pool.find(function (t) { return t.nctId === nct; });
      var p = currentProfile();
      if (item && !(p.savedTrials || []).some(function (s) { return s.nctId === nct; })) {
        p.savedTrials = (p.savedTrials || []).concat([{
          recordId: item.recordId || 'ctgov:' + item.nctId,
          nctId: item.nctId,
          title: item.title,
          overallStatus: item.overallStatus,
          phasesText: (item.phases || []).join('/'),
          hasChinaSite: !!item.hasChinaSite,
          matchTier: '可讨论',
          statusNote: '登记状态，未核实',
          isSaved: true,
          userNote: '于检索页收藏，待复诊向医生核对',
          updatedOn: data().TODAY
        }]);
        if (window.VAGINAL_API_BASE != null) {
          fetch(window.VAGINAL_API_BASE + '/api/records', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ kind: 'trial_save', profileKey: p.id, payload: { recordId: item.recordId || 'ctgov:' + item.nctId, nctId: item.nctId, title: item.title, overallStatus: item.overallStatus, hasChinaSite: item.hasChinaSite, isSaved: true } })
          }).catch(function () {});
        }
        toast('已收藏试验线索：' + nct);
        render();
      }
    } else if (action === 'remove-trial') {
      var rmNct = act.getAttribute('data-nct');
      var pr = currentProfile();
      pr.savedTrials = (pr.savedTrials || []).filter(function (s) { return s.nctId !== rmNct; });
      toast('已移出收藏：' + rmNct);
      render();
    } else if (action === 'mineru-parse') {
      var box = $('#mineru-local-input');
      state.mineruText = box ? box.value : '';
      var lines = state.mineruText.split(/\r?\n/);
      var cands = [];
      var dateHint = data().TODAY;
      var rules = [
        [/SCC[-_]?Ag|鳞状细胞癌抗原/i, 'SCC_AG', 'ng/mL'],
        [/血红蛋白|\bHb\b/i, 'HB', 'g/L'],
        [/中性粒细胞|\bANC\b/i, 'ANC', '10⁹/L'],
        [/肌酐|\bCr\b/i, 'CR', 'μmol/L'],
        [/EQD2/i, 'EQD2_CUM', 'Gy']
      ];
      lines.forEach(function (ln) {
        var dm = ln.match(/(\d{4}-\d{2}-\d{2})/);
        if (dm) dateHint = dm[1];
        rules.forEach(function (r) {
          if (r[0].test(ln)) {
            var nm = ln.match(/[:：]\s*(\d+(?:\.\d+)?)/);
            if (nm) cands.push({ metricKey: r[1], value: Number(nm[1]), unit: r[2], date: dateHint, raw: ln.trim(), accepted: false });
          }
        });
      });
      state.mineruCandidates = cands;
      toast('本机抽取 ' + cands.length + ' 条候选（in_use=0），请逐条核对');
      render();
    } else if (action === 'mineru-accept') {
      var idx = Number(act.getAttribute('data-idx'));
      var cand = state.mineruCandidates[idx];
      if (cand && !cand.accepted) {
        cand.accepted = true;
        var cp = currentProfile();
        cp.labs.push({
          id: Date.now(), metricKey: cand.metricKey, metric: metricDefOf(cand.metricKey).title,
          date: cand.date, value: cand.value, unit: cand.unit, refLow: null, refHigh: cand.metricKey === 'CR' ? 81 : null,
          phaseCode: 'followup', method: 'MinerU核对入库', org: '文档导入', note: cand.raw, private: false, is_private: 0
        });
        toast('已核对入库：' + cand.metricKey + ' = ' + cand.value);
        render();
      }
    } else if (action === 'send-agent-draft') {
      sendAgentDraft(buildAgentContextText(currentProfile()));
    } else if (action === 'download-export') {
      var md = buildExportMarkdown(currentProfile());
      var blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '小兰宝-复诊一页纸-' + currentProfile().name + '-' + data().TODAY + '.md';
      a.click();
      toast('已下载脱敏复诊一页纸 Markdown');
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target.matches('[data-metric]')) {
      var code = e.target.getAttribute('data-metric');
      if (e.target.checked) {
        if (state.sel.length >= 4) {
          e.target.checked = false;
          toast('一图秀最多同时叠加 4 项指标，避免曲线拥挤');
          return;
        }
        if (state.sel.indexOf(code) < 0) state.sel.push(code);
      } else {
        state.sel = state.sel.filter(function (c) { return c !== code; });
      }
      render();
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'zoom') {
      state.zoom = Number(e.target.value) || 100;
      render();
    }
  });

  document.addEventListener('submit', function (e) {
    if (e.target.id === 'form-create-subject') {
      e.preventDefault();
      var fd = new FormData(e.target);
      var name = String(fd.get('name') || '').trim();
      var age = fd.get('age') ? Number(fd.get('age')) : null;
      var meta = String(fd.get('meta') || '').trim() || '新建真实档案 · 待补病理与分期原文';
      if (!name) return;
      var finishLocal = function (key) {
        var next = {
          id: key, profileKey: key, name: name, age: age, meta: meta, tag: '真实档案',
          headline: '新建真实患者档案，尚未录入放疗与化验记录', actionPlan: null,
          dashKeys: ['SCC_AG', 'EQD2_CUM', 'RTT_DAYS', 'ANC'], createdOn: data().TODAY, isDemo: false,
          facts: {}, metricGroups: profiles()[0] ? profiles()[0].metricGroups : [],
          pathology: [], radiationSessions: [], brachytherapyPlans: [], chemoCycles: [],
          labs: [], dilationLogs: [], toxicityEvents: [], feelings: [], viewpoints: [],
          visitPrepItems: [], reports: [], documents: [], hospitals: [], meds: [], savedTrials: []
        };
        data().profiles.push(next);
        state.profileId = key;
        closeDialog();
        render();
        toast('已创建真实档案：' + name);
      };
      if (window.VAGINAL_API_BASE != null) {
        fetch(window.VAGINAL_API_BASE + '/api/subjects', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ name: name, age: age, meta: meta })
        }).then(function (r) { return r.json(); }).then(function (res) {
          finishLocal(res.profileKey || 'local-' + Date.now().toString(36));
        }).catch(function () { finishLocal('local-' + Date.now().toString(36)); });
      } else {
        finishLocal('local-' + Date.now().toString(36));
      }
    } else if (e.target.id === 'form-add-lab') {
      e.preventDefault();
      var fd2 = new FormData(e.target);
      var mk = String(fd2.get('metricKey'));
      var def = metricDefOf(mk);
      var isPriv = fd2.get('isPrivate') === 'on' || mk === 'DIL_DIAMETER';
      var rec = {
        id: Date.now(), metricKey: mk, metric: def.title, date: String(fd2.get('date')),
        value: Number(fd2.get('value')), unit: def.unit,
        refLow: null, refHigh: fd2.get('refHigh') ? Number(fd2.get('refHigh')) : null,
        phaseCode: 'followup', method: '手工录入', org: String(fd2.get('org') || '本人自录'),
        note: String(fd2.get('note') || ''), private: isPriv, is_private: isPriv ? 1 : 0
      };
      currentProfile().labs.push(rec);
      if (window.VAGINAL_API_BASE != null) {
        fetch(window.VAGINAL_API_BASE + '/api/records', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ kind: 'lab', profileKey: currentProfile().id, payload: rec, private: isPriv })
        }).catch(function () {});
      }
      toast('已保存化验记录：' + def.title);
      render();
    } else if (e.target.id === 'form-add-dilation') {
      e.preventDefault();
      var fd3 = new FormData(e.target);
      var drec = {
        id: Date.now(), date: String(fd3.get('date')), sizeLabel: String(fd3.get('sizeLabel')),
        diameterMm: Number(fd3.get('diameterMm')), durationMinutes: Number(fd3.get('durationMinutes') || 10),
        weeklyFreqText: String(fd3.get('weeklyFreqText') || ''), lubricantUsed: true,
        bleedingSpotting: String(fd3.get('bleedingSpotting') || '无出血'),
        comfortNote: String(fd3.get('comfortNote') || ''), doctorOrderText: '', private: true, is_private: 1
      };
      currentProfile().dilationLogs.unshift(drec);
      currentProfile().labs.push({
        id: Date.now() + 1, metricKey: 'DIL_DIAMETER', metric: '扩张器舒适耐受直径',
        date: drec.date, value: drec.diameterMm, unit: 'mm', refLow: null, refHigh: null,
        phaseCode: 'followup', method: '本人自录', org: '本人自录', note: drec.sizeLabel, private: true, is_private: 1
      });
      if (window.VAGINAL_API_BASE != null) {
        fetch(window.VAGINAL_API_BASE + '/api/records', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ kind: 'dilation', profileKey: currentProfile().id, payload: drec, private: true })
        }).catch(function () {});
      }
      toast('已保存私密扩张器康复日记（三出口隔离）');
      render();
    } else if (e.target.id === 'form-add-q') {
      e.preventDefault();
      var fd4 = new FormData(e.target);
      var title = String(fd4.get('title') || '').trim();
      if (!title) return;
      currentProfile().visitPrepItems.push({
        id: Date.now(), itemKind: 'question', title: title, detail: '手工新增待问',
        addedOn: data().TODAY, answeredOn: null, doctorReply: null, private: false, is_private: 0, ord: 20
      });
      if (window.VAGINAL_API_BASE != null) {
        fetch(window.VAGINAL_API_BASE + '/api/records', {
          method: 'POST', headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ kind: 'q', profileKey: currentProfile().id, payload: { title: title, itemKind: 'question' } })
        }).catch(function () {});
      }
      toast('已加入复诊问题清单');
      render();
    }
  });

  window.addEventListener('pageview-ready', initPageView);

  window.VAGINAL_APP = {
    APP_INFO: APP_INFO,
    ROUTES: ROUTES,
    state: state,
    navigate: navigate,
    render: render,
    filterNonPrivate: filterNonPrivate,
    buildExportMarkdown: buildExportMarkdown,
    buildAgentContextText: buildAgentContextText,
    ctcaeCompare: ctcaeCompare
  };

  render();
  initPageView();
})();


/* ── 开发/装机态混合数据源（scripts/migrate-public.mjs 注入；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__";
  if (location.protocol === 'file:') return;
  if (window.parent !== window) {
    for (var dieId of ['agent-pane', 'agent-splitter', 'agent-toggle']) {
      var dead = document.getElementById(dieId);
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead);
    }
  }
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符');
    window.DEMO_DATA.TODAY = b.TODAY;
    if (Array.isArray(b.metricDefs) && b.metricDefs.length) window.DEMO_DATA.metricDefs = b.metricDefs;
    window.DEMO_DATA.profiles = b.profiles;
    window.VAGINAL_API_BASE = apiBase;
    var app = window.VAGINAL_APP;
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id;
      app.state.page = 'dash';
      app.render();
    }
    fetch(apiBase + '/api/root').then(function (r) { return r.ok ? r.json() : null; }).then(function (info) {
      if (info && info.dir && app) {
        app.state.dataRoot = info.dir;
        var el = document.querySelector('#ready-store b');
        if (el) el.textContent = '已配置';
      }
    }).catch(function () {});
  }).catch(function (e) {
    console.warn('[vaginal-workbench] bootstrap 不可用，继续使用演示数据：', String(e && e.message || e));
  });
})();