import type {
  Article,
  ArticleCategory,
  CalculationLog,
  CalculatorConfig,
  CompendiumCode,
  Inquiry,
  Monograph,
  OverviewStats,
} from '../types/pharma';

export const STATIC_MONOGRAPHS: Monograph[] = [
  {
    id: 'mono-paracetamol',
    nameCn: '对乙酰氨基酚（扑热息痛）',
    nameEn: 'Paracetamol / Acetaminophen',
    casNumber: '103-90-2',
    molecularFormula: 'C8H9NO2',
    molecularWeight: '151.16 g/mol',
    category: '原料药 (API)',
    compendia: ['ChP', 'USP-NF', 'EP', 'BP', 'JP', 'IP', 'IPh'],
    edition: 'ChP 2025 / USP 48-NF 43 / EP 11.0 / BP 2026',
    chapterCode: 'USP <621> / ChP 二部',
    definition: '本品为 N-(4-羟基苯基)乙酰胺。按干燥品计算，含 C8H9NO2 应为 98.0%～102.0%。',
    appearance: '白色结晶或结晶性粉末；无臭；在沸水或氢氧化钠试液中易溶，在乙醇或丙酮中易溶，在水中微溶。',
    identification: [
      '红外吸收光谱法（IR）：供试品红外光谱应与对乙酰氨基酚对照品图谱一致。',
      '高效液相色谱法（HPLC）：供试品主峰保留时间应与对照品主峰保留时间一致。',
      '三氯化铁显色反应：加三氯化铁试液即显蓝紫色（酚羟基特征）。',
    ],
    assaySpec: '98.0% – 102.0%（按干燥品计算，HPLC 法测定，C18 色谱柱，245 nm 检测）',
    impurityLimits: '对氨基酚不得过 0.005%（50 ppm）；单个未知杂质 ≤ 0.05%；总杂质 ≤ 0.1%。',
    microbialLimits: '非无菌原料药参照 USP <61>/<62>：需氧菌总数 ≤ 1000 CFU/g，霉菌酵母菌 ≤ 100 CFU/g。',
    storage: '遮光，密封保存（25°C 以下干燥处存放）。',
    relatedChapters: ['USP <621> 色谱法', 'USP <61> 微生物计数', 'ICH Q3D 元素杂质'],
    status: 'published',
    updatedAt: '2026-11-15T09:30:00Z',
    views: 1842,
  },
  {
    id: 'mono-amoxicillin',
    nameCn: '阿莫西林三水合物',
    nameEn: 'Amoxicillin Trihydrate',
    casNumber: '61336-70-7',
    molecularFormula: 'C16H19N3O5S · 3H2O',
    molecularWeight: '419.45 g/mol',
    category: '原料药 (API)',
    compendia: ['EP', 'BP', 'USP-NF', 'ChP', 'JP', 'IP', 'IPh'],
    edition: 'EP 11.0 / BP 2025 / USP 48 / ChP 2025',
    chapterCode: 'EP 0260 / USP Monograph',
    definition: '按无水物计算，含 C16H19N3O5S 应为 95.0%～102.0%。',
    appearance: '白色或类白色结晶性粉末；在水中微溶，在乙醇中几乎不溶。',
    identification: ['红外光谱法（IR）与标准图谱一致；HPLC 主峰保留时间一致。'],
    assaySpec: '95.0% – 102.0%（按无水物计，HPLC 梯度洗脱，C18 柱，254 nm）',
    impurityLimits: '水分 11.5%～14.5%；任意单杂 ≤ 1.0%；总杂 ≤ 3.0%。',
    microbialLimits: 'TAMC ≤ 1000 CFU/g，TYMC ≤ 100 CFU/g，大肠埃希菌阴性。',
    storage: '严封，于阴凉干燥处（≤ 25°C）避光保存。',
    relatedChapters: ['USP <921> 水分测定', 'EP 2.2.29 液相色谱'],
    status: 'published',
    updatedAt: '2026-11-12T14:20:00Z',
    views: 1519,
  },
  {
    id: 'mono-metformin',
    nameCn: '盐酸二甲双胍',
    nameEn: 'Metformin Hydrochloride',
    casNumber: '1115-70-4',
    molecularFormula: 'C4H11N5 · HCl',
    molecularWeight: '165.62 g/mol',
    category: '原料药 (API)',
    compendia: ['ChP', 'USP-NF', 'EP', 'BP', 'JP', 'IP'],
    edition: 'ChP 2025 / USP 48 / EP 11.0',
    chapterCode: 'ChP 二部 / EP 0931',
    definition: '本品为 1,1-二甲基双胍盐酸盐。按干燥品计算，含 C4H11N5·HCl 应为 98.5%～101.0%。',
    appearance: '白色结晶性粉末；无臭，味苦；在水中易溶，在甲醇中溶解。',
    identification: ['红外光谱法与对照图谱一致；显氯化物鉴别反应。'],
    assaySpec: '98.5% – 101.0%（电位滴定法或 HPLC 法，按干燥品计）',
    impurityLimits: '双氰胺 ≤ 0.02%；NDMA 按 ICH M7 严格控制 ≤ 0.032 ppm；干燥失重 ≤ 0.5%。',
    microbialLimits: '符合 USP <1111> 非无菌口服固体制剂微生物标准。',
    storage: '密封保存。',
    relatedChapters: ['ICH M7 亚硝胺杂质控制', 'USP <621> 离子对色谱'],
    status: 'published',
    updatedAt: '2026-11-10T10:15:00Z',
    views: 1405,
  },
  {
    id: 'mono-mcc',
    nameCn: '微晶纤维素（PH101 / PH102）',
    nameEn: 'Microcrystalline Cellulose (MCC)',
    casNumber: '9004-34-6',
    molecularFormula: '(C6H10O5)n',
    molecularWeight: '聚合度 ≤ 350',
    category: '药用辅料 (Excipient)',
    compendia: ['USP-NF', 'EP', 'BP', 'ChP', 'JP', 'IP'],
    edition: 'USP 48-NF 43 / EP 11.0 / ChP 2025',
    chapterCode: 'NF 43 / ChP 四部',
    definition: '植物纤维经酸部分水解、精制干燥制得的微晶纤维素，用作直压与制粒稀释剂。',
    appearance: '白色或类白色细粉或颗粒状粉末；无臭；在水及稀酸中几乎不溶。',
    identification: ['氯化锌碘试液显蓝紫色；红外光谱一致。'],
    assaySpec: '聚合度 ≤ 350；pH 值 5.0～7.5',
    impurityLimits: '水溶性物质 ≤ 0.25%；电导率 ≤ 75 μS/cm；干燥失重 ≤ 7.0%。',
    microbialLimits: 'TAMC ≤ 1000 CFU/g，TYMC ≤ 100 CFU/g，四大致病菌阴性。',
    storage: '密封，干燥处保存。',
    relatedChapters: ['IPEC 药用辅料 GMP', '直接压片粉体流动性评估'],
    status: 'published',
    updatedAt: '2026-10-22T09:45:00Z',
    views: 1120,
  },
  {
    id: 'mono-wfi',
    nameCn: '注射用水 (WFI) 与纯化水',
    nameEn: 'Water for Injection / Purified Water',
    casNumber: '7732-18-5',
    molecularFormula: 'H2O',
    molecularWeight: '18.02 g/mol',
    category: '制药用水 (Pharma Water)',
    compendia: ['USP-NF', 'ChP', 'EP', 'BP', 'JP'],
    edition: 'USP <1231> / ChP 2025 / EP 11.0',
    chapterCode: 'USP <643> / <645> / <1231>',
    definition: '纯化水经蒸馏或同等膜分离工艺制备的无热原水，用于注射剂配制与无菌淋洗。',
    appearance: '无色澄明液体；无臭，无味。',
    identification: ['符合电导率、总有机碳 (TOC) 及细菌内毒素全部在线/离线放行标准。'],
    assaySpec: '电导率 ≤ 1.3 μS/cm (25°C)；TOC ≤ 500 ppb',
    impurityLimits: '硝酸盐 ≤ 0.2 ppm；易氧化物与不挥发物符合药典标准。',
    microbialLimits: 'WFI：≤ 10 CFU/100 mL，细菌内毒素 < 0.25 EU/mL。',
    storage: '70°C 以上保温循环储存或臭氧消毒闭环输送。',
    relatedChapters: ['USP <643> TOC', 'USP <645> 电导率', 'WFI 超标调查'],
    status: 'published',
    updatedAt: '2026-11-14T08:15:00Z',
    views: 1310,
  },
  {
    id: 'mono-arnica-ghp',
    nameCn: '山金车花顺势母酊',
    nameEn: 'Arnica montana (GHP)',
    casNumber: '68990-11-4',
    molecularFormula: '植物提取复合物',
    molecularWeight: 'N/A',
    category: '生物与植物药 (Botanical & Biologics)',
    compendia: ['GHP', 'EP'],
    edition: 'GHP (德国顺势疗法药典) / EP 11.0',
    chapterCode: 'HAB / EP 1391',
    definition: '依德国顺势疗法药典（GHP / HAB）规程制得的山金车花母酊。',
    appearance: '黄棕色至棕褐色澄明液体，具特异芳香气味。',
    identification: ['薄层色谱（TLC）对照倍半萜内酯特征斑点。'],
    assaySpec: '倍半萜内酯总量 ≥ 0.04%（m/m）',
    impurityLimits: '干残渣 ≥ 1.2%（m/m）；乙醇含量 58%～64%（V/V）。',
    microbialLimits: '符合 EP 5.1.4 微生物限度要求。',
    storage: '避光，密闭，不超过 25°C 存放。',
    relatedChapters: ['德国顺势疗法药典 GHP 工艺规范'],
    status: 'published',
    updatedAt: '2026-10-12T10:00:00Z',
    views: 412,
  },
];

