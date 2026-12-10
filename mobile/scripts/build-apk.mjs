#!/usr/bin/env node
/**
 * 执行 Android Gradle 构建并输出可直接安装到手机的签名 APK 文件到 mobile/release/ 目录。
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const mobileRoot = path.resolve(import.meta.dirname, '..');
const androidDir = path.join(mobileRoot, 'android');
const releaseDir = path.join(mobileRoot, 'release');
const isWin = process.platform === 'win32';
const gradlew = isWin ? 'gradlew.bat' : './gradlew';

if (!fs.existsSync(androidDir)) {
  console.error('错误：android/ 目录不存在，请先运行 npm run prepare:android。');
  process.exit(1);
}

if (!isWin) {
  try {
    fs.chmodSync(path.join(androidDir, 'gradlew'), 0o755);
  } catch {
    // ignore chmod failures
  }
}

fs.mkdirSync(releaseDir, { recursive: true });

const mobilePkg = JSON.parse(fs.readFileSync(path.join(mobileRoot, 'package.json'), 'utf8'));
const rawVer = (process.env.APP_VERSION || mobilePkg.version || '1.0.0')
  .trim()
  .replace(/^v/i, '')
  .split(/[+-]/)[0];
const appVersion = /^\d+\.\d+\.\d+$/.test(rawVer) ? rawVer : '1.0.0';

// 默认编译直接签名可安装的 Debug APK；如配置了正式签名库则编译并签名 Release APK
const hasKeystore =
  Boolean(process.env.ANDROID_KEYSTORE_PATH && fs.existsSync(process.env.ANDROID_KEYSTORE_PATH)) &&
  Boolean(process.env.ANDROID_KEYSTORE_PASS) &&
  Boolean(process.env.ANDROID_KEY_ALIAS);

if (hasKeystore) {
  console.log(`检测到正式签名证书，正在构建正式发布版 Release APK (v${appVersion})...`);
  execSync(`${gradlew} assembleRelease --no-daemon`, { cwd: androidDir, stdio: 'inherit' });
  const unsignedApk = path.join(
    androidDir,
    'app',
    'build',
    'outputs',
    'apk',
    'release',
    'app-release-unsigned.apk'
  );
  const signedApk = path.join(releaseDir, `YaoYanZhiKu-Android-v${appVersion}-release.apk`);
  execSync(
    `jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 -keystore "${process.env.ANDROID_KEYSTORE_PATH}" -storepass "${process.env.ANDROID_KEYSTORE_PASS}" -signedjar "${signedApk}" "${unsignedApk}" "${process.env.ANDROID_KEY_ALIAS}"`,
    { stdio: 'inherit' }
  );
  console.log(`已输出正式签名 APK: ${signedApk}`);
} else {
  console.log(`正在构建带通用测试签名的可安装 Android APK (v${appVersion}, assembleDebug)...`);
  execSync(`${gradlew} assembleDebug --no-daemon`, { cwd: androidDir, stdio: 'inherit' });
  const debugApk = path.join(
    androidDir,
    'app',
    'build',
    'outputs',
    'apk',
    'debug',
    'app-debug.apk'
  );
  if (!fs.existsSync(debugApk)) {
    console.error('未找到生成的 app-debug.apk，请检查 Gradle 输出日志。');
    process.exit(1);
  }
  const outApk = path.join(releaseDir, `YaoYanZhiKu-Android-v${appVersion}.apk`);
  fs.copyFileSync(debugApk, outApk);
  console.log(`已输出可直接安装的 Android APK: ${outApk}`);
}

