import * as THREE from 'three';
import { registerPart, type LabMaterialKit } from '../threeHelpers';
import type { BuiltSimulationScene } from '../types';

const _m4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3(1, 1, 1);

/**
 * 6. 恒温数显磁力搅拌器 (Heated Magnetic Stirrer)
 */
export function buildMagneticStirrer(
  mats: LabMaterialKit,
  isSoftwareGl: boolean
): BuiltSimulationScene {
  const root = new THREE.Group();
  const partsMap: Record<string, THREE.Object3D[]> = {};
  const pickables: THREE.Object3D[] = [];
  const matCache = new Map<string, THREE.Material>();

  // --- Sloped Housing & Control Knobs ---
  const housingGroup = new THREE.Group();
  const bodyLower = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.36, 1.85), mats.navyHousing);
  bodyLower.position.set(0, 0.18, 0);
  housingGroup.add(bodyLower);

  const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(1.73, 0.24, 0.42), mats.darkPolymer);
  frontSlope.position.set(0, 0.18, 0.96);
  frontSlope.rotation.x = 0.48;
  housingGroup.add(frontSlope);

  const rpmKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.09, 20), mats.chrome);
  rpmKnob.rotation.x = Math.PI / 2 + 0.48;
  rpmKnob.position.set(-0.42, 0.24, 1.07);
  housingGroup.add(rpmKnob);

  const tempKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.09, 20), mats.chrome);
  tempKnob.rotation.x = Math.PI / 2 + 0.48;
  tempKnob.position.set(0.42, 0.24, 1.07);
  housingGroup.add(tempKnob);

  root.add(housingGroup);
  registerPart(housingGroup, 'housing', partsMap, pickables, isSoftwareGl, matCache);

  // --- Internal Rotating Drive Magnet (visible via exploded lift) ---
  const driveGroup = new THREE.Group();
  const motorCore = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.16, 24), mats.stainlessDark);
  motorCore.position.set(0, 0.24, -0.05);
  driveGroup.add(motorCore);

  const barMagnet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.12), mats.brass);
  barMagnet.position.set(0, 0.36, -0.05);
  driveGroup.add(barMagnet);
  root.add(driveGroup);
  registerPart(driveGroup, 'driveMagnet', partsMap, pickables, isSoftwareGl, matCache);

  // --- White Ceramic Heating Top Plate ---
  const hotplateGroup = new THREE.Group();
  const ceramicDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.07, 40), mats.whiteEnamel);
  ceramicDisc.position.set(0, 0.44, -0.05);
  hotplateGroup.add(ceramicDisc);

  // Emissive thermal ring responding to temperature slider
  const heatGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.25,
    roughness: 0.4,
    transparent: true,
    opacity: 0.55,
  });
  const heatRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.62, 36), heatGlowMat);
  heatRing.rotation.x = -Math.PI / 2;
  heatRing.position.set(0, 0.478, -0.05);
  hotplateGroup.add(heatRing);

  root.add(hotplateGroup);
  registerPart(hotplateGroup, 'hotplate', partsMap, pickables, isSoftwareGl, matCache);

  // --- Borosilicate Beaker + PTFE Stir Bar ---
  const beakerGroup = new THREE.Group();
  const beakerProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.52, 0.0),
    new THREE.Vector2(0.55, 0.04),
    new THREE.Vector2(0.55, 1.32),
    new THREE.Vector2(0.59, 1.38),
    new THREE.Vector2(0.56, 1.38),
    new THREE.Vector2(0.52, 1.31),
    new THREE.Vector2(0.52, 0.04),
    new THREE.Vector2(0.0, 0.03),
  ];
  const beakerMesh = new THREE.Mesh(new THREE.LatheGeometry(beakerProfile, 40), mats.clearGlass);
  beakerMesh.position.set(0, 0.48, -0.05);
  beakerMesh.renderOrder = 5;
  beakerGroup.add(beakerMesh);

  // PTFE capsule stir bar
  const stirBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.24, 6, 14), mats.ptfeWhite);
  stirBar.rotation.z = Math.PI / 2;
  stirBar.position.set(0, 0.565, -0.05);
  beakerGroup.add(stirBar);

  root.add(beakerGroup);
  registerPart(beakerGroup, 'beaker', partsMap, pickables, isSoftwareGl, matCache);

  // --- Liquid Body + Dynamic Vortex Funnel + Rising Micro-Bubbles ---
  const vortexGroup = new THREE.Group();
  const liqCylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 1.0, 36), mats.waterLiquid);
  liqCylinder.position.set(0, 0.52, -0.05);
  liqCylinder.renderOrder = 3;
  vortexGroup.add(liqCylinder);

  // Funnel depression surface mesh at top of liquid
  const vortexCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.49, 0.34, 32, 1, true),
    mats.waterLiquid
  );
  vortexCone.rotation.x = Math.PI;
  vortexCone.position.set(0, 1.35, -0.05);
  vortexCone.renderOrder = 4;
  vortexGroup.add(vortexCone);

  // Swirling bubbles
  const BUBBLE_COUNT = 28;
  const bubbleGeo = new THREE.SphereGeometry(0.018, 8, 8);
  const bubbleMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });
  const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, BUBBLE_COUNT);
  vortexGroup.add(bubbles);

  root.add(vortexGroup);
  registerPart(vortexGroup, 'vortex', partsMap, pickables, isSoftwareGl, matCache);

  let spinAngle = 0;
  let dampedExplode = 0;

  return {
    root,
    partsMap,
    pickables,
    update: (ctx) => {
      const rpm = ctx.params.rpm ?? 650;
      const tempC = ctx.params.tempC ?? 60;
      const liquidPct = ctx.params.liquidPct ?? 70;

      dampedExplode = THREE.MathUtils.damp(dampedExplode, ctx.explodeAmount, 5, ctx.delta);
      hotplateGroup.position.y = dampedExplode * 0.35;
      beakerGroup.position.y = dampedExplode * 0.72;
      vortexGroup.position.y = dampedExplode * 0.72;

      // Update thermal glow ring proportional to temperature
      const heatNorm = THREE.MathUtils.clamp((tempC - 25) / 95, 0, 1);
      const glowTarget = hotplateGroup.children[1] as THREE.Mesh;
      const glowMat = glowTarget.material as THREE.MeshStandardMaterial;
      glowMat.emissiveIntensity = heatNorm * 1.4;
      glowMat.opacity = 0.08 + heatNorm * 0.7;

      // Dial rotations respond to sliders
      rpmKnob.rotation.y = (rpm / 1500) * Math.PI * 1.5;
      tempKnob.rotation.y = heatNorm * Math.PI * 1.5;

      // Spin drive magnet + stir bar synchronously
      if (ctx.playing) {
        const angularVel = (rpm / 100) * 1.85;
        spinAngle += angularVel * ctx.delta;
      }
      barMagnet.rotation.y = spinAngle;
      stirBar.rotation.y = spinAngle;

      // Update liquid column & vortex depth
      const liqH = THREE.MathUtils.clamp(liquidPct / 100, 0.3, 0.95) * 1.18;
      liqCylinder.scale.set(1, liqH, 1);
      liqCylinder.position.y = 0.52 + liqH * 0.5;

      const vortexScaleY = THREE.MathUtils.clamp((rpm - 100) / 1400, 0.05, 1.0) * 1.3;
      vortexCone.scale.set(1, vortexScaleY, 1);
      vortexCone.position.y = 0.52 + liqH - vortexScaleY * 0.16;

      // Orbit micro-bubbles inside liquid
      for (let i = 0; i < BUBBLE_COUNT; i++) {
        const seed = i * 1.618;
        const r = 0.08 + ((i * 37) % 34) * 0.011;
        const ang = spinAngle * (1.2 - r) + seed * 3.1;
        const rise = ((ctx.elapsed * (0.25 + heatNorm * 0.5) + i * 0.13) % 1) * liqH;
        _pos.set(Math.cos(ang) * r, 0.56 + rise, -0.05 + Math.sin(ang) * r);
        _m4.compose(_pos, _quat.identity(), _scale.set(1, 1, 1));
        bubbles.setMatrixAt(i, _m4);
      }
      bubbles.instanceMatrix.needsUpdate = true;
    },
  };
}

