import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { BuiltSimulationScene } from './types';

export function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return false;
  const probeCanvas = document.createElement('canvas');
  const gl =
    probeCanvas.getContext('webgl2') ||
    (probeCanvas.getContext('webgl') as WebGLRenderingContext | WebGL2RenderingContext | null);
  if (!gl) return false;
  let rendererStr = '';
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      rendererStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
    } else {
      rendererStr = String(gl.getParameter(gl.RENDERER) || '');
    }
  } catch {
    rendererStr = '';
  } finally {
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
  }
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
}

/**
 * Software WebGL pacing helper per threejs SKILL.md:
 * Hardware GPU uses requestAnimationFrame; software rasterizers pace draws via
 * WebGL2 fenceSync + 80ms timeout so CPU/browser stays responsive.
 */
export function afterDraw(renderer: THREE.WebGLRenderer, cb: () => void): () => void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  let cancelled = false;
  let rafId = 0;
  let timerId = 0;

  if (typeof gl.fenceSync === 'function') {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (sync) {
      gl.flush();
      const poll = () => {
        if (cancelled) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.clientWaitSync(sync, 0, 0);
        if (
          status === gl.ALREADY_SIGNALED ||
          status === gl.CONDITION_SATISFIED ||
          status === gl.WAIT_FAILED
        ) {
          gl.deleteSync(sync);
          timerId = window.setTimeout(() => {
            if (!cancelled) cb();
          }, 80);
        } else {
          rafId = window.requestAnimationFrame(poll);
        }
      };
      rafId = window.requestAnimationFrame(poll);
    } else {
      timerId = window.setTimeout(() => {
        if (!cancelled) cb();
      }, 80);
    }
  } else {
    timerId = window.setTimeout(() => {
      if (!cancelled) cb();
    }, 80);
  }

  return () => {
    cancelled = true;
    if (rafId) window.cancelAnimationFrame(rafId);
    if (timerId) window.clearTimeout(timerId);
  };
}

