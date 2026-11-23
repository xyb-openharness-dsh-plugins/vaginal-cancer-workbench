/* 35 号 · 阴道癌临床试验四档分层匹配纯函数（小兰宝 VagiPal · 展示层计算）
 * 红线约束：
 *   ① 判据只来自已确认档案字段（pathology_type / molecular_marker / figo / site）与快照真实字段；
 *   ② 待确认（'?'）一律按 0 符合计，绝不掺入已对照分母；
 *   ③ 严禁输出匹配指数、百分比或入选概率；采用四档分层：优先核对 / 可讨论 / 暂不匹配 / 信息不足待补；
 *   ④ 固定提示：登记状态未核实，登记 ≠ 有效 ≠ 安全 ≠ 可入组；中国适应证只认中国官方来源。
 */
;(function (global) {
  'use strict';

  var RELEVANT = /vaginal|vagina|gynecologic|brachytherapy|hpv|vulvar|阴道|近距离放疗/i;

  function evaluate(trial, profileFacts, prefs) {
    var items = [];
    var title = String(trial && trial.title || '');
    var conds = Array.isArray(trial && trial.conditions) ? trial.conditions.join(' ') : '';
    var studyType = String(trial && trial.studyType || '');
    var status = String(trial && trial.overallStatus || '');
    var hasChina = Boolean(trial && trial.hasChinaSite);

    var pathology = String(profileFacts && profileFacts.pathology_type || '').trim();
    var marker = String(profileFacts && profileFacts.molecular_marker || '').trim();
    var prefType = prefs && prefs.studyType ? String(prefs.studyType) : 'all';
    var chinaOnly = Boolean(prefs && prefs.chinaOnly);

    /* ① 疾病相关性（硬条件） */
    var isRel = RELEVANT.test(title + ' ' + conds);
    items.push({
      state: isRel ? '✓' : '✕',
      label: '疾病/场景相关（阴道癌 / 妇科近距离放疗 / HPV / 扩张康复）',
      hard: true,
      got: title.length > 52 ? title.slice(0, 52) + '…' : title,
      req: '登记题目或适应病种涉及阴道癌或其相关放疗/康复领域'
    });

    /* ② 病理与分子特征对照（仅已确认字段参与） */
    if (!pathology && !marker) {
      items.push({
        state: '?',
        label: '病理分型与 HPV/p16 状态（已确认档案字段）',
        hard: false,
        got: '档案尚未确认 pathology_type / molecular_marker（待确认按 0 计）',
        req: '需先确认原发病理报告与 HPV/p16 检测原文'
      });
    } else {
      var hpvStudy = /hpv|human\s+papillomavirus/i.test(title + ' ' + conds);
      var matchedPath = hpvStudy ? /hpv|p16|鳞癌/i.test(pathology + ' ' + marker) : true;
      items.push({
        state: matchedPath ? '✓' : '?',
        label: '病理与分子特征对照（仅已确认字段）',
        hard: false,
        got: [pathology, marker].filter(Boolean).join(' · '),
        req: hpvStudy ? '研究涉及 HPV 相关人群，待与研究中心核实分型原文' : '常规阴道癌/妇科肿瘤入组条件需由中心核对病理原件'
      });
    }

    /* ③ 研究类型偏好 */
    if (prefType !== 'all') {
      var matchType = studyType.toUpperCase() === prefType.toUpperCase();
      items.push({
        state: studyType ? (matchType ? '✓' : '✕') : '?',
        label: '研究类型与筛选偏好',
        hard: false,
        got: studyType || '未登记',
        req: prefType === 'INTERVENTIONAL' ? '干预性研究（INTERVENTIONAL）' : '观察性研究（OBSERVATIONAL）'
      });
    }

    /* ④ 中心地区与招募状态 */
    if (chinaOnly) {
      items.push({
        state: hasChina ? '✓' : '✕',
        label: '中国研究中心（China sites）',
        hard: false,
        got: hasChina ? '快照含中国中心' : '快照未见中国中心',
        req: '筛选限定含中国研究中心'
      });
    }

    /* ⑤ 官方招募状态（始终标注登记未核实，待确认按 0 计） */
    items.push({
      state: '?',
      label: '实际开放招募与入排细则（待核实）',
      hard: false,
      got: '快照状态：' + (status || 'UNKNOWN') + '（登记状态，未核实，待确认按 0 计）',
      req: '以 ClinicalTrials.gov 官方页及研究中心最新答复为准'
    });

    return items;
  }

  function classify(items, trial) {
    var list = items || [];
    var hardFailed = list.some(function (x) { return x.hard && x.state === '✕'; });
    var confirmed = list.filter(function (x) { return x.state !== '?'; });
    var matched = confirmed.filter(function (x) { return x.state === '✓'; });
    var unconfirmed = list.filter(function (x) { return x.state === '?'; });
    var recruiting = /^(RECRUITING|NOT_YET_RECRUITING|ENROLLING_BY_INVITATION)$/i.test(String(trial && trial.overallStatus || ''));

    var tier = '信息不足待补';
    var badgeTone = 'grey';
    if (hardFailed) {
      tier = '暂不匹配';
      badgeTone = 'muted';
    } else if (confirmed.length < 2) {
      tier = '信息不足待补';
      badgeTone = 'grey';
    } else if (matched.length === confirmed.length && recruiting) {
      tier = '优先核对';
      badgeTone = 'orchid';
    } else if (matched.length >= 1) {
      tier = '可讨论';
      badgeTone = 'teal';
    } else {
      tier = '暂不匹配';
      badgeTone = 'muted';
    }

    return {
      tier: tier,
      tone: badgeTone,
      confirmedMatched: matched.length,
      confirmedChecked: confirmed.length,
      unconfirmedCount: unconfirmed.length,
      note: '待确认项按 0 计；不输出符合度评分；登记状态未核实，以官方登记页与主治医生意见为准（快照 2026-11-23）'
    };
  }

  global.VaginalTrialMatch = {
    RELEVANT: RELEVANT,
    evaluate: evaluate,
    classify: classify
  };
})(typeof window !== 'undefined' ? window : globalThis);
