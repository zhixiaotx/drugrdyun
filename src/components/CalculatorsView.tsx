import { CheckCircle2, ClipboardCheck, Printer, RotateCcw, Save } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { pharmaApi } from '../services/api';
import type { CalculatorCategory, CalculatorConfig } from '../types/pharma';

interface CalculatorsViewProps {
  configs: CalculatorConfig[];
  initialCalculatorId: string;
}

const CATEGORIES: CalculatorCategory[] = [
  '生产与工艺计算',
  '设备产能计算',
  '制剂与剂型处方',
  '质控与稳定性',
];

const CAPSULE_VOLUMES: Record<string, { volumeMl: number; shellWeightMg: number }> = {
  '000#': { volumeMl: 1.37, shellWeightMg: 163 },
  '00#': { volumeMl: 0.91, shellWeightMg: 118 },
  '0#': { volumeMl: 0.68, shellWeightMg: 96 },
  '1#': { volumeMl: 0.5, shellWeightMg: 76 },
  '2#': { volumeMl: 0.37, shellWeightMg: 61 },
  '3#': { volumeMl: 0.3, shellWeightMg: 48 },
  '4#': { volumeMl: 0.21, shellWeightMg: 38 },
  '5#': { volumeMl: 0.13, shellWeightMg: 28 },
};

interface ExcipientRow {
  name: string;
  mgPerUnit: number;
}

