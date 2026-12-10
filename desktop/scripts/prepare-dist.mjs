#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const desktopRoot = path.resolve(import.meta.dirname, '..');
const repoRoot = path.resolve(desktopRoot, '..');
const srcDist = path.join(repoRoot, 'dist');
const targetDist = path.join(desktopRoot, 'app-dist');

if (!fs.existsSync(srcDist) || !fs.existsSync(path.join(srcDist, 'index.html'))) {
  console.error('错误：未找到根目录打包产物 dist/，请先在项目根目录运行 npm run build。');
  process.exit(1);
}

fs.rmSync(targetDist, { recursive: true, force: true });
fs.cpSync(srcDist, targetDist, { recursive: true, force: true });
console.log(`已同步最新打包产物到 ${targetDist}`);
