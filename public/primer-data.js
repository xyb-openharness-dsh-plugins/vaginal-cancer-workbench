/* 36 号 · 疾病概要数据（原发性阴道癌 · 小兰宝 VagiPal · NCCN #58 · ICD-10: C52）
 * 状态：0 患者访谈 · 0 临床医生现场审阅；内容依据本地已核《妇科肿瘤放射治疗管理指南（2025 版）》
 * 及国际权威索引整理。趋势段严守事实口径，禁止出现展望/预测/疗效判断禁词。
 */
window.DISEASE_PRIMER = {
  brand: "小兰宝",
  name: "原发性阴道癌",
  en: "Primary Vaginal Cancer（ICD-10: C52 · NCCN #58）",
  updated: "2026-11-23（0 患者访谈 · 0 临床现场审阅 · 据指南原件与实测快照整理）",
  sections: [
    {
      id: "definition",
      title: "定义",
      intro: "原发性阴道癌（Primary Vaginal Cancer，ICD-10：C52）是指原发于阴道壁上皮或间叶组织的罕见妇科恶性肿瘤，人群发病率约 0.6/10 万，约占全部妇科恶性肿瘤的 1%–2%，多见于绝经后女性。临床确诊原发性阴道癌前，必须先按 FIGO 规则排除邻近器官继发转移。本段只整理已公开的医学事实，不代替临床诊断。",
      points: [
        "原发性排除规则：阴道恶性肿瘤以继发多见；若病灶累及子宫颈外口，按 FIGO 归类为邻近原发而非原发性阴道癌；若病灶累及外阴，归类为外阴原发（均由妇科肿瘤多学科团队判定）。", // leftover-allow: FIGO原发排除定义
        "解剖分段决定淋巴引流：阴道上 1/3 主要引流至髂总、髂内、髂外、闭孔及骶前淋巴结区；阴道下 1/3 除盆腔淋巴结外，还需评估及覆盖双侧腹股沟淋巴结区；后壁/直肠阴道隔受累涉及直肠旁及骶前区域。",
        "主要组织学路径：约 80%–90% 为鳞状细胞癌（多数与高危型 HPV16/18 持续感染及 p16 弥漫阳性相关）；约 10% 为腺癌（含透明细胞腺癌 CCA，相对年轻者需核对既往己烯雌酚 DES 宫内暴露史或阴道腺病史）；其余为黑色素瘤、肉瘤等少见非上皮型。",
        "临床分期采用 FIGO I–IVB 期体系（结合妇科三合诊、病理活检与盆腔 MRI/PET-CT 影像确认）；本工作台仅原样照录医生确认的分期原文，不自动推算或修改分期。"
      ],
      sources: [
        { org: "中华医学会妇科肿瘤学分会", doc: "《妇科肿瘤放射治疗管理指南（2025 版 下卷）》第三节「阴道癌放射治疗」", version: "2025 版（本地原件 pdf_idx 29–34 已核）", nolink: true, note: "本地纸本/电子版原件已核（无公开单篇全文直链，见本仓 docs/CLINICAL-DATA.md 台账 S01）" },
        { org: "国际妇产科联盟（FIGO）", doc: "FIGO Cancer Report: Cancer of the vagina（2021 更新）", version: "Int J Gynaecol Obstet 2021;155 Suppl 1:19-27", original: true, kind: "fulltext", url: "https://pubmed.ncbi.nlm.nih.gov/34669198/", note: "PubMed 权威文献索引与摘要已核" },
        { org: "世界卫生组织（WHO）", doc: "ICD-10 C52 Malignant neoplasm of vagina 国际疾病分类条目", version: "ICD-10 现行版", original: true, kind: "registry", url: "https://icd.who.int/browse10/2019/en#/C52", note: "WHO 官方疾病分类编码入口" }
      ]
    },
    {
      id: "evidence",
      title: "医学资料规范和指南情况",
      intro: "下表汇总原发性阴道癌的主要国内外诊疗指南、放疗剂量与危及器官限量规范、不良事件分级标准及临床试验登记索引。是否适用某一条款，由妇科肿瘤与放疗主治团队结合个体病理与影像判断。",
      table: {
        head: ["资料名称", "发布方", "版本/日期", "语言", "原件与入口"],
        rows: [
          ["《妇科肿瘤放射治疗管理指南（2025 版 下卷）》阴道癌节", "中华医学会妇科肿瘤学分会", "2025 版", "中文", { nolink: true, note: "本地 MinerU 电子原件已核（表11/表12 OAR 限量、EQD2 与 ≤8 周总疗程）" }],
          ["NCCN Guidelines: Vaginal Cancer（NCCN #58）", "美国国家综合癌症网络（NCCN）", "2025/2026 现行系列", "英文", { kind: "hub", text: "官方入口（需自行注册）", url: "https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1517", note: "官方固定入口（需读者自行免费注册查看全文；本台未取得最新全文 PDF，不用于背书中国适应证）" }],
          ["FIGO Cancer Report: Cancer of the vagina", "国际妇产科联盟（FIGO）", "2021-10", "英文", { original: true, kind: "fulltext", url: "https://pubmed.ncbi.nlm.nih.gov/34669198/", text: "PubMed 全文索引" }],
          ["NCI CTCAE v5.0 常见不良事件评价标准", "美国国家癌症研究所（NCI）", "2017-11-27", "英文", { original: true, kind: "pdf", url: "https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf", text: "NCI 官方 PDF 原件" }],
          ["ClinicalTrials.gov 阴道癌临床试验登记快照", "美国国家医学图书馆（NLM）", "2026-11-23 实采 432 条", "英文", { original: true, kind: "dataset", url: "https://clinicaltrials.gov/search?cond=Vaginal%20Cancer", text: "官方登记检索页（登记 ≠ 有效）" }]
        ]
      },
      sources: [
        { org: "NCCN", doc: "NCCN Clinical Practice Guidelines in Oncology: Vaginal Cancer", version: "NCCN #58", entry: true, url: "https://www.nccn.org/guidelines/guidelines-detail?category=1&id=1517", note: "官方注册入口页；本台未直接抓取全文 PDF，中国境内药物适应证以国家药监局 NMPA 为准" },
        { org: "美国国家癌症研究所（NCI）", doc: "Common Terminology Criteria for Adverse Events (CTCAE) Version 5.0", version: "v5.0 (2017-11-27)", original: true, kind: "pdf", url: "https://ctep.cancer.gov/protocoldevelopment/electronic_applications/docs/CTCAE_v5_Quick_Reference_5x7.pdf", note: "CTCAE v5.0 官方快速参考 PDF" },
        { org: "国家药品监督管理局（NMPA）", doc: "国家药监局药品查询与说明书公告入口", version: "持续更新", entry: true, url: "https://www.nmpa.gov.cn/datasearch/home-index.html", note: "中国境内药物适应证唯一官方核验入口，需按具体通用名检索核对" }
      ]
    },
    {
      id: "landscape",
      title: "目前治疗全景概要",
      intro: "原发性阴道癌因解剖位置毗邻膀胱、尿道与直肠，多数浸润性病例以保留器官功能的放射治疗为核心支柱。以下仅按临床分期与康复阶段罗列指南记载的常规诊疗路径，不构成个体治疗建议。",
      groups: [
        {
          name: "局限早期（FIGO I 期部分选择病例）",
          points: [
            "宽度 <2 cm 且浸润深度 ≤0.5 cm 的表浅 I 期病灶，指南列出单纯近距离放疗（腔内施源器）或经严格筛选的局部/广泛切除术（上段部分病例）。",
            "浸润深度 >0.5 cm 的 I 期病灶，指南通常讨论外照射（EBRT）联合腔内近距离放疗，并由团队评估是否同步铂类增敏化疗。"
          ]
        },
        {
          name: "局部晚期根治性同步放化疗（FIGO II–IVA 期主流支柱）",
          points: [
            "盆腔调强外照射（IMRT/VMAT，常见 45 Gy/25 次）：按上/中/下 1/3 解剖位置决定靶区范围，下 1/3 病灶覆盖双侧腹股沟淋巴结区，转移肿大淋巴结可同步或序贯推量。",
            "三维影像引导近距离放疗（MRI/CT 引导腔内联合组织间插植 Brachytherapy）：针对阴道旁或较厚病灶常采用多通道施源器联合插植针，内外照射叠加按 α/β=10 报告 HR-CTV D90 累计 EQD2（下段 70–75 Gy、上段 75–80 Gy、大肿块常需 >85 Gy），同时严格监测直肠/膀胱/乙状结肠 D2cc（α/β=3）。",
            "同步化疗与总疗程控制：常用顺铂周疗同步增敏，期间监测血常规（Hb/ANC）与肌酐（Cr）；指南明确强调将外照射与近距离放疗的总历时控制在 8 周（56 天）以内。"
          ]
        },
        {
          name: "复发转移与系统性治疗（FIGO IVB 期及复发）",
          points: [
            "指南讨论以含铂联合化疗为基础的系统性治疗，部分患者根据生物标志物检测（如 PD-L1 CPS、HPV 状态等）及医生评估讨论免疫联合方案或临床研究；中国境内具体药品适应证须以 NMPA 说明书核实为准。"
          ]
        },
        {
          name: "放疗后阴道扩张康复与长期随访",
          points: [
            "阴道扩张器康复与冲洗：指南记载自放疗期间冲洗及放疗结束后 6 个月至 1 年规律进行阴道冲洗/扩张器康复（常见每周 2–3 次），以预防阴道粘连狭窄并保障后续妇科查体可行。",
            "长期副反应随访与警示核对：定期随访妇科查体、SCC-Ag（鳞癌）、盆腔 MRI 及放射性直肠炎/膀胱炎症状；若出现持续漏尿/漏粪、大量鲜血便或高热等客观情况，须立即联系主治团队或急诊面诊。"
          ]
        }
      ],
      points: [
        "以上是文献与指南里列出的手段，按病期与线序排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。"
      ],
      sources: [
        { org: "中华医学会妇科肿瘤学分会", doc: "《妇科肿瘤放射治疗管理指南（2025 版 下卷）》阴道癌放射治疗及表 11/12", version: "2025 版", nolink: true, note: "本地原件已核（见本仓 docs/CLINICAL-DATA.md S01）" }
      ]
    },
    {
      id: "trend",
      title: "发展趋势",
      intro: "以下仅记录已发生的规范更新、放疗技术演进事实与 2026-11-23 ClinicalTrials.gov 实测登记数量，不作疗效推测或结果判断。",
      points: [
        "三维影像引导近距离放疗普及：ICRU Report 89 与 2025 版国内妇科放疗指南均已纳入 MRI/CT 引导三维腔内联合组织间插植（IC/IS）及 3D 打印模板规范，以 EQD2 和 HR-CTV D90 / OAR D2cc 作为标准化剂量报告口径。",
        "临床试验登记实测规模：2026-11-23 从 ClinicalTrials.gov API v2 以 vaginal cancer / vaginal neoplasm / vaginal carcinoma 检索并去重后共录得 432 条登记记录，其中直接相关 429 条、干预性研究 327 条、处于招募或待招募状态 83 条、包含中国研究中心 37 条。",
        "已登记研究方向分布：在 2026-11-23 实测快照中，正在招募的登记项目涵盖 MR 模拟定位近距离放疗（如 NCT02993900）、针对复发/转移阴道及外阴癌的双抗免疫研究（如中国多中心 NCT06292689）、HPV 相关实体瘤 TCR-T 细胞研究（如 NCT06544720）以及放疗后新型阴道扩张器康复装置可行性研究（如 NCT05648253）。",
        "预防与病因登记：高危型 HPV 疫苗接种与绝经后下生殖道 HPV/微生态长期队列在国内外均已有登记研究记录（具体登记信息以官方登记页原文为准，登记不代表已获批或有效）。"
      ],
      sources: [
        { org: "ClinicalTrials.gov（美国国家医学图书馆）", doc: "阴道癌专项实测检索快照（2026-11-23，432 条去重记录）", version: "2026-11-23 实采", original: true, kind: "dataset", url: "https://clinicaltrials.gov/search?cond=Vaginal%20Cancer", note: "本仓 research/trials-snapshot.json 实测留痕；登记状态未核实，登记 ≠ 有效" },
        { org: "ClinicalTrials.gov", doc: "NCT06292689（中国多中心复发/转移外阴与阴道癌 II 期研究登记页）", version: "2026-11-23 快照在册", original: true, kind: "registry", url: "https://clinicaltrials.gov/study/NCT06292689", note: "登记状态以官方页实时更新为准，不代表入组资格或适应证获批" }
      ]
    }
  ]
};
