import type { SimulationId, SimulationMeta } from './types';

const CAPSULE_CODES = ['00#', '0#', '1#', '2#'];
const CAPSULE_VOL_ML = [0.91, 0.68, 0.5, 0.37];

export const SIMULATIONS_CATALOG: SimulationMeta[] = [
  {
    id: 'zp17-tablet-press',
    title: 'ZP17 旋转式压片机',
    subtitle: 'Rotary Tablet Compression & Dwell-Time Mechanics',
    category: '固体制剂工艺',
    standardRef: 'GMP 固体制剂工艺 · USP <1062> 压片力学',
    summary:
      '直观拆解旋转式压片机加料、定量、预压、主压与出片全循环。可实时调节转台转速、主压力与充填深度，观察上/下冲沿凸轮导轨的受控位移及片剂脱模排出过程。',
    defaultCameraPos: [4.2, 3.1, 4.6],
    defaultTarget: [0, 1.35, 0],
    params: [
      { key: 'rpm', label: '转台转速', unit: 'RPM', min: 10, max: 60, step: 2, defaultValue: 30 },
      { key: 'forceKn', label: '主压片压力', unit: 'kN', min: 5, max: 45, step: 1, defaultValue: 22 },
      { key: 'fillDepthMm', label: '定量充填深度', unit: 'mm', min: 6, max: 16, step: 0.5, defaultValue: 10 },
    ],
    parts: [
      {
        key: 'hopper',
        name: '锥形加料斗与强迫加料器',
        role: '将混合均匀的颗粒连续、定量导入中模孔，防止物料架桥或分层。',
        gmpPoint: '需控制料斗料位在 30%–80% 之间，保持静压稳定以降低片重差异（RSD ≤ 2%）。',
        focusOffset: [2.4, 2.2, 2.5],
        focusTarget: [-0.9, 2.3, 0.3],
      },
      {
        key: 'turret',
        name: '17 冲旋转转台与中模盘',
        role: '承载中模孔及上/下冲杆同步圆周旋转，决定单台压片机的工位节奏与产能。',
        gmpPoint: '转台与中模表面粗糙度 Ra ≤ 0.4 μm，换批清场时需使用内窥镜检查模孔残留。',
        focusOffset: [2.8, 1.8, 2.8],
        focusTarget: [0, 1.45, 0],
      },
      {
        key: 'punches',
        name: '上冲与下冲冲模组件',
        role: '在上下凸轮导轨引导下完成充填计量、二次加压成型以及将片剂顶出模孔的动作。',
        gmpPoint: '冲头平顶直径直接决定停留时间（Dwell Time）；每次使用前需测量冲杆总长一致度。',
        focusOffset: [2.5, 1.7, 2.5],
        focusTarget: [0, 1.5, 0.5],
      },
      {
        key: 'rollers',
        name: '预压轮与主压轮（含导轨凸轮）',
        role: '预压轮先排除颗粒间残留空气，主压轮施加目标压力使颗粒发生塑/弹性形变键合。',
        gmpPoint: '预压力通常设为主压力的 10%–25%，可显著抑制高速压片时的顶裂（Capping）缺陷。',
        focusOffset: [2.3, 1.9, 2.4],
        focusTarget: [0.2, 1.55, 0.85],
      },
      {
        key: 'chute',
        name: '刮片板与不锈钢出片滑槽',
        role: '拦截随下冲顶出模面的成品片剂并引导至筛片/剔废通道。',
        gmpPoint: '需配置单冲压力监测剔废电磁阀，自动剔除片重/压力超限的异常片。',
        focusOffset: [2.5, 1.5, 2.6],
        focusTarget: [1.1, 1.15, 0.8],
      },
      {
        key: 'enclosure',
        name: '有机玻璃全密闭防护罩',
        role: '隔离压片室尘埃外逸，配合门磁安全互锁，开罩即停机防止机械伤害。',
        gmpPoint: '内置负压除尘接管，维持压片区相对走廊微负压，满足 OEB 职业暴露防护要求。',
        focusOffset: [4.2, 3.0, 4.4],
        focusTarget: [0, 1.5, 0],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: '颗粒供料与模孔充填（Filling）',
        description: '下冲行至加料器下方下降凸轮最低点，加料器拨轮将颗粒稳定推入 17 个中模孔内。',
        keyCheck: '确认料斗高度足够、强迫加料器转速与转台转速匹配，无空模现象。',
        highlightPartKey: 'hopper',
      },
      {
        stepNumber: 2,
        title: '定量刮平计量（Weight Metering）',
        description: '下冲沿充填调节凸轮微升，将多余颗粒推出模孔并由刮粉刀刮平，精确锁定片重基准。',
        keyCheck: '随机抽取 10 片称量片重，确认平均片重在处方目标值 ±3% 内。',
        highlightPartKey: 'turret',
      },
      {
        stepNumber: 3,
        title: '预压排气（Pre-Compression）',
        description: '上下冲共同经过预压轮，以轻度压力压实粉床并排出颗粒内部包裹空气。',
        keyCheck: '保持适度预压力，预防后续主压瞬间空气膨胀引起的顶裂或松片。',
        highlightPartKey: 'rollers',
      },
      {
        stepNumber: 4,
        title: '主压成型与停留时间（Main Compression）',
        description: '冲头平顶在主压轮顶点受到设定主压力挤压，完成颗粒塑性形变与氢键/范德华力结合。',
        keyCheck: '核对停留时间（Dwell Time）≥ 10 ms 且压力波动系数小于 ±5%。',
        highlightPartKey: 'punches',
      },
      {
        stepNumber: 5,
        title: '顶出脱模与导流收集（Ejection）',
        description: '下冲沿顶出凸轮快速抬升至与模台面齐平，由刮片刀将成品片推入出片滑槽收集。',
        keyCheck: '观察片面光滑无粘冲、无毛边（Picking/Sticking），定期执行脆碎度 IPC 抽检。',
        highlightPartKey: 'chute',
      },
    ],
    gmpNotes: [
      '每次装模前必须在洁净车间独立核对冲模编号、平顶尺寸及无锈蚀/卷边缺陷。',
      '生产过程中每 30 分钟按 SOP 记录片重差异、厚度、硬度及崩解时限，异常时触发片重趋势预警。',
      '压片停留时间与转速呈反比：提高 RPM 时若发现硬度下降或裂片，应同步增大冲头平顶或适度降速。',
    ],
    troubleshooting: [
      {
        symptom: '顶裂或腰裂（Capping / Lamination）',
        rootCause: '颗粒细粉过多（>20%）、水分过低、转速过快导致停留时间不足或上冲磨损卷边。',
        correctiveAction: '启用并提高预压力（10%–25% 主压）；降低转台 RPM；检查颗粒干燥失重与细粉比例。',
      },
      {
        symptom: '粘冲与涩冲（Sticking / Picking）',
        rootCause: '颗粒水分偏高、环境相对湿度 >55%RH、润滑剂硬脂酸镁混合不均或冲面光洁度下降。',
        correctiveAction: '检测并降低车间湿度；对冲面重新抛光；复核润滑剂加料比例与混合时间。',
      },
      {
        symptom: '片重差异超标（Weight Variation）',
        rootCause: '强迫加料器转速与转台不协调、中模孔摩擦阻力大或颗粒流动性（休止角）差。',
        correctiveAction: '微调加料器变频转速；清理中模及下冲阻尼圈；检查料斗是否存在架桥。',
      },
    ],
    linkedCalculators: [
      { id: 'calc-dwell-time', label: '压片停留时间计算器' },
      { id: 'calc-compression-capacity', label: '压片机产能计算器' },
      { id: 'calc-friability', label: '片剂脆碎度判定' },
    ],
    linkedArticleIds: [
      { id: 'art-cleaning-val', label: '清洁验证残留限度规程' },
      { id: 'art-bmr-review', label: '批生产记录 (BMR) 审核规程' },
    ],
    computeMetrics: (p) => {
      const rpm = p.rpm ?? 30;
      const forceKn = p.forceKn ?? 22;
      const fillDepthMm = p.fillDepthMm ?? 10;
      const stations = 17;
      const outputHr = stations * rpm * 60;
      // ZP17 pitch circle ~340mm, flat ~6.2mm
      const speedMmS = (Math.PI * 340 * rpm) / 60;
      const dwellMs = speedMmS > 0 ? (6.2 / speedMmS) * 1000 : 0;
      const estHardnessN = Math.round(forceKn * 4.2 + (16 - fillDepthMm) * 1.4);
      const estWeightMg = Math.round(fillDepthMm * 48);
      return [
        { label: '理论小时产能', value: `${outputHr.toLocaleString()} 片/h`, status: 'normal' },
        {
          label: '冲头停留时间 (Dwell)',
          value: `${dwellMs.toFixed(1)} ms`,
          status: dwellMs >= 10 ? 'normal' : 'warning',
        },
        { label: '预估片剂硬度', value: `${estHardnessN} N`, status: estHardnessN >= 40 ? 'normal' : 'warning' },
        { label: '估算单粒充填重', value: `${estWeightMg} mg`, status: 'normal' },
      ];
    },
  },
  {
    id: 'manual-capsule-filling',
    title: '手工胶囊充填机',
    subtitle: 'Split-Plate Manual Hard Gelatin Capsule Filler',
    category: '固体制剂工艺',
    standardRef: 'ChP 0103 胶囊剂 · 小试/中试制剂开发',
    summary:
      '完整呈现研发小试及医院制剂室常用的分体式多板手工胶囊充填设备。可通过步骤按钮逐步演练“排囊定向—帽体分离—刮粉充填—压粉压实—合囊锁紧—顶出收囊”六大标准操作。',
    defaultCameraPos: [3.8, 3.2, 4.1],
    defaultTarget: [0, 1.0, 0],
    params: [
      { key: 'fillPct', label: '目标容积填充率', unit: '%', min: 55, max: 100, step: 5, defaultValue: 85 },
      { key: 'tampLevel', label: '压实捣固深度', unit: '档', min: 1, max: 5, step: 1, defaultValue: 3 },
      {
        key: 'capIndex',
        label: '空心胶囊型号',
        unit: '',
        min: 0,
        max: 3,
        step: 1,
        defaultValue: 1,
        options: [
          { value: 0, label: '00# (0.91 mL)' },
          { value: 1, label: '0# (0.68 mL)' },
          { value: 2, label: '1# (0.50 mL)' },
          { value: 3, label: '2# (0.37 mL)' },
        ],
      },
    ],
    parts: [
      {
        key: 'base',
        name: '底板与立柱导向弹簧组件',
        role: '提供稳固的台面支撑与四立柱直线导向，保证上下模板孔位同心度。',
        gmpPoint: '每次拆卸清洗后需用纯化水及 75% 乙醇擦拭导向杆并确认弹簧回弹顺畅。',
        focusOffset: [2.8, 2.0, 3.0],
        focusTarget: [0, 0.5, 0],
      },
      {
        key: 'capPlate',
        name: '囊帽板与排囊定向板',
        role: '使空心胶囊按“帽朝上、体朝下”一致排列，并在分离阶段托住全部囊帽。',
        gmpPoint: '囊帽与囊体锁合环必须完整，避免锁紧过深导致囊帽凹陷破裂。',
        focusOffset: [2.5, 2.4, 2.8],
        focusTarget: [0, 1.35, 0],
      },
      {
        key: 'bodyPlate',
        name: '囊体板（下模孔盘）',
        role: '夹持所有胶囊囊体与表面齐平，便于粉体定量刮粉填粉与多次捣固。',
        gmpPoint: '确认囊体顶端与囊体板上平面齐平无突出，避免刮粉刮伤囊口边缘。',
        focusOffset: [2.6, 2.0, 2.8],
        focusTarget: [0, 0.9, 0],
      },
      {
        key: 'scraper',
        name: '围粉框架与刮粉刮刀',
        role: '限定粉床范围，往复刮动使混合粉末均匀落入每一孔囊体中。',
        gmpPoint: '刮粉时应保持刮刀与盘面呈 30°–45° 均匀推进，切忌重压导致装量偏高。',
        focusOffset: [2.7, 2.3, 2.6],
        focusTarget: [0, 1.15, 0],
      },
      {
        key: 'tamper',
        name: '多针压粉板（捣粉钉盘）',
        role: '对已填粉末进行垂直压实，腾出顶部空间进行二次补粉以实现高剂量装填。',
        gmpPoint: '粉层压实后应保留 ≥10% 顶部预留高度，确保囊帽能顺利滑入并扣紧锁环。',
        focusOffset: [2.8, 2.6, 2.7],
        focusTarget: [0, 1.65, 0],
      },
      {
        key: 'ejector',
        name: '锁紧压盖与顶出板',
        role: '将帽板翻回与囊体板合拢并施加均匀压力使胶囊预锁过渡为全锁紧，最后顶出成品。',
        gmpPoint: '成品应全部进入抛光袋去除表面浮粉，并做 20 粒装量差异复核。',
        focusOffset: [2.8, 2.2, 2.9],
        focusTarget: [0, 1.2, 0],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: '第 1 步：装填与定向排囊',
        description: '空心胶囊倒入定向板轻轻水平晃动，使其逐孔垂直落入孔道并保持全部囊帽朝上。',
        keyCheck: '目视剔除歪斜或破损空壳，确保缺孔率 0%。',
        highlightPartKey: 'capPlate',
      },
      {
        stepNumber: 2,
        title: '第 2 步：夹紧囊体并分离帽体',
        description: '扣下锁定开关将囊体固定在下板，向上提拉顶板，实现囊帽与囊体的平滑分离。',
        keyCheck: '确认所有囊体均稳固留在下孔盘中，未随囊帽带起。',
        highlightPartKey: 'bodyPlate',
      },
      {
        stepNumber: 3,
        title: '第 3 步：安装围粉框并首次刮粉',
        description: '放上防漏围粉框并倒入适量待填药粉，用刮刀交叉来回刮填至所有囊孔满填。',
        keyCheck: '观察粉床无结块架桥，囊孔边缘无飞边药粉。',
        highlightPartKey: 'scraper',
      },
      {
        stepNumber: 4,
        title: '第 4 步：压粉板下压捣固并二次补粉',
        description: '对准定位销下压压粉板压实囊内粉柱，抬起后用刮刀再次刮平以消除空隙。',
        keyCheck: '根据目标装量控制捣固深度，避免粉柱溢出囊体口沿。',
        highlightPartKey: 'tamper',
      },
      {
        stepNumber: 5,
        title: '第 5 步：帽板归位合囊并锁紧',
        description: '移开围粉框，将带囊帽的上板准确对位覆盖在囊体板上，旋转手柄下压合拢锁合。',
        keyCheck: '抽查数粒成品听清脆“咔哒”锁紧声或确认无易脱帽现象。',
        highlightPartKey: 'ejector',
      },
      {
        stepNumber: 6,
        title: '第 6 步：解锁顶出与抛粉收囊',
        description: '打开帽板卡扣并通过底托板向上顶出成品胶囊，收集进行净重/装量差异复核。',
        keyCheck: 'ChP 规定平均装量 ≥0.30 g 者装量差异限度为 ±7.5%，＜0.30 g 为 ±10.0%。',
        highlightPartKey: 'ejector',
      },
    ],
    gmpNotes: [
      '空心胶囊对温湿度极其敏感：车间理想贮存及操作条件为 18–25 °C、相对湿度 35%–55% RH。',
      '若配伍处方含易吸湿成分，可更换 HPMC 植物胶囊壳以避免明胶交联导致溶出度下降。',
      '更换品种前必须拆解各层孔板进行清洁验证级擦洗与目视无残留检查。',
    ],
    troubleshooting: [
      {
        symptom: '个别胶囊帽体未能分离',
        rootCause: '胶囊储存湿度偏高导致粘连、或下压锁扣夹紧力调节过松。',
        correctiveAction: '排查库房温湿度；重新调整下板锁扣偏心轮压力，必要时更换新批次空壳。',
      },
      {
        symptom: '单粒装量偏低且波动大',
        rootCause: '粉体流动性差在孔口形成“架桥”，或仅一次刮粉未配合捣固补粉。',
        correctiveAction: '增加 0.5%–1.0% 微粉硅胶助流；执行第 4 步压粉捣固后二次刮填。',
      },
      {
        symptom: '合囊时囊体或囊帽套叠折皱（Telescoping）',
        rootCause: '上板与下板定位销磨损错位、粉柱过高阻碍囊帽垂直滑入。',
        correctiveAction: '降低填充率至 80%–90%；校准四导柱定位销垂直度并均匀施力锁合。',
      },
    ],
    linkedCalculators: [
      { id: 'calc-powder-capsule', label: '粉末胶囊装量估算' },
      { id: 'calc-capsule-machine', label: '胶囊机产能计算' },
    ],
    linkedArticleIds: [
      { id: 'art-bmr-review', label: '批生产记录规范' },
      { id: 'art-cleaning-val', label: '固体制剂清洁验证规程' },
    ],
    computeMetrics: (p, _prog, stepIdx) => {
      const idx = Math.min(3, Math.max(0, Math.round(p.capIndex ?? 1)));
      const fillPct = p.fillPct ?? 85;
      const tamp = p.tampLevel ?? 3;
      const vol = CAPSULE_VOL_ML[idx];
      const bulkDensity = 0.52 + (tamp - 1) * 0.03; // g/mL after tapping
      const estNetMg = vol * bulkDensity * (fillPct / 100) * 1000;
      const stepLabels = ['准备排囊', '帽体分离', '刮粉填粉', '捣固压实', '合囊锁紧', '成品顶出'];
      return [
        { label: '选定胶囊规格', value: `${CAPSULE_CODES[idx]} (${vol} mL)`, status: 'normal' },
        { label: '估算单粒净装粉量', value: `${estNetMg.toFixed(1)} mg`, status: fillPct <= 95 ? 'normal' : 'warning' },
        { label: '压实表观密度', value: `${bulkDensity.toFixed(2)} g/mL`, status: 'normal' },
        { label: '当前工艺阶段', value: stepLabels[stepIdx % stepLabels.length], status: 'normal' },
      ];
    },
  },
  {
    id: 'hplc-lab',
    title: '高效液相色谱虚拟实验室',
    subtitle: 'HPLC Analytical System & Chromatographic Separation',
    category: '分析与质控实验',
    standardRef: 'ChP 0512 / USP <621> 高效液相色谱法 · ALCOA+',
    summary:
      '全套模块化 HPLC 硬件解剖与分离动力学仿真。可调流速、有机相比例与柱温，直观观察流动相泵送、自动进样器进样、C18 反相色谱柱内混合组分依极性动态分离的过程。',
    defaultCameraPos: [3.9, 2.6, 4.3],
    defaultTarget: [0, 1.35, 0],
    params: [
      { key: 'flowRate', label: '流动相流速', unit: 'mL/min', min: 0.4, max: 2.0, step: 0.1, defaultValue: 1.0 },
      { key: 'organicPct', label: '有机相比例 (B%)', unit: '%', min: 20, max: 85, step: 5, defaultValue: 55 },
      { key: 'columnTemp', label: '柱温箱温度', unit: '°C', min: 25, max: 55, step: 5, defaultValue: 35 },
    ],
    parts: [
      {
        key: 'reservoir',
        name: '流动相储液瓶架（水相 A / 有机相 B）',
        role: '盛放经 0.45 μm 滤膜抽滤与超声脱气的洗脱溶剂，底部配不锈钢沉子滤头防止气泡进泵。',
        gmpPoint: '缓冲盐流动相需明确标注配制日期与 48h 效期，并检查瓶口防尘封盖无溶剂挥发。',
        focusOffset: [2.4, 2.0, 2.5],
        focusTarget: [0, 2.45, 0],
      },
      {
        key: 'pump',
        name: '在线脱气机与二元高压梯度泵',
        role: '按设定百分比精确混合 A/B 两相并在高压（50–400 bar）下输出无脉动恒定流速。',
        gmpPoint: '柱塞杆清洗液应每日检查液位，防止缓冲盐结晶析出划伤蓝宝石柱塞及密封圈。',
        focusOffset: [2.6, 1.8, 2.8],
        focusTarget: [0, 1.85, 0],
      },
      {
        key: 'autosampler',
        name: '自动进样器与样品瓶盘',
        role: '通过精密计量泵与进样针将微升级（如 10 μL）供试品准确切入六通阀高压流路。',
        gmpPoint: '进样前执行洗针程序消除残留携带污染（Carryover 应 ≤ 限度 10%）。',
        focusOffset: [2.6, 1.5, 2.8],
        focusTarget: [0, 1.25, 0],
      },
      {
        key: 'column',
        name: '柱温箱与 C18 反相色谱柱',
        role: '核心分离部件，各组分因与十八烷基硅烷键合硅胶疏水分配系数不同而分带洗脱。',
        gmpPoint: '每次分析结束后需先用高水相冲净缓冲盐，再切换高比例乙腈/甲醇保存色谱柱。',
        focusOffset: [2.3, 1.4, 2.7],
        focusTarget: [0.65, 1.25, 0.3],
      },
      {
        key: 'detector',
        name: '紫外/二极管阵列检测器（UV / DAD）',
        role: '流通池持续测定洗脱液在特征波长下的吸光度变化并输出时间-响应色谱图。',
        gmpPoint: '确保氘灯累计小时数处于校正周期内，满足系统适用性理论塔板数与分离度要求。',
        focusOffset: [2.7, 1.2, 2.8],
        focusTarget: [0, 0.65, 0],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: '流动相脱气与管路排空（Purge）',
        description: '开启真空脱气机，大流速冲洗泵头排除气泡直至流路压力波纹完全平稳。',
        keyCheck: '观察压力基线波动 < 1 bar。',
        highlightPartKey: 'reservoir',
      },
      {
        stepNumber: 2,
        title: '二元比例平衡与基线稳衡',
        description: '按设定流速与有机相比例平衡 C18 色谱柱与检测器流通池至少 20 分钟。',
        keyCheck: 'UV 检测器基线漂移 < 0.5 mAU/min。',
        highlightPartKey: 'pump',
      },
      {
        stepNumber: 3,
        title: '自动进样器吸样与六通阀切换',
        description: '进样针刺入样品瓶隔垫吸取供试品，六通阀切换将样品段带入高压流路进入柱头。',
        keyCheck: '确认进样针无气泡且连续进样 RSD < 1.0%。',
        highlightPartKey: 'autosampler',
      },
      {
        stepNumber: 4,
        title: '色谱柱内极性差速分离',
        description: '极性杂质随水相率先洗脱（蓝色带），主药 API（琥珀带）与强疏水杂质（紫红带）依次分离。',
        keyCheck: '适当降低有机相比例或柱温可拉大分离度 R，提高流速可缩短分析周期。',
        highlightPartKey: 'column',
      },
      {
        stepNumber: 5,
        title: 'UV 流通池检测与系统适用性判定',
        description: '分离后的单组份依次流经检测器石英流通池形成高斯峰，软件计算理论塔板数与分离度 R。',
        keyCheck: 'USP/ChP 要求相邻峰分离度 R ≥ 1.5、拖尾因子 T 在 0.95–1.05 理想区间。',
        highlightPartKey: 'detector',
      },
    ],
    gmpNotes: [
      '所有色谱积分与审计追踪（Audit Trail）必须严格遵守 ALCOA+ 数据完整性原则，禁止手工反复调基线“测至合格”。',
      '更换缓冲盐或离子对试剂后切勿直接通入纯乙腈，防止盐析堵塞 2 μm 柱前在线过滤器。',
      '日常使用应记录每根色谱柱的累计进样针次与背压变化曲线作为预防性维护（PM）依据。',
    ],
    troubleshooting: [
      {
        symptom: '系统背压骤升或压力超上限报警',
        rootCause: '柱头滤板堵塞、进样阀垫片碎屑堵塞或高盐流动相遇高有机相发生析出。',
        correctiveAction: '分段断开检测器、色谱柱及保护柱排查压降来源；温纯水低流速反冲或更换柱前滤芯。',
      },
      {
        symptom: '主峰出现明显前延峰或拖尾峰（T > 1.5）',
        rootCause: '硅胶残留硅醇基与碱性药物强相互作用、进样过载或柱头产生柱床塌陷空腔。',
        correctiveAction: '流动相中加入适量三乙胺/调节 pH；降低进样浓度或进样体积；检查/更换色谱柱。',
      },
      {
        symptom: '保留时间漂移或相邻峰分离度 R < 1.5',
        rootCause: '单向阀粘滞气泡导致流速不稳、有机相挥发比例改变或柱温箱控温失效。',
        correctiveAction: '重新超声脱气并执行泵头 Purge；核查柱温实测值；微调降低有机相 B% 提升分离度。',
      },
    ],
    linkedCalculators: [
      { id: 'calc-api-batch', label: '对照品/API 含量折算' },
      { id: 'calc-shelf-life', label: '稳定性效期核算' },
    ],
    linkedArticleIds: [
      { id: 'art-hplc-column', label: 'HPLC 系统适用性与 C18 柱养护 SOP' },
      { id: 'art-data-integrity', label: '实验室 ALCOA+ 数据完整性' },
    ],
    computeMetrics: (p) => {
      const flow = p.flowRate ?? 1.0;
      const org = p.organicPct ?? 55;
      const temp = p.columnTemp ?? 35;
      // Simplified reversed-phase retention model
      const kApi = Math.max(0.6, 8.5 * Math.exp(-0.042 * org) * Math.exp(-0.012 * (temp - 25)));
      const t0 = 1.6 / flow;
      const rtApi = t0 * (1 + kApi);
      const resolution = Math.max(0.8, 3.6 - (org - 35) * 0.038 - (flow - 1.0) * 0.45);
      const pressureBar = Math.round(115 * flow * (1 + (100 - org) * 0.005) * (1 - (temp - 25) * 0.008));
      return [
        { label: '主药保留时间 (tR)', value: `${rtApi.toFixed(2)} min`, status: 'normal' },
        {
          label: '关键杂质分离度 (Rs)',
          value: `${resolution.toFixed(2)}`,
          status: resolution >= 1.5 ? 'normal' : 'warning',
        },
        { label: '系统实测背压', value: `${pressureBar} bar`, status: pressureBar <= 350 ? 'normal' : 'warning' },
        { label: '死时间 (t0)', value: `${t0.toFixed(2)} min`, status: 'normal' },
      ];
    },
  },
  {
    id: 'dissolution-apparatus',
    title: '药物溶出度试验仪',
    subtitle: 'USP Apparatus I (Basket) & II (Paddle) Dissolution Tester',
    category: '分析与质控实验',
    standardRef: 'ChP 0931 / USP <711> 溶出度与释放度测定法',
    summary:
      '支持在 USP II（桨法）与 USP I（转篮法）间即时切换的三维溶出仿真平台。呈现 37.0 °C 恒温水浴环境、半球底溶出杯内溶出介质对流场、片剂崩解扩散羽流以及自动取样管全结构。',
    defaultCameraPos: [3.6, 2.7, 4.0],
    defaultTarget: [0, 1.35, 0],
    params: [
      { key: 'rpm', label: '转轴转速', unit: 'RPM', min: 25, max: 150, step: 5, defaultValue: 50 },
      { key: 'tempC', label: '水浴介质温度', unit: '°C', min: 32, max: 40, step: 0.5, defaultValue: 37.0 },
      {
        key: 'apparatusMode',
        label: '药典装置类型',
        unit: '',
        min: 0,
        max: 1,
        step: 1,
        defaultValue: 0,
        options: [
          { value: 0, label: 'USP II 桨法 (Paddle)' },
          { value: 1, label: 'USP I 转篮法 (Basket)' },
        ],
      },
    ],
    parts: [
      {
        key: 'waterbath',
        name: '透明有机玻璃恒温水浴槽与加热头',
        role: '通过循环泵恒定维持溶出杯内介质温度在 37.0 ± 0.5 °C，模拟人体胃肠道体温环境。',
        gmpPoint: '启动正式试验前需使用已校准温度计核查每个溶出杯内实际介质温度。',
        focusOffset: [3.0, 2.2, 3.2],
        focusTarget: [0, 1.0, 0],
      },
      {
        key: 'vessel',
        name: '1000 mL 半球底硼硅玻璃溶出杯',
        role: '标准化半球形内腔避免死角，配合防蒸发盖防止长期溶出实验液位蒸发偏差。',
        gmpPoint: '杯壁严禁存在划痕或粘附溶出介质气泡；内径中心同心度需符合机械校准要求。',
        focusOffset: [2.4, 1.7, 2.5],
        focusTarget: [0, 1.05, 0],
      },
      {
        key: 'impeller',
        name: '不锈钢搅拌桨叶（USP II）/ 网篮（USP I）',
        role: '向溶出介质传递可控剪切与层流动力；桨底/篮底距溶出杯内底中心保持规定 25 ± 2 mm。',
        gmpPoint: '机械验证必须包含桨杆摆动（Wobble ≤ 1.0 mm）与水平垂直度确认。',
        focusOffset: [2.1, 1.4, 2.2],
        focusTarget: [0, 1.15, 0],
      },
      {
        key: 'motorHead',
        name: '精密无刷驱动机头与升降立柱',
        role: '保持试验全程转速精度偏差 ≤ ±4%，并支持一键升起机头便于加药与清洗杯体。',
        gmpPoint: '建议每半年使用水杨酸或泼尼松性能确认片（PVT）完成仪器的综合性能确认。',
        focusOffset: [2.6, 2.5, 2.8],
        focusTarget: [0, 2.15, 0],
      },
      {
        key: 'cannula',
        name: '定量自动取样针与液相管路',
        role: '从规定取样点（液面至桨叶顶面中点、距杯壁 ≥ 10 mm）准时抽取溶出液经滤头过滤。',
        gmpPoint: '取样后需补加等温等体积新鲜溶出介质，或在计算累积溶出度时扣除取样体积校正。',
        focusOffset: [2.0, 1.5, 2.1],
        focusTarget: [0.22, 1.25, 0.15],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: '介质脱气预热至 37.0 °C',
        description: '溶出介质经脱气处理倒入 1000 mL 溶出杯，加热循环水浴确保介质温度稳定在 37.0 ± 0.5 °C。',
        keyCheck: '脱气不彻底会产生微小气泡粘附在药片或网篮上显著抑制溶出速率。',
        highlightPartKey: 'waterbath',
      },
      {
        stepNumber: 2,
        title: '核对装置高度（25 ± 2 mm）',
        description: '依据品种质量标准装配桨叶或网篮，降下机头核对底部距杯内底面距离。',
        keyCheck: '使用经计量校准的专用高度规校验 25 mm 间距。',
        highlightPartKey: 'impeller',
      },
      {
        stepNumber: 3,
        title: '投片启动并观察流体动力学特征',
        description: '无气泡状态下将片剂投入杯底中心（或放入干燥转篮）并立即按设定 RPM 启动旋转。',
        keyCheck: '桨法投片出现漂浮时应按标准规定加用惰性螺旋沉降篮（Sinker）。',
        highlightPartKey: 'vessel',
      },
      {
        stepNumber: 4,
        title: '规范区域取样与过滤',
        description: '在规定时间点通过取样针从标准液层位置抽样并在 30 秒内经 0.45 μm 滤膜滤过。',
        keyCheck: '先做滤膜吸附验证，确认滤膜对主药无明显吸附损失。',
        highlightPartKey: 'cannula',
      },
      {
        stepNumber: 5,
        title: '溶出度测定与三阶段合格判定（S1/S2/S3）',
        description: '经 UV 或 HPLC 测得溶出百分率并与质量标准限度 Q 值比对（通常 Q+5% 判定 S1 合格）。',
        keyCheck: '任意单粒不符 S1 时须按药典递增开展 S2（+6 粒）与 S3（+12 粒）复验。',
        highlightPartKey: 'motorHead',
      },
    ],
    gmpNotes: [
      '溶出试验结果对水中溶解气体极其敏感，务必采用在线真空加热脱气或膜过滤脱气法处理 900 mL 介质。',
      '桨法低速（如 50 RPM）下容易出现“圆锥堆积效应（Coning）”，可评估换用小底杯或篮法。',
      '更换装置模式（桨 ↔ 篮）后务必重新确认同心度与工作高度并登记在仪器使用日志。',
    ],
    troubleshooting: [
      {
        symptom: '同批 6 杯平行样溶出数据离散度（RSD > 10%）过大',
        rootCause: '介质未充分脱气引起气泡裹片、或各溶出杯安装偏心导致流体剪切力不一致。',
        correctiveAction: '严格执行 45 °C 真空脱气工艺；使用同心度仪复核溶出杯与转轴共轴偏差（≤ 2 mm）。',
      },
      {
        symptom: '45 分钟溶出平台偏低，杯底出现粉堆（Coning）',
        rootCause: '50 RPM 下底部流速较低导致崩解辅料与难溶 API 聚集在半球底低剪切区。',
        correctiveAction: '若注册方法允许，评估升高转速至 75 RPM、使用 Peak Vessel 或切换 USP I 转篮法。',
      },
      {
        symptom: '水浴温度与杯内介质实测温差超过 0.8 °C',
        rootCause: '水浴液位偏低循环不畅、循环管路水垢堵塞或防蒸发盖未盖紧。',
        correctiveAction: '向水浴槽补加纯化水并清理水垢；加盖标准聚碳酸酯防蒸发盖再行预热。',
      },
    ],
    linkedCalculators: [
      { id: 'calc-tip-speed', label: '桨叶线速度 Tip Speed 换算' },
      { id: 'calc-tablet-density', label: '片剂表观密度计算' },
    ],
    linkedArticleIds: [
      { id: 'art-qc-calibration', label: 'QC 溶出仪机械与性能校准 SOP' },
      { id: 'art-hplc-column', label: 'HPLC 检测系统适用性指南' },
    ],
    computeMetrics: (p, prog) => {
      const rpm = p.rpm ?? 50;
      const temp = p.tempC ?? 37.0;
      const isBasket = Math.round(p.apparatusMode ?? 0) === 1;
      const tempOk = Math.abs(temp - 37.0) <= 0.5;
      // First-order Noyes-Whitney style dissolution % visualization
      const k = (0.015 + (rpm / 50) * 0.018) * (temp / 37.0) * (isBasket ? 0.92 : 1.0);
      const elapsedMin = 5 + (prog % 1) * 40;
      const dissolvedPct = Math.min(99.2, 100 * (1 - Math.exp(-k * elapsedMin)));
      return [
        { label: '当前工作模式', value: isBasket ? 'USP I 转篮法' : 'USP II 桨法', status: 'normal' },
        {
          label: '水浴温控状态',
          value: `${temp.toFixed(1)} °C`,
          status: tempOk ? 'normal' : 'warning',
        },
        { label: '模拟瞬时溶出率', value: `${dissolvedPct.toFixed(1)} %`, status: dissolvedPct >= 80 ? 'normal' : 'normal' },
        { label: '设定搅拌转速', value: `${rpm} RPM`, status: 'normal' },
      ];
    },
  },
  {
    id: 'uv-vis-spectrophotometer',
    title: '紫外-可见分光光度计',
    subtitle: 'Dual-Beam UV–Visible Optical Bench & Beer–Lambert Law',
    category: '分析与质控实验',
    standardRef: 'ChP 0401 / USP <857> 紫外-可见分光光度法',
    summary:
      '剖开精密双光束紫外-可见分光光度计顶盖，实时透视氘灯/钨灯复色光源、旋转光栅单色器色散、单色窄缝滤波及样品/参比石英比色皿对特定波长光束的透射衰减（朗伯-比尔定律）。',
    defaultCameraPos: [3.6, 3.0, 3.8],
    defaultTarget: [0, 0.9, 0],
    params: [
      { key: 'wavelengthNm', label: '测量波长', unit: 'nm', min: 200, max: 750, step: 10, defaultValue: 490 },
      { key: 'concMgL', label: '供试品溶液浓度', unit: 'mg/L', min: 2, max: 40, step: 2, defaultValue: 16 },
      { key: 'pathLengthCm', label: '比色皿光程 (b)', unit: 'cm', min: 0.5, max: 2.0, step: 0.5, defaultValue: 1.0 },
    ],
    parts: [
      {
        key: 'lamp',
        name: '氘灯（UV）与钨灯（Vis）双光源室',
        role: '联合覆盖 190–1100 nm 全光谱：340 nm 以下由氘灯提供高能紫外光，以上切换钨灯可见光。',
        gmpPoint: '正式测定前应预热氘灯 20–30 分钟以稳定发射光强并执行暗电流自检。',
        focusOffset: [2.2, 2.0, 2.2],
        focusTarget: [-1.15, 0.9, -0.5],
      },
      {
        key: 'grating',
        name: '切尔尼-特纳（Czerny-Turner）旋转衍射光栅',
        role: '将复合白光色散展开为连续光谱，并通过步进电机精密转角挑选目标窄带波长。',
        gmpPoint: '须定期用氧化钬（Holmium Oxide）玻璃或高氯酸钬溶液校验波长准确度（±1.0 nm）。',
        focusOffset: [2.0, 2.2, 2.2],
        focusTarget: [-0.25, 0.9, -0.55],
      },
      {
        key: 'slit',
        name: '单色出射狭缝与双光束分束镜',
        role: '只放行目标波长单色光并将其分为强度相等的“样品光路”与“参比光路”同时测定。',
        gmpPoint: '测定尖锐吸收峰（如苯环 B 带精细结构）时应选用较窄光谱带宽（1.0 nm 或 0.5 nm）。',
        focusOffset: [2.0, 1.9, 2.2],
        focusTarget: [0.15, 0.9, 0.05],
      },
      {
        key: 'cuvettes',
        name: '样品池与参比池（1 cm 配对石英比色皿）',
        role: '分别装填供试品溶液与空白溶剂；双光束实时扣减溶剂与比色皿本底吸收。',
        gmpPoint: '340 nm 以下紫外区严禁使用玻璃或塑料比色皿（会产生强自吸收），必须用熔融石英比色皿。',
        focusOffset: [1.8, 1.7, 2.2],
        focusTarget: [0.65, 0.9, 0.15],
      },
      {
        key: 'detector',
        name: '硅光电二极管检测器阵列',
        role: '精准接收经比色皿透射衰减后的光强 I 与参比光强 I0，实时换算透光率 T 与吸光度 A。',
        gmpPoint: '控制最佳定量读数范围在 A = 0.200 – 0.800 之间以获得最低相对测量误差。',
        focusOffset: [2.1, 1.8, 2.2],
        focusTarget: [1.3, 0.9, 0.15],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: '双光源切换与自检预热',
        description: '根据设定波长自动切换氘灯（<340 nm）或钨灯（≥340 nm），完成杂散光与暗电流校准。',
        keyCheck: '确认波长校验（氧化钬）及吸光度校验（重铬酸钾溶液）在有效期内。',
        highlightPartKey: 'lamp',
      },
      {
        stepNumber: 2,
        title: '光栅角度调节与单色光分光',
        description: '衍射光栅按目标波长精准转角，窄缝拦截其余波段，仅允许单色光射出。',
        keyCheck: '在 3D 视口拖动波长滑块可即时观察光栅偏转角及单色光颜色变化。',
        highlightPartKey: 'grating',
      },
      {
        stepNumber: 3,
        title: '双光束空白池自动调零（100%T / 0.000A）',
        description: '样品池与参比池同时装入相同空白溶剂执行基线扫描，消除两只比色皿微弱配对误差。',
        keyCheck: '配对比色皿透光率差值应小于 0.5%。',
        highlightPartKey: 'cuvettes',
      },
      {
        stepNumber: 4,
        title: '朗伯-比尔吸收衰减测定',
        description: '换入供试品溶液后，样品分子选择性吸收特定波长光子，出射光束明显变暗，A = ε · b · c。',
        keyCheck: '若吸光度 A > 1.0 偏离线性区，应精准定量稀释后再测。',
        highlightPartKey: 'detector',
      },
    ],
    gmpNotes: [
      '手持比色皿时严禁用手指直接触碰光路通过的光学透光面，仅捏持磨砂毛面并用擦镜纸单向擦拭水渍。',
      '溶液装量保持在比色皿高度 2/3 至 4/5 即可，液面严禁带气泡贴壁。',
      '用于制药原料含量测定时推荐读取样品最高吸收峰（λmax）且吸光度控制在 0.3–0.7 最为准确。',
    ],
    troubleshooting: [
      {
        symptom: '测定紫外波段（如 254 nm）时吸光度异常爆表或噪声剧烈',
        rootCause: '误用普通玻璃比色皿（<320 nm 不透光）或选用的稀释溶剂（如丙酮/乙酸乙酯）自身存在截止吸收。',
        correctiveAction: '更换配对石英比色皿；对照各溶剂紫外截止波长选用纯化水、甲醇或乙腈。',
      },
      {
        symptom: '同一溶液多次读数向下或向上缓慢漂移',
        rootCause: '有机溶剂挥发造成局部浓度上升、氘灯尚未预热稳定、或光敏样本在光束照射下光解。',
        correctiveAction: '为比色皿盖上 PTFE 密封塞；延长开机预热至 30 min；高光敏样品避光临测现配。',
      },
      {
        symptom: '工作曲线高浓度点明显向下弯曲偏离直线',
        rootCause: '浓度过高超出朗伯-比尔定律稀溶液近似适用范围或受仪器杂散光限制。',
        correctiveAction: '将样品进一步稀释，使目标实测吸光度落在 0.2–0.8 理想线性范围内。',
      },
    ],
    linkedCalculators: [
      { id: 'calc-api-batch', label: '主药标示量/含量折算' },
      { id: 'calc-dry-suspension', label: '复溶混悬液浓度核算' },
    ],
    linkedArticleIds: [
      { id: 'art-qc-calibration', label: 'QC UV-Vis 与溶出度仪器校准规范' },
      { id: 'art-data-integrity', label: 'QC 原始谱图 ALCOA+ 规范' },
    ],
    computeMetrics: (p) => {
      const wl = p.wavelengthNm ?? 490;
      const conc = p.concMgL ?? 16;
      const b = p.pathLengthCm ?? 1.0;
      // Gaussian absorption peak around 490nm + UV shoulder around 265nm
      const peakVis = Math.exp(-Math.pow((wl - 490) / 58, 2));
      const peakUv = 0.85 * Math.exp(-Math.pow((wl - 265) / 36, 2));
      const epsilonFactor = 0.042 * (peakVis + peakUv + 0.12);
      const absorbance = epsilonFactor * b * conc;
      const transmittancePct = Math.pow(10, -absorbance) * 100;
      const region = wl < 380 ? '紫外区 (UV · 氘灯)' : '可见光区 (Vis · 钨灯)';
      return [
        {
          label: '计算吸光度 (A)',
          value: absorbance.toFixed(3),
          status: absorbance <= 1.2 ? 'normal' : 'warning',
        },
        { label: '透光率 (T%)', value: `${transmittancePct.toFixed(1)} %`, status: 'normal' },
        { label: '当前光路波段', value: region, status: 'normal' },
        {
          label: '线性测定区判定',
          value: absorbance < 0.2 ? '浓度偏稀' : absorbance <= 0.85 ? '最佳线性区' : '建议稀释复测',
          status: absorbance >= 0.15 && absorbance <= 0.9 ? 'normal' : 'warning',
        },
      ];
    },
  },
  {
    id: 'magnetic-stirrer',
    title: '恒温数显磁力搅拌器',
    subtitle: 'Heated Magnetic Stirrer & Liquid Vortex Hydrodynamics',
    category: '通用实验设备',
    standardRef: '实验室溶剂配制 · 缓冲盐溶解 · 温度均一性控制',
    summary:
      '透视陶瓷加热盘内部驱动磁铁与玻璃烧杯内 PTFE 磁力搅拌子的磁耦合同步旋转机制。动态呈现转速升高导致的液面漏斗状漩涡加深、加热盘热辐射渐变及悬浮微气泡对流过程。',
    defaultCameraPos: [3.2, 2.6, 3.4],
    defaultTarget: [0, 1.05, 0],
    params: [
      { key: 'rpm', label: '磁力搅拌转速', unit: 'RPM', min: 100, max: 1500, step: 50, defaultValue: 650 },
      { key: 'tempC', label: '加热盘目标温度', unit: '°C', min: 25, max: 120, step: 5, defaultValue: 60 },
      { key: 'liquidPct', label: '烧杯加液高度', unit: '%', min: 40, max: 90, step: 5, defaultValue: 70 },
    ],
    parts: [
      {
        key: 'housing',
        name: '防腐斜面板控制机身与双调节旋钮',
        role: '前倾人机工程面板防水溅保护，左侧控制搅拌转速（RPM），右侧控制加热温度（°C）。',
        gmpPoint: '操作强酸/碱缓冲液时应保持面板干燥，若有腐蚀液滴落须立即断电拭净。',
        focusOffset: [2.5, 1.6, 2.7],
        focusTarget: [0, 0.35, 0.55],
      },
      {
        key: 'hotplate',
        name: '微晶陶瓷白色加热盘（耐蚀防刮）',
        role: '耐化学腐蚀且传热迅速，白色台面便于目视观察滴定终点颜色或溶解澄清度。',
        gmpPoint: '关机后当面板温度仍高于 50 °C 时，HOT 警示灯持续提醒防烫伤，严禁直接触摸。',
        focusOffset: [2.4, 2.1, 2.4],
        focusTarget: [0, 0.62, 0],
      },
      {
        key: 'driveMagnet',
        name: '内置电机与强力永磁驱动转子（透视可见）',
        role: '由无刷直流电机驱动产生旋转磁场，穿透非铁磁性陶瓷盘与烧杯底带动搅拌子转动。',
        gmpPoint: '高黏度体系或加速过快容易导致磁力失耦“跳子”，应从低速逐步平滑拧高 RPM。',
        focusOffset: [2.2, 1.2, 2.5],
        focusTarget: [0, 0.35, 0],
      },
      {
        key: 'beaker',
        name: '高硼硅玻璃烧杯与聚四氟乙烯（PTFE）搅拌子',
        role: '白色化学惰性 PTFE 磁子置于平底烧杯正中心，几乎耐受所有强酸、强碱与有机溶剂。',
        gmpPoint: '搅拌子尺寸宜为烧杯底径的 50%–70%，避免搅拌子撞击杯壁碎裂或带入杂质。',
        focusOffset: [2.1, 1.8, 2.2],
        focusTarget: [0, 1.15, 0],
      },
      {
        key: 'vortex',
        name: '流体动力学搅拌漩涡层',
        role: '随转速升高形成稳定的轴向抽吸与径向剪切涡流，大幅加速溶质对流扩散溶解。',
        gmpPoint: '缓冲盐 pH 调节与易氧化原料溶解应控制在温和漩涡状态，减少空气卷入氧化。',
        focusOffset: [2.0, 2.0, 2.1],
        focusTarget: [0, 1.3, 0],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: '平放烧杯并居中置入 PTFE 搅拌子',
        description: '先向烧杯注入 2/3 所需溶剂，使用镊子顺杯壁滑入洗净擦干的搅拌子并置于加热盘正中心。',
        keyCheck: '严禁空杯直接高空垂直扔下磁子，防止冲击打碎玻璃杯底。',
        highlightPartKey: 'beaker',
      },
      {
        stepNumber: 2,
        title: '低速起步建立稳定磁力耦合',
        description: '缓慢拧开 RPM 旋钮至 200–350 RPM，确认磁子稳定居于底面中心旋转后再提速至目标档位。',
        keyCheck: '若听到剧烈清脆撞击声（脱耦跳子），应先归零再慢速重启。',
        highlightPartKey: 'driveMagnet',
      },
      {
        stepNumber: 3,
        title: '分批投料与按需启用温控加热',
        description: '形成温和漩涡后沿涡流边缘缓缓投入溶质粉末，必要时设定合理加热温度加速溶解。',
        keyCheck: '涉及易燃有机溶剂（甲醇/乙醇/丙酮）时须置于防爆通风橱并严禁高温明火干烧。',
        highlightPartKey: 'hotplate',
      },
      {
        stepNumber: 4,
        title: '定容复温与安全回收搅拌子',
        description: '待溶液完全澄清后关闭加热待其自然冷却至室温，关闭转速再用磁棒隔杯吸出磁子并定容。',
        keyCheck: '切勿带磁子直接读取容量瓶定容液位，也不可将热烧杯直接放在冰冷大理石台面。',
        highlightPartKey: 'vortex',
      },
    ],
    gmpNotes: [
      '配制 HPLC 缓冲液时，建议加装外置 Pt100 温度传感器直接插液控温，精度比单纯盘面控温高 3–5 倍。',
      '使用后及时用去离子水清洗 PTFE 搅拌子，出现表面刮伤露铁芯现象立即报废更换以防污染样品。',
    ],
    troubleshooting: [
      {
        symptom: '搅拌子剧烈乱撞“跳子”（Decoupling）',
        rootCause: '起步转速拧得太快、溶液黏度过高、搅拌子尺寸过大/过小或烧杯底不平。',
        correctiveAction: '将 RPM 调回 0 静止后缓慢阶梯加速；更换匹配长度的磁子；确保使用平底耐热烧杯。',
      },
      {
        symptom: '加热盘开启但升温极慢或过冲严重',
        rootCause: '烧杯底部存在水膜汽化吸热、或高粘液体传热滞后未安装外置探头。',
        correctiveAction: '擦干烧杯外壁水渍；接入外置溶液测温探头进行 PID 闭环反馈控温。',
      },
    ],
    linkedCalculators: [
      { id: 'calc-tip-speed', label: '搅拌线速度参考' },
      { id: 'calc-dry-suspension', label: '溶液配制投料计算' },
    ],
    linkedArticleIds: [
      { id: 'art-qc-calibration', label: '实验室常规仪器校准 SOP' },
      { id: 'art-hplc-column', label: '流动相与缓冲液配制标准' },
    ],
    computeMetrics: (p) => {
      const rpm = p.rpm ?? 650;
      const tempC = p.tempC ?? 60;
      const liquidPct = p.liquidPct ?? 70;
      // Vortex depth rises with rpm^1.4
      const vortexDepthMm = Math.min(48, Math.round(0.0022 * Math.pow(rpm, 1.38)));
      const stableCouple = rpm <= 1250;
      return [
        { label: '磁子同步转速', value: `${rpm} RPM`, status: stableCouple ? 'normal' : 'warning' },
        { label: '热盘表面温度', value: `${tempC} °C`, status: tempC <= 50 ? 'normal' : 'warning' },
        { label: '预测漩涡中心深度', value: `${vortexDepthMm} mm`, status: 'normal' },
        { label: '工作液位容积比', value: `${liquidPct} %`, status: 'normal' },
      ];
    },
  },
  {
    id: 'centrifuge',
    title: '实验室高速离心机',
    subtitle: 'High-Speed Rotor & Centrifugal Sedimentation Dynamics',
    category: '通用实验设备',
    standardRef: 'ChP 生物学检验 / QC 混悬液与沉淀分离前处理',
    summary:
      '仿真台式高速固定角转子离心机，支持控制安全门盖开合与转速调节。门盖闭合锁紧后方能驱动 8 孔角转子高速旋转，并实时可视化离心管内混悬液逐步分层出底部紧实沉淀与上方澄清上清液的过程。',
    defaultCameraPos: [3.5, 3.0, 3.8],
    defaultTarget: [0, 1.0, 0],
    params: [
      { key: 'rpm', label: '转子设定转速', unit: 'RPM', min: 500, max: 12000, step: 500, defaultValue: 4500 },
      { key: 'durationMin', label: '离心时间设定', unit: 'min', min: 2, max: 30, step: 1, defaultValue: 10 },
      {
        key: 'lidOpen',
        label: '安全门盖互锁',
        unit: '',
        min: 0,
        max: 1,
        step: 1,
        defaultValue: 0,
        options: [
          { value: 0, label: '闭合锁紧 (允许运行)' },
          { value: 1, label: '开启装样 (安全停机)' },
        ],
      },
    ],
    parts: [
      {
        key: 'housing',
        name: '高强度防爆金属机身与不锈钢离心腔',
        role: '提供厚壁防爆安全防护外罩，吸收转子高速旋转气动风阻噪声及温升。',
        gmpPoint: '离心机应放置在稳固防震实验台上，四周留足散热空间，禁止离心易燃易爆溶剂。',
        focusOffset: [2.8, 2.2, 3.0],
        focusTarget: [0, 0.8, 0],
      },
      {
        key: 'lid',
        name: '电子安全互锁视窗门盖',
        role: '与驱动电机形成硬件级安全互锁：开盖即自动切断转子电源；转子彻底归零静止前门锁不可开启。',
        gmpPoint: '严禁采用暴力撬盖或绕过门磁开关；关盖需确认听到双卡扣完全落锁声。',
        focusOffset: [2.6, 2.5, 2.8],
        focusTarget: [0, 1.5, 0],
      },
      {
        key: 'rotor',
        name: '8 孔 45° 精密固定角转子',
        role: '以 45° 倾角高速托持离心管，缩短颗粒径向沉降行程，快速形成底部紧实沉淀块。',
        gmpPoint: '每次开机前必须检查转子锁紧螺母拧紧，且任何对角管位质量偏差须严格 ≤ 0.1 g。',
        focusOffset: [2.1, 2.3, 2.2],
        focusTarget: [0, 1.05, 0],
      },
      {
        key: 'tubes',
        name: '对称配平离心管（沉淀层 + 上清液可视化）',
        role: '盛放待分离的细胞悬液、混悬颗粒或蛋白沉淀；高速 RCF 作用下实现固液相清晰分离。',
        gmpPoint: '装液量不宜超过管容积 80%，避免倾斜旋转时液体沿管盖渗出污染离心腔。',
        focusOffset: [1.9, 2.0, 2.0],
        focusTarget: [0.35, 1.1, 0.2],
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: '对称精确配平离心管（误差 ≤ 0.1 g）',
        description: '将等质量的样品管与水配平管成对放置于转子对角（180° 对称）孔位，不得奇数组非对称开机。',
        keyCheck: '严禁目测“体积差不多”代替电子天平称重配平！',
        highlightPartKey: 'tubes',
      },
      {
        stepNumber: 2,
        title: '拧紧转子盖并闭合安全门盖锁紧',
        description: '拧好转子防护顶盖后合上机身门盖（参数栏切换“闭合锁紧”），确认锁定就绪。',
        keyCheck: '门盖开启状态下安全互锁会强制锁定转子为 0 RPM。',
        highlightPartKey: 'lid',
      },
      {
        stepNumber: 3,
        title: '按 RCF/RPM 梯度升速并恒速沉降',
        description: '电机平稳加速至目标 RPM，在强大相对离心力（RCF）下悬浮颗粒迅速向管底外侧斜壁沉降。',
        keyCheck: '生物制品需区分 RPM（转速）与 RCF（×g 离心力），优先按 SOP 换算等效 RCF。',
        highlightPartKey: 'rotor',
      },
      {
        stepNumber: 4,
        title: '平稳降速制动与规范取样',
        description: '计时结束后自动刹车减速，待完全停稳自动解锁开门后，倾斜小心地移液吸取澄清上清液。',
        keyCheck: '避免骤停剧烈震动二次扬起松散沉淀；检查管底无漏液后擦干离心腔。',
        highlightPartKey: 'housing',
      },
    ],
    gmpNotes: [
      '离心生物危害或有毒气溶胶样本时必须加装气密性生物安全转子盖，停机后静置 5 分钟并在生物安全柜内开盖。',
      '发现铝合金角转子出现表面点蚀或裂纹必须立即报废禁用，防止高速解体爆裂安全事故。',
    ],
    troubleshooting: [
      {
        symptom: '刚加速到 1500 RPM 即触发剧烈震动或“Imbalance”报警停机',
        rootCause: '对角管位质量偏差过大、仅放了奇数管或橡胶管垫碎裂导致斜偏。',
        correctiveAction: '立即用十分位天平重新对角配平（≤ 0.1 g）；成对补充水配平管。',
      },
      {
        symptom: '离心后上清液依然浑浊、沉淀未压紧',
        rootCause: '设定转速（RCF）偏低、离心时间过短或降速刹车档位过快重新扬起沉淀。',
        correctiveAction: '按 RCF = 1.118×10⁻⁵·r·N² 提高 RPM 或延长离心时间；将制动刹车（DECEL）调慢。',
      },
    ],
    linkedCalculators: [
      { id: 'calc-yield', label: '收率与固液分离平衡' },
      { id: 'calc-tip-speed', label: '转子线速度换算参考' },
    ],
    linkedArticleIds: [
      { id: 'art-usp-micro', label: '微生物实验室无菌前处理规程' },
      { id: 'art-qc-calibration', label: 'QC 分析仪器计量校验规范' },
    ],
    computeMetrics: (p, prog) => {
      const lidOpen = Math.round(p.lidOpen ?? 0) === 1;
      const rpm = lidOpen ? 0 : p.rpm ?? 4500;
      const duration = p.durationMin ?? 10;
      const radiusCm = 8.5; // typical 8-place angle rotor r_max
      const rcf = 1.118e-5 * radiusCm * rpm * rpm;
      const separationPct = lidOpen ? 0 : Math.min(99.5, (prog % 1) * 100);
      return [
        {
          label: '安全门锁状态',
          value: lidOpen ? '门盖开启（互锁保护）' : '已锁紧 · 运行中',
          status: lidOpen ? 'warning' : 'normal',
        },
        { label: '相对离心力 (RCF)', value: `${Math.round(rcf).toLocaleString()} ×g`, status: 'normal' },
        { label: '当前实测转速', value: `${rpm.toLocaleString()} RPM`, status: 'normal' },
        { label: '设定定时 / 分离度', value: `${duration} min · ${separationPct.toFixed(0)}%`, status: 'normal' },
      ];
    },
  },
];

export const SIMULATIONS_BY_ID: Record<SimulationId, SimulationMeta> = Object.fromEntries(
  SIMULATIONS_CATALOG.map((item) => [item.id, item])
) as Record<SimulationId, SimulationMeta>;
