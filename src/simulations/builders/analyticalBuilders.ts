import * as THREE from 'three';
import { registerPart, wavelengthToColor, type LabMaterialKit } from '../threeHelpers';
import type { BuiltSimulationScene } from '../types';

const _m4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3(1, 1, 1);
const _beamColor = new THREE.Color();

/**
 * 3. 高效液相色谱虚拟实验室 (HPLC Analytical System)
 */
export function buildHPLCSystem(
  mats: LabMaterialKit,
  isSoftwareGl: boolean
): BuiltSimulationScene {
  const root = new THREE.Group();
  const partsMap: Record<string, THREE.Object3D[]> = {};
  const pickables: THREE.Object3D[] = [];
  const matCache = new Map<string, THREE.Material>();

  // --- UV Detector Module (Bottom Tier) ---
  const detectorGroup = new THREE.Group();
  const detChassis = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.42, 1.32), mats.whiteEnamel);
  detChassis.position.set(-0.22, 0.22, 0);
  detectorGroup.add(detChassis);

  const detFace = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.34, 0.04), mats.navyHousing);
  detFace.position.set(-0.22, 0.22, 0.67);
  detectorGroup.add(detFace);

  const uvFlowCell = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.24, 16), mats.clearGlass);
  uvFlowCell.rotation.z = Math.PI / 2;
  uvFlowCell.position.set(0.28, 0.22, 0.7);
  detectorGroup.add(uvFlowCell);

  const uvLampGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.4 })
  );
  uvLampGlow.position.set(0.28, 0.22, 0.7);
  detectorGroup.add(uvLampGlow);

  root.add(detectorGroup);
  registerPart(detectorGroup, 'detector', partsMap, pickables, isSoftwareGl, matCache);

  // --- Autosampler Module (Second Tier) ---
  const samplerGroup = new THREE.Group();
  const sampChassis = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.56, 1.32), mats.whiteEnamel);
  sampChassis.position.set(-0.22, 0.73, 0);
  samplerGroup.add(sampChassis);

  const sampWindow = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.38, 0.04), mats.acrylicGuard);
  sampWindow.position.set(-0.22, 0.73, 0.67);
  sampWindow.renderOrder = 4;
  samplerGroup.add(sampWindow);

  // Vial carousel inside autosampler
  const carousel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 24), mats.stainlessDark);
  carousel.position.set(-0.22, 0.56, 0.32);
  samplerGroup.add(carousel);

  const vialGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.14, 12);
  const vialCount = 8;
  const vials = new THREE.InstancedMesh(vialGeo, mats.amberGlass, vialCount);
  for (let i = 0; i < vialCount; i++) {
    const a = (i / vialCount) * Math.PI * 2;
    _pos.set(-0.22 + Math.cos(a) * 0.22, 0.65, 0.32 + Math.sin(a) * 0.22);
    _m4.compose(_pos, _quat.identity(), _scale.set(1, 1, 1));
    vials.setMatrixAt(i, _m4);
  }
  vials.instanceMatrix.needsUpdate = true;
  samplerGroup.add(vials);

  // Moving robotic injection needle
  const syringeArm = new THREE.Group();
  syringeArm.position.set(-0.22, 0.88, 0.54);
  const armBar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.045, 0.06), mats.accentBlue);
  const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 8), mats.chrome);
  needle.position.set(0.14, -0.09, -0.02);
  syringeArm.add(armBar, needle);
  samplerGroup.add(syringeArm);

  root.add(samplerGroup);
  registerPart(samplerGroup, 'autosampler', partsMap, pickables, isSoftwareGl, matCache);

  // --- Binary Pump & Degasser Module (Third Tier) ---
  const pumpGroup = new THREE.Group();
  const pumpChassis = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.48, 1.32), mats.whiteEnamel);
  pumpChassis.position.set(-0.22, 1.28, 0);
  pumpGroup.add(pumpChassis);

  const pumpFace = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.36, 0.04), mats.darkPolymer);
  pumpFace.position.set(-0.22, 1.28, 0.67);
  pumpGroup.add(pumpFace);

  // Dual reciprocating pump pistons visible on front face
  const pistonA = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 14), mats.chrome);
  pistonA.rotation.z = Math.PI / 2;
  pistonA.position.set(-0.52, 1.28, 0.7);
  const pistonB = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 14), mats.brass);
  pistonB.rotation.z = Math.PI / 2;
  pistonB.position.set(-0.22, 1.28, 0.7);
  pumpGroup.add(pistonA, pistonB);

  root.add(pumpGroup);
  registerPart(pumpGroup, 'pump', partsMap, pickables, isSoftwareGl, matCache);

  // --- Solvent Reservoir Bottles A & B (Top Tray) ---
  const reservoirGroup = new THREE.Group();
  const bottleTray = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 1.35), mats.navyHousing);
  bottleTray.position.set(-0.22, 1.56, 0);
  reservoirGroup.add(bottleTray);

  const bottleGeo = new THREE.CylinderGeometry(0.22, 0.24, 0.54, 24);
  const bottleA = new THREE.Mesh(bottleGeo, mats.clearGlass);
  bottleA.position.set(-0.56, 1.88, 0.05);
  bottleA.renderOrder = 4;
  const bottleB = new THREE.Mesh(bottleGeo, mats.clearGlass);
  bottleB.position.set(0.05, 1.88, 0.05);
  bottleB.renderOrder = 4;

  // Aqueous A (pale cyan) & Organic B (amber tint) fills
  const liqAMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const liqBMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  const liqA = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.21, 0.38, 20), liqAMat);
  liqA.position.set(-0.56, 1.81, 0.05);
  const liqB = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.21, 0.36, 20), liqBMat);
  liqB.position.set(0.05, 1.8, 0.05);

  // Blue GL45 caps + PTFE feed tubes
  const capGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.07, 16);
  const capA = new THREE.Mesh(capGeo, mats.accentBlue);
  capA.position.set(-0.56, 2.18, 0.05);
  const capB = new THREE.Mesh(capGeo, mats.accentBlue);
  capB.position.set(0.05, 2.18, 0.05);

  const tubeCurveA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.56, 2.21, 0.05),
    new THREE.Vector3(-0.56, 2.38, 0.25),
    new THREE.Vector3(-0.52, 1.48, 0.65),
  ]);
  const tubeA = new THREE.Mesh(new THREE.TubeGeometry(tubeCurveA, 20, 0.014, 8, false), mats.ptfeWhite);

  const tubeCurveB = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.05, 2.21, 0.05),
    new THREE.Vector3(0.05, 2.36, 0.28),
    new THREE.Vector3(-0.22, 1.48, 0.65),
  ]);
  const tubeB = new THREE.Mesh(new THREE.TubeGeometry(tubeCurveB, 20, 0.014, 8, false), mats.ptfeWhite);

  reservoirGroup.add(bottleA, bottleB, liqA, liqB, capA, capB, tubeA, tubeB);
  root.add(reservoirGroup);
  registerPart(reservoirGroup, 'reservoir', partsMap, pickables, isSoftwareGl, matCache);

  // --- Side Thermostatted Column Oven + Visible C18 Separating Bands ---
  const columnGroup = new THREE.Group();
  const ovenBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.45, 0.92), mats.stainless);
  ovenBox.position.set(0.95, 0.74, 0);
  columnGroup.add(ovenBox);

  const ovenDoor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.32, 0.04), mats.acrylicGuard);
  ovenDoor.position.set(0.95, 0.74, 0.48);
  ovenDoor.renderOrder = 5;
  columnGroup.add(ovenDoor);

  // Translucent silica C18 cutaway column body with stainless end fittings
  const colEndTop = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.1, 16), mats.chrome);
  colEndTop.position.set(0.95, 1.24, 0.22);
  const colEndBot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.1, 16), mats.chrome);
  colEndBot.position.set(0.95, 0.24, 0.22);
  const colBody = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.92, 20), mats.clearGlass);
  colBody.position.set(0.95, 0.74, 0.22);
  colBody.renderOrder = 4;

  // 3 separating analyte bands traveling down the C18 column (top -> bottom)
  const bandGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.06, 18);
  const bandImpA = new THREE.Mesh(
    bandGeo,
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 })
  );
  const bandApi = new THREE.Mesh(
    bandGeo,
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.0 })
  );
  const bandImpB = new THREE.Mesh(
    bandGeo,
    new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.9 })
  );
  bandImpA.position.set(0.95, 1.15, 0.22);
  bandApi.position.set(0.95, 1.15, 0.22);
  bandImpB.position.set(0.95, 1.15, 0.22);

  // Stainless PEEK tubing from autosampler -> column top -> UV detector
  const colFeedCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.52, 0.8, 0.35),
    new THREE.Vector3(0.75, 1.22, 0.35),
    new THREE.Vector3(0.95, 1.28, 0.22),
  ]);
  const colFeedTube = new THREE.Mesh(new THREE.TubeGeometry(colFeedCurve, 16, 0.012, 8, false), mats.brass);
  const colOutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.95, 0.2, 0.22),
    new THREE.Vector3(0.72, 0.2, 0.45),
    new THREE.Vector3(0.32, 0.22, 0.68),
  ]);
  const colOutTube = new THREE.Mesh(new THREE.TubeGeometry(colOutCurve, 16, 0.012, 8, false), mats.brass);

  columnGroup.add(colEndTop, colEndBot, colBody, bandImpA, bandApi, bandImpB, colFeedTube, colOutTube);
  root.add(columnGroup);
  registerPart(columnGroup, 'column', partsMap, pickables, isSoftwareGl, matCache);

  let elutePhase = 0;
  let dampedExplode = 0;

  return {
    root,
    partsMap,
    pickables,
    update: (ctx) => {
      const flow = ctx.params.flowRate ?? 1.0;
      const orgPct = ctx.params.organicPct ?? 55;
      const tempC = ctx.params.columnTemp ?? 35;

      dampedExplode = THREE.MathUtils.damp(dampedExplode, ctx.explodeAmount, 5, ctx.delta);
      reservoirGroup.position.y = dampedExplode * 0.52;
      pumpGroup.position.y = dampedExplode * 0.28;
      samplerGroup.position.y = dampedExplode * 0.1;
      columnGroup.position.x = dampedExplode * 0.48;

      if (ctx.playing) {
        elutePhase += ctx.delta * flow * 0.22;
      }

      // Reciprocating dual pump pistons
      const pumpWave = Math.sin(ctx.elapsed * flow * 6.0);
      pistonA.position.x = -0.52 + pumpWave * 0.04;
      pistonB.position.x = -0.22 - pumpWave * 0.04;

      // Autosampler needle gentle injection cycle
      const cyc = (elutePhase * 2) % 1;
      syringeArm.position.y = 0.88 - (cyc < 0.2 ? Math.sin(cyc * 5 * Math.PI) * 0.14 : 0);

      // Bands separate downwards along the 0.86m C18 bed:
      // Higher organic B% speeds up hydrophobic peaks; lower B% spreads bands further apart
      const speedScale = (0.55 + (orgPct / 100) * 0.9) * (1 + (tempC - 25) * 0.008);
      const t = (elutePhase * speedScale) % 1;

      const yTop = 1.16;
      const travel = 0.88;
      const p1 = THREE.MathUtils.clamp(t * 1.45, 0, 1); // polar impurity elutes fastest
      const p2 = THREE.MathUtils.clamp(t * 1.12 - 0.04, 0, 1); // API
      const p3 = THREE.MathUtils.clamp(t * 0.85 - 0.07, 0, 1); // strongly retained impurity

      bandImpA.position.y = yTop - p1 * travel;
      bandApi.position.y = yTop - p2 * travel;
      bandImpB.position.y = yTop - p3 * travel;
    },
  };
}

