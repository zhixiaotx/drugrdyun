#!/usr/bin/env node
/**
 * 同步根目录 dist/ 到 Capacitor www/，初始化 Android 工程，注入中文应用名、硬件加速(WebGL)与多分辨率图标。
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const mobileRoot = path.resolve(import.meta.dirname, '..');
const repoRoot = path.resolve(mobileRoot, '..');
const srcDist = path.join(repoRoot, 'dist');
const targetWww = path.join(mobileRoot, 'www');
const androidDir = path.join(mobileRoot, 'android');

if (!fs.existsSync(srcDist) || !fs.existsSync(path.join(srcDist, 'index.html'))) {
  console.error('错误：未找到根目录打包产物 dist/，请先在项目根目录执行 npm run build。');
  process.exit(1);
}

console.log('1/4 复制 Web 打包产物 dist/ -> mobile/www/ ...');
fs.rmSync(targetWww, { recursive: true, force: true });
fs.cpSync(srcDist, targetWww, { recursive: true, force: true });

if (!fs.existsSync(androidDir)) {
  console.log('2/4 首次初始化 Capacitor Android 原生工程...');
  execSync('npx cap add android', { cwd: mobileRoot, stdio: 'inherit' });
} else {
  console.log('2/4 检测到已有 android/ 工程，同步资源与插件...');
}

execSync('npx cap sync android', { cwd: mobileRoot, stdio: 'inherit' });

console.log('3/4 注入中文名称与应用图标...');
const resDir = path.join(androidDir, 'app', 'src', 'main', 'res');
const stringsXmlPath = path.join(resDir, 'values', 'strings.xml');
if (fs.existsSync(stringsXmlPath)) {
  const xml = `<?xml version='1.0' encoding='utf-8'?>
<resources>
    <string name="app_name">药研智库</string>
    <string name="title_activity_main">药研智库</string>
    <string name="package_name">org.pharmaresearch.hub</string>
    <string name="custom_url_scheme">org.pharmaresearch.hub</string>
</resources>
`;
  fs.writeFileSync(stringsXmlPath, xml, 'utf8');
}

const mipmaps = ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi'];
for (const folder of mipmaps) {
  const srcIcon = path.join(mobileRoot, 'assets', folder, 'ic_launcher.png');
  const dstDir = path.join(resDir, folder);
  if (fs.existsSync(srcIcon) && fs.existsSync(dstDir)) {
    fs.copyFileSync(srcIcon, path.join(dstDir, 'ic_launcher.png'));
    fs.copyFileSync(srcIcon, path.join(dstDir, 'ic_launcher_round.png'));
  }
}

console.log('4/4 优化 AndroidManifest.xml（开启 WebGL 硬件加速与键盘自适应）...');
const manifestPath = path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');
  if (!manifest.includes('android:hardwareAccelerated=')) {
    manifest = manifest.replace(
      '<application',
      '<application\n        android:hardwareAccelerated="true"\n        android:usesCleartextTraffic="true"'
    );
  }
  if (!manifest.includes('android:windowSoftInputMode=')) {
    manifest = manifest.replace(
      '<activity',
      '<activity\n            android:windowSoftInputMode="adjustResize"'
    );
  }
  fs.writeFileSync(manifestPath, manifest, 'utf8');
}

console.log('Android 工程准备就绪！可运行 npm run build:apk 进行 Gradle 打包。');