export function CalculatorsView({ configs, initialCalculatorId }: CalculatorsViewProps) {
  const enabledConfigs = useMemo(() => configs.filter((c) => c.enabled), [configs]);
  const [selectedId, setSelectedId] = useState<string>(initialCalculatorId || 'calc-api-batch');
  const [savingLog, setSavingLog] = useState(false);
  const [logNotice, setLogNotice] = useState<string | null>(null);

  useEffect(() => {
    if (initialCalculatorId && enabledConfigs.some((c) => c.id === initialCalculatorId)) {
      setSelectedId(initialCalculatorId);
    }
  }, [initialCalculatorId, enabledConfigs]);

  const activeConfig =
    enabledConfigs.find((c) => c.id === selectedId) ?? enabledConfigs[0] ?? null;

  // 1. API Batch
  const [apiLabelMg, setApiLabelMg] = useState(500);
  const [apiBatchUnits, setApiBatchUnits] = useState(100000);
  const [apiAssay, setApiAssay] = useState(99.2);
  const [apiLod, setApiLod] = useState(0.5);
  const [apiOverage, setApiOverage] = useState(0);

  // 2. Excipient Table
  const [excBatchSize, setExcBatchSize] = useState(100000);
  const [excRows, setExcRows] = useState<ExcipientRow[]>([
    { name: '微晶纤维素 (PH102)', mgPerUnit: 120 },
    { name: '一水乳糖', mgPerUnit: 85 },
    { name: '交联聚维酮 (PVPP)', mgPerUnit: 16 },
    { name: '硬脂酸镁', mgPerUnit: 4 },
  ]);

  // 3. Dwell Time
  const [dtFlatMm, setDtFlatMm] = useState(6.2);
  const [dtTurretRpm, setDtTurretRpm] = useState(45);
  const [dtRollerPitchMm, setDtRollerPitchMm] = useState(380);
  const [dtStations, setDtStations] = useState(35);

  // 4. Yield
  const [yieldTheoretical, setYieldTheoretical] = useState(250.0);
  const [yieldActual, setYieldActual] = useState(244.5);
  const [yieldRejected, setYieldRejected] = useState(3.2);
  const [yieldSampled, setYieldSampled] = useState(0.8);

  // 5. Blender Capacity
  const [blendTotalL, setBlendTotalL] = useState(500);
  const [blendDensity, setBlendDensity] = useState(0.55);
  const [blendTargetFill, setBlendTargetFill] = useState(60);

  // 6. Capsule Machine Capacity
  const [capStrokesMin, setCapStrokesMin] = useState(80);
  const [capBores, setCapBores] = useState(12);
  const [capOee, setCapOee] = useState(85);
  const [capBatchTarget, setCapBatchTarget] = useState(300000);

  // 7. Compression Capacity
  const [compStations, setCompStations] = useState(45);
  const [compRpm, setCompRpm] = useState(50);
  const [compSides, setCompSides] = useState<1 | 2>(2);
  const [compEfficiency, setCompEfficiency] = useState(88);
  const [compBatchTarget, setCompBatchTarget] = useState(500000);

  // 8. Hopper Capacity
  const [hopCylDiaCm, setHopCylDiaCm] = useState(60);
  const [hopCylHeightCm, setHopCylHeightCm] = useState(50);
  const [hopConeHeightCm, setHopConeHeightCm] = useState(40);
  const [hopOutletDiaCm, setHopOutletDiaCm] = useState(15);
  const [hopDensity, setHopDensity] = useState(0.58);

  // 9. Tip Speed
  const [tipDiaMm, setTipDiaMm] = useState(450);
  const [tipRpm, setTipRpm] = useState(220);

  // 10. Pellet Capsule
  const [pelletDoseMg, setPelletDoseMg] = useState(20);
  const [pelletPotencyPct, setPelletPotencyPct] = useState(8.5);
  const [pelletDensity, setPelletDensity] = useState(0.75);

  // 11. Granule Capsule
  const [granDoseMg, setGranDoseMg] = useState(250);
  const [granAssayPct, setGranAssayPct] = useState(62.5);
  const [granCapSize, setGranCapSize] = useState('0#');

  // 12. Powder Capsule
  const [powCapSize, setPowCapSize] = useState('1#');
  const [powBulkDensity, setPowBulkDensity] = useState(0.52);
  const [powFillPct, setPowFillPct] = useState(85);

  // 13. Dry Suspension API
  const [suspDosePer5Ml, setSuspDosePer5Ml] = useState(125);
  const [suspBottleVolMl, setSuspBottleVolMl] = useState(60);
  const [suspAssayPct, setSuspAssayPct] = useState(98.5);
  const [suspOveragePct, setSuspOveragePct] = useState(2.0);
  const [suspBottles, setSuspBottles] = useState(10000);

  // 14. Shelf Life
  const [mfgDate, setMfgDate] = useState('2025-06-01');
  const [expDate, setExpDate] = useState('2028-05-31');
  const [checkDate, setCheckDate] = useState('2026-12-09');

  // 15. Tablet Bulk Density
  const [tabMassMg, setTabMassMg] = useState(520);
  const [tabDiaMm, setTabDiaMm] = useState(11.0);
  const [tabThickMm, setTabThickMm] = useState(4.6);

  // 16. Tablet Friability
  const [friaW1, setFriaW1] = useState(6.542);
  const [friaW2, setFriaW2] = useState(6.518);
  const [friaBroken, setFriaBroken] = useState(false);

  const computed = useMemo(() => {
    if (!activeConfig) return null;
    const threshold = activeConfig.thresholdValue;

    switch (activeConfig.id) {
      case 'calc-api-batch': {
        const theoKg = (apiLabelMg * apiBatchUnits) / 1_000_000;
        const assayFactor = apiAssay > 0 ? 100 / apiAssay : 0;
        const lodFactor = apiLod < 100 ? 100 / (100 - apiLod) : 0;
        const overageFactor = 1 + apiOverage / 100;
        const actualKg = theoKg * assayFactor * lodFactor * overageFactor;
        const overLimit = apiOverage > threshold;
        return {
          primaryLabel: '折算后实际原料药投料量',
          primaryValue: `${actualKg.toFixed(3)} kg`,
          secondaryMetrics: [
            { label: '理论 100% 纯品需求', value: `${theoKg.toFixed(3)} kg` },
            { label: '折算增补系数', value: `${(assayFactor * lodFactor * overageFactor).toFixed(4)} ×` },
            { label: '单剂折算实投毫克', value: `${((actualKg * 1_000_000) / Math.max(apiBatchUnits, 1)).toFixed(2)} mg` },
          ],
          statusOk: !overLimit,
          statusText: overLimit
            ? `▲ 过量投料 (${apiOverage}%) 超过预设上限 (${threshold}%)，需附稳定性依据`
            : '● 折算参数位于 GMP 处方合理范围',
          inputsSummary: `标示 ${apiLabelMg}mg × ${apiBatchUnits} 单位, 含量 ${apiAssay}%, 水分 ${apiLod}%, 过量 ${apiOverage}%`,
          resultSummary: `实投 ${actualKg.toFixed(3)} kg (理论 ${theoKg.toFixed(3)} kg)`,
        };
      }

      case 'calc-excipient-batch': {
        const totalPerUnitMg = excRows.reduce((acc, r) => acc + (Number(r.mgPerUnit) || 0), 0);
        const totalBatchKg = (totalPerUnitMg * excBatchSize) / 1_000_000;
        return {
          primaryLabel: '辅料批次总投料重量',
          primaryValue: `${totalBatchKg.toFixed(3)} kg`,
          secondaryMetrics: [
            { label: '单剂辅料合计', value: `${totalPerUnitMg.toFixed(2)} mg` },
            { label: '配方组分数量', value: `${excRows.length} 项` },
            { label: '生产批量', value: `${excBatchSize.toLocaleString()} 单位` },
          ],
          statusOk: true,
          statusText: '● 已按单剂处方实时核算公斤级投料清单',
          inputsSummary: `批量 ${excBatchSize} 单位, ${excRows.length} 种辅料`,
          resultSummary: `总辅料 ${totalBatchKg.toFixed(3)} kg (单剂 ${totalPerUnitMg.toFixed(1)} mg)`,
        };
      }

      case 'calc-dwell-time': {
        const circumMm = Math.PI * dtRollerPitchMm;
        const speedMmPerSec = (circumMm * dtTurretRpm) / 60;
        const dwellMs = speedMmPerSec > 0 ? (dtFlatMm / speedMmPerSec) * 1000 : 0;
        const outputHr = dtStations * dtTurretRpm * 60;
        const ok = dwellMs >= threshold;
        return {
          primaryLabel: '冲头平面停留时间 (Dwell Time)',
          primaryValue: `${dwellMs.toFixed(2)} ms`,
          secondaryMetrics: [
            { label: '转台节圆线速度', value: `${(speedMmPerSec / 1000).toFixed(3)} m/s` },
            { label: '单面理论产能', value: `${outputHr.toLocaleString()} 片/小时` },
            { label: '建议最低停留限', value: `${threshold.toFixed(1)} ms` },
          ],
          statusOk: ok,
          statusText: ok
            ? '● 停留时间充足，有利塑/弹性形变稳定'
            : `▲ 停留时间低于 ${threshold} ms，高速压片存在裂片或硬度不足风险`,
          inputsSummary: `平顶 ${dtFlatMm}mm, 节圆 ${dtRollerPitchMm}mm, ${dtTurretRpm} RPM`,
          resultSummary: `Dwell Time = ${dwellMs.toFixed(2)} ms`,
        };
      }

      case 'calc-yield': {
        const yieldPct = yieldTheoretical > 0 ? (yieldActual / yieldTheoretical) * 100 : 0;
        const accounted = yieldActual + yieldRejected + yieldSampled;
        const balancePct = yieldTheoretical > 0 ? (accounted / yieldTheoretical) * 100 : 0;
        const ok = yieldPct >= threshold && balancePct >= threshold && balancePct <= 102;
        return {
          primaryLabel: '实际合格收率',
          primaryValue: `${yieldPct.toFixed(2)} %`,
          secondaryMetrics: [
            { label: '总物料平衡率', value: `${balancePct.toFixed(2)} %` },
            { label: '工艺损耗量', value: `${(yieldTheoretical - accounted).toFixed(2)} kg` },
            { label: '收率下限警戒线', value: `${threshold.toFixed(1)} %` },
          ],
          statusOk: ok,
          statusText: ok
            ? '● 收率与物料平衡均在受控范围内'
            : `✖ 收率或物料平衡超出警戒限 (${threshold}%–102%)，请发起偏差调查`,
          inputsSummary: `理论 ${yieldTheoretical}kg, 合格 ${yieldActual}kg, 废品 ${yieldRejected}kg`,
          resultSummary: `收率 ${yieldPct.toFixed(2)}%, 物料平衡 ${balancePct.toFixed(2)}%`,
        };
      }

      case 'calc-blender-capacity': {
        const minKg = blendTotalL * 0.3 * blendDensity;
        const maxKg = blendTotalL * (threshold / 100) * blendDensity;
        const targetKg = blendTotalL * (blendTargetFill / 100) * blendDensity;
        const ok = blendTargetFill >= 30 && blendTargetFill <= threshold;
        return {
          primaryLabel: `目标填充率 (${blendTargetFill}%) 装料量`,
          primaryValue: `${targetKg.toFixed(2)} kg`,
          secondaryMetrics: [
            { label: '最小工作装料 (30%)', value: `${minKg.toFixed(2)} kg` },
            { label: `最大工作装料 (${threshold}%)`, value: `${maxKg.toFixed(2)} kg` },
            { label: '混合机有效工作容积', value: `${(blendTotalL * (blendTargetFill / 100)).toFixed(1)} L` },
          ],
          statusOk: ok,
          statusText: ok
            ? '● 装料填充率处于有效对流混合区间 (30%–70%)'
            : `▲ 填充率超出最佳混合推荐区间 (30%–${threshold}%)，混合均一性可能下降`,
          inputsSummary: `总容积 ${blendTotalL}L, 松密度 ${blendDensity}g/mL, 填充 ${blendTargetFill}%`,
          resultSummary: `装料量 ${targetKg.toFixed(2)} kg (范围 ${minKg.toFixed(1)}–${maxKg.toFixed(1)} kg)`,
        };
      }

      case 'calc-capsule-machine': {
        const theoHr = capStrokesMin * capBores * 60;
        const actualHr = theoHr * (capOee / 100);
        const hoursNeeded = actualHr > 0 ? capBatchTarget / actualHr : 0;
        const ok = capOee >= threshold;
        return {
          primaryLabel: '胶囊机实际小时产能',
          primaryValue: `${Math.round(actualHr).toLocaleString()} 粒/h`,
          secondaryMetrics: [
            { label: '理论满负荷产能', value: `${theoHr.toLocaleString()} 粒/h` },
            { label: '完成目标批耗时', value: `${hoursNeeded.toFixed(2)} 小时` },
            { label: 'OEE 参考基准', value: `${threshold.toFixed(0)} %` },
          ],
          statusOk: ok,
          statusText: ok
            ? '● 设备综合效率处于正常生产基准之上'
            : `▲ 当前 OEE (${capOee}%) 低于基准 (${threshold}%)`,
          inputsSummary: `${capStrokesMin} 冲/分, ${capBores} 孔, OEE ${capOee}%`,
          resultSummary: `实际产能 ${Math.round(actualHr).toLocaleString()} 粒/h (${hoursNeeded.toFixed(2)}h/批)`,
        };
      }

      case 'calc-compression-capacity': {
        const theoHr = compStations * compRpm * compSides * 60;
        const actualHr = theoHr * (compEfficiency / 100);
        const hoursNeeded = actualHr > 0 ? compBatchTarget / actualHr : 0;
        const ok = compEfficiency >= threshold;
        return {
          primaryLabel: '压片机实际小时产量',
          primaryValue: `${Math.round(actualHr).toLocaleString()} 片/h`,
          secondaryMetrics: [
            { label: '理论最高产量', value: `${theoHr.toLocaleString()} 片/h` },
            { label: '目标批量预计工时', value: `${hoursNeeded.toFixed(2)} 小时` },
            { label: '运行方式', value: compSides === 2 ? '双出料压片' : '单出料压片' },
          ],
          statusOk: ok,
          statusText: ok
            ? '● 压片排产效率符合车间基准'
            : `▲ 设定效率低于基准 (${threshold}%)`,
          inputsSummary: `${compStations} 冲, ${compRpm} RPM, ${compSides} 出料, 效率 ${compEfficiency}%`,
          resultSummary: `实际 ${Math.round(actualHr).toLocaleString()} 片/h (需 ${hoursNeeded.toFixed(2)} 小时)`,
        };
      }

      case 'calc-hopper-capacity': {
        const R = hopCylDiaCm / 2;
        const r = hopOutletDiaCm / 2;
        const cylVolCm3 = Math.PI * R * R * hopCylHeightCm;
        const coneVolCm3 = (Math.PI * hopConeHeightCm * (R * R + R * r + r * r)) / 3;
        const totalLiters = (cylVolCm3 + coneVolCm3) / 1000;
        const safeLiters = totalLiters * (threshold / 100);
        const powderMassKg = safeLiters * hopDensity;
        return {
          primaryLabel: '料斗总几何容积',
          primaryValue: `${totalLiters.toFixed(2)} L`,
          secondaryMetrics: [
            { label: `安全装料容积 (${threshold}%)`, value: `${safeLiters.toFixed(2)} L` },
            { label: '预计可盛装粉体质量', value: `${powderMassKg.toFixed(2)} kg` },
            { label: '锥体占总容积比例', value: `${totalLiters > 0 ? ((coneVolCm3 / 1000 / totalLiters) * 100).toFixed(1) : 0} %` },
          ],
          statusOk: true,
          statusText: `● 已按安全填充系数 ${threshold}% 核算最大粉体载量`,
          inputsSummary: `圆柱 D${hopCylDiaCm}×H${hopCylHeightCm}cm, 锥高 ${hopConeHeightCm}cm, 口径 ${hopOutletDiaCm}cm`,
          resultSummary: `总容积 ${totalLiters.toFixed(2)} L, 安全载粉 ${powderMassKg.toFixed(2)} kg`,
        };
      }

      case 'calc-tip-speed': {
        const diaM = tipDiaMm / 1000;
        const tipSpeed = (Math.PI * diaM * tipRpm) / 60;
        const highShear = tipSpeed > threshold;
        return {
          primaryLabel: '搅拌桨叶尖线速度 (Tip Speed)',
          primaryValue: `${tipSpeed.toFixed(2)} m/s`,
          secondaryMetrics: [
            { label: '桨叶半径', value: `${(tipDiaMm / 2).toFixed(1)} mm` },
            { label: '角速度 ω', value: `${((2 * Math.PI * tipRpm) / 60).toFixed(2)} rad/s` },
            { label: '高剪切参考上限', value: `${threshold.toFixed(1)} m/s` },
          ],
          statusOk: !highShear,
          statusText: highShear
            ? `▲ 线速度超过 ${threshold} m/s，属高剪切区间，注意过度制粒与温升`
            : '● 桨叶线速度处于常规可控放大区间',
          inputsSummary: `桨叶直径 ${tipDiaMm}mm, 转速 ${tipRpm} RPM`,
          resultSummary: `Tip Speed = ${tipSpeed.toFixed(2)} m/s`,
        };
      }

      case 'calc-pellet-capsule': {
        const fillWeightMg = pelletPotencyPct > 0 ? pelletDoseMg / (pelletPotencyPct / 100) : 0;
        const requiredVolMl = pelletDensity > 0 ? fillWeightMg / 1000 / pelletDensity : 0;
        const recommendedSize =
          Object.entries(CAPSULE_VOLUMES)
            .reverse()
            .find(([, spec]) => spec.volumeMl * 0.9 >= requiredVolMl)?.[0] ?? '需双粒或加大规格';
        return {
          primaryLabel: '每粒理论微丸充填重量',
          primaryValue: `${fillWeightMg.toFixed(2)} mg`,
          secondaryMetrics: [
            { label: '所需最小装填体积', value: `${requiredVolMl.toFixed(3)} mL` },
            { label: '推荐匹配空心胶囊型号', value: recommendedSize },
            { label: '允许装量差异限', value: `±${threshold.toFixed(1)} %` },
          ],
          statusOk: recommendedSize !== '需双粒或加大规格',
          statusText:
            recommendedSize !== '需双粒或加大规格'
              ? `● 推荐选用 ${recommendedSize} 空心胶囊（保留 ≥10% 振实余量）`
              : '✖ 单粒体积超过 000# 胶囊最大容积，请提高微丸载药量',
          inputsSummary: `规格 ${pelletDoseMg}mg, 微丸含量 ${pelletPotencyPct}%, 堆密度 ${pelletDensity}g/mL`,
          resultSummary: `理论装丸 ${fillWeightMg.toFixed(2)} mg (推荐 ${recommendedSize})`,
        };
      }

      case 'calc-granule-capsule': {
        const netMg = granAssayPct > 0 ? (granDoseMg * 100) / granAssayPct : 0;
        const shellMg = CAPSULE_VOLUMES[granCapSize]?.shellWeightMg ?? 96;
        const grossMg = netMg + shellMg;
        const tolMg = (netMg * threshold) / 100;
        return {
          primaryLabel: '颗粒理论净装量 (Net Fill)',
          primaryValue: `${netMg.toFixed(2)} mg`,
          secondaryMetrics: [
            { label: `含 ${granCapSize} 囊壳总重`, value: `${grossMg.toFixed(2)} mg` },
            { label: `在线控制范围 (±${threshold}%)`, value: `${(grossMg - tolMg).toFixed(1)}–${(grossMg + tolMg).toFixed(1)} mg` },
            { label: '预设空囊壳平均重', value: `${shellMg} mg` },
          ],
          statusOk: true,
          statusText: '● 已结合空囊壳基准重量生成在线抽检上下限',
          inputsSummary: `规格 ${granDoseMg}mg, 颗粒含量 ${granAssayPct}%, 胶囊 ${granCapSize}`,
          resultSummary: `净装量 ${netMg.toFixed(2)} mg / 总重 ${grossMg.toFixed(2)} mg`,
        };
      }

      case 'calc-powder-capsule': {
        const spec = CAPSULE_VOLUMES[powCapSize] ?? CAPSULE_VOLUMES['1#'];
        const maxTheoreticalMg = spec.volumeMl * powBulkDensity * 1000;
        const recommendedMg = maxTheoreticalMg * (powFillPct / 100);
        const ok = powFillPct <= threshold;
        return {
          primaryLabel: `${powCapSize} 胶囊推荐装粉重量`,
          primaryValue: `${recommendedMg.toFixed(1)} mg`,
          secondaryMetrics: [
            { label: `${powCapSize} 囊体标准容积`, value: `${spec.volumeMl.toFixed(2)} mL` },
            { label: '100% 满容积理论重', value: `${maxTheoreticalMg.toFixed(1)} mg` },
            { label: '带壳参考总重', value: `${(recommendedMg + spec.shellWeightMg).toFixed(1)} mg` },
          ],
          statusOk: ok,
          statusText: ok
            ? '● 容积利用率适中，适合高速胶囊机拨盘充填'
            : `▲ 填充率高于 ${threshold}%，可能出现锁合困难或帽体分离`,
          inputsSummary: `胶囊 ${powCapSize}, 粉体密度 ${powBulkDensity}g/mL, 填充率 ${powFillPct}%`,
          resultSummary: `推荐装量 ${recommendedMg.toFixed(1)} mg`,
        };
      }

      case 'calc-dry-suspension': {
        const perBottleApiMg = (suspDosePer5Ml * (suspBottleVolMl / 5)) * (100 / Math.max(suspAssayPct, 1)) * (1 + suspOveragePct / 100);
        const batchKg = (perBottleApiMg * suspBottles) / 1_000_000;
        const ok = suspOveragePct <= threshold;
        return {
          primaryLabel: '整批干混悬剂 API 投料总量',
          primaryValue: `${batchKg.toFixed(3)} kg`,
          secondaryMetrics: [
            { label: '单瓶理论折算 API', value: `${perBottleApiMg.toFixed(2)} mg` },
            { label: '单瓶含给药次数 (5mL/次)', value: `${(suspBottleVolMl / 5).toFixed(1)} 次` },
            { label: '过量投料上限参考', value: `${threshold.toFixed(1)} %` },
          ],
          statusOk: ok,
          statusText: ok
            ? '● 处方过量系数符合稳定性补偿规范'
            : `▲ 过量比例 (${suspOveragePct}%) 超出设定阈值 (${threshold}%)`,
          inputsSummary: `${suspDosePer5Ml}mg/5mL, 装量 ${suspBottleVolMl}mL, ${suspBottles} 瓶`,
          resultSummary: `单瓶 ${perBottleApiMg.toFixed(1)} mg, 整批 ${batchKg.toFixed(3)} kg`,
        };
      }

      case 'calc-shelf-life': {
        const dMfg = new Date(mfgDate).getTime();
        const dExp = new Date(expDate).getTime();
        const dChk = new Date(checkDate).getTime();
        const totalDays = Math.max(1, Math.round((dExp - dMfg) / 86_400_000));
        const remDays = Math.round((dExp - dChk) / 86_400_000);
        const remPct = Math.max(0, Math.min(100, (remDays / totalDays) * 100));
        const expired = remDays <= 0;
        const nearExpiry = !expired && remPct < threshold;
        return {
          primaryLabel: '当前剩余有效期占比',
          primaryValue: `${remPct.toFixed(1)} %`,
          secondaryMetrics: [
            { label: '总核准有效期天数', value: `${totalDays} 天 (${(totalDays / 30.4375).toFixed(1)} 月)` },
            { label: '距失效日剩余天数', value: `${remDays} 天` },
            { label: '近效期警示阈值', value: `${threshold.toFixed(0)} %` },
          ],
          statusOk: !expired && !nearExpiry,
          statusText: expired
            ? '✖ 已过失效期，严禁放行或使用，请立即隔离报废'
            : nearExpiry
              ? `▲ 剩余效期低于 ${threshold}%，触发近效期出库警示`
              : '● 效期状态正常，满足供应链流通要求',
          inputsSummary: `生产 ${mfgDate}, 失效 ${expDate}, 核查 ${checkDate}`,
          resultSummary: `剩余 ${remDays} 天 (${remPct.toFixed(1)}%)`,
        };
      }

      case 'calc-tablet-density': {
        const radiusCm = tabDiaMm / 20;
        const heightCm = tabThickMm / 10;
        const volCm3 = Math.PI * radiusCm * radiusCm * heightCm;
        const massG = tabMassMg / 1000;
        const density = volCm3 > 0 ? massG / volCm3 : 0;
        return {
          primaryLabel: '片剂表观堆密度',
          primaryValue: `${density.toFixed(3)} g/cm³`,
          secondaryMetrics: [
            { label: '单片几何体积', value: `${volCm3.toFixed(4)} cm³` },
            { label: '横截面积', value: `${(Math.PI * radiusCm * radiusCm).toFixed(3)} cm²` },
            { label: '单位面积质量', value: `${(tabMassMg / (Math.PI * (tabDiaMm / 2) * (tabDiaMm / 2))).toFixed(2)} mg/mm²` },
          ],
          statusOk: density > 0.8 && density < 1.8,
          statusText: '● 已按圆柱体几何模型估算片剂表观密度',
          inputsSummary: `片重 ${tabMassMg}mg, 直径 ${tabDiaMm}mm, 厚度 ${tabThickMm}mm`,
          resultSummary: `体积 ${volCm3.toFixed(4)} cm³, 密度 ${density.toFixed(3)} g/cm³`,
        };
      }

      case 'calc-friability':
      default: {
        const lossPct = friaW1 > 0 ? ((friaW1 - friaW2) / friaW1) * 100 : 0;
        const pass = !friaBroken && lossPct >= 0 && lossPct <= threshold;
        return {
          primaryLabel: '片剂脆碎度失重率',
          primaryValue: `${lossPct.toFixed(3)} %`,
          secondaryMetrics: [
            { label: '减重绝对值', value: `${(friaW1 - friaW2).toFixed(4)} g` },
            { label: '药典合格限度', value: `≤ ${threshold.toFixed(1)} %` },
            { label: '完整性检查', value: friaBroken ? '发现裂片/断片' : '无断裂/脱层' },
          ],
          statusOk: pass,
          statusText: pass
            ? `● 符合 USP <1216> / ChP 0923 标准（失重 ≤ ${threshold}% 且无裂片）`
            : `✖ 不合格：${friaBroken ? '检出断裂/开裂片' : `失重率超过 ${threshold}% 药典限度`}`,
          inputsSummary: `W1=${friaW1}g, W2=${friaW2}g, 断裂=${friaBroken ? '是' : '否'}`,
          resultSummary: `脆碎度 ${lossPct.toFixed(3)}% (${pass ? '合格' : '不合格'})`,
        };
      }
    }
  }, [
    activeConfig,
    apiAssay,
    apiBatchUnits,
    apiLabelMg,
    apiLod,
    apiOverage,
    blendDensity,
    blendTargetFill,
    blendTotalL,
    capBatchTarget,
    capBores,
    capOee,
    capStrokesMin,
    checkDate,
    compBatchTarget,
    compEfficiency,
    compRpm,
    compSides,
    compStations,
    dtFlatMm,
    dtRollerPitchMm,
    dtStations,
    dtTurretRpm,
    excBatchSize,
    excRows,
    expDate,
    friaBroken,
    friaW1,
    friaW2,
    granAssayPct,
    granCapSize,
    granDoseMg,
    hopConeHeightCm,
    hopCylDiaCm,
    hopCylHeightCm,
    hopDensity,
    hopOutletDiaCm,
    mfgDate,
    pelletDensity,
    pelletDoseMg,
    pelletPotencyPct,
    powBulkDensity,
    powCapSize,
    powFillPct,
    suspAssayPct,
    suspBottleVolMl,
    suspBottles,
    suspDosePer5Ml,
    suspOveragePct,
    tabDiaMm,
    tabMassMg,
    tabThickMm,
    tipDiaMm,
    tipRpm,
    yieldActual,
    yieldRejected,
    yieldSampled,
    yieldTheoretical,
  ]);

  const handleSaveLog = async () => {
    if (!activeConfig || !computed) return;
    setSavingLog(true);
    setLogNotice(null);
    try {
      await pharmaApi.logCalculation({
        calculatorId: activeConfig.id,
        calculatorName: activeConfig.name,
        inputsSummary: computed.inputsSummary,
        resultSummary: computed.resultSummary,
        statusTag: computed.statusOk ? '正常/合格' : '告警/复核',
      });
      setLogNotice('计算结果已存证至后台计算审计日志。');
    } catch (err) {
      setLogNotice(err instanceof Error ? err.message : '存证失败');
    } finally {
      setSavingLog(false);
    }
  };

  if (!activeConfig || !computed) {
    return (
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-12 text-center text-sm text-slate-500">
        当前暂无启用的计算工具，请在后台管理系统中启用。
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5 no-print">
        <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
          制药工程与质控计算工具集
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          覆盖生产投料折算、设备产能选型、固体制剂处方及质控稳定性评估，实时依据药典与后台限度配置进行判定
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Mobile Quick Calculator Switcher (< lg) */}
        <div className="lg:hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 no-print">
          <label
            htmlFor="mobile-calc-select"
            className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-2"
          >
            快速切换计算工具（16 项）
          </label>
          <select
            id="mobile-calc-select"
            value={activeConfig.id}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setLogNotice(null);
            }}
            className="w-full px-3 py-2.5 min-h-[44px] bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md text-sm font-medium text-slate-900 dark:text-slate-100"
          >
            {CATEGORIES.map((category) => {
              const items = enabledConfigs.filter((c) => c.category === category);
              if (items.length === 0) return null;
              return (
                <optgroup key={category} label={category}>
                  {items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>
        </div>

        {/* Left Navigation Tree (Desktop) */}
        <aside className="hidden lg:block lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-5 no-print">
          {CATEGORIES.map((category) => {
            const items = enabledConfigs.filter((c) => c.category === category);
            if (items.length === 0) return null;
            return (
              <div key={category} className="space-y-1.5">
                <div className="px-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                  {category}
                </div>
                <div className="space-y-1">
                  {items.map((item) => {
                    const active = item.id === activeConfig.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(item.id);
                          setLogNotice(null);
                        }}
                        className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-700 text-white font-semibold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {item.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>

        {/* Right Calculator Stage */}
        <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-8 space-y-6">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <span>{activeConfig.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeConfig.standardBasis}</span>
              </div>
              <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                {activeConfig.name}
              </h2>
              <p className="text-xs font-mono text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded">
                公式：{activeConfig.formulaSummary}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 no-print">
              <button
                type="button"
                onClick={handleSaveLog}
                disabled={savingLog}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white rounded-md cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {savingLog ? '保存中...' : '存证记录'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-md cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                打印报告
              </button>
            </div>
          </div>

          {logNotice && (
            <div className="flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-md no-print">
              <ClipboardCheck className="w-4 h-4 shrink-0" />
              <span>{logNotice}</span>
            </div>
          )}

          {/* Dynamic Inputs for Each of the 16 Calculators */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activeConfig.id === 'calc-api-batch' && (
              <>
                <NumberField label="单剂标示量 (mg)" value={apiLabelMg} onChange={setApiLabelMg} step="0.1" />
                <NumberField label="目标生产批量 (片/粒/支)" value={apiBatchUnits} onChange={setApiBatchUnits} step="100" />
                <NumberField label="原料药实测含量 Assay (%)" value={apiAssay} onChange={setApiAssay} step="0.1" />
                <NumberField label="干燥失重 / 水分 LOD (%)" value={apiLod} onChange={setApiLod} step="0.1" />
                <NumberField label="处方过量投料 Overage (%)" value={apiOverage} onChange={setApiOverage} step="0.5" />
              </>
            )}

            {activeConfig.id === 'calc-excipient-batch' && (
              <div className="sm:col-span-2 space-y-4">
                <NumberField label="目标生产批量 (单位)" value={excBatchSize} onChange={setExcBatchSize} step="1000" />
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
                  <table className="w-full min-w-[460px] text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-xs text-slate-500">
                      <tr>
                        <th className="text-left px-3 py-2.5 font-medium">辅料名称</th>
                        <th className="text-right px-3 py-2.5 font-medium">单剂处方量 (mg)</th>
                        <th className="text-right px-3 py-2.5 font-medium">整批投料 (kg)</th>
                        <th className="text-right px-3 py-2.5 font-medium no-print">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {excRows.map((row, idx) => (
                        <tr key={idx}>
                          <td className="px-3 py-2">
                            <input
                              type="text"
                              value={row.name}
                              onChange={(e) => {
                                const next = [...excRows];
                                next[idx] = { ...row, name: e.target.value };
                                setExcRows(next);
                              }}
                              className="w-full bg-transparent text-slate-900 dark:text-slate-100 border-b border-transparent focus:border-blue-600 focus:outline-none"
                            />
                          </td>
                          <td className="px-3 py-2 text-right">
                            <input
                              type="number"
                              value={row.mgPerUnit}
                              onChange={(e) => {
                                const next = [...excRows];
                                next[idx] = { ...row, mgPerUnit: Number(e.target.value) || 0 };
                                setExcRows(next);
                              }}
                              className="w-24 text-right font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded px-2 py-1"
                            />
                          </td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                            {((row.mgPerUnit * excBatchSize) / 1_000_000).toFixed(3)}
                          </td>
                          <td className="px-3 py-2 text-right no-print">
                            <button
                              type="button"
                              onClick={() => setExcRows(excRows.filter((_, i) => i !== idx))}
                              className="text-xs text-rose-600 hover:underline cursor-pointer"
                            >
                              删除
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setExcRows([...excRows, { name: `新辅料 ${excRows.length + 1}`, mgPerUnit: 10 }])
                  }
                  className="px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 border border-blue-700/30 rounded hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer no-print"
                >
                  + 添加处方辅料行
                </button>
              </div>
            )}

            {activeConfig.id === 'calc-dwell-time' && (
              <>
                <NumberField label="冲头平面直径 Flat (mm)" value={dtFlatMm} onChange={setDtFlatMm} step="0.1" />
                <NumberField label="转台转速 (RPM)" value={dtTurretRpm} onChange={setDtTurretRpm} step="1" />
                <NumberField label="压轮节圆直径 (mm)" value={dtRollerPitchMm} onChange={setDtRollerPitchMm} step="5" />
                <NumberField label="压片机总冲模数 (Stations)" value={dtStations} onChange={setDtStations} step="1" />
              </>
            )}

            {activeConfig.id === 'calc-yield' && (
              <>
                <NumberField label="理论投料产出总量 (kg)" value={yieldTheoretical} onChange={setYieldTheoretical} step="0.5" />
                <NumberField label="实际合格品产出量 (kg)" value={yieldActual} onChange={setYieldActual} step="0.5" />
                <NumberField label="剔除废品/尾料量 (kg)" value={yieldRejected} onChange={setYieldRejected} step="0.1" />
                <NumberField label="QC/IPC 取样总量 (kg)" value={yieldSampled} onChange={setYieldSampled} step="0.1" />
              </>
            )}

            {activeConfig.id === 'calc-blender-capacity' && (
              <>
                <NumberField label="混合机额定总容积 (L)" value={blendTotalL} onChange={setBlendTotalL} step="10" />
                <NumberField label="混合粉体松密度 (g/mL)" value={blendDensity} onChange={setBlendDensity} step="0.01" />
                <NumberField label="目标工作填充系数 (%)" value={blendTargetFill} onChange={setBlendTargetFill} step="1" />
              </>
            )}

            {activeConfig.id === 'calc-capsule-machine' && (
              <>
                <NumberField label="设备运行速度 (冲次/分钟)" value={capStrokesMin} onChange={setCapStrokesMin} step="2" />
                <NumberField label="模具孔排数 (Bores)" value={capBores} onChange={setCapBores} step="1" />
                <NumberField label="设备综合效率 OEE (%)" value={capOee} onChange={setCapOee} step="1" />
                <NumberField label="目标排产批量 (粒)" value={capBatchTarget} onChange={setCapBatchTarget} step="10000" />
              </>
            )}

            {activeConfig.id === 'calc-compression-capacity' && (
              <>
                <NumberField label="冲模工位数 (Stations)" value={compStations} onChange={setCompStations} step="1" />
                <NumberField label="转台转速 (RPM)" value={compRpm} onChange={setCompRpm} step="1" />
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    压片机出料方式
                  </label>
                  <select
                    value={compSides}
                    onChange={(e) => setCompSides(Number(e.target.value) === 2 ? 2 : 1)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
                  >
                    <option value={1}>单出料压片机 (1×)</option>
                    <option value={2}>双出料高速压片机 (2×)</option>
                  </select>
                </div>
                <NumberField label="运行效率 (%)" value={compEfficiency} onChange={setCompEfficiency} step="1" />
                <NumberField label="目标生产批量 (片)" value={compBatchTarget} onChange={setCompBatchTarget} step="10000" />
              </>
            )}

            {activeConfig.id === 'calc-hopper-capacity' && (
              <>
                <NumberField label="圆柱段内径 (cm)" value={hopCylDiaCm} onChange={setHopCylDiaCm} step="1" />
                <NumberField label="圆柱段高度 (cm)" value={hopCylHeightCm} onChange={setHopCylHeightCm} step="1" />
                <NumberField label="圆锥段垂直高度 (cm)" value={hopConeHeightCm} onChange={setHopConeHeightCm} step="1" />
                <NumberField label="底部下料口直径 (cm)" value={hopOutletDiaCm} onChange={setHopOutletDiaCm} step="0.5" />
                <NumberField label="物料堆密度 (g/mL)" value={hopDensity} onChange={setHopDensity} step="0.01" />
              </>
            )}

            {activeConfig.id === 'calc-tip-speed' && (
              <>
                <NumberField label="搅拌桨叶直径 (mm)" value={tipDiaMm} onChange={setTipDiaMm} step="5" />
                <NumberField label="搅拌轴转速 (RPM)" value={tipRpm} onChange={setTipRpm} step="5" />
              </>
            )}

            {activeConfig.id === 'calc-pellet-capsule' && (
              <>
                <NumberField label="单粒目标剂量 (mg)" value={pelletDoseMg} onChange={setPelletDoseMg} step="1" />
                <NumberField label="微丸实测载药量 (% w/w)" value={pelletPotencyPct} onChange={setPelletPotencyPct} step="0.1" />
                <NumberField label="微丸堆密度 (g/mL)" value={pelletDensity} onChange={setPelletDensity} step="0.01" />
              </>
            )}

            {activeConfig.id === 'calc-granule-capsule' && (
              <>
                <NumberField label="单粒标示主药量 (mg)" value={granDoseMg} onChange={setGranDoseMg} step="5" />
                <NumberField label="颗粒实测含量 (%)" value={granAssayPct} onChange={setGranAssayPct} step="0.1" />
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    空心胶囊规格
                  </label>
                  <select
                    value={granCapSize}
                    onChange={(e) => setGranCapSize(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md font-mono"
                  >
                    {Object.keys(CAPSULE_VOLUMES).map((sz) => (
                      <option key={sz} value={sz}>
                        {sz} 胶囊 (标准壳重 {CAPSULE_VOLUMES[sz].shellWeightMg} mg)
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {activeConfig.id === 'calc-powder-capsule' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    选择胶囊型号
                  </label>
                  <select
                    value={powCapSize}
                    onChange={(e) => setPowCapSize(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md font-mono"
                  >
                    {Object.entries(CAPSULE_VOLUMES).map(([sz, sp]) => (
                      <option key={sz} value={sz}>
                        {sz} ({sp.volumeMl} mL)
                      </option>
                    ))}
                  </select>
                </div>
                <NumberField label="粉体振实/松密度 (g/mL)" value={powBulkDensity} onChange={setPowBulkDensity} step="0.01" />
                <NumberField label="期望容积填充率 (%)" value={powFillPct} onChange={setPowFillPct} step="1" />
              </>
            )}

            {activeConfig.id === 'calc-dry-suspension' && (
              <>
                <NumberField label="复溶后每 5mL 含药量 (mg)" value={suspDosePer5Ml} onChange={setSuspDosePer5Ml} step="5" />
                <NumberField label="单瓶复溶总体积 (mL)" value={suspBottleVolMl} onChange={setSuspBottleVolMl} step="5" />
                <NumberField label="API 实测含量 (%)" value={suspAssayPct} onChange={setSuspAssayPct} step="0.1" />
                <NumberField label="处方过量投料 (%)" value={suspOveragePct} onChange={setSuspOveragePct} step="0.5" />
                <NumberField label="批量总瓶数 (瓶)" value={suspBottles} onChange={setSuspBottles} step="500" />
              </>
            )}

            {activeConfig.id === 'calc-shelf-life' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    生产日期
                  </label>
                  <input
                    type="date"
                    value={mfgDate}
                    onChange={(e) => setMfgDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    有效期至
                  </label>
                  <input
                    type="date"
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    核查基准日期
                  </label>
                  <input
                    type="date"
                    value={checkDate}
                    onChange={(e) => setCheckDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
                  />
                </div>
              </>
            )}

            {activeConfig.id === 'calc-tablet-density' && (
              <>
                <NumberField label="单片平均片重 (mg)" value={tabMassMg} onChange={setTabMassMg} step="1" />
                <NumberField label="片剂直径 (mm)" value={tabDiaMm} onChange={setTabDiaMm} step="0.1" />
                <NumberField label="片剂厚度 (mm)" value={tabThickMm} onChange={setTabThickMm} step="0.1" />
              </>
            )}

            {activeConfig.id === 'calc-friability' && (
              <>
                <NumberField label="试验前初始总重 W1 (g)" value={friaW1} onChange={setFriaW1} step="0.001" />
                <NumberField label="100 转除粉后总重 W2 (g)" value={friaW2} onChange={setFriaW2} step="0.001" />
                <div className="sm:col-span-2 flex items-center gap-2 pt-1">
                  <input
                    id="fria-broken"
                    type="checkbox"
                    checked={friaBroken}
                    onChange={(e) => setFriaBroken(e.target.checked)}
                    className="w-4 h-4 accent-blue-700"
                  />
                  <label htmlFor="fria-broken" className="text-sm text-slate-700 dark:text-slate-300">
                    试验后存在明显裂片、断片或顶裂片（USP &lt;1216&gt; 规定有裂片即判定不合格）
                  </label>
                </div>
              </>
            )}
          </div>

          {/* Calculation Result Telemetry Display */}
          <div className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {computed.primaryLabel}
                </div>
                <div className="mt-1 text-3xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
                  {computed.primaryValue}
                </div>
              </div>
              <div
                className={`text-xs font-medium ${
                  computed.statusOk
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {computed.statusText}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {computed.secondaryMetrics.map((m, idx) => (
                <div key={idx}>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{m.label}</div>
                  <div className="mt-0.5 text-sm font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Standard & Usage Notes */}
          <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
            <span>工艺与合规说明：{activeConfig.notes}</span>
            <button
              type="button"
              onClick={() => {
                setFriaW1(6.542);
                setFriaW2(6.518);
                setFriaBroken(false);
                setApiLabelMg(500);
                setApiBatchUnits(100000);
                setApiAssay(99.2);
                setApiLod(0.5);
                setApiOverage(0);
              }}
              className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-blue-700 shrink-0 cursor-pointer no-print"
            >
              <RotateCcw className="w-3 h-3" />
              恢复典型示例参数
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (val: number) => void;
  step?: string;
}

function NumberField({ label, value, onChange, step = '1' }: NumberFieldProps) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
        {label}
      </label>
      <input
        type="number"
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-700"
      />
    </div>
  );
}