export const STATIC_ARTICLES: Article[] = [
  {
    id: 'art-bmr-sop',
    title: '批生产记录 (BMR) 发放、审核与归档标准操作规程 (SOP)',
    sopCode: 'SOP-QA-014',
    category: '质量保证 (QA)',
    department: '质量保证部 (QA) / 生产部',
    regulatoryBasis: '中国 GMP / FDA 21 CFR 211.188 / EU GMP Annex 15',
    summary: '规范批生产记录受控发放、车间在线同步填写、生产自检及 QA 放行前终审闭环管理流程。',
    readMinutes: 8,
    sections: [
      {
        heading: '1. 目的与适用范围',
        body: '确保每一批产品的批生产记录均受控发放，所有关键工艺参数（CPP）与物料称量凭证可追溯、防篡改。',
      },
      {
        heading: '2. 现场同步记录与 ALCOA+ 改错要求',
        body: '操作人员必须在工序完成时同步记录原始数据，修改数据需单线划去并签注原因、姓名及日期。',
      },
    ],
    keywords: ['BMR', '批生产记录', 'QA审核', 'ALCOA+'],
    status: 'published',
    publishedAt: '2026-10-18',
    updatedAt: '2026-11-12',
    views: 2150,
  },
  {
    id: 'art-micro-usp61-71',
    title: '药典微生物限度检查 USP <61>/<62> 与无菌检查 <71> 关键要点解析',
    sopCode: 'SOP-MB-005',
    category: '微生物学 (Microbiology)',
    department: '微生物实验室',
    regulatoryBasis: 'USP <61>, <62>, <71>, <85>, <51> / ChP 1101/1105/1106',
    summary: '对比国际药典需氧菌总数、控制菌、无菌薄膜过滤法及中和剂方法适用性验证要求。',
    readMinutes: 12,
    sections: [
      {
        heading: '1. 微生物计数适用性验证',
        body: '使用 5 株标准菌株验证中和剂条件下的回收率须达到 50%～200%。',
      },
      {
        heading: '2. 无菌检查薄膜过滤法',
        body: '接种 FTM 与 TSB 培养基培养 14 天逐日观察，同时监控洁净区环境与 WFI 生物负荷。',
      },
    ],
    keywords: ['微生物检查', 'USP <61>', 'USP <71>', '无菌检查'],
    status: 'published',
    publishedAt: '2026-10-29',
    updatedAt: '2026-11-14',
    views: 2480,
  },
  {
    id: 'art-validation-hvac-cleaning',
    title: '验证主计划 (VMP)、HVAC 洁净空调确认与清洁验证完整指南',
    sopCode: 'SOP-VA-011',
    category: '验证管理 (Validation)',
    department: '工程部 / 验证团队',
    regulatoryBasis: 'EU GMP Annex 1 / Annex 15 / FDA Process Validation',
    summary: '涵盖三阶段工艺验证、HVAC 系统 DQ/IQ/OQ/PQ 确认指标以及基于 PDE/MACO 的清洁验证残留限度计算。',
    readMinutes: 14,
    sections: [
      {
        heading: '1. 洁净室 HVAC 确认',
        body: '验证换气次数、HEPA PAO 检漏（≤ 0.01%）、压差梯度（≥ 10 Pa）及粒子浮游菌控制。',
      },
      {
        heading: '2. 清洁验证 PDE/MACO 限度计算',
        body: '引入基于每日允许暴露量（PDE）的毒理学计算模型（MACO = PDE × MBS / MDD）。',
      },
    ],
    keywords: ['VMP', 'HVAC确认', '清洁验证', 'IQ/OQ/PQ'],
    status: 'published',
    publishedAt: '2026-11-01',
    updatedAt: '2026-11-15',
    views: 2035,
  },
  {
    id: 'art-chromatography-hplc',
    title: '高效液相色谱 (HPLC) 与色谱柱维护及 CDS 数据完整性指南',
    sopCode: 'SOP-QC-031',
    category: '色谱分析 (Chromatography)',
    department: '理化分析实验室',
    regulatoryBasis: 'USP <621> / ChP 0512 / FDA Data Integrity Guidance',
    summary: '系统讲解 C18/C8 反相色谱柱选型、缓冲盐冲洗规程、系统适应性排查及审计追踪审核。',
    readMinutes: 11,
    sections: [
      {
        heading: '1. 缓冲盐流动相冲洗规程',
        body: '先以 10% 甲醇/水过渡冲洗 30 分钟去除缓冲盐，再逐步切换至高比例有机相保存。',
      },
    ],
    keywords: ['HPLC', 'C18色谱柱', '数据完整性', '审计追踪'],
    status: 'published',
    publishedAt: '2026-11-03',
    updatedAt: '2026-11-11',
    views: 1790,
  },
];

