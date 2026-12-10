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

// 关键：移除 Capacitor 默认生成的自适应向量图标 XML，避免 Android 8+ 覆盖我们与电脑端一致的高清 PNG 图标
fs.rmSync(path.join(resDir, 'mipmap-anydpi-v26'), { recursive: true, force: true });
fs.rmSync(path.join(resDir, 'drawable', 'ic_launcher_background.xml'), { force: true });
fs.rmSync(path.join(resDir, 'drawable-v24', 'ic_launcher_foreground.xml'), { force: true });

const mipmaps = ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi'];
for (const folder of mipmaps) {
  const srcIcon = path.join(mobileRoot, 'assets', folder, 'ic_launcher.png');
  const dstDir = path.join(resDir, folder);
  if (fs.existsSync(srcIcon)) {
    fs.mkdirSync(dstDir, { recursive: true });
    fs.copyFileSync(srcIcon, path.join(dstDir, 'ic_launcher.png'));
    fs.copyFileSync(srcIcon, path.join(dstDir, 'ic_launcher_round.png'));
  }
}

console.log('4/4 优化 AndroidManifest.xml（开启 WebGL 硬件加速、键盘自适应与同步版本号）...');
const rootPkg = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
const mobilePkgPath = path.join(mobileRoot, 'package.json');
const mobilePkg = JSON.parse(fs.readFileSync(mobilePkgPath, 'utf8'));
const rawVer = (process.env.APP_VERSION || rootPkg.version || mobilePkg.version || '1.0.0')
  .trim()
  .replace(/^v/i, '')
  .split(/[+-]/)[0];
const resolvedVer = /^\d+\.\d+\.\d+$/.test(rawVer) ? rawVer : '1.0.0';
const [vMaj, vMin, vPat] = resolvedVer.split('.').map(Number);
const androidVersionCode = Math.max(1, vMaj * 1000000 + vMin * 10000 + vPat);

if (mobilePkg.version !== resolvedVer) {
  mobilePkg.version = resolvedVer;
  fs.writeFileSync(mobilePkgPath, JSON.stringify(mobilePkg, null, 2) + '\n', 'utf8');
}

const appGradlePath = path.join(androidDir, 'app', 'build.gradle');
if (fs.existsSync(appGradlePath)) {
  let gradle = fs.readFileSync(appGradlePath, 'utf8');
  gradle = gradle
    .replace(/versionCode\s+\d+/, `versionCode ${androidVersionCode}`)
    .replace(/versionName\s+["'][^"']*["']/, `versionName "${resolvedVer}"`);
  fs.writeFileSync(appGradlePath, gradle, 'utf8');
  console.log(`Android Gradle 版本已同步为: versionName=${resolvedVer}, versionCode=${androidVersionCode}`);
}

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

// 适配 Android 15 (API 35+) 强制 Edge-to-Edge：防止系统底部导航栏/状态栏遮挡 WebView 的顶部栏与底部快捷导航
const varsGradlePath = path.join(androidDir, 'variables.gradle');
let compileSdk = 35;
if (fs.existsSync(varsGradlePath)) {
  const varsText = fs.readFileSync(varsGradlePath, 'utf8');
  const m = /compileSdkVersion\s*=\s*(\d+)/.exec(varsText);
  if (m) compileSdk = Number.parseInt(m[1], 10);
}
if (compileSdk >= 35) {
  const v35Dir = path.join(resDir, 'values-v35');
  fs.mkdirSync(v35Dir, { recursive: true });
  const v35Styles = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:background">@null</item>
        <item name="android:windowOptOutEdgeToEdgeEnforcement">true</item>
    </style>

    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@drawable/splash</item>
        <item name="android:windowOptOutEdgeToEdgeEnforcement">true</item>
    </style>
</resources>
`;
  fs.writeFileSync(path.join(v35Dir, 'styles.xml'), v35Styles, 'utf8');
}

console.log(`Android 工程准备就绪 (v${resolvedVer})！可运行 npm run build:apk 进行 Gradle 打包。`);