/**
 * 7. 实验室高速离心机 (Benchtop High-Speed Centrifuge)
 */
export function buildCentrifuge(
  mats: LabMaterialKit,
  isSoftwareGl: boolean
): BuiltSimulationScene {
  const root = new THREE.Group();
  const partsMap: Record<string, THREE.Object3D[]> = {};
  const pickables: THREE.Object3D[] = [];
  const matCache = new Map<string, THREE.Material>();

  const TUBE_COUNT = 8;
  const ROTOR_R = 0.44;

  // --- Main Benchtop Body & Stainless Chamber ---
  const housingGroup = new THREE.Group();
  const baseBody = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.92, 2.05), mats.whiteEnamel);
  baseBody.position.set(0, 0.46, 0);
  housingGroup.add(baseBody);

  const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 0.25), mats.navyHousing);
  frontPanel.position.set(0, 0.24, 1.02);
  frontPanel.rotation.x = 0.38;
  housingGroup.add(frontPanel);

  // Inner safety stainless bowl rim
  const bowlProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.76, 0.0),
    new THREE.Vector2(0.84, 0.42),
    new THREE.Vector2(0.92, 0.42),
    new THREE.Vector2(0.92, 0.46),
    new THREE.Vector2(0.79, 0.46),
    new THREE.Vector2(0.72, 0.05),
    new THREE.Vector2(0.0, 0.05),
  ];
  const innerBowl = new THREE.Mesh(new THREE.LatheGeometry(bowlProfile, 36), mats.stainless);
  innerBowl.position.set(0, 0.55, -0.05);
  housingGroup.add(innerBowl);

  root.add(housingGroup);
  registerPart(housingGroup, 'housing', partsMap, pickables, isSoftwareGl, matCache);

  // --- Hinged Safety Lid (Pivots around back edge z = -0.95) ---
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.96, -0.95);

  const lidFrame = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.1, 1.92), mats.whiteEnamel);
  lidFrame.position.set(0, 0.05, 0.95);
  lidGroup.add(lidFrame);

  const lidViewport = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.65, 0.12, 32), mats.acrylicGuard);
  lidViewport.position.set(0, 0.06, 0.9);
  lidViewport.renderOrder = 5;
  lidGroup.add(lidViewport);

  const lidLatch = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.12), mats.accentBlue);
  lidLatch.position.set(0, 0.05, 1.88);
  lidGroup.add(lidLatch);

  root.add(lidGroup);
  registerPart(lidGroup, 'lid', partsMap, pickables, isSoftwareGl, matCache);

  // --- 8-Place 45° Fixed-Angle Rotor ---
  const rotorGroup = new THREE.Group();
  rotorGroup.position.set(0, 0.72, -0.05);

  const rotorSpindle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.35, 20), mats.chrome);
  rotorSpindle.position.y = 0.08;
  rotorGroup.add(rotorSpindle);

  const rotorCone = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.66, 0.34, 32), mats.darkPolymer);
  rotorCone.position.y = 0.08;
  rotorGroup.add(rotorCone);

  const rotorCapNut = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 20), mats.accentBlue);
  rotorCapNut.position.y = 0.28;
  rotorGroup.add(rotorCapNut);

  root.add(rotorGroup);
  registerPart(rotorGroup, 'rotor', partsMap, pickables, isSoftwareGl, matCache);

  // --- 8 Centrifuge Tubes with Dynamic Pellet + Supernatant Layers ---
  const tubesGroup = new THREE.Group();
  tubesGroup.position.set(0, 0.72, -0.05);

  const tubeWallGeo = new THREE.CylinderGeometry(0.062, 0.042, 0.42, 16);
  const tubeCapGeo = new THREE.CylinderGeometry(0.066, 0.066, 0.045, 16);
  const supMat = new THREE.MeshPhysicalMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    roughness: 0.15,
  });
  const pelletMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    roughness: 0.65,
  });

  const supGeo = new THREE.CylinderGeometry(0.05, 0.042, 0.26, 12);
  const pelGeo = new THREE.CylinderGeometry(0.042, 0.025, 0.09, 12);

  const tubeWalls = new THREE.InstancedMesh(tubeWallGeo, mats.clearGlass, TUBE_COUNT);
  const tubeCaps = new THREE.InstancedMesh(tubeCapGeo, mats.accentBlue, TUBE_COUNT);
  const supernatants = new THREE.InstancedMesh(supGeo, supMat, TUBE_COUNT);
  const pellets = new THREE.InstancedMesh(pelGeo, pelletMat, TUBE_COUNT);

  tubeWalls.renderOrder = 4;
  supernatants.renderOrder = 3;

  tubesGroup.add(tubeWalls, tubeCaps, supernatants, pellets);
  root.add(tubesGroup);
  registerPart(tubesGroup, 'tubes', partsMap, pickables, isSoftwareGl, matCache);

  let rotorAngle = 0;
  let dampedExplode = 0;
  let dampedLidAngle = 0;
  const _tiltQuat = new THREE.Quaternion();
  const _spinQuat = new THREE.Quaternion();
  const _yAxis = new THREE.Vector3(0, 1, 0);
  const _zAxis = new THREE.Vector3(0, 0, 1);

  return {
    root,
    partsMap,
    pickables,
    update: (ctx) => {
      const lidOpen = Math.round(ctx.params.lidOpen ?? 0) === 1;
      const rpm = lidOpen ? 0 : ctx.params.rpm ?? 4500;

      dampedExplode = THREE.MathUtils.damp(dampedExplode, ctx.explodeAmount, 5, ctx.delta);
      const targetLidAngle = lidOpen ? -1.18 : 0;
      dampedLidAngle = THREE.MathUtils.damp(dampedLidAngle, targetLidAngle, 6, ctx.delta);

      lidGroup.rotation.x = dampedLidAngle;
      lidGroup.position.y = 0.96 + dampedExplode * 0.85;
      rotorGroup.position.y = 0.72 + dampedExplode * 0.35;
      tubesGroup.position.y = 0.72 + dampedExplode * 0.55;

      if (ctx.playing && !lidOpen) {
        const angularVel = (rpm / 500) * 1.6;
        rotorAngle += angularVel * ctx.delta;
      }

      rotorGroup.rotation.y = rotorAngle;
      tubesGroup.rotation.y = rotorAngle;

      // Dynamic sedimentation progress (0 -> turbid mixed; 1 -> packed red pellet + clear supernatant)
      const sepFactor = lidOpen ? 0.15 : THREE.MathUtils.clamp((ctx.simProgress % 1) * 1.4, 0.1, 1.0);
      supMat.opacity = 0.78 - sepFactor * 0.42;

      for (let i = 0; i < TUBE_COUNT; i++) {
        const ang = (i / TUBE_COUNT) * Math.PI * 2;
        _spinQuat.setFromAxisAngle(_yAxis, -ang);
        _tiltQuat.setFromAxisAngle(_zAxis, -0.58); // angled outward at ~33 deg
        _quat.multiplyQuaternions(_spinQuat, _tiltQuat);

        const rx = Math.cos(ang) * ROTOR_R;
        const rz = Math.sin(ang) * ROTOR_R;

        // Tube wall & cap
        _pos.set(rx, 0.14, rz);
        _m4.compose(_pos, _quat, _scale.set(1, 1, 1));
        tubeWalls.setMatrixAt(i, _m4);

        const capOff = new THREE.Vector3(0, 0.22, 0).applyQuaternion(_quat);
        _pos.set(rx + capOff.x, 0.14 + capOff.y, rz + capOff.z);
        _m4.compose(_pos, _quat, _scale.set(1, 1, 1));
        tubeCaps.setMatrixAt(i, _m4);

        // Supernatant layer
        const supOff = new THREE.Vector3(0, 0.02, 0).applyQuaternion(_quat);
        _pos.set(rx + supOff.x, 0.14 + supOff.y, rz + supOff.z);
        _m4.compose(_pos, _quat, _scale.set(1, 1, 1));
        supernatants.setMatrixAt(i, _m4);

        // Dense bottom pellet scales up/sharpens as separation completes
        const pelOff = new THREE.Vector3(0, -0.15, 0).applyQuaternion(_quat);
        _pos.set(rx + pelOff.x, 0.14 + pelOff.y, rz + pelOff.z);
        _scale.set(0.6 + sepFactor * 0.4, 0.4 + sepFactor * 0.75, 0.6 + sepFactor * 0.4);
        _m4.compose(_pos, _quat, _scale);
        pellets.setMatrixAt(i, _m4);
      }

      tubeWalls.instanceMatrix.needsUpdate = true;
      tubeCaps.instanceMatrix.needsUpdate = true;
      supernatants.instanceMatrix.needsUpdate = true;
      pellets.instanceMatrix.needsUpdate = true;
    },
  };
}
