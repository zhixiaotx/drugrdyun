#!/usr/bin/env node
/**
 * 三端统一版本号解析与递增工具
 * - 本地执行 npm run build:win / build:apk 时自动递增 patch 版本（1.0.0 -> 1.0.1 -> ...）并同步到 Web / Windows / Android
 * - GitHub Actions 云构建时按 baseVersion + github.run_number（或 v* 标签 / 手动指定版本）生成一致版本号
 * - 支持手动执行：
 *     node scripts/sync-version.mjs --bump [patch|minor|major]
 *     node scripts/sync-version.mjs --set 1.2.0
 */
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(import.meta.dirname, '..');
const pkgFiles = [
  path.join(repoRoot, 'package.json'),
  path.join(repoRoot, 'desktop', 'package.json'),
  path.join(repoRoot, 'mobile', 'package.json'),
];

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function writeJsonVersion(file, version) {
  if (!fs.existsSync(file)) return false;
  const raw = fs.readFileSync(file, 'utf8');
  const parsed = JSON.parse(raw);
  if (parsed.version === version) return false;
  parsed.version = version;
  fs.writeFileSync(file, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
  return true;
}

export function normalizeSemver(input, fallback = '1.0.0') {
  const cleaned = String(input || '')
    .trim()
    .replace(/^v/i, '')
    .split(/[+-]/)[0];
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(cleaned);
  if (!m) return fallback;
  return `${Number(m[1])}.${Number(m[2])}.${Number(m[3])}`;
}

export function computeAndroidVersionCode(semver) {
  const [maj, min, pat] = normalizeSemver(semver).split('.').map(Number);
  return Math.max(1, maj * 1000000 + min * 10000 + pat);
}

function syncAllPackages(version) {
  for (const file of pkgFiles) {
    writeJsonVersion(file, version);
  }
}

function syncClientPackages(version) {
  writeJsonVersion(pkgFiles[1], version);
  writeJsonVersion(pkgFiles[2], version);
}

function bumpSemver(current, part = 'patch') {
  const [maj, min, pat] = normalizeSemver(current).split('.').map(Number);
  if (part === 'major') return `${maj + 1}.0.0`;
  if (part === 'minor') return `${maj}.${min + 1}.0`;
  return `${maj}.${min}.${pat + 1}`;
}

function parseArgValue(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  return '';
}

function main() {
  const args = process.argv.slice(2);
  const rootPkg = readJson(pkgFiles[0]);
  const baseVersion = normalizeSemver(rootPkg.version === '0.0.0' ? '1.0.0' : rootPkg.version, '1.0.0');

  if (args.includes('--resolve-ci')) {
    const githubRef = process.env.GITHUB_REF || '';
    const githubRefName = process.env.GITHUB_REF_NAME || '';
    const tagInput = parseArgValue('--tag').trim();
    const runNumRaw = parseArgValue('--run-number') || process.env.GITHUB_RUN_NUMBER || '1';
    const runNum = Math.max(1, Number.parseInt(runNumRaw, 10) || 1);

    let appVersion = baseVersion;
    let releaseTag = `v${baseVersion}`;

    if (githubRef.startsWith('refs/tags/v') && githubRefName) {
      appVersion = normalizeSemver(githubRefName, baseVersion);
      releaseTag = githubRefName;
    } else if (tagInput && tagInput.toLowerCase() !== 'auto') {
      appVersion = normalizeSemver(tagInput, baseVersion);
      releaseTag = tagInput.startsWith('v') || tagInput.startsWith('V') ? tagInput : `v${appVersion}`;
    } else {
      const [maj, min, pat] = baseVersion.split('.').map(Number);
      appVersion = `${maj}.${min}.${pat + runNum}`;
      releaseTag = `v${appVersion}`;
    }

    const androidVersionCode = computeAndroidVersionCode(appVersion);
    syncClientPackages(appVersion);

    if (args.includes('--github-output') && process.env.GITHUB_OUTPUT) {
      fs.appendFileSync(
        process.env.GITHUB_OUTPUT,
        `app_version=${appVersion}\nrelease_tag=${releaseTag}\nandroid_version_code=${androidVersionCode}\n`,
        'utf8',
      );
    }

    console.log(`APP_VERSION=${appVersion}`);
    console.log(`RELEASE_TAG=${releaseTag}`);
    console.log(`ANDROID_VERSION_CODE=${androidVersionCode}`);
    return;
  }

  if (args.includes('--local-bump')) {
    const envVersion = (process.env.APP_VERSION || '').trim();
    if (envVersion) {
      const resolved = normalizeSemver(envVersion, baseVersion);
      syncClientPackages(resolved);
      console.log(`检测到构建环境变量 APP_VERSION，已同步客户端版本为 v${resolved}`);
      return;
    }
    if (process.env.CI === 'true') {
      const runNum = Math.max(1, Number.parseInt(process.env.GITHUB_RUN_NUMBER || '1', 10) || 1);
      const [maj, min, pat] = baseVersion.split('.').map(Number);
      const resolved = `${maj}.${min}.${pat + runNum}`;
      syncClientPackages(resolved);
      console.log(`CI 环境已自动递增客户端版本为 v${resolved}`);
      return;
    }
    const nextVersion = bumpSemver(baseVersion, 'patch');
    syncAllPackages(nextVersion);
    console.log(`本地构建版本已自动递增: v${baseVersion} -> v${nextVersion}`);
    return;
  }

  if (args.includes('--bump')) {
    const idx = args.indexOf('--bump');
    const level = ['major', 'minor', 'patch'].includes(args[idx + 1]) ? args[idx + 1] : 'patch';
    const nextVersion = bumpSemver(baseVersion, level);
    syncAllPackages(nextVersion);
    console.log(`三端版本号已更新 (${level}): v${baseVersion} -> v${nextVersion}`);
    return;
  }

  if (args.includes('--set')) {
    const target = parseArgValue('--set');
    const nextVersion = normalizeSemver(target, '');
    if (!nextVersion) {
      console.error('错误：请提供合法的语义版本号，例如：npm run version:set -- 1.2.0');
      process.exit(1);
    }
    syncAllPackages(nextVersion);
    console.log(`三端版本号已统一设置为: v${nextVersion}`);
    return;
  }

  if (args.includes('--sync')) {
    const target = parseArgValue('--sync') || process.env.APP_VERSION || baseVersion;
    const resolved = normalizeSemver(target, baseVersion);
    syncClientPackages(resolved);
    console.log(`客户端版本号已同步为: v${resolved}`);
    return;
  }

  console.log(`当前基础版本: v${baseVersion}`);
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename);
if (isEntrypoint) {
  main();
}