/**
 * 4. 药物溶出度试验仪 (USP I/II Dissolution Apparatus)
 */
export function buildDissolutionApparatus(
  mats: LabMaterialKit,
  isSoftwareGl: boolean
): BuiltSimulationScene {
  const root = new THREE.Group();
  const partsMap: Record<string, THREE.Object3D[]> = {};
  const pickables: THREE.Object3D[] = [];
  const matCache = new Map<string, THREE.Material>();

  // --- Heated Water Bath Tank & Circulator ---
  const bathGroup = new THREE.Group();
  const bathBase = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.22, 1.55), mats.navyHousing);
  bathBase.position.set(0, 0.11, 0);
  bathGroup.add(bathBase);

  const tankWall = new THREE.Mesh(new THREE.BoxGeometry(2.22, 1.12, 1.42), mats.acrylicGuard);
  tankWall.position.set(0, 0.78, 0);
  tankWall.renderOrder = 4;
  bathGroup.add(tankWall);

  const bathWaterMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    roughness: 0.1,
  });
  const bathWater = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.94, 1.34), bathWaterMat);
  bathWater.position.set(0, 0.69, 0);
  bathWater.renderOrder = 2;
  bathGroup.add(bathWater);

  // Immersion heater unit on left side
  const heaterUnit = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.35, 0.42), mats.stainlessDark);
  heaterUnit.position.set(-0.88, 0.92, -0.35);
  bathGroup.add(heaterUnit);

  root.add(bathGroup);
  registerPart(bathGroup, 'waterbath', partsMap, pickables, isSoftwareGl, matCache);

  // --- 1000mL Hemispherical-Bottom Borosilicate Dissolution Vessel ---
  const vesselGroup = new THREE.Group();
  const vesselProfile: THREE.Vector2[] = [];
  const R = 0.46;
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * (Math.PI / 2);
    vesselProfile.push(new THREE.Vector2(Math.sin(a) * R, (1 - Math.cos(a)) * R));
  }
  vesselProfile.push(new THREE.Vector2(R, 1.28));
  vesselProfile.push(new THREE.Vector2(R + 0.04, 1.32));

  const vesselGlass = new THREE.Mesh(new THREE.LatheGeometry(vesselProfile, 36), mats.clearGlass);
  vesselGlass.position.set(0.15, 0.36, 0.05);
  vesselGlass.renderOrder = 5;
  vesselGroup.add(vesselGlass);

  // Vessel rim & anti-evaporation cover
  const vesselRim = new THREE.Mesh(new THREE.TorusGeometry(R + 0.02, 0.025, 10, 36), mats.whiteEnamel);
  vesselRim.rotation.x = Math.PI / 2;
  vesselRim.position.set(0.15, 1.68, 0.05);
  vesselGroup.add(vesselRim);

  // 900mL Dissolution Medium Cylinder + Bowl
  const mediaProfile: THREE.Vector2[] = [];
  const Rm = 0.43;
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    mediaProfile.push(new THREE.Vector2(Math.sin(a) * Rm, (1 - Math.cos(a)) * Rm));
  }
  mediaProfile.push(new THREE.Vector2(Rm, 0.98));
  mediaProfile.push(new THREE.Vector2(0, 0.98));
  const mediaMesh = new THREE.Mesh(new THREE.LatheGeometry(mediaProfile, 32), mats.waterLiquid);
  mediaMesh.position.set(0.15, 0.39, 0.05);
  mediaMesh.renderOrder = 3;
  vesselGroup.add(mediaMesh);

  root.add(vesselGroup);
  registerPart(vesselGroup, 'vessel', partsMap, pickables, isSoftwareGl, matCache);

  // --- Motorized Head & Support Column ---
  const motorGroup = new THREE.Group();
  const columnPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.35, 20), mats.stainless);
  columnPost.position.set(-0.98, 1.3, 0.35);
  motorGroup.add(columnPost);

  const headHousing = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.32, 0.72), mats.navyHousing);
  headHousing.position.set(-0.22, 2.34, 0.14);
  motorGroup.add(headHousing);

  const chuckCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 20), mats.chrome);
  chuckCollar.position.set(0.15, 2.12, 0.05);
  motorGroup.add(chuckCollar);

  root.add(motorGroup);
  registerPart(motorGroup, 'motorHead', partsMap, pickables, isSoftwareGl, matCache);

  // --- Interchangeable Paddle (USP II) / Basket (USP I) Assembly + Dispersing Tablet Plume ---
  const impellerGroup = new THREE.Group();
  impellerGroup.position.set(0.15, 0.62, 0.05);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.56, 14), mats.chrome);
  shaft.position.y = 0.78;
  impellerGroup.add(shaft);

  // Paddle blade (USP II)
  const paddleSub = new THREE.Group();
  const paddleBlade = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.024), mats.chrome);
  paddleBlade.position.y = 0.04;
  paddleSub.add(paddleBlade);
  impellerGroup.add(paddleSub);

  // Cylindrical mesh basket (USP I)
  const basketSub = new THREE.Group();
  const basketRingTop = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.03, 18), mats.chrome);
  basketRingTop.position.y = 0.18;
  const basketMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.078, 0.078, 0.22, 16, 4, true),
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.7,
      roughness: 0.35,
      wireframe: true,
    })
  );
  basketMesh.position.y = 0.07;
  basketSub.add(basketRingTop, basketMesh);
  basketSub.visible = false;
  impellerGroup.add(basketSub);

  // Sinking Tablet + Swirling API tracer particles inside vessel
  const tabletMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.03, 18), mats.powderWhite);
  tabletMesh.position.y = -0.15;
  impellerGroup.add(tabletMesh);

  const PLUME_COUNT = 45;
  const plumeGeo = new THREE.SphereGeometry(0.016, 8, 8);
  const plumeMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xeab308,
    emissiveIntensity: 0.45,
  });
  const plumeInst = new THREE.InstancedMesh(plumeGeo, plumeMat, PLUME_COUNT);
  impellerGroup.add(plumeInst);

  root.add(impellerGroup);
  registerPart(impellerGroup, 'impeller', partsMap, pickables, isSoftwareGl, matCache);

  // --- Stainless Sampling Cannula ---
  const cannulaGroup = new THREE.Group();
  const canTube = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.05, 10), mats.brass);
  canTube.position.set(0.38, 1.48, 0.16);
  const canFilterTip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.06, 12), mats.ptfeWhite);
  canFilterTip.position.set(0.38, 0.94, 0.16);
  cannulaGroup.add(canTube, canFilterTip);
  root.add(cannulaGroup);
  registerPart(cannulaGroup, 'cannula', partsMap, pickables, isSoftwareGl, matCache);

  let shaftAngle = 0;
  let dampedExplode = 0;

  return {
    root,
    partsMap,
    pickables,
    update: (ctx) => {
      const rpm = ctx.params.rpm ?? 50;
      const tempC = ctx.params.tempC ?? 37.0;
      const isBasket = Math.round(ctx.params.apparatusMode ?? 0) === 1;

      paddleSub.visible = !isBasket;
      basketSub.visible = isBasket;

      dampedExplode = THREE.MathUtils.damp(dampedExplode, ctx.explodeAmount, 5, ctx.delta);
      motorGroup.position.y = dampedExplode * 0.65;
      impellerGroup.position.y = 0.62 + dampedExplode * 0.5;
      cannulaGroup.position.y = dampedExplode * 0.55;

      // Water bath tint slightly warmer near 40 C
      const warmT = THREE.MathUtils.clamp((tempC - 32) / 8, 0, 1);
      bathWaterMat.color.setRGB(0.06 + warmT * 0.1, 0.62, 0.92 - warmT * 0.18);

      if (ctx.playing) {
        shaftAngle += (rpm / 50) * 3.2 * ctx.delta;
      }
      paddleSub.rotation.y = shaftAngle;
      basketSub.rotation.y = shaftAngle;
      shaft.rotation.y = shaftAngle;

      // Tablet disintegration shrinks slightly over progress cycle
      const prog = ctx.simProgress % 1;
      const tabScale = THREE.MathUtils.clamp(1.0 - prog * 0.65, 0.35, 1.0);
      tabletMesh.scale.set(tabScale, tabScale, tabScale);
      tabletMesh.position.y = isBasket ? 0.04 : -0.17;

      // Swirling API dispersion particles rising from tablet
      for (let i = 0; i < PLUME_COUNT; i++) {
        const life = (ctx.elapsed * (0.18 + (rpm / 150) * 0.35) + i / PLUME_COUNT) % 1;
        const spiralAng = shaftAngle * 0.8 + i * 1.1 + life * 6.0;
        const rad = 0.04 + life * 0.34;
        const py = (isBasket ? 0.0 : -0.16) + life * 0.72;
        _pos.set(Math.cos(spiralAng) * rad, py, Math.sin(spiralAng) * rad);
        const s = Math.sin(life * Math.PI) * 1.1;
        _m4.compose(_pos, _quat.identity(), _scale.set(s, s, s));
        plumeInst.setMatrixAt(i, _m4);
      }
      plumeInst.instanceMatrix.needsUpdate = true;
    },
  };
}

