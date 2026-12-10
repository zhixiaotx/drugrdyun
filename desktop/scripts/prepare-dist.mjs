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

// 同步桌面端版本号（优先读取 CI / 构建环境变量 APP_VERSION，其次读取根目录 package.json）
const rootPkgPath = path.join(repoRoot, 'package.json');
const desktopPkgPath = path.join(desktopRoot, 'package.json');
const rootPkg = JSON.parse(fs.readFileSync(rootPkgPath, 'utf8'));
const desktopPkg = JSON.parse(fs.readFileSync(desktopPkgPath, 'utf8'));
const rawVer = (process.env.APP_VERSION || rootPkg.version || '1.0.0')
  .trim()
  .replace(/^v/i, '')
  .split(/[+-]/)[0];
const resolvedVer = /^\d+\.\d+\.\d+$/.test(rawVer) ? rawVer : '1.0.0';
if (desktopPkg.version !== resolvedVer) {
  desktopPkg.version = resolvedVer;
  fs.writeFileSync(desktopPkgPath, JSON.stringify(desktopPkg, null, 2) + '\n', 'utf8');
}
console.log(`桌面端构建版本已同步为: v${resolvedVer}`);

fs.rmSync(targetDist, { recursive: true, force: true });
fs.cpSync(srcDist, targetDist, { recursive: true, force: true });
console.log(`已同步最新打包产物到 ${targetDist}`);

