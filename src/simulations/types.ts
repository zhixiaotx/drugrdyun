import type * as THREE from 'three';

export type SimulationId =
  | 'zp17-tablet-press'
  | 'manual-capsule-filling'
  | 'hplc-lab'
  | 'dissolution-apparatus'
  | 'uv-vis-spectrophotometer'
  | 'magnetic-stirrer'
  | 'centrifuge';

export type SimulationCategory =
  | '固体制剂工艺'
  | '分析与质控实验'
  | '通用实验设备';

export interface SimParamDef {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  /** Optional discrete option labels mapped to integer values [0, 1, ...] */
  options?: { value: number; label: string }[];
}

export interface SimPartDef {
  key: string;
  name: string;
  role: string;
  gmpPoint: string;
  /** Camera offset relative to target when focusing this part */
  focusOffset?: [number, number, number];
  /** Target point in world space */
  focusTarget?: [number, number, number];
}

export interface SimStepDef {
  stepNumber: number;
  title: string;
  description: string;
  keyCheck: string;
  highlightPartKey?: string;
}

export interface SimTroubleshootItem {
  symptom: string;
  rootCause: string;
  correctiveAction: string;
}

export interface SimMetricItem {
  label: string;
  value: string;
  status?: 'normal' | 'warning';
}

export interface SimulationMeta {
  id: SimulationId;
  title: string;
  subtitle: string;
  category: SimulationCategory;
  standardRef: string;
  summary: string;
  defaultCameraPos: [number, number, number];
  defaultTarget: [number, number, number];
  params: SimParamDef[];
  parts: SimPartDef[];
  steps: SimStepDef[];
  gmpNotes: string[];
  troubleshooting: SimTroubleshootItem[];
  linkedCalculators: { id: string; label: string }[];
  linkedArticleIds: { id: string; label: string }[];
  computeMetrics: (params: Record<string, number>, simProgress: number, activeStepIdx: number) => SimMetricItem[];
}

export interface SimUpdateContext {
  elapsed: number;
  delta: number;
  playing: boolean;
  explodeAmount: number;
  activeStepIdx: number;
  selectedPartKey: string | null;
  params: Record<string, number>;
  simProgress: number;
}

export interface BuiltSimulationScene {
  root: THREE.Group;
  /** Map from partKey to array of meshes/groups belonging to that functional assembly */
  partsMap: Record<string, THREE.Object3D[]>;
  /** All meshes that can be raycast-picked (each carries userData.partKey) */
  pickables: THREE.Object3D[];
  /** Per-frame update hook */
  update: (ctx: SimUpdateContext) => void;
  /** Optional extra cleanup beyond geometry/material traversal */
  dispose?: () => void;
}