export const STATIC_CALCULATORS: CalculatorConfig[] = [
  { id: 'calc-api-batch', name: '原料药批次投料量计算器', category: '生产与工艺计算', formulaSummary: '实际投料量 = (标示量 × 批量 / 1000) × (100 / 含量%) × (100 / (100 - 水分%)) × (1 + 过量%)', standardBasis: 'GMP 处方折算通则', defaultLimitLabel: '常规工艺过量投料上限 (%)', thresholdValue: 5.0, enabled: true, notes: '根据原料药实测含量与干燥失重折算准确投料量。' },
  { id: 'calc-excipient-batch', name: '辅料批次多组分自动配比表', category: '生产与工艺计算', formulaSummary: '单组分批次用量 = (单剂处方量 mg × 批量) / 10^6 (kg)', standardBasis: 'BMR 处方放大计算标准', defaultLimitLabel: '处方总占比偏差告警阈值 (%)', thresholdValue: 0.5, enabled: true, notes: '输入单剂毫克数及批量，自动生成整批公斤级物料清单。' },
  { id: 'calc-dwell-time', name: '压片停留时间 (Dwell Time) 计算器', category: '生产与工艺计算', formulaSummary: 'Dwell Time (ms) = (冲头平面直径 mm × 60000) / (π × 压轮节圆直径 mm × 转台转速 RPM)', standardBasis: '固体制剂压片力学标准', defaultLimitLabel: '建议最低停留时间警戒值 (ms)', thresholdValue: 12.0, enabled: true, notes: '评估高速压片冲头在压轮顶点停留的毫秒数。' },
  { id: 'calc-yield', name: '药品生产收率与物料平衡计算器', category: '生产与工艺计算', formulaSummary: '收率 (%) = (实际合格产出量 / 理论投料产出量) × 100%', standardBasis: 'GMP 物料平衡触发线', defaultLimitLabel: '标准收率下限警戒线 (%)', thresholdValue: 96.0, enabled: true, notes: '核算批生产各工序实际收率及总物料平衡。' },
  { id: 'calc-blender-capacity', name: '混合机装料容积与工作负载计算器', category: '设备产能计算', formulaSummary: '工作装料质量 (kg) = 混合机总容积 (L) × 填充系数 × 松密度 (g/mL)', standardBasis: 'ISPE 固体制剂设备规范', defaultLimitLabel: '推荐最佳填充系数上限 (%)', thresholdValue: 70.0, enabled: true, notes: '计算 V 型及料斗混合机最小、推荐与最大装量。' },
  { id: 'calc-capsule-machine', name: '全自动胶囊充填机产能计算器', category: '设备产能计算', formulaSummary: '实际产能 (粒/h) = 冲次/分 × 孔数 × 60 × OEE%', standardBasis: '固体制剂车间排产核算', defaultLimitLabel: '标准运行 OEE 参考下限 (%)', thresholdValue: 80.0, enabled: true, notes: '估算每小时胶囊产量及整批完成耗时。' },
  { id: 'calc-compression-capacity', name: '旋转式压片机产能计算器', category: '设备产能计算', formulaSummary: '实际产能 (片/h) = 冲模数 × RPM × 出料面数 × 60 × 效率%', standardBasis: '压片车间产能规划模型', defaultLimitLabel: '标准运行效率基准 (%)', thresholdValue: 85.0, enabled: true, notes: '支持单出料与双出料高速压片机产能测算。' },
  { id: 'calc-hopper-capacity', name: '圆柱+锥形料斗容积与载料量计算器', category: '设备产能计算', formulaSummary: 'V = πR²H_cyl + (1/3)πh_cone(R² + Rr + r²)', standardBasis: '制药机械几何容积公式', defaultLimitLabel: '安全装载填充率 (%)', thresholdValue: 85.0, enabled: true, notes: '求解料斗总容积（升）及可盛装粉体重量。' },
  { id: 'calc-tip-speed', name: '制药搅拌桨叶尖线速度 (Tip Speed) 计算器', category: '设备产能计算', formulaSummary: 'Tip Speed (m/s) = (π × 桨叶直径 m × 转速 RPM) / 60', standardBasis: '湿法制粒放大准则', defaultLimitLabel: '高线速度参考值 (m/s)', thresholdValue: 12.0, enabled: true, notes: '用于小试向大生产放大时保持剪切线速度一致。' },
  { id: 'calc-pellet-capsule', name: '微丸胶囊装量与胶囊号匹配计算器', category: '制剂与剂型处方', formulaSummary: '理论装丸量 (mg) = 目标标示剂量 / (载药量% / 100)', standardBasis: '微丸胶囊装量控制规程', defaultLimitLabel: '装量差异控制限 (±%)', thresholdValue: 7.5, enabled: true, notes: '计算微丸胶囊理论装丸重量并自动匹配囊号。' },
  { id: 'calc-granule-capsule', name: '颗粒充填胶囊理论装量计算器', category: '制剂与剂型处方', formulaSummary: '理论净装量 (mg) = 标示量 × 100 / 含量%', standardBasis: 'ChP / USP 胶囊剂装量规范', defaultLimitLabel: '单粒总重允许偏差 (±%)', thresholdValue: 5.0, enabled: true, notes: '计算含囊壳总重量，用于车间在线抽检。' },
  { id: 'calc-powder-capsule', name: '散剂/粉末空心胶囊号与装量估算器', category: '制剂与剂型处方', formulaSummary: '装量 (mg) = 标准容积 (mL) × 密度 (g/mL) × 1000', standardBasis: '000# – 5# 空心胶囊规范', defaultLimitLabel: '最大推荐容积利用率 (%)', thresholdValue: 90.0, enabled: true, notes: '内置 000# 至 5# 胶囊标准容积参数。' },
  { id: 'calc-dry-suspension', name: '干混悬剂原料药总投料与配制计算器', category: '制剂与剂型处方', formulaSummary: '单瓶 API = (每5mL剂量 × 总体积/5) × (100/含量%) × (1+过量%)', standardBasis: '干混悬剂处方放大规范', defaultLimitLabel: '最大允许处方过量 (%)', thresholdValue: 5.0, enabled: true, notes: '核算复溶给药剂量对应的单瓶及整批 API 用量。' },
  { id: 'calc-shelf-life', name: '药品有效期与剩余效期占比计算器', category: '质控与稳定性', formulaSummary: '剩余占比 (%) = 剩余天数 / 总有效期天数 × 100%', standardBasis: 'ICH Q1A 稳定性管理', defaultLimitLabel: '近效期出库警示百分比 (%)', thresholdValue: 25.0, enabled: true, notes: '核查物料与成品当前剩余效期天数与占比。' },
  { id: 'calc-tablet-density', name: '片剂表观密度 / 体积计算器', category: '质控与稳定性', formulaSummary: 'V = π × (直径/2)² × 厚度；密度 = 片重 / V', standardBasis: '固体制剂物理性质表征', defaultLimitLabel: '目标孔隙率参考上限 (%)', thresholdValue: 20.0, enabled: true, notes: '测定片剂表观密度，辅助评估压缩比。' },
  { id: 'calc-friability', name: '片剂脆碎度 (Tablet Friability) 计算器', category: '质控与稳定性', formulaSummary: '失重率 (%) = [(W1 - W2) / W1] × 100%', standardBasis: 'USP <1216> / ChP 0923', defaultLimitLabel: '药典脆碎度合格上限 (%)', thresholdValue: 1.0, enabled: true, notes: '自动判定 100 转失重率是否 ≤ 1.0% 且无断裂片。' },
];