export function createBrushedMetalTexture(maxAniso = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#cfd8e3';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const lum = 195 + Math.round(Math.sin(y * 0.47) * 16 + ((y * 17) % 14) - 7);
      ctx.fillStyle = `rgb(${lum},${lum + 4},${lum + 10})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(4, maxAniso);
  return tex;
}

export function createBenchGridTexture(maxAniso = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    const step = 64;
    for (let i = 0; i <= 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    ctx.strokeStyle = '#273549';
    ctx.lineWidth = 1;
    for (let i = 32; i < 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = Math.min(4, maxAniso);
  return tex;
}

export interface LabMaterialKit {
  stainless: THREE.MeshStandardMaterial;
  stainlessDark: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  navyHousing: THREE.MeshStandardMaterial;
  whiteEnamel: THREE.MeshStandardMaterial;
  darkPolymer: THREE.MeshStandardMaterial;
  ptfeWhite: THREE.MeshStandardMaterial;
  clearGlass: THREE.MeshPhysicalMaterial;
  acrylicGuard: THREE.MeshPhysicalMaterial;
  waterLiquid: THREE.MeshPhysicalMaterial;
  amberGlass: THREE.MeshPhysicalMaterial;
  accentBlue: THREE.MeshStandardMaterial;
  powderWhite: THREE.MeshStandardMaterial;
  benchSurface: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createLabMaterials(maxAniso = 4): LabMaterialKit {
  const brushedTex = createBrushedMetalTexture(maxAniso);
  const benchTex = createBenchGridTexture(maxAniso);

  const stainless = new THREE.MeshStandardMaterial({
    color: 0xdbe3ec,
    map: brushedTex,
    metalness: 0.85,
    roughness: 0.28,
  });

  const stainlessDark = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.82,
    roughness: 0.38,
  });

  const chrome = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.96,
    roughness: 0.14,
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xd4a448,
    metalness: 0.85,
    roughness: 0.28,
  });

  const navyHousing = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    metalness: 0.35,
    roughness: 0.45,
  });

  const whiteEnamel = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.12,
    roughness: 0.34,
  });

  const darkPolymer = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.18,
    roughness: 0.58,
  });

  const ptfeWhite = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.02,
    roughness: 0.42,
  });

  const clearGlass = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    metalness: 0.05,
    roughness: 0.08,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const acrylicGuard = new THREE.MeshPhysicalMaterial({
    color: 0xcffafe,
    metalness: 0.05,
    roughness: 0.12,
    transparent: true,
    opacity: 0.25,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const waterLiquid = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    metalness: 0.05,
    roughness: 0.15,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const amberGlass = new THREE.MeshPhysicalMaterial({
    color: 0xb45309,
    metalness: 0.05,
    roughness: 0.12,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const accentBlue = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    metalness: 0.25,
    roughness: 0.38,
  });

  const powderWhite = new THREE.MeshStandardMaterial({
    color: 0xfefefe,
    metalness: 0.0,
    roughness: 0.88,
  });

  const benchSurface = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: benchTex,
    metalness: 0.08,
    roughness: 0.72,
  });

  const allMats: THREE.Material[] = [
    stainless,
    stainlessDark,
    chrome,
    brass,
    navyHousing,
    whiteEnamel,
    darkPolymer,
    ptfeWhite,
    clearGlass,
    acrylicGuard,
    waterLiquid,
    amberGlass,
    accentBlue,
    powderWhite,
    benchSurface,
  ];

  return {
    stainless,
    stainlessDark,
    chrome,
    brass,
    navyHousing,
    whiteEnamel,
    darkPolymer,
    ptfeWhite,
    clearGlass,
    acrylicGuard,
    waterLiquid,
    amberGlass,
    accentBlue,
    powderWhite,
    benchSurface,
    dispose: () => {
      brushedTex.dispose();
      benchTex.dispose();
      allMats.forEach((m) => m.dispose());
    },
  };
}

/**
 * Sets up RoomEnvironment IBL + warm key + cool fill + bench floor platform.
 */
export function setupStudioScene(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): {
  scene: THREE.Scene;
  pmrem: THREE.PMREMGenerator;
  envTexture: THREE.Texture;
  benchMesh: THREE.Mesh;
  disposeEnvironment: () => void;
} {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f172a);
  scene.fog = new THREE.FogExp2(0x0f172a, 0.025);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  roomEnv.dispose();
  scene.environment = envRT.texture;

  const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.75);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.55);
  keyLight.position.set(5, 8, 5);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.7);
  rimLight.position.set(-5, 5, -5);
  scene.add(rimLight);

  // Laboratory epoxy benchtop disk
  const benchGeo = new THREE.CylinderGeometry(7.5, 7.6, 0.16, 48);
  const benchTex = createBenchGridTexture(renderer.capabilities.getMaxAnisotropy());
  const benchMat = new THREE.MeshStandardMaterial({
    map: benchTex,
    roughness: 0.72,
    metalness: 0.1,
  });
  const benchMesh = new THREE.Mesh(benchGeo, benchMat);
  benchMesh.position.y = -0.08;
  benchMesh.receiveShadow = !isSoftwareGl;
  scene.add(benchMesh);

  return {
    scene,
    pmrem,
    envTexture: envRT.texture,
    benchMesh,
    disposeEnvironment: () => {
      benchGeo.dispose();
      benchMat.dispose();
      benchTex.dispose();
      envRT.dispose();
      pmrem.dispose();
    },
  };
}

const _highlightColor = new THREE.Color(0x2563eb);
const _zeroColor = new THREE.Color(0x000000);

/**
 * Registers every mesh under an assembly object into partsMap and pickables,
 * cloning shared materials once per partKey so highlighting one assembly
 * never bleeds onto other components.
 */
export function registerPart(
  obj: THREE.Object3D,
  partKey: string,
  partsMap: Record<string, THREE.Object3D[]>,
  pickables: THREE.Object3D[],
  isSoftwareGl: boolean,
  partMatCache?: Map<string, THREE.Material>
): void {
  if (!partsMap[partKey]) partsMap[partKey] = [];
  partsMap[partKey].push(obj);
  const cache = partMatCache ?? new Map<string, THREE.Material>();

  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.userData.partKey = partKey;
      if (mesh.material && !Array.isArray(mesh.material)) {
        const key = `${partKey}:${mesh.material.uuid}`;
        let cloned = cache.get(key);
        if (!cloned) {
          cloned = mesh.material.clone();
          cloned.userData.baseEmissive =
            'emissive' in cloned && cloned.emissive instanceof THREE.Color
              ? cloned.emissive.clone()
              : null;
          cloned.userData.baseEmissiveIntensity =
            'emissiveIntensity' in cloned ? Number(cloned.emissiveIntensity) : 1;
          cache.set(key, cloned);
        }
        mesh.material = cloned;
      }
      if (!isSoftwareGl && mesh.material && !Array.isArray(mesh.material)) {
        if (!mesh.material.transparent) {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        }
      }
      pickables.push(mesh);
    }
  });
}

export function applyPartHighlight(
  partsMap: Record<string, THREE.Object3D[]>,
  activeKey: string | null
): void {
  Object.entries(partsMap).forEach(([key, objs]) => {
    const isActive = activeKey === key;
    objs.forEach((rootObj) => {
      rootObj.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh || Array.isArray(mesh.material)) return;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (!('emissive' in mat)) return;
        if (isActive) {
          mat.emissive.copy(_highlightColor);
          mat.emissiveIntensity = 0.38;
        } else {
          const base = mat.userData.baseEmissive as THREE.Color | null | undefined;
          if (base) {
            mat.emissive.copy(base);
          } else {
            mat.emissive.copy(_zeroColor);
          }
          mat.emissiveIntensity =
            typeof mat.userData.baseEmissiveIntensity === 'number'
              ? mat.userData.baseEmissiveIntensity
              : 1;
        }
      });
    });
  });
}

/**
 * Wavelength (200–750 nm) to visible/UV approximate RGB color for UV-Vis beam.
 */
export function wavelengthToColor(nm: number, target: THREE.Color): THREE.Color {
  if (nm < 380) {
    // Deep UV rendered as crisp violet-indigo glow so students can inspect UV beam
    const t = THREE.MathUtils.clamp((nm - 200) / 180, 0, 1);
    return target.setRGB(0.45 + 0.18 * t, 0.22 + 0.12 * t, 0.95);
  }
  let r = 0;
  let g = 0;
  let b = 0;
  if (nm >= 380 && nm < 440) {
    r = -(nm - 440) / (440 - 380);
    b = 1.0;
  } else if (nm >= 440 && nm < 490) {
    g = (nm - 440) / (490 - 440);
    b = 1.0;
  } else if (nm >= 490 && nm < 510) {
    g = 1.0;
    b = -(nm - 510) / (510 - 490);
  } else if (nm >= 510 && nm < 580) {
    r = (nm - 510) / (580 - 510);
    g = 1.0;
  } else if (nm >= 580 && nm < 645) {
    r = 1.0;
    g = -(nm - 645) / (645 - 580);
  } else {
    r = 1.0;
  }
  return target.setRGB(r, g, b);
}

/**
 * Safely dispose geometries and per-mesh materials in a built simulation root.
 */
export function disposeBuiltScene(built: BuiltSimulationScene | null): void {
  if (!built) return;
  const seenGeo = new Set<THREE.BufferGeometry>();
  const seenMat = new Set<THREE.Material>();

  built.root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !seenGeo.has(mesh.geometry)) {
      seenGeo.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        if (m && !seenMat.has(m)) {
          seenMat.add(m);
          m.dispose();
        }
      });
    }
  });

  if (built.dispose) built.dispose();
}
