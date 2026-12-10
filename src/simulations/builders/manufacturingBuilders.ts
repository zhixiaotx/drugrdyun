import * as THREE from 'three';
import { registerPart, type LabMaterialKit } from '../threeHelpers';
import type { BuiltSimulationScene } from '../types';

const _m4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3(1, 1, 1);

/**
 * 1. ZP17 旋转式压片机 (17-Station Rotary Tablet Press)
 */
export function buildZP17TabletPress(
  mats: LabMaterialKit,
  isSoftwareGl: boolean
): BuiltSimulationScene {
  const root = new THREE.Group();
  const partsMap: Record<string, THREE.Object3D[]> = {};
  const pickables: THREE.Object3D[] = [];
  const matCache = new Map<string, THREE.Material>();

  // --- Base Pedestal Cabinet ---
  const baseGroup = new THREE.Group();
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.95, 1.85), mats.stainless);
  cabinet.position.set(0, 0.48, 0);
  baseGroup.add(cabinet);

  const navyFascia = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.48, 0.08), mats.navyHousing);
  navyFascia.position.set(0, 0.54, 0.93);
  baseGroup.add(navyFascia);

  // Control buttons & handwheel on cabinet front
  for (let i = 0; i < 3; i++) {
    const btn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16),
      i === 0 ? mats.accentBlue : i === 1 ? mats.brass : mats.stainlessDark
    );
    btn.rotation.x = Math.PI / 2;
    btn.position.set(-0.5 + i * 0.2, 0.56, 0.98);
    baseGroup.add(btn);
  }
  const dialGauge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 24), mats.chrome);
  dialGauge.rotation.x = Math.PI / 2;
  dialGauge.position.set(0.45, 0.55, 0.97);
  baseGroup.add(dialGauge);

  // Mid workdeck plate
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.12, 2.0), mats.stainlessDark);
  deck.position.set(0, 1.0, 0);
  baseGroup.add(deck);
  root.add(baseGroup);

  // --- Corner Pillars & Upper Enclosure Frame ---
  const enclosureGroup = new THREE.Group();
  const pillarOffsets: [number, number][] = [
    [-1.08, -0.86],
    [1.08, -0.86],
    [-1.08, 0.86],
    [1.08, 0.86],
  ];
  const pillarGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.48, 16);
  pillarOffsets.forEach(([px, pz]) => {
    const p = new THREE.Mesh(pillarGeo, mats.chrome);
    p.position.set(px, 1.78, pz);
    enclosureGroup.add(p);
  });

  const topCrown = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.14, 1.92), mats.navyHousing);
  topCrown.position.set(0, 2.55, 0);
  enclosureGroup.add(topCrown);

  // Acrylic clear doors (left, right, front, back)
  const frontDoor = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.34, 0.04), mats.acrylicGuard);
  frontDoor.position.set(0, 1.78, 0.92);
  frontDoor.renderOrder = 4;
  enclosureGroup.add(frontDoor);

  const backDoor = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.34, 0.04), mats.acrylicGuard);
  backDoor.position.set(0, 1.78, -0.92);
  backDoor.renderOrder = 4;
  enclosureGroup.add(backDoor);

  const sideGeo = new THREE.BoxGeometry(0.04, 1.34, 1.68);
  const leftDoor = new THREE.Mesh(sideGeo, mats.acrylicGuard);
  leftDoor.position.set(-1.12, 1.78, 0);
  leftDoor.renderOrder = 4;
  enclosureGroup.add(leftDoor);

  const rightDoor = new THREE.Mesh(sideGeo, mats.acrylicGuard);
  rightDoor.position.set(1.12, 1.78, 0);
  rightDoor.renderOrder = 4;
  enclosureGroup.add(rightDoor);

  root.add(enclosureGroup);
  registerPart(enclosureGroup, 'enclosure', partsMap, pickables, isSoftwareGl, matCache);

  // --- Hopper & Force Feeder ---
  const hopperGroup = new THREE.Group();
  const hopperProfile = [
    new THREE.Vector2(0.09, 0),
    new THREE.Vector2(0.11, 0.12),
    new THREE.Vector2(0.42, 0.65),
    new THREE.Vector2(0.42, 0.98),
    new THREE.Vector2(0.39, 0.98),
    new THREE.Vector2(0.39, 0.66),
    new THREE.Vector2(0.08, 0.12),
    new THREE.Vector2(0.07, 0),
  ];
  const hopperMesh = new THREE.Mesh(new THREE.LatheGeometry(hopperProfile, 32), mats.stainless);
  hopperMesh.position.set(-0.62, 2.02, 0.28);
  hopperGroup.add(hopperMesh);

  // White powder cone inside hopper
  const powderCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.36, 0.46, 24),
    mats.powderWhite
  );
  powderCone.rotation.x = Math.PI;
  powderCone.position.set(-0.62, 2.66, 0.28);
  hopperGroup.add(powderCone);

  // Downspout tube & force feeder housing
  const feedTube = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.42, 16), mats.clearGlass);
  feedTube.position.set(-0.62, 1.86, 0.28);
  feedTube.renderOrder = 3;
  hopperGroup.add(feedTube);

  const feederShoe = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.36), mats.brass);
  feederShoe.position.set(-0.56, 1.59, 0.28);
  hopperGroup.add(feederShoe);

  root.add(hopperGroup);
  registerPart(hopperGroup, 'hopper', partsMap, pickables, isSoftwareGl, matCache);

  // --- Pre-Compression & Main Compression Rollers + Cam Track ---
  const rollerGroup = new THREE.Group();
  // Upper/Lower Cam Rail ring
  const camRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.032, 12, 48), mats.stainlessDark);
  camRing.rotation.x = Math.PI / 2;
  camRing.position.set(0, 2.08, 0);
  rollerGroup.add(camRing);

  const lowerCamRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.032, 12, 48), mats.stainlessDark);
  lowerCamRing.rotation.x = Math.PI / 2;
  lowerCamRing.position.set(0, 1.15, 0);
  rollerGroup.add(lowerCamRing);

  // Pre-compression roller pair (angle ~ 0.35 rad)
  const preAngle = 0.25;
  const mainAngle = 1.15;
  const rollerR = 0.68;

  const makeRollerPair = (ang: number, radius: number, thickness: number, mat: THREE.Material) => {
    const pair = new THREE.Group();
    const x = Math.cos(ang) * rollerR;
    const z = Math.sin(ang) * rollerR;
    const wheelGeo = new THREE.CylinderGeometry(radius, radius, thickness, 24);
    const upperR = new THREE.Mesh(wheelGeo, mat);
    upperR.rotation.z = Math.PI / 2;
    upperR.rotation.y = -ang;
    upperR.position.set(x, 2.24, z);
    const lowerR = new THREE.Mesh(wheelGeo, mat);
    lowerR.rotation.z = Math.PI / 2;
    lowerR.rotation.y = -ang;
    lowerR.position.set(x, 1.07, z);
    pair.add(upperR, lowerR);
    return { pair, upperR, lowerR };
  };

  const preRollers = makeRollerPair(preAngle, 0.11, 0.09, mats.brass);
  const mainRollers = makeRollerPair(mainAngle, 0.16, 0.12, mats.chrome);
  rollerGroup.add(preRollers.pair, mainRollers.pair);

  root.add(rollerGroup);
  registerPart(rollerGroup, 'rollers', partsMap, pickables, isSoftwareGl, matCache);

  // --- Rotating 17-Station Turret + Die Table + Punches ---
  const turretAssembly = new THREE.Group();
  const STATIONS = 17;
  const PITCH_R = 0.68;

  // Central shaft & die table
  const turretGroup = new THREE.Group();
  const centerShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.35, 24), mats.chrome);
  centerShaft.position.y = 1.65;
  turretGroup.add(centerShaft);

  const upperPunchWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.12, 36), mats.stainless);
  upperPunchWheel.position.y = 2.02;
  turretGroup.add(upperPunchWheel);

  const dieTable = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.14, 36), mats.chrome);
  dieTable.position.y = 1.5;
  turretGroup.add(dieTable);

  const lowerPunchWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.12, 36), mats.stainless);
  lowerPunchWheel.position.y = 1.24;
  turretGroup.add(lowerPunchWheel);

  // Die bushings instanced around die table
  const dieRingGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.148, 16);
  const dieBushings = new THREE.InstancedMesh(dieRingGeo, mats.brass, STATIONS);
  for (let i = 0; i < STATIONS; i++) {
    const a = (i / STATIONS) * Math.PI * 2;
    _pos.set(Math.cos(a) * PITCH_R, 1.5, Math.sin(a) * PITCH_R);
    _m4.compose(_pos, _quat.identity(), _scale.set(1, 1, 1));
    dieBushings.setMatrixAt(i, _m4);
  }
  dieBushings.instanceMatrix.needsUpdate = true;
  turretGroup.add(dieBushings);

  turretAssembly.add(turretGroup);
  registerPart(turretGroup, 'turret', partsMap, pickables, isSoftwareGl, matCache);

  // Upper & Lower Instanced Punches
  const punchesGroup = new THREE.Group();
  const punchGeo = new THREE.CylinderGeometry(0.038, 0.044, 0.44, 14);
  const upperPunches = new THREE.InstancedMesh(punchGeo, mats.chrome, STATIONS);
  const lowerPunches = new THREE.InstancedMesh(punchGeo, mats.chrome, STATIONS);
  // Tablets in dies/ejected
  const tabletGeo = new THREE.CylinderGeometry(0.046, 0.046, 0.036, 16);
  const turretTablets = new THREE.InstancedMesh(tabletGeo, mats.powderWhite, STATIONS);

  punchesGroup.add(upperPunches, lowerPunches, turretTablets);
  turretAssembly.add(punchesGroup);
  registerPart(punchesGroup, 'punches', partsMap, pickables, isSoftwareGl, matCache);

  root.add(turretAssembly);

  // --- Discharge Chute & Falling Tablets ---
  const chuteGroup = new THREE.Group();
  const scraperArm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.035), mats.brass);
  scraperArm.position.set(0.05, 1.59, -0.78);
  scraperArm.rotation.y = 0.45;
  chuteGroup.add(scraperArm);

  const chuteTray = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.85), mats.chrome);
  chuteTray.position.set(0.32, 1.32, -1.06);
  chuteTray.rotation.x = 0.55;
  chuteTray.rotation.z = -0.15;
  chuteGroup.add(chuteTray);

  // Collection bin
  const bin = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.42), mats.stainlessDark);
  bin.position.set(0.46, 0.94, -1.38);
  chuteGroup.add(bin);

  // Instanced sliding tablets on discharge chute
  const SLIDE_TABS = 8;
  const slideTablets = new THREE.InstancedMesh(tabletGeo, mats.powderWhite, SLIDE_TABS);
  chuteGroup.add(slideTablets);

  root.add(chuteGroup);
  registerPart(chuteGroup, 'chute', partsMap, pickables, isSoftwareGl, matCache);

  let turretAngle = 0;
  let dampedExplode = 0;
  let slidePhase = 0;

  return {
    root,
    partsMap,
    pickables,
    update: (ctx) => {
      const rpm = ctx.params.rpm ?? 30;
      const forceKn = ctx.params.forceKn ?? 22;
      const fillDepthMm = ctx.params.fillDepthMm ?? 10;

      dampedExplode = THREE.MathUtils.damp(dampedExplode, ctx.explodeAmount, 5, ctx.delta);
      enclosureGroup.position.y = dampedExplode * 0.95;
      hopperGroup.position.y = dampedExplode * 0.42;

      if (ctx.playing) {
        const radPerSec = (rpm / 60) * Math.PI * 2 * 0.18; // pleasant visual speed scaled from RPM
        turretAngle += radPerSec * ctx.delta;
        slidePhase += (rpm / 30) * ctx.delta * 0.9;
      }

      // Spin turret assembly slightly around Y or animate punches cleanly around cam track
      // Note: keeping cam rollers fixed while turret stations orbit!
      const forceCompressionOffset = THREE.MathUtils.clamp((forceKn - 5) / 40, 0, 1) * 0.045;
      const fillDrop = THREE.MathUtils.clamp((fillDepthMm - 6) / 10, 0, 1) * 0.08;

      for (let i = 0; i < STATIONS; i++) {
        const worldAng = (i / STATIONS) * Math.PI * 2 + turretAngle;
        const normAng = ((worldAng % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const px = Math.cos(worldAng) * PITCH_R;
        const pz = Math.sin(worldAng) * PITCH_R;

        // Cam profile zones along circle:
        // 0..1.4rad: pre->main compression; 2.4..3.6rad: fill valley; 4.3..5.2rad: ejection peak
        // Upper punch default sits at y=1.84; plunges to y=1.68 at main compression (1.15 rad)
        const distMain = Math.abs(Math.atan2(Math.sin(normAng - mainAngle), Math.cos(normAng - mainAngle)));
        const distPre = Math.abs(Math.atan2(Math.sin(normAng - preAngle), Math.cos(normAng - preAngle)));
        const distFill = Math.abs(Math.atan2(Math.sin(normAng - 2.75), Math.cos(normAng - 2.75)));
        const distEject = Math.abs(Math.atan2(Math.sin(normAng - 4.75), Math.cos(normAng - 4.75)));

        const upperPlunge =
          Math.exp(-distPre * distPre * 9) * 0.1 +
          Math.exp(-distMain * distMain * 14) * (0.19 + forceCompressionOffset);
        const upperY = 1.9 - upperPlunge + dampedExplode * 0.25;

        // Lower punch rises during compression and rises flush at ejection, drops during filling
        const lowerLift =
          Math.exp(-distMain * distMain * 14) * (0.08 + forceCompressionOffset * 0.6) +
          Math.exp(-distEject * distEject * 10) * 0.21 -
          Math.exp(-distFill * distFill * 6) * (0.06 + fillDrop);
        const lowerY = 1.32 + lowerLift - dampedExplode * 0.15;

        _pos.set(px, upperY, pz);
        _m4.compose(_pos, _quat.identity(), _scale.set(1, 1, 1));
        upperPunches.setMatrixAt(i, _m4);

        _pos.set(px, lowerY, pz);
        _m4.compose(_pos, _quat.identity(), _scale.set(1, 1, 1));
        lowerPunches.setMatrixAt(i, _m4);

        // Show tablet from compression zone up to scraper (~1.15 to ~4.85)
        const hasTablet = normAng > 0.85 && normAng < 4.9;
        const tabY = Math.max(1.52, lowerY + 0.22);
        _pos.set(px, tabY, pz);
        _scale.set(1, 1, 1);
        if (!hasTablet) _scale.set(0.0001, 0.0001, 0.0001);
        _m4.compose(_pos, _quat.identity(), _scale);
        turretTablets.setMatrixAt(i, _m4);
      }

      upperPunches.instanceMatrix.needsUpdate = true;
      lowerPunches.instanceMatrix.needsUpdate = true;
      turretTablets.instanceMatrix.needsUpdate = true;

      // Rotate die table with turretAngle
      turretGroup.rotation.y = -turretAngle;

      // Animate tablets sliding down discharge chute
      for (let j = 0; j < SLIDE_TABS; j++) {
        const t = (slidePhase + j / SLIDE_TABS) % 1;
        const sx = 0.18 + t * 0.26;
        const sy = 1.56 - t * 0.56;
        const sz = -0.82 - t * 0.56;
        _pos.set(sx, sy, sz);
        _quat.setFromAxisAngle(new THREE.Vector3(1, 0, 0.3), t * 2.5);
        _m4.compose(_pos, _quat, _scale.set(1, 1, 1));
        slideTablets.setMatrixAt(j, _m4);
      }
      slideTablets.instanceMatrix.needsUpdate = true;
    },
  };
}

/**
 * 2. 手工胶囊充填机 (Manual Capsule Filling Machine)
 */
export function buildManualCapsuleFilling(
  mats: LabMaterialKit,
  isSoftwareGl: boolean
): BuiltSimulationScene {
  const root = new THREE.Group();
  const partsMap: Record<string, THREE.Object3D[]> = {};
  const pickables: THREE.Object3D[] = [];
  const matCache = new Map<string, THREE.Material>();

  const COLS = 6;
  const ROWS = 5;
  const COUNT = COLS * ROWS; // 30-hole grid
  const SPACING = 0.24;

  // --- Base Frame & Guide Rods ---
  const baseGroup = new THREE.Group();
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 1.65), mats.navyHousing);
  basePlate.position.set(0, 0.07, 0);
  baseGroup.add(basePlate);

  const guideOffsets: [number, number][] = [
    [-0.88, -0.68],
    [0.88, -0.68],
    [-0.88, 0.68],
    [0.88, 0.68],
  ];
  const rodGeo = new THREE.CylinderGeometry(0.036, 0.036, 1.35, 16);
  guideOffsets.forEach(([gx, gz]) => {
    const rod = new THREE.Mesh(rodGeo, mats.chrome);
    rod.position.set(gx, 0.75, gz);
    baseGroup.add(rod);
  });
  root.add(baseGroup);
  registerPart(baseGroup, 'base', partsMap, pickables, isSoftwareGl, matCache);

  // --- Body Plate (Lower Capsule Bodies) ---
  const bodyGroup = new THREE.Group();
  const bodyBoard = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.14, 1.52), mats.stainless);
  bodyBoard.position.set(0, 0.56, 0);
  bodyGroup.add(bodyBoard);

  // Capsule lower bodies (amber/white)
  const capBodyGeo = new THREE.CapsuleGeometry(0.052, 0.14, 6, 14);
  const bodyInstances = new THREE.InstancedMesh(capBodyGeo, mats.whiteEnamel, COUNT);
  // Powder fill core inside bodies
  const powderCoreMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9 });
  const powderFillGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.14, 12);
  const powderInstances = new THREE.InstancedMesh(powderFillGeo, powderCoreMat, COUNT);

  bodyGroup.add(bodyInstances, powderInstances);
  root.add(bodyGroup);
  registerPart(bodyGroup, 'bodyPlate', partsMap, pickables, isSoftwareGl, matCache);

  // --- Cap Plate & Orienting Plate ---
  const capGroup = new THREE.Group();
  const capBoard = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.1, 1.52), mats.whiteEnamel);
  capBoard.position.set(0, 0.8, 0);
  capGroup.add(capBoard);

  const capShellMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.25,
    metalness: 0.1,
  });
  const capShellGeo = new THREE.CapsuleGeometry(0.056, 0.09, 6, 14);
  const capInstances = new THREE.InstancedMesh(capShellGeo, capShellMat, COUNT);
  capGroup.add(capInstances);

  root.add(capGroup);
  registerPart(capGroup, 'capPlate', partsMap, pickables, isSoftwareGl, matCache);

  // --- Powder Guard Frame & Moving Scraper Blade ---
  const scraperGroup = new THREE.Group();
  const wallGeoA = new THREE.BoxGeometry(1.88, 0.18, 0.04);
  const wallGeoB = new THREE.BoxGeometry(0.04, 0.18, 1.48);
  const wFront = new THREE.Mesh(wallGeoA, mats.acrylicGuard);
  wFront.position.set(0, 0.72, 0.72);
  const wBack = new THREE.Mesh(wallGeoA, mats.acrylicGuard);
  wBack.position.set(0, 0.72, -0.72);
  const wLeft = new THREE.Mesh(wallGeoB, mats.acrylicGuard);
  wLeft.position.set(-0.92, 0.72, 0);
  const wRight = new THREE.Mesh(wallGeoB, mats.acrylicGuard);
  wRight.position.set(0.92, 0.72, 0);
  scraperGroup.add(wFront, wBack, wLeft, wRight);

  const scraperBlade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 1.35), mats.brass);
  scraperBlade.position.set(-0.6, 0.78, 0);
  scraperGroup.add(scraperBlade);
  root.add(scraperGroup);
  registerPart(scraperGroup, 'scraper', partsMap, pickables, isSoftwareGl, matCache);

  // --- Multi-Pin Tamping Plate ---
  const tamperGroup = new THREE.Group();
  const tamperBoard = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.07, 1.36), mats.stainlessDark);
  tamperBoard.position.set(0, 1.42, 0);
  tamperGroup.add(tamperBoard);

  const tamperHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.24, 16), mats.navyHousing);
  tamperHandle.position.set(0, 1.56, 0);
  tamperGroup.add(tamperHandle);

  const pinGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.26, 12);
  const pinInstances = new THREE.InstancedMesh(pinGeo, mats.chrome, COUNT);
  tamperGroup.add(pinInstances);
  root.add(tamperGroup);
  registerPart(tamperGroup, 'tamper', partsMap, pickables, isSoftwareGl, matCache);

  // --- Locking Lid & Ejector Handle ---
  const ejectorGroup = new THREE.Group();
  const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.08, 1.38), mats.accentBlue);
  lockPlate.position.set(0, 1.78, 0);
  ejectorGroup.add(lockPlate);

  const leverBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.14), mats.chrome);
  leverBar.position.set(0, 1.98, 0);
  ejectorGroup.add(leverBar);
  root.add(ejectorGroup);
  registerPart(ejectorGroup, 'ejector', partsMap, pickables, isSoftwareGl, matCache);

  // Static grid positions for pins
  let idx = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const x = (c - (COLS - 1) / 2) * SPACING;
      const z = (r - (ROWS - 1) / 2) * SPACING;
      _pos.set(x, 1.26, z);
      _m4.compose(_pos, _quat.identity(), _scale.set(1, 1, 1));
      pinInstances.setMatrixAt(idx, _m4);
      idx++;
    }
  }
  pinInstances.instanceMatrix.needsUpdate = true;

  let dampedExplode = 0;
  let dampedCapY = 0;
  let dampedTamperY = 0;
  let dampedLockY = 0;
  let scraperPhase = 0;

  return {
    root,
    partsMap,
    pickables,
    update: (ctx) => {
      const fillPct = ctx.params.fillPct ?? 85;
      const capIndex = Math.round(ctx.params.capIndex ?? 1);
      const capSizeScale = [1.14, 1.0, 0.88, 0.78][Math.min(3, Math.max(0, capIndex))];

      dampedExplode = THREE.MathUtils.damp(dampedExplode, ctx.explodeAmount, 5, ctx.delta);
      const step = ctx.activeStepIdx; // 0..5

      // Target positions driven by current SOP step & explode slider
      let targetCapLift = 0.0;
      let targetTamperDrop = 0.0;
      let targetLockDrop = 0.0;
      let showScraper = false;
      let ejectOffset = 0.0;

      if (step === 1) {
        // Step 2: Separation
        targetCapLift = 0.62;
      } else if (step === 2) {
        // Step 3: Powder scraping
        targetCapLift = 0.85;
        showScraper = true;
      } else if (step === 3) {
        // Step 4: Tamping
        targetCapLift = 0.85;
        targetTamperDrop = -0.58;
      } else if (step === 4) {
        // Step 5: Closing & Locking
        targetCapLift = 0.0;
        targetLockDrop = -0.78;
      } else if (step === 5) {
        // Step 6: Ejecting finished capsules
        targetCapLift = 0.02;
        ejectOffset = 0.24;
      }

      dampedCapY = THREE.MathUtils.damp(
        dampedCapY,
        targetCapLift + dampedExplode * 0.55,
        5.5,
        ctx.delta
      );
      dampedTamperY = THREE.MathUtils.damp(
        dampedTamperY,
        targetTamperDrop + dampedExplode * 0.95,
        5.5,
        ctx.delta
      );
      dampedLockY = THREE.MathUtils.damp(
        dampedLockY,
        targetLockDrop + dampedExplode * 1.25,
        5.5,
        ctx.delta
      );

      capGroup.position.y = dampedCapY;
      tamperGroup.position.y = dampedTamperY;
      ejectorGroup.position.y = dampedLockY;
      bodyGroup.position.y = dampedExplode * 0.18;
      scraperGroup.visible = showScraper || dampedExplode > 0.08;
      scraperGroup.position.y = dampedExplode * 0.36;

      if (ctx.playing) {
        scraperPhase += ctx.delta * 2.2;
      }
      scraperBlade.position.x = Math.sin(scraperPhase) * 0.68;

      const fillScaleY = step >= 2 ? THREE.MathUtils.clamp(fillPct / 100, 0.2, 1.0) : 0.001;

      let k = 0;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const x = (c - (COLS - 1) / 2) * SPACING;
          const z = (r - (ROWS - 1) / 2) * SPACING;

          // Body in lower plate
          _pos.set(x, 0.57 + ejectOffset, z);
          _scale.set(capSizeScale, capSizeScale, capSizeScale);
          _m4.compose(_pos, _quat.identity(), _scale);
          bodyInstances.setMatrixAt(k, _m4);

          // Powder fill column inside body
          _pos.set(x, 0.54 + fillScaleY * 0.05 + ejectOffset, z);
          _scale.set(capSizeScale, fillScaleY * capSizeScale, capSizeScale);
          _m4.compose(_pos, _quat.identity(), _scale);
          powderInstances.setMatrixAt(k, _m4);

          // Cap inside cap board
          _pos.set(x, 0.79 + ejectOffset, z);
          _scale.set(capSizeScale, capSizeScale, capSizeScale);
          _m4.compose(_pos, _quat.identity(), _scale);
          capInstances.setMatrixAt(k, _m4);

          k++;
        }
      }
      bodyInstances.instanceMatrix.needsUpdate = true;
      powderInstances.instanceMatrix.needsUpdate = true;
      capInstances.instanceMatrix.needsUpdate = true;
    },
  };
}