/**
 * 5. 紫外-可见分光光度计 (Dual-Beam UV–Vis Spectrophotometer)
 */
export function buildUVVisSpectrophotometer(
  mats: LabMaterialKit,
  isSoftwareGl: boolean
): BuiltSimulationScene {
  const root = new THREE.Group();
  const partsMap: Record<string, THREE.Object3D[]> = {};
  const pickables: THREE.Object3D[] = [];
  const matCache = new Map<string, THREE.Material>();

  // Base optical bench platform
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.22, 1.85), mats.navyHousing);
  basePlate.position.set(0, 0.11, 0);
  root.add(basePlate);

  // Translucent cutaway top hood (lifts up with explode slider!)
  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.68, 1.78), mats.acrylicGuard);
  hood.position.set(0, 0.56, 0);
  hood.renderOrder = 6;
  root.add(hood);

  // --- Dual Lamp Housing (Deuterium + Tungsten) ---
  const lampGroup = new THREE.Group();
  const lampBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.44, 0.48), mats.stainlessDark);
  lampBox.position.set(-1.12, 0.44, -0.48);
  lampGroup.add(lampBox);

  const d2Bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xe0e7ff, emissive: 0x818cf8, emissiveIntensity: 1.5 })
  );
  d2Bulb.position.set(-1.12, 0.46, -0.48);
  lampGroup.add(d2Bulb);

  const whiteBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.85, 12),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.78 })
  );
  whiteBeam.rotation.z = Math.PI / 2;
  whiteBeam.position.set(-0.68, 0.46, -0.48);
  lampGroup.add(whiteBeam);

  root.add(lampGroup);
  registerPart(lampGroup, 'lamp', partsMap, pickables, isSoftwareGl, matCache);

  // --- Czerny-Turner Rotating Diffraction Grating ---
  const gratingGroup = new THREE.Group();
  gratingGroup.position.set(-0.22, 0.46, -0.48);

  const gratingBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.08, 20), mats.brass);
  gratingBase.position.y = -0.2;
  gratingGroup.add(gratingBase);

  const gratingBlock = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.28), mats.chrome);
  gratingGroup.add(gratingBlock);

  // Rainbow dispersion fan rays behind grating
  const fanColors = [0x8b5cf6, 0x3b82f6, 0x10b981, 0xeab308, 0xef4444];
  fanColors.forEach((hex, idx) => {
    const ray = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.62, 8),
      new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.65 })
    );
    ray.rotation.z = Math.PI / 2;
    ray.rotation.y = -0.45 + (idx - 2) * 0.14;
    ray.position.set(0.24, 0, 0.22 + (idx - 2) * 0.07);
    gratingGroup.add(ray);
  });

  root.add(gratingGroup);
  registerPart(gratingGroup, 'grating', partsMap, pickables, isSoftwareGl, matCache);

  // --- Monochromator Slit & Beam Splitter ---
  const slitGroup = new THREE.Group();
  const slitPlate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.36), mats.darkPolymer);
  slitPlate.position.set(0.18, 0.46, 0.05);
  slitGroup.add(slitPlate);

  const beamSplitter = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.26), mats.clearGlass);
  beamSplitter.rotation.y = Math.PI / 4;
  beamSplitter.position.set(0.38, 0.46, 0.05);
  beamSplitter.renderOrder = 4;
  slitGroup.add(beamSplitter);

  // Monochromatic dynamic beams (Slit->Splitter, Sample Beam, Reference Beam)
  const monoMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.88 });
  const transSampleMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.45 });

  const slitBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 10), monoMat);
  slitBeam.rotation.z = Math.PI / 2;
  slitBeam.position.set(0.15, 0.46, 0.05);

  const refBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.82, 10), monoMat);
  refBeam.rotation.z = Math.PI / 2;
  refBeam.position.set(0.79, 0.46, -0.22);

  const samplePreBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.32, 10), monoMat);
  samplePreBeam.rotation.z = Math.PI / 2;
  samplePreBeam.position.set(0.54, 0.46, 0.28);

  const samplePostBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.52, 10), transSampleMat);
  samplePostBeam.rotation.z = Math.PI / 2;
  samplePostBeam.position.set(0.96, 0.46, 0.28);

  slitGroup.add(slitBeam, refBeam, samplePreBeam, samplePostBeam);
  root.add(slitGroup);
  registerPart(slitGroup, 'slit', partsMap, pickables, isSoftwareGl, matCache);

  // --- Sample & Reference Quartz Cuvettes ---
  const cuvettesGroup = new THREE.Group();
  const cuvetteGeo = new THREE.BoxGeometry(0.16, 0.42, 0.16);
  const cuvetteSample = new THREE.Mesh(cuvetteGeo, mats.clearGlass);
  cuvetteSample.position.set(0.72, 0.46, 0.28);
  cuvetteSample.renderOrder = 5;

  const cuvetteRef = new THREE.Mesh(cuvetteGeo, mats.clearGlass);
  cuvetteRef.position.set(0.72, 0.46, -0.22);
  cuvetteRef.renderOrder = 5;

  const sampleFillMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  const sampleLiquid = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.32, 0.13), sampleFillMat);
  sampleLiquid.position.set(0.72, 0.41, 0.28);
  sampleLiquid.renderOrder = 3;

  const refLiquid = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.32, 0.13), mats.waterLiquid);
  refLiquid.position.set(0.72, 0.41, -0.22);
  refLiquid.renderOrder = 3;

  cuvettesGroup.add(cuvetteSample, cuvetteRef, sampleLiquid, refLiquid);
  root.add(cuvettesGroup);
  registerPart(cuvettesGroup, 'cuvettes', partsMap, pickables, isSoftwareGl, matCache);

  // --- Photodiode Array Detector ---
  const detectorGroup = new THREE.Group();
  const detUnit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.85), mats.stainlessDark);
  detUnit.position.set(1.24, 0.46, 0.03);
  detectorGroup.add(detUnit);

  const sensorSample = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.04, 14),
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.9 })
  );
  sensorSample.rotation.z = Math.PI / 2;
  sensorSample.position.set(1.11, 0.46, 0.28);

  const sensorRef = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.04, 14),
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 1.2 })
  );
  sensorRef.rotation.z = Math.PI / 2;
  sensorRef.position.set(1.11, 0.46, -0.22);

  detectorGroup.add(sensorSample, sensorRef);
  root.add(detectorGroup);
  registerPart(detectorGroup, 'detector', partsMap, pickables, isSoftwareGl, matCache);

  let dampedExplode = 0;

  return {
    root,
    partsMap,
    pickables,
    update: (ctx) => {
      const wl = ctx.params.wavelengthNm ?? 490;
      const conc = ctx.params.concMgL ?? 16;
      const pathCm = ctx.params.pathLengthCm ?? 1.0;

      dampedExplode = THREE.MathUtils.damp(dampedExplode, ctx.explodeAmount, 5, ctx.delta);
      hood.position.y = 0.56 + dampedExplode * 0.95;

      // Rotate grating angle proportionally to selected wavelength
      const wlNorm = THREE.MathUtils.clamp((wl - 200) / 550, 0, 1);
      gratingGroup.rotation.y = -0.35 + wlNorm * 0.72;

      // Set beam color according to selected wavelength
      wavelengthToColor(wl, _beamColor);
      monoMat.color.copy(_beamColor);
      transSampleMat.color.copy(_beamColor);

      // Compute Beer-Lambert transmittance attenuation
      const peakVis = Math.exp(-Math.pow((wl - 490) / 58, 2));
      const peakUv = 0.85 * Math.exp(-Math.pow((wl - 265) / 36, 2));
      const abs = 0.042 * (peakVis + peakUv + 0.12) * pathCm * conc;
      const transmittance = Math.pow(10, -abs);
      transSampleMat.opacity = THREE.MathUtils.clamp(0.1 + transmittance * 0.8, 0.08, 0.92);

      // Scale sample cuvette thickness slightly along X for path length visual & opacity for conc
      const scalePath = 0.65 + (pathCm / 2.0) * 0.85;
      cuvetteSample.scale.set(scalePath, 1, 1);
      sampleLiquid.scale.set(scalePath, 1, 1);
      sampleFillMat.opacity = THREE.MathUtils.clamp(0.2 + (conc / 40) * 0.65, 0.2, 0.85);
    },
  };
}
