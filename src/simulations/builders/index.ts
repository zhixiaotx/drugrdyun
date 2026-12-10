import type { LabMaterialKit } from '../threeHelpers';
import type { BuiltSimulationScene, SimulationId } from '../types';
import {
  buildDissolutionApparatus,
  buildHPLCSystem,
  buildUVVisSpectrophotometer,
} from './analyticalBuilders';
import { buildCentrifuge, buildMagneticStirrer } from './generalLabBuilders';
import { buildManualCapsuleFilling, buildZP17TabletPress } from './manufacturingBuilders';

export function buildSimulationScene(
  id: SimulationId,
  mats: LabMaterialKit,
  isSoftwareGl: boolean
): BuiltSimulationScene {
  switch (id) {
    case 'zp17-tablet-press':
      return buildZP17TabletPress(mats, isSoftwareGl);
    case 'manual-capsule-filling':
      return buildManualCapsuleFilling(mats, isSoftwareGl);
    case 'hplc-lab':
      return buildHPLCSystem(mats, isSoftwareGl);
    case 'dissolution-apparatus':
      return buildDissolutionApparatus(mats, isSoftwareGl);
    case 'uv-vis-spectrophotometer':
      return buildUVVisSpectrophotometer(mats, isSoftwareGl);
    case 'magnetic-stirrer':
      return buildMagneticStirrer(mats, isSoftwareGl);
    case 'centrifuge':
      return buildCentrifuge(mats, isSoftwareGl);
  }
}
