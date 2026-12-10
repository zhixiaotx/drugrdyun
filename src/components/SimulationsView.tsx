import {
  AlertTriangle,
  BookOpen,
  Box,
  Calculator,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Layers,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  SlidersHorizontal,
  Wrench,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildSimulationScene } from '../simulations/builders';
import { SIMULATIONS_BY_ID, SIMULATIONS_CATALOG } from '../simulations/catalog';
import {
  afterDraw,
  applyPartHighlight,
  createLabMaterials,
  detectSoftwareGl,
  disposeBuiltScene,
  setupStudioScene,
} from '../simulations/threeHelpers';
import type { BuiltSimulationScene, SimulationCategory, SimulationId } from '../simulations/types';

interface SimulationsViewProps {
  initialSimulationId?: SimulationId;
  onSelectCalculator: (calcId: string) => void;
  onSelectArticle: (articleId: string) => void;
}

const CATEGORIES: ('ALL' | SimulationCategory)[] = [
  'ALL',
  '固体制剂工艺',
  '分析与质控实验',
  '通用实验设备',
];

function getDefaultParams(simId: SimulationId): Record<string, number> {
  const meta = SIMULATIONS_BY_ID[simId];
  const obj: Record<string, number> = {};
  meta.params.forEach((p) => {
    obj[p.key] = p.defaultValue;
  });
  return obj;
}

/**
 * Live Analytical Curve SVG for HPLC / Dissolution / UV-Vis simulations.
 */
