#!/usr/bin/env node
/**
 * 零依赖生成桌面端 (Windows .ico / .png) 与移动端 (Android mipmap .png) 应用图标
 * 绘制简洁现代的制药胶囊 + 十字科技图标，确保 electron-builder 与 Android 构建不因缺少图标报错。
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, crcInput, crcBuf]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter type 0
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function sdRoundedBox(px, py, bx, by, r) {
  const qx = Math.abs(px) - bx + r;
  const qy = Math.abs(py) - by + r;
  const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inn = Math.min(Math.max(qx, qy), 0);
  return out + inn - r;
}

function sdCapsule(px, py, ax, ay, bx, by, r) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = clamp((pax * bax + pay * bay) / (bax * bax + bay * bay), 0, 1);
  return Math.hypot(pax - bax * h, pay - bay * h) - r;
}

function renderIconRgba(size) {
  const buf = Buffer.alloc(size * size * 4);
  const half = size * 0.5;
  const rad = size * 0.21;
  const boxSize = size * 0.45;
  const aa = 1.4;

  // Angled capsule motif + clean medical cross accent
  const capLen = size * 0.16;
  const capR = size * 0.115;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x + 0.5 - half;
      const py = y + 0.5 - half;
      const distBg = sdRoundedBox(px, py, boxSize, boxSize, rad);
      const alphaBg = clamp(0.5 - distBg / aa, 0, 1);

      const offset = (y * size + x) * 4;
      if (alphaBg <= 0) {
        buf[offset] = 0;
        buf[offset + 1] = 0;
        buf[offset + 2] = 0;
        buf[offset + 3] = 0;
        continue;
      }

      // Rich cobalt-navy diagonal gradient background
      const gradT = clamp((x + y) / (size * 2), 0, 1);
      let r = mix(29, 15, gradT);
      let g = mix(78, 35, gradT);
      let b = mix(216, 95, gradT);

      // Subtle inner highlight border
      if (distBg > -size * 0.025) {
        r = mix(r, 96, 0.25);
        g = mix(g, 165, 0.25);
        b = mix(b, 250, 0.25);
      }

      // Tilted pharmaceutical capsule (-45 deg)
      const cos = Math.SQRT1_2;
      const dx = capLen * cos;
      const dy = -capLen * cos;
      const distCap = sdCapsule(px, py, -dx, -dy, dx, dy, capR);
      const alphaCap = clamp(0.5 - distCap / aa, 0, 1);

      if (alphaCap > 0) {
        // Upper-right half crisp sky-cyan, lower-left half pure white
        const splitCoord = (px - py) * cos;
        const capRVal = splitCoord > 0 ? 56 : 248;
        const capGVal = splitCoord > 0 ? 189 : 250;
        const capBVal = splitCoord > 0 ? 248 : 252;
        r = mix(r, capRVal, alphaCap);
        g = mix(g, capGVal, alphaCap);
        b = mix(b, capBVal, alphaCap);
      }

      // Tiny crisp medical '+' badge on bottom-right corner inside squircle
      const cx = px - size * 0.21;
      const cy = py - size * 0.21;
      const crossH = sdRoundedBox(cx, cy, size * 0.085, size * 0.026, size * 0.01);
      const crossV = sdRoundedBox(cx, cy, size * 0.026, size * 0.085, size * 0.01);
      const alphaCross = clamp(0.5 - Math.min(crossH, crossV) / aa, 0, 1);
      if (alphaCross > 0) {
        r = mix(r, 250, alphaCross);
        g = mix(g, 204, alphaCross);
        b = mix(b, 21, alphaCross);
      }

      buf[offset] = Math.round(r);
      buf[offset + 1] = Math.round(g);
      buf[offset + 2] = Math.round(b);
      buf[offset + 3] = Math.round(alphaBg * 255);
    }
  }
  return buf;
}

/**
 * Packages a 256x256 PNG buffer into a valid Windows .ICO container.
 */
function buildIcoFromPng256(png256) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type 1 = ICO
  header.writeUInt16LE(1, 4); // 1 image

  const dir = Buffer.alloc(16);
  dir[0] = 0; // 0 represents 256px
  dir[1] = 0;
  dir[2] = 0;
  dir[3] = 0;
  dir.writeUInt16LE(1, 4); // planes
  dir.writeUInt16LE(32, 6); // bpp
  dir.writeUInt32LE(png256.length, 8);
  dir.writeUInt32LE(22, 12); // offset = 6 + 16

  return Buffer.concat([header, dir, png256]);
}

function main() {
  const root = path.resolve(import.meta.dirname, '..');
  const desktopAssets = path.join(root, 'desktop', 'assets');
  const mobileAssets = path.join(root, 'mobile', 'assets');
  const publicDir = path.join(root, 'public');
  fs.mkdirSync(desktopAssets, { recursive: true });
  fs.mkdirSync(mobileAssets, { recursive: true });
  fs.mkdirSync(publicDir, { recursive: true });

  const png512 = encodePng(512, 512, renderIconRgba(512));
  const png256 = encodePng(256, 256, renderIconRgba(256));
  const ico256 = buildIcoFromPng256(png256);

  // Windows PC 桌面端图标 (.png / .ico)
  fs.writeFileSync(path.join(desktopAssets, 'icon.png'), png512);
  fs.writeFileSync(path.join(desktopAssets, 'icon.ico'), ico256);

  // Android 手机端主图标 (.png)
  fs.writeFileSync(path.join(mobileAssets, 'icon.png'), png512);

  // Web 端全局完全一致的 Favicon 与页面 Logo
  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), ico256);
  fs.writeFileSync(path.join(publicDir, 'logo.png'), png512);

  // Android launcher mipmap sizes
  const mipmapSizes = {
    'mipmap-mdpi': 48,
    'mipmap-hdpi': 72,
    'mipmap-xhdpi': 96,
    'mipmap-xxhdpi': 144,
    'mipmap-xxxhdpi': 192,
  };
  for (const [folder, px] of Object.entries(mipmapSizes)) {
    const dir = path.join(mobileAssets, folder);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'ic_launcher.png'), encodePng(px, px, renderIconRgba(px)));
  }

  console.log('Generated unified desktop (.ico/.png), web (public/favicon.ico & logo.png), and mobile (mipmaps) icons.');
}

main();