const STATIC_COMPENDIUM_META: { code: CompendiumCode; label: string; edition: string }[] = [
  { code: 'ChP', label: '中国药典', edition: 'ChP 2025 / 2020' },
  { code: 'USP-NF', label: '美国药典与处方集', edition: 'USP 48 - NF 43' },
  { code: 'EP', label: '欧洲药典', edition: 'EP 11th Edition' },
  { code: 'BP', label: '英国药典', edition: 'BP 2026 / 2025' },
  { code: 'JP', label: '日本药局方', edition: 'JP XVIII' },
  { code: 'IP', label: '印度药典', edition: 'IP 2022' },
  { code: 'IPh', label: '世界卫生组织国际药典', edition: 'IPh 11th Edition' },
  { code: 'GHP', label: '德国顺势疗法药典', edition: 'GHP / HAB' },
];

const STATIC_CATEGORIES: ArticleCategory[] = [
  '质量保证 (QA)',
  '质量控制 (QC)',
  '微生物学 (Microbiology)',
  '验证管理 (Validation)',
  '色谱分析 (Chromatography)',
  '生产与洁净 (Production & Cleaning)',
  '法规与指南 (Regulatory)',
  '制剂通论 (Pharmaceutics)',
];

const LS_KEY = 'pharma_static_store_v1';