function AnalyticalCurvePlot({
  simId,
  params,
}: {
  simId: SimulationId;
  params: Record<string, number>;
}) {
  if (simId === 'hplc-lab') {
    const flow = params.flowRate ?? 1.0;
    const org = params.organicPct ?? 55;
    const temp = params.columnTemp ?? 35;
    const t0 = 1.6 / flow;
    const kFactor = Math.exp(-0.042 * org) * Math.exp(-0.012 * (temp - 25));
    const rt1 = t0 * (1 + 2.2 * kFactor);
    const rt2 = t0 * (1 + 8.5 * kFactor);
    const rt3 = t0 * (1 + 13.5 * kFactor);
    const maxTime = 12;

    const pts: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const t = (i / 140) * maxTime;
      const w = 0.24 / Math.sqrt(flow);
      const p1 = 22 * Math.exp(-Math.pow((t - rt1) / (w * 0.8), 2));
      const p2 = 82 * Math.exp(-Math.pow((t - rt2) / w, 2));
      const p3 = 32 * Math.exp(-Math.pow((t - rt3) / (w * 1.15), 2));
      const x = (t / maxTime) * 300;
      const y = 92 - Math.min(84, p1 + p2 + p3);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }

    return (
      <div className="bg-slate-950 border border-slate-800 rounded-md p-3 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>实时模拟高效液相色谱图 (UV 254 nm)</span>
          <span className="font-mono tabular-nums text-sky-400">
            tR(API) = {rt2.toFixed(2)} min
          </span>
        </div>
        <svg viewBox="0 0 300 100" className="w-full h-24 overflow-visible">
          <line x1="0" y1="92" x2="300" y2="92" stroke="#334155" strokeWidth="1" />
          <polyline
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            points={pts.join(' ')}
          />
          <text x="4" y="99" fill="#64748b" fontSize="8">
            0 min
          </text>
          <text x="140" y="99" fill="#64748b" fontSize="8">
            6 min
          </text>
          <text x="272" y="99" fill="#64748b" fontSize="8">
            12 min
          </text>
        </svg>
      </div>
    );
  }

  if (simId === 'uv-vis-spectrophotometer') {
    const wl = params.wavelengthNm ?? 490;
    const conc = params.concMgL ?? 16;
    const b = params.pathLengthCm ?? 1.0;

    const pts: string[] = [];
    for (let i = 0; i <= 110; i++) {
      const lam = 200 + (i / 110) * 550;
      const peakVis = Math.exp(-Math.pow((lam - 490) / 58, 2));
      const peakUv = 0.85 * Math.exp(-Math.pow((lam - 265) / 36, 2));
      const abs = 0.042 * (peakVis + peakUv + 0.12) * b * conc;
      const x = ((lam - 200) / 550) * 300;
      const y = 92 - Math.min(86, (abs / 1.8) * 86);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const curX = ((wl - 200) / 550) * 300;

    return (
      <div className="bg-slate-950 border border-slate-800 rounded-md p-3 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>紫外-可见吸收光谱曲线 (200–750 nm)</span>
          <span className="font-mono tabular-nums text-amber-400">λ = {wl} nm</span>
        </div>
        <svg viewBox="0 0 300 100" className="w-full h-24 overflow-visible">
          <line x1="0" y1="92" x2="300" y2="92" stroke="#334155" strokeWidth="1" />
          <line
            x1={curX}
            y1="6"
            x2={curX}
            y2="92"
            stroke="#f59e0b"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />
          <polyline fill="none" stroke="#a78bfa" strokeWidth="2" points={pts.join(' ')} />
          <text x="2" y="99" fill="#64748b" fontSize="8">
            200 nm
          </text>
          <text x="132" y="99" fill="#64748b" fontSize="8">
            475 nm
          </text>
          <text x="268" y="99" fill="#64748b" fontSize="8">
            750 nm
          </text>
        </svg>
      </div>
    );
  }

  if (simId === 'dissolution-apparatus') {
    const rpm = params.rpm ?? 50;
    const temp = params.tempC ?? 37.0;
    const isBasket = Math.round(params.apparatusMode ?? 0) === 1;
    const k = (0.015 + (rpm / 50) * 0.018) * (temp / 37.0) * (isBasket ? 0.92 : 1.0);

    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const tMin = i;
      const pct = 100 * (1 - Math.exp(-k * tMin));
      const x = (tMin / 60) * 300;
      const y = 92 - (pct / 100) * 84;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }

    return (
      <div className="bg-slate-950 border border-slate-800 rounded-md p-3 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>预测累计溶出度曲线 (0–60 min · Q = 80%)</span>
          <span className="font-mono tabular-nums text-emerald-400">
            {isBasket ? 'USP I' : 'USP II'} · {rpm} RPM
          </span>
        </div>
        <svg viewBox="0 0 300 100" className="w-full h-24 overflow-visible">
          <line x1="0" y1="92" x2="300" y2="92" stroke="#334155" strokeWidth="1" />
          <line
            x1="0"
            y1={92 - 0.8 * 84}
            x2="300"
            y2={92 - 0.8 * 84}
            stroke="#10b981"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <polyline fill="none" stroke="#34d399" strokeWidth="2" points={pts.join(' ')} />
          <text x="2" y="99" fill="#64748b" fontSize="8">
            0 min
          </text>
          <text x="135" y="99" fill="#64748b" fontSize="8">
            30 min
          </text>
          <text x="266" y="99" fill="#64748b" fontSize="8">
            60 min
          </text>
        </svg>
      </div>
    );
  }

  return null;
}

export function SimulationsView({
  initialSimulationId = 'zp17-tablet-press',
  onSelectCalculator,
  onSelectArticle,
}: SimulationsViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | SimulationCategory>('ALL');
  const [selectedSimId, setSelectedSimId] = useState<SimulationId>(initialSimulationId);
  const [params, setParams] = useState<Record<string, number>>(() =>
    getDefaultParams(initialSimulationId)
  );
  const [playing, setPlaying] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [selectedPartKey, setSelectedPartKey] = useState<string | null>(null);
  const [bottomTab, setBottomTab] = useState<'parts' | 'steps' | 'gmp'>('parts');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [simProgress, setSimProgress] = useState(0.25);
  const [webglError, setWebglError] = useState<string | null>(null);

  const canvasMountRef = useRef<HTMLDivElement>(null);

  // Sync external navigation into specific simulation
  useEffect(() => {
    if (initialSimulationId && SIMULATIONS_BY_ID[initialSimulationId]) {
      setSelectedSimId(initialSimulationId);
      setParams(getDefaultParams(initialSimulationId));
      setActiveStepIdx(0);
      setSelectedPartKey(null);
      setExplodeAmount(0);
    }
  }, [initialSimulationId]);

  const activeMeta = SIMULATIONS_BY_ID[selectedSimId];

  const filteredCatalog = useMemo(() => {
    if (categoryFilter === 'ALL') return SIMULATIONS_CATALOG;
    return SIMULATIONS_CATALOG.filter((item) => item.category === categoryFilter);
  }, [categoryFilter]);

  const handleSelectSimulation = (id: SimulationId) => {
    setSelectedSimId(id);
    setParams(getDefaultParams(id));
    setActiveStepIdx(0);
    setSelectedPartKey(null);
    setExplodeAmount(0);
    setPlaying(true);
    setSimProgress(0.25);
  };

  // Live state mirror refs for Three.js animation loop (avoids tearing down WebGL on slider move!)
  const simStateRef = useRef({
    playing,
    autoRotate,
    explodeAmount,
    activeStepIdx,
    selectedPartKey,
    params,
  });

  useEffect(() => {
    simStateRef.current = {
      playing,
      autoRotate,
      explodeAmount,
      activeStepIdx,
      selectedPartKey,
      params,
    };
  }, [playing, autoRotate, explodeAmount, activeStepIdx, selectedPartKey, params]);

  // Camera tween target ref
  const cameraGoalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...activeMeta.defaultCameraPos),
    target: new THREE.Vector3(...activeMeta.defaultTarget),
  });

  const sceneRef = useRef<BuiltSimulationScene | null>(null);

  const triggerCameraFocus = (posArr: [number, number, number], targetArr: [number, number, number]) => {
    cameraGoalRef.current.pos.set(...posArr);
    cameraGoalRef.current.target.set(...targetArr);
    cameraGoalRef.current.active = true;
  };

  const handleResetView = () => {
    setSelectedPartKey(null);
    triggerCameraFocus(activeMeta.defaultCameraPos, activeMeta.defaultTarget);
  };

  const handleSelectPart = (partKey: string) => {
    const nextKey = selectedPartKey === partKey ? null : partKey;
    setSelectedPartKey(nextKey);
    if (nextKey) {
      const part = activeMeta.parts.find((p) => p.key === partKey);
      if (part?.focusOffset && part?.focusTarget) {
        const [tx, ty, tz] = part.focusTarget;
        const [ox, oy, oz] = part.focusOffset;
        triggerCameraFocus([tx + ox, ty + oy, tz + oz], [tx, ty, tz]);
      }
    }
  };

  const handleSelectStep = (idx: number) => {
    setActiveStepIdx(idx);
    const step = activeMeta.steps[idx];
    if (step?.highlightPartKey) {
      setSelectedPartKey(step.highlightPartKey);
    }
  };

  // Highlight selected part immediately without rebuilding scene
  useEffect(() => {
    if (sceneRef.current) {
      applyPartHighlight(sceneRef.current.partsMap, selectedPartKey);
    }
  }, [selectedPartKey]);

  // Dedicated Three.js WebGL Lifecycle (only recreates when selectedSimId changes)
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    setWebglError(null);
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('当前浏览器环境暂不支持 WebGL 3D 渲染，请检查硬件加速设置。');
      return;
    }

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 360);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvasEl = renderer.domElement;
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.display = 'block';
    canvasEl.style.touchAction = 'none';
    container.innerHTML = '';
    container.appendChild(canvasEl);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('WebGL 上下文暂时中断，正在等待恢复…');
    };
    const onContextRestored = () => {
      setWebglError(null);
    };
    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 60);
    const meta = SIMULATIONS_BY_ID[selectedSimId];
    camera.position.set(...meta.defaultCameraPos);

    const controls = new OrbitControls(camera, canvasEl);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.6;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.target.set(...meta.defaultTarget);
    controls.update();

    const cancelTween = () => {
      cameraGoalRef.current.active = false;
    };
    controls.addEventListener('start', cancelTween);

    const { scene, disposeEnvironment } = setupStudioScene(renderer, isSoftwareGl);
    const mats = createLabMaterials(renderer.capabilities.getMaxAnisotropy());
    const built = buildSimulationScene(selectedSimId, mats, isSoftwareGl);
    scene.add(built.root);
    sceneRef.current = built;

    // Reset tween goal on sim switch
    cameraGoalRef.current.active = false;

    // Click Raycasting (drag-safe threshold < 6px)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return;
      const rect = canvasEl.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(built.pickables, false);
      if (hits.length > 0) {
        const hitKey = hits[0].object.userData.partKey as string | undefined;
        if (hitKey) {
          setSelectedPartKey((prev) => (prev === hitKey ? null : hitKey));
        }
      } else {
        setSelectedPartKey(null);
      }
    };

    canvasEl.addEventListener('pointerdown', onPointerDown);
    canvasEl.addEventListener('pointerup', onPointerUp);

    // ResizeObserver for crisp responsive sizing
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 280);
      const h = Math.max(entry.contentRect.height, 300);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Frame loop with software GL pacing compliance
    let disposed = false;
    let rafId = 0;
    let cancelAfterDraw: (() => void) | null = null;
    let lastTime = performance.now();
    let simProg = 0.25;
    let metricSyncAccum = 0;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const state = simStateRef.current;
      if (state.playing) {
        simProg = (simProg + delta * 0.08) % 1;
        metricSyncAccum += delta;
        if (metricSyncAccum >= 0.45) {
          metricSyncAccum = 0;
          setSimProgress(simProg);
        }
      }

      if (cameraGoalRef.current.active) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          cameraGoalRef.current.pos.x,
          5.5,
          delta
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          cameraGoalRef.current.pos.y,
          5.5,
          delta
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          cameraGoalRef.current.pos.z,
          5.5,
          delta
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          cameraGoalRef.current.target.x,
          5.5,
          delta
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          cameraGoalRef.current.target.y,
          5.5,
          delta
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          cameraGoalRef.current.target.z,
          5.5,
          delta
        );
        if (
          camera.position.distanceTo(cameraGoalRef.current.pos) < 0.03 &&
          controls.target.distanceTo(cameraGoalRef.current.target) < 0.02
        ) {
          cameraGoalRef.current.active = false;
        }
      }

      controls.autoRotate = state.autoRotate;
      controls.autoRotateSpeed = 1.4;
      controls.update();

      built.update({
        elapsed: now / 1000,
        delta,
        playing: state.playing,
        explodeAmount: state.explodeAmount,
        activeStepIdx: state.activeStepIdx,
        selectedPartKey: state.selectedPartKey,
        params: state.params,
        simProgress: simProg,
      });

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        cancelAfterDraw = afterDraw(renderer, tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (cancelAfterDraw) cancelAfterDraw();
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelTween);
      controls.dispose();
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('pointerup', onPointerUp);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);

      sceneRef.current = null;
      disposeBuiltScene(built);
      mats.dispose();
      disposeEnvironment();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [selectedSimId]);

  const activeMetrics = useMemo(
    () => activeMeta.computeMetrics(params, simProgress, activeStepIdx),
    [activeMeta, params, simProgress, activeStepIdx]
  );

  const selectedPartObj = useMemo(
    () => activeMeta.parts.find((p) => p.key === selectedPartKey) ?? null,
    [activeMeta, selectedPartKey]
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold tracking-wider text-blue-700 dark:text-blue-400">
            互动式学习 · 制药三维仿真实验室
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
            制药设备三维仿真与工艺虚拟实训台
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
            通过可视化、互动的三维设备解剖模型，实时调节关键工艺参数（转速、压片力、波长、流速、溶出模式），深入理解核心制药设备机械结构与 GMP 合规操作规程。
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0">
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-2 min-h-[40px] text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 font-semibold'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {cat === 'ALL' ? `全部仿真 (${SIMULATIONS_CATALOG.length})` : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Equipment Selector Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {filteredCatalog.map((sim) => {
          const isActive = sim.id === selectedSimId;
          return (
            <button
              key={sim.id}
              type="button"
              onClick={() => handleSelectSimulation(sim.id)}
              className={`text-left p-3 rounded-lg border transition-colors cursor-pointer min-h-[76px] flex flex-col justify-between ${
                isActive
                  ? 'bg-blue-700 border-blue-700 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-600 dark:hover:border-blue-500 text-slate-900 dark:text-slate-100'
              }`}
            >
              <div
                className={`text-[11px] font-medium truncate ${
                  isActive ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {sim.category}
              </div>
              <div className="text-xs sm:text-sm font-bold leading-snug mt-1">
                {sim.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Stage: 3D Viewport + Side Parameter & Live Telemetry Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left/Top: Full Interactive Three.js 3D Viewport */}
        <div className="lg:col-span-8 relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 min-h-[430px] sm:min-h-[540px] flex flex-col">
          {/* Dedicated Canvas Mount (always empty, sized dynamically) */}
          <div
            ref={canvasMountRef}
            className="w-full h-[430px] sm:h-[540px] flex-1 cursor-grab active:cursor-grabbing"
          />

          {/* WebGL Graceful Fallback */}
          {webglError && (
            <div className="absolute inset-0 bg-slate-950 text-slate-200 flex flex-col items-center justify-center p-6 text-center space-y-3 z-20">
              <Box className="w-10 h-10 text-blue-400" />
              <p className="text-sm font-semibold">{webglError}</p>
              <p className="text-xs text-slate-400 max-w-md">
                您仍可在右侧调整参数观察工程实时指标计算，或在下方查看完整设备部件结构与 SOP 标准操作序列。
              </p>
            </div>
          )}

          {/* Subtle Top-Left Identification Badge (No backdrop-filter over WebGL!) */}
          <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between gap-3 z-10">
            <div className="pointer-events-auto bg-slate-950/90 border border-slate-700/80 rounded-md px-3.5 py-2 max-w-md">
              <div className="flex items-center gap-2 text-[11px] text-sky-400 font-medium">
                <span>{activeMeta.standardRef}</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-white mt-0.5">
                {activeMeta.title}
              </div>
              <div className="text-[11px] text-slate-400 hidden sm:block">
                左键拖拽旋转 · 滚轮缩放 · 点击 3D 部件查看结构解剖说明
              </div>
            </div>

            {selectedPartObj && (
              <div className="pointer-events-auto bg-blue-950/95 border border-blue-500/70 rounded-md px-3 py-2 max-w-xs text-xs text-white hidden sm:block">
                <div className="font-bold text-sky-300 flex items-center justify-between gap-2">
                  <span>{selectedPartObj.name}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedPartKey(null)}
                    className="text-[11px] text-slate-300 hover:text-white underline cursor-pointer"
                  >
                    取消聚焦
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-slate-200 leading-relaxed">
                  {selectedPartObj.role}
                </p>
              </div>
            )}
          </div>

          {/* Collapsible Bottom Control Dock (Solid dark surface, zero backdrop-blur) */}
          <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-col items-center">
            <div className="w-full max-w-2xl bg-slate-950/95 border border-slate-700 rounded-lg overflow-hidden">
              <div className="px-3 py-2 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] bg-blue-700 hover:bg-blue-600 text-white text-xs font-semibold rounded cursor-pointer"
                  >
                    {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{playing ? '暂停仿真' : '继续运行'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAutoRotate((r) => !r)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded border cursor-pointer ${
                      autoRotate
                        ? 'bg-sky-900 border-sky-500 text-sky-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">自动环绕</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetView}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] bg-slate-900 border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs font-medium rounded cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">重置视角</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {/* Quick SOP Step Controls */}
                  <div className="flex items-center gap-1 bg-slate-900 border border-slate-700 rounded px-1.5 py-1">
                    <button
                      type="button"
                      aria-label="上一步骤"
                      onClick={() =>
                        handleSelectStep(
                          (activeStepIdx - 1 + activeMeta.steps.length) % activeMeta.steps.length
                        )
                      }
                      className="p-1 text-slate-300 hover:text-white cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[11px] font-mono tabular-nums text-slate-200 px-1">
                      步骤 {activeStepIdx + 1}/{activeMeta.steps.length}
                    </span>
                    <button
                      type="button"
                      aria-label="下一步骤"
                      onClick={() =>
                        handleSelectStep((activeStepIdx + 1) % activeMeta.steps.length)
                      }
                      className="p-1 text-slate-300 hover:text-white cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDockCollapsed((c) => !c)}
                    className="inline-flex items-center gap-1 px-2 py-1.5 min-h-[36px] text-xs text-slate-300 hover:text-white cursor-pointer"
                  >
                    {dockCollapsed ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">展开拆解</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">收起</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {!dockCollapsed && (
                <div className="px-3 pb-2.5 pt-1.5 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <label className="flex items-center gap-2.5 text-xs text-slate-300 flex-1">
                    <Layers className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    <span className="whitespace-nowrap">部件分解视图</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={explodeAmount}
                      onChange={(e) => setExplodeAmount(Number(e.target.value))}
                      className="flex-1 accent-sky-500 cursor-pointer"
                    />
                    <span className="font-mono tabular-nums text-sky-300 w-10 text-right">
                      {Math.round(explodeAmount * 100)}%
                    </span>
                  </label>

                  <div className="text-[11px] text-slate-400 truncate max-w-xs">
                    当前阶段：{activeMeta.steps[activeStepIdx]?.title}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Parameters, Live Calculated Metrics & Analytical Plot */}
        <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col justify-between space-y-5">
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                <SlidersHorizontal className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                <span>实时工艺参数调控</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {activeMeta.summary}
              </p>
            </div>

            {/* Sliders / Discrete Selectors */}
            <div className="space-y-4">
              {activeMeta.params.map((p) => {
                const val = params[p.key] ?? p.defaultValue;
                if (p.options && p.options.length > 0) {
                  return (
                    <div key={p.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {p.label}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {p.options.map((opt) => {
                          const active = Math.round(val) === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                setParams((prev) => ({ ...prev, [p.key]: opt.value }))
                              }
                              className={`px-2.5 py-2 min-h-[38px] text-xs rounded border text-center transition-colors cursor-pointer ${
                                active
                                  ? 'bg-blue-700 border-blue-700 text-white font-semibold'
                                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={p.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label
                        htmlFor={`param-${p.key}`}
                        className="font-medium text-slate-700 dark:text-slate-300"
                      >
                        {p.label}
                      </label>
                      <span className="font-mono tabular-nums font-bold text-blue-700 dark:text-blue-400">
                        {Number.isInteger(p.step) ? val : val.toFixed(1)} {p.unit}
                      </span>
                    </div>
                    <input
                      id={`param-${p.key}`}
                      type="range"
                      min={p.min}
                      max={p.max}
                      step={p.step}
                      value={val}
                      onChange={(e) =>
                        setParams((prev) => ({ ...prev, [p.key]: Number(e.target.value) }))
                      }
                      className="w-full accent-blue-700 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>
                        {p.min} {p.unit}
                      </span>
                      <span>
                        {p.max} {p.unit}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Analytical Curve when applicable */}
            <AnalyticalCurvePlot simId={selectedSimId} params={params} />

            {/* Live Engineering Metrics */}
            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                动态工程计算读数
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {activeMetrics.map((m) => (
                  <div
                    key={m.label}
                    className={`p-2.5 rounded-md border ${
                      m.status === 'warning'
                        ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {m.label}
                    </div>
                    <div
                      className={`mt-0.5 text-sm font-bold font-mono tabular-nums ${
                        m.status === 'warning'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-slate-950 dark:text-white'
                      }`}
                    >
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Linked Calculators & SOP Quick Jump */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
              关联计算工具与法规规程
            </div>
            <div className="flex flex-wrap gap-2">
              {activeMeta.linkedCalculators.map((calc) => (
                <button
                  key={calc.id}
                  type="button"
                  onClick={() => onSelectCalculator(calc.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 rounded hover:bg-blue-100 dark:hover:bg-blue-900/40 cursor-pointer"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  {calc.label}
                </button>
              ))}
              {activeMeta.linkedArticleIds.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => onSelectArticle(art.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded hover:border-blue-600 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {art.label}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Part Inspector Callout if a part is selected */}
      {selectedPartObj && (
        <div className="sm:hidden p-4 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-blue-800 dark:text-blue-300">
              当前选中：{selectedPartObj.name}
            </span>
            <button
              type="button"
              onClick={() => setSelectedPartKey(null)}
              className="text-xs underline text-blue-700 dark:text-blue-400"
            >
              清除选中
            </button>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300">{selectedPartObj.role}</p>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            GMP 关注点：{selectedPartObj.gmpPoint}
          </p>
        </div>
      )}

      {/* Detailed Curriculum Deck: Parts Anatomy / SOP Step Sequence / GMP & Troubleshooting */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="flex items-center border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
          <button
            type="button"
            onClick={() => setBottomTab('parts')}
            className={`inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border-b-2 whitespace-nowrap cursor-pointer ${
              bottomTab === 'parts'
                ? 'border-blue-700 text-blue-700 dark:text-blue-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>设备核心部件三维解剖（{activeMeta.parts.length}）</span>
          </button>

          <button
            type="button"
            onClick={() => setBottomTab('steps')}
            className={`inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border-b-2 whitespace-nowrap cursor-pointer ${
              bottomTab === 'steps'
                ? 'border-blue-700 text-blue-700 dark:text-blue-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>标准操作规程（SOP {activeMeta.steps.length} 步演练）</span>
          </button>

          <button
            type="button"
            onClick={() => setBottomTab('gmp')}
            className={`inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border-b-2 whitespace-nowrap cursor-pointer ${
              bottomTab === 'gmp'
                ? 'border-blue-700 text-blue-700 dark:text-blue-400'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>GMP 培训要点与常见故障排查</span>
          </button>
        </div>

        <div className="p-6">
          {bottomTab === 'parts' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeMeta.parts.map((part) => {
                const isSelected = selectedPartKey === part.key;
                return (
                  <button
                    key={part.key}
                    type="button"
                    onClick={() => handleSelectPart(part.key)}
                    className={`text-left p-4 rounded-lg border transition-colors cursor-pointer space-y-2 ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-600 dark:border-blue-500'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-blue-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {part.name}
                      </h3>
                      <span className="text-[11px] font-medium text-blue-700 dark:text-blue-400 whitespace-nowrap">
                        {isSelected ? '已高亮聚焦' : '点击聚焦 3D'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {part.role}
                    </p>
                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300">
                      <span className="font-semibold text-blue-700 dark:text-blue-400">
                        GMP 核查要点：
                      </span>
                      {part.gmpPoint}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {bottomTab === 'steps' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeMeta.steps.map((step, idx) => {
                const isActive = idx === activeStepIdx;
                return (
                  <button
                    key={step.stepNumber}
                    type="button"
                    onClick={() => handleSelectStep(idx)}
                    className={`text-left p-4 rounded-lg border transition-colors cursor-pointer space-y-2 ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-600 dark:border-blue-500'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-blue-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-400">
                        STEP 0{step.stepNumber}
                      </span>
                      {isActive && (
                        <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                          当前演示阶段
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {step.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {step.description}
                    </p>
                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-[11px] text-emerald-700 dark:text-emerald-400">
                      核心质控卡点：{step.keyCheck}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {bottomTab === 'gmp' && (
            <div className="space-y-6">
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  <span>GMP 工艺培训与验证关键原则</span>
                </h3>
                <ul className="space-y-2">
                  {activeMeta.gmpNotes.map((note, idx) => (
                    <li
                      key={idx}
                      className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md px-4 py-2.5 leading-relaxed"
                    >
                      {idx + 1}. {note}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>现场常见偏差与故障排查指南（Troubleshooting）</span>
                </h3>
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                  <table className="w-full min-w-[600px] text-xs sm:text-sm text-left">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3 font-semibold">异常现象</th>
                        <th className="px-4 py-3 font-semibold">根本原因分析</th>
                        <th className="px-4 py-3 font-semibold">纠正与预防措施 (CAPA)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {activeMeta.troubleshooting.map((row, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white align-top">
                            {row.symptom}
                          </td>
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-400 align-top leading-relaxed">
                            {row.rootCause}
                          </td>
                          <td className="px-4 py-3 text-emerald-800 dark:text-emerald-300 align-top leading-relaxed">
                            {row.correctiveAction}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