export interface StaticStore {
  monographs: Monograph[];
  articles: Article[];
  calculators: CalculatorConfig[];
  calculationLogs: CalculationLog[];
  inquiries: Inquiry[];
}

export function loadStaticStore(): StaticStore {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StaticStore>;
      return {
        monographs: parsed.monographs?.length ? parsed.monographs : STATIC_MONOGRAPHS,
        articles: parsed.articles?.length ? parsed.articles : STATIC_ARTICLES,
        calculators: parsed.calculators?.length ? parsed.calculators : STATIC_CALCULATORS,
        calculationLogs: parsed.calculationLogs ?? [],
        inquiries: parsed.inquiries ?? [],
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    monographs: STATIC_MONOGRAPHS,
    articles: STATIC_ARTICLES,
    calculators: STATIC_CALCULATORS,
    calculationLogs: [],
    inquiries: [],
  };
}

export function saveStaticStore(store: StaticStore): void {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
}

export function computeStaticOverview(store: StaticStore): OverviewStats {
  const pubMono = store.monographs.filter((m) => m.status === 'published');
  const pubArt = store.articles.filter((a) => a.status === 'published');
  return {
    totalMonographs: store.monographs.length,
    publishedMonographs: pubMono.length,
    totalArticles: store.articles.length,
    publishedArticles: pubArt.length,
    enabledCalculators: store.calculators.filter((c) => c.enabled).length,
    totalCalculationsLogged: store.calculationLogs.length,
    pendingInquiries: store.inquiries.filter((i) => i.status !== 'resolved').length,
    totalResources: 25998,
    resourceCategories: {
      '药典专著 (Monograph)': 25512,
      'SOP 标准操作规程': 277,
      '药典全书 (Pharmacopoeia)': 150,
      '电子书/教材': 52,
      '表单/记录模板': 3,
      '法规/指南': 1,
      '其他资源': 3,
    },
    resourceCompendia: {
      'USP-NF': 13621,
      BP: 6768,
      EP: 2494,
      JP: 1694,
      IPh: 610,
      综合药典: 448,
      '通用/技术文献': 335,
      ChP: 15,
      IP: 13,
    },
    compendiaDistribution: STATIC_COMPENDIUM_META.map((item) => ({
      ...item,
      count: pubMono.filter((m) => m.compendia.includes(item.code)).length,
    })),
    categoryDistribution: STATIC_CATEGORIES.map((cat) => ({
      category: cat,
      count: pubArt.filter((a) => a.category === cat).length,
    })).filter((c) => c.count > 0),
  };
}
