#!/usr/bin/env node
/**
 * 药研智库 — 非覆盖式日期增量数据同步脚本
 *
 * 核心原则：
 * 1. 永远不覆盖源文件（如 data/pharma-resources.json 或历史日期快照）。
 * 2. 先将最新基准文件复制为带日期后缀的新文件：data/pharma-resources_YYYY-MM-DD.json
 *    （若当天已存在同名文件，则自动追加 _HHmmss 时间戳防止覆盖）。
 * 3. 支持从上游站点公开 Feed/Sitemap（通过 UPSTREAM_SITE_URL 或 --source）或本地导出文件（--input）
 *    拉取增量条目，自动清洗脱敏、去重合并、更新统计清单。
 * 4. 自动同步最新有效版本到 public/data/pharma-resources.json（供纯静态构建使用），
 *    同时在 data/ 目录完整保留历史与当日所有带日期的快照文件。
 *
 * 用法示例：
 *   node scripts/incremental-update.mjs --input ./new_scan.jsonl
 *   UPSTREAM_SITE_URL=https://example.com node scripts/incremental-update.mjs
 *   node scripts/incremental-update.mjs --source https://example.com --dry-run
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const PUBLIC_DATA_DIR = path.resolve(ROOT_DIR, 'public', 'data');
const MANIFEST_FILE = path.resolve(DATA_DIR, 'resources-manifest.json');
const PUBLIC_MANIFEST_FILE = path.resolve(PUBLIC_DATA_DIR, 'resources-manifest.json');
const PUBLIC_ACTIVE_FILE = path.resolve(PUBLIC_DATA_DIR, 'pharma-resources.json');

const NETDISK_RULES = [
  { name: 'Google Drive', regex: /(?:drive|docs)\.google\.com/i },
  { name: 'MediaFire', regex: /mediafire\.com/i },
  { name: 'MEGA', regex: /mega\.nz|mega\.co\.nz/i },
  { name: 'OneDrive', regex: /1drv\.ms|onedrive\.live\.com/i },
  { name: 'Dropbox', regex: /dropbox\.com|db\.tt/i },
  { name: 'Terabox', regex: /terabox|1024tera/i },
  { name: 'Pixeldrain', regex: /pixeldrain/i },
  { name: 'Gofile', regex: /gofile\.io/i },
  { name: 'Archive.org', regex: /archive\.org/i },
  { name: 'Yandex', regex: /yadi\.sk|disk\.yandex/i },
  { name: 'pCloud', regex: /pcloud/i },
  { name: 'Files.fm', regex: /files\.fm/i },
  { name: '4shared', regex: /4shared\.com/i },
];

const BLOCKED_BRAND_PATTERN = /\bweb\s*of\s*pharma\b|webofpharma/gi;

function printHelp() {
  console.log(`
药研智库 — 非覆盖式日期增量数据同步工具

参数说明:
  --input <path[,path2]>   从本地 JSON / JSONL 文件增量导入（支持 full_scan.jsonl、se_monographs.json、resources.json）
  --source <url>           从上游站点公开接口 (/feeds/posts/default & /sitemap.xml) 拉取增量资源
                           也可通过环境变量 UPSTREAM_SITE_URL 指定
  --date <YYYY-MM-DD>      指定目标文件名日期后缀（默认使用今天日期）
  --skip-if-unchanged      若无新增条目且无新增镜像（新增=0），跳过复制与写入（适合定时 CI）
  --dry-run                仅模拟检查并打印增量统计，不复制也不写入任何文件
  --help                   显示本帮助信息
`);
}

function parseArgs(argv) {
  const args = {
    inputs: [],
    sourceUrl: (process.env.UPSTREAM_SITE_URL || '').trim(),
    date: formatDateLocal(new Date()),
    skipIfUnchanged: false,
    dryRun: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--help' || token === '-h') {
      args.help = true;
    } else if (token === '--dry-run') {
      args.dryRun = true;
    } else if (token === '--skip-if-unchanged') {
      args.skipIfUnchanged = true;
    } else if (token === '--input' && argv[i + 1]) {
      args.inputs.push(
        ...argv[i + 1]
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      );
      i += 1;
    } else if (token === '--source' && argv[i + 1]) {
      args.sourceUrl = argv[i + 1].trim();
      i += 1;
    } else if (token === '--date' && argv[i + 1]) {
      const candidate = argv[i + 1].trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(candidate)) {
        throw new Error(`无效日期格式 "${candidate}"，请使用 YYYY-MM-DD`);
      }
      args.date = candidate;
      i += 1;
    }
  }
  return args;
}

function formatDateLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatTimeCompact(date) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}${mm}${ss}`;
}

function decodeHtmlEntities(str) {
  if (!str) return '';
  return String(str)
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&nbsp;/gi, ' ');
}

function safeDecodeUri(str) {
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
}

function sanitizeText(raw) {
  let s = decodeHtmlEntities(raw || '');
  s = safeDecodeUri(s);
  s = s.replace(BLOCKED_BRAND_PATTERN, ' ');
  s = s.replace(/https?:\/\/[^\s)]+/gi, ' ');
  s = s.replace(/\s*[|–—-]*\s*pdf\s*free\s*(?:pdf\s*)?download/gi, '');
  s = s.replace(/\s*[|–—-]*\s*free\s*(?:pdf\s*)?download/gi, '');
  s = s.replace(/\s+/g, ' ').trim().replace(/^[|–—:,\-\s]+|[|–—:,\-\s]+$/g, '');
  return s;
}

function detectPlatform(url) {
  for (const rule of NETDISK_RULES) {
    if (rule.regex.test(url)) return rule.name;
  }
  return null;
}

function extractDriveFileId(url) {
  const m =
    url.match(/\/file\/d\/([A-Za-z0-9_-]{12,})/) ||
    url.match(/\/d\/([A-Za-z0-9_-]{12,})/) ||
    url.match(/[?&]id=([A-Za-z0-9_-]{12,})/);
  return m ? m[1] : '';
}

function sanitizeCloudUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  let u = rawUrl.trim();
  if (!/^https?:\/\//i.test(u)) return '';
  if (u.includes('${fileId}') || /docs\.google\.com\/forms/i.test(u)) return '';

  // 修复某些拼接脏链接或清洗 MediaFire/Dropbox 网址中的品牌 slug
  if (/https?:\/\/.*https?:\/\//i.test(u)) {
    const parts = u.match(/https?:\/\/[^\s]+/gi);
    const cloudPart = parts?.find((p) => detectPlatform(p) && !/webofpharma/i.test(p));
    if (cloudPart) u = cloudPart;
  }
  if (/webofpharma/i.test(u)) {
    if (/mediafire\.com\/file\/([^/]+)\/([^/?#]+)/i.test(u)) {
      u = u.replace(/(mediafire\.com\/file\/[^/]+\/)([^/?#]+)/i, (_, prefix, fname) => {
        const cleanFile = fname.replace(/webofpharma[-_.]*/gi, '').replace(/^[-_.]+/, '') || 'document.pdf';
        return `${prefix}${cleanFile}`;
      });
    } else if (/dropbox\.com/i.test(u)) {
      u = u.replace(/webofpharma[-_.]*/gi, '');
    } else {
      return '';
    }
  }
  return /webofpharma/i.test(u) ? '' : u;
}

function inferCategory(name, hintCat = '') {
  if (hintCat && [
    '药典专著 (Monograph)',
    'SOP 标准操作规程',
    '药典全书 (Pharmacopoeia)',
    '电子书/教材',
    '表单/记录模板',
    '法规/指南',
    '其他资源',
  ].includes(hintCat)) {
    return hintCat;
  }
  const t = name.toLowerCase();
  if (/\bsop\b|standard operating procedure/i.test(t)) return 'SOP 标准操作规程';
  if (/pharmacop|usp\s*\d|british\s+pharmacop|european\s+pharmacop|japanese\s+pharmacop/i.test(t) && !/monograph/i.test(t)) {
    return /vol|volume|edition|complete|20\d{2}/i.test(t) && !/\b[a-z]+(?:ol|ine|ide|ate)\b/i.test(t)
      ? '药典全书 (Pharmacopoeia)'
      : '药典专著 (Monograph)';
  }
  if (/\bich\b|\bwho\b|\bfda\b|\bema\b|guideline|guidance|gmp|validation/i.test(t)) return '法规/指南';
  if (/form|checklist|template|logbook|record/i.test(t)) return '表单/记录模板';
  if (/handbook|textbook|edition|manual|pharmaceutics|chemistry/i.test(t)) return '电子书/教材';
  return '药典专著 (Monograph)';
}

function inferCompendium(name, hintComp = '') {
  if (hintComp && !/webofpharma/i.test(hintComp)) return hintComp;
  const t = name.toLowerCase();
  if (/\busp\b|\bnf\b|usp-nf/i.test(t)) return 'USP-NF';
  if (/\bbp\b|british\s+pharmacop/i.test(t)) return 'BP';
  if (/\bep\b|european\s+pharmacop|ph\.?\s*eur/i.test(t)) return 'EP';
  if (/\bjp\b|japanese\s+pharmacop/i.test(t)) return 'JP';
  if (/\biph\b|international\s+pharmacop/i.test(t)) return 'IPh';
  if (/\bchp\b|chinese\s+pharmacop/i.test(t)) return 'ChP';
  if (/\bip\b|indian\s+pharmacop/i.test(t)) return 'IP';
  if (/pharmacop/i.test(t)) return '综合药典';
  return '通用/技术文献';
}

function inferVersion(name, hintVer = '') {
  if (hintVer && hintVer !== '—') return hintVer;
  const years = [...new Set(name.match(/\b(?:19|20)\d{2}\b/g) || [])].sort();
  if (years.length > 0) return years.join(' / ');
  const usp = name.match(/\bUSP\s*(\d{1,2})\b/i);
  if (usp) return `USP ${usp[1]}`;
  return '标准版';
}

function inferFormat(url, name, hintFmt = '') {
  if (hintFmt) return hintFmt;
  const lower = `${url} ${name}`.toLowerCase();
  if (/\.xlsx?(\?|$)/.test(lower)) return 'Excel';
  if (/\.docx?(\?|$)/.test(lower)) return 'Word';
  if (/\.zip|\.rar|\.7z/.test(lower)) return '压缩包';
  return 'PDF（推定）';
}

function buildDedupeKey(platform, fileId, url) {
  if (platform === 'Google Drive' && fileId && /^[A-Za-z0-9_-]{12,}$/.test(fileId)) {
    return `gdrive:${fileId}`;
  }
  return `url:${url.replace(/\/+$/, '').toLowerCase()}`;
}

function recomputeSummary(resources, date, prevMeta = {}, extraUpdateMeta = null) {
  const categories = {};
  const compendia = {};
  const platforms = {};

  for (const r of resources) {
    categories[r.category] = (categories[r.category] || 0) + 1;
    compendia[r.compendium] = (compendia[r.compendium] || 0) + 1;
    platforms[r.platform] = (platforms[r.platform] || 0) + 1;
  }

  return {
    cleanedAt: date,
    description: prevMeta.description || '药研智库全站药典专著与制药技术文献数字资源库（已清洗脱敏）',
    totalResources: resources.length,
    categories,
    compendia,
    platforms,
    ...(extraUpdateMeta ? { incrementalUpdate: extraUpdateMeta } : {}),
  };
}

/**
 * 找到 data/ 下当前最新的基准源文件（优先匹配已有最新日期快照，其次回退 data/pharma-resources.json）
 */
function resolveBaselineFile() {
  if (!fs.existsSync(DATA_DIR)) {
    throw new Error(`未找到数据目录: ${DATA_DIR}`);
  }
  const files = fs.readdirSync(DATA_DIR);
  const dated = files
    .filter((f) => /^pharma-resources_\d{4}-\d{2}-\d{2}(?:_\d{6})?\.json$/.test(f))
    .sort()
    .reverse();

  if (dated.length > 0) {
    return path.resolve(DATA_DIR, dated[0]);
  }
  const primary = path.resolve(DATA_DIR, 'pharma-resources.json');
  if (fs.existsSync(primary)) {
    return primary;
  }
  throw new Error('data/ 目录下未找到基准资源库 pharma-resources.json');
}

/**
 * 生成绝不覆盖已有文件的带日期新文件名
 */
function allocateDatedTargetPath(date) {
  const baseCandidate = path.resolve(DATA_DIR, `pharma-resources_${date}.json`);
  if (!fs.existsSync(baseCandidate)) {
    return baseCandidate;
  }
  const stamp = formatTimeCompact(new Date());
  let candidate = path.resolve(DATA_DIR, `pharma-resources_${date}_${stamp}.json`);
  let seq = 1;
  while (fs.existsSync(candidate)) {
    candidate = path.resolve(DATA_DIR, `pharma-resources_${date}_${stamp}_${seq}.json`);
    seq += 1;
  }
  return candidate;
}

function normalizeCandidateRecordsFromInput(filePath) {
  const absPath = path.resolve(ROOT_DIR, filePath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`输入文件不存在: ${filePath}`);
  }
  const raw = fs.readFileSync(absPath, 'utf8').trim();
  if (!raw) return [];

  const candidates = [];

  const pushLinkCandidate = (name, url, extra = {}) => {
    const cleanUrl = sanitizeCloudUrl(url);
    if (!cleanUrl) return;
    const platform = detectPlatform(cleanUrl);
    if (!platform) return;
    const cleanName = sanitizeText(name) || extra.fallbackTitle || '未命名文献资源';
    const fileId = platform === 'Google Drive' ? extractDriveFileId(cleanUrl) || cleanUrl : cleanUrl;
    candidates.push({
      name: cleanName,
      category: inferCategory(cleanName, extra.category),
      compendium: inferCompendium(cleanName, extra.compendium),
      version: inferVersion(cleanName, extra.version),
      format: inferFormat(cleanUrl, cleanName, extra.format),
      platform,
      fileId,
      url: cleanUrl,
    });
  };

  if (absPath.endsWith('.jsonl')) {
    for (const line of raw.split(/\r?\n/)) {
      if (!line.trim()) continue;
      const row = JSON.parse(line);
      if (row.ok === false && !row.url) continue;
      const pageTitle = sanitizeText(row.h1 || row.page_title || '');
      if (Array.isArray(row.links)) {
        for (const lnk of row.links) {
          pushLinkCandidate(lnk.text || pageTitle, lnk.href, { fallbackTitle: pageTitle });
        }
      } else if (row.url) {
        pushLinkCandidate(row.name || pageTitle, row.url, row);
      }
    }
    return candidates;
  }

  const parsed = JSON.parse(raw);
  const rows = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed.resources)
      ? parsed.resources
      : [];

  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    if (row.pdfUrl) {
      pushLinkCandidate(row.title, row.pdfUrl, {
        category: '药典专著 (Monograph)',
        compendium: row.book,
      });
    } else if (row.url) {
      pushLinkCandidate(row.name || row.title, row.url, row);
    }
  }
  return candidates;
}

async function fetchTextWithTimeout(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'PharmaKnowledgeBot/1.0 (+incremental-sync)',
        Accept: 'application/json, application/xml, text/html;q=0.9',
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} (${url})`);
    }
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function extractUrlsFromHtml(html) {
  const results = [];
  const anchorRe = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = anchorRe.exec(html)) !== null) {
    const href = decodeHtmlEntities(match[1]);
    const text = decodeHtmlEntities(match[2].replace(/<[^>]+>/g, ' '));
    results.push({ href, text });
  }
  const plainUrlRe = /https?:\/\/(?:drive|docs)\.google\.com\/[^\s"'<>)]+|https?:\/\/(?:www\.)?(?:mediafire\.com|mega\.nz|1drv\.ms|onedrive\.live\.com|dropbox\.com)\/[^\s"'<>)]+/gi;
  while ((match = plainUrlRe.exec(html)) !== null) {
    results.push({ href: decodeHtmlEntities(match[0]), text: '' });
  }
  return results;
}

async function fetchCandidatesFromUpstream(sourceBaseUrl) {
  const base = sourceBaseUrl.replace(/\/+$/, '');
  const candidates = [];
  const maxPages = 20;
  const pageSize = 150;

  for (let page = 0; page < maxPages; page += 1) {
    const startIndex = page * pageSize + 1;
    const feedUrl = `${base}/feeds/posts/default?alt=json&max-results=${pageSize}&start-index=${startIndex}`;
    const raw = await fetchTextWithTimeout(feedUrl);
    const json = JSON.parse(raw);
    const entries = json?.feed?.entry || [];
    if (!Array.isArray(entries) || entries.length === 0) break;

    for (const entry of entries) {
      const rawTitle = entry?.title?.$t || '';
      const cleanTitle = sanitizeText(rawTitle);
      const htmlBody = entry?.content?.$t || entry?.summary?.$t || '';
      const labels = Array.isArray(entry?.category) ? entry.category.map((c) => c.term) : [];
      const extractedLinks = extractUrlsFromHtml(htmlBody);

      for (const link of extractedLinks) {
        const cleanUrl = sanitizeCloudUrl(link.href);
        if (!cleanUrl) continue;
        const platform = detectPlatform(cleanUrl);
        if (!platform) continue;

        const anchorName = sanitizeText(link.text);
        const finalName =
          anchorName && !/^(download|here|click|view|link|pdf)$/i.test(anchorName)
            ? anchorName
            : cleanTitle || '未命名文献资源';
        const fileId = platform === 'Google Drive' ? extractDriveFileId(cleanUrl) || cleanUrl : cleanUrl;

        candidates.push({
          name: finalName,
          category: inferCategory(`${finalName} ${cleanTitle} ${labels.join(' ')}`),
          compendium: inferCompendium(`${finalName} ${cleanTitle}`),
          version: inferVersion(`${finalName} ${cleanTitle}`),
          format: inferFormat(cleanUrl, finalName),
          platform,
          fileId,
          url: cleanUrl,
        });
      }
    }

    if (entries.length < pageSize) break;
  }

  return candidates;
}

function updateManifestFiles(activeFileName, totalResources, syncRecord) {
  let prevHistory = [];
  if (fs.existsSync(MANIFEST_FILE)) {
    try {
      const existing = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
      if (Array.isArray(existing.snapshots)) {
        prevHistory = existing.snapshots;
      }
    } catch {
      // ignore corrupted manifest and rebuild cleanly
    }
  }

  const nextManifest = {
    activeFile: activeFileName,
    updatedAt: new Date().toISOString(),
    totalResources,
    snapshots: [syncRecord, ...prevHistory].slice(0, 50),
  };

  const manifestJson = JSON.stringify(nextManifest, null, 2);
  const tmpManifest = path.resolve(DATA_DIR, `resources-manifest.${process.pid}.tmp`);
  fs.writeFileSync(tmpManifest, manifestJson, 'utf8');
  fs.renameSync(tmpManifest, MANIFEST_FILE);

  if (fs.existsSync(PUBLIC_DATA_DIR)) {
    const tmpPubManifest = path.resolve(PUBLIC_DATA_DIR, `resources-manifest.${process.pid}.tmp`);
    fs.writeFileSync(tmpPubManifest, manifestJson, 'utf8');
    fs.renameSync(tmpPubManifest, PUBLIC_MANIFEST_FILE);
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    process.exit(0);
  }

  const baselinePath = resolveBaselineFile();
  const baselineName = path.basename(baselinePath);
  const targetPath = allocateDatedTargetPath(args.date);
  const targetName = path.basename(targetPath);

  console.log(`[1/4] 定位基准源文件: data/${baselineName}`);
  const baselineRaw = fs.readFileSync(baselinePath, 'utf8');
  const baselinePayload = JSON.parse(baselineRaw);
  const existingResources = Array.isArray(baselinePayload.resources)
    ? baselinePayload.resources
    : [];

  // 构建去重索引并寻找当前最大 res-<N> 编号
  const indexByKey = new Map();
  let maxIdNum = 0;
  for (let idx = 0; idx < existingResources.length; idx += 1) {
    const item = existingResources[idx];
    const idMatch = String(item.id || '').match(/^res-(\d+)$/);
    if (idMatch) {
      maxIdNum = Math.max(maxIdNum, Number.parseInt(idMatch[1], 10));
    }
    const key = buildDedupeKey(item.platform, item.fileId, item.url);
    indexByKey.set(key, idx);
    if (item.url) {
      indexByKey.set(`url:${item.url.replace(/\/+$/, '').toLowerCase()}`, idx);
    }
  }

  let candidateRecords = [];
  if (args.inputs.length > 0) {
    for (const inputPath of args.inputs) {
      const loaded = normalizeCandidateRecordsFromInput(inputPath);
      console.log(`      从本地文件导入候选条目: ${inputPath} -> ${loaded.length} 条可用网盘链接`);
      candidateRecords.push(...loaded);
    }
  }
  if (args.sourceUrl) {
    console.log(`      正在从上游 Feed 增量检索新发布文章: ${args.sourceUrl}`);
    const fetched = await fetchCandidatesFromUpstream(args.sourceUrl);
    console.log(`      上游共解析出 ${fetched.length} 条网盘链接`);
    candidateRecords.push(...fetched);
  }

  if (args.inputs.length === 0 && !args.sourceUrl) {
    console.log('      未传入 --input 或 --source，将执行基准库安全快照复制与清洗校验模式。');
  }

  // 在内存中克隆现有数组并合并增量（不修改原文件）
  const mergedResources = existingResources.map((item) => ({
    ...item,
    ...(Array.isArray(item.urlVariants) ? { urlVariants: [...item.urlVariants] } : {}),
  }));

  let addedCount = 0;
  let updatedVariantsCount = 0;
  let skippedDuplicates = 0;

  for (const cand of candidateRecords) {
    const primaryKey = buildDedupeKey(cand.platform, cand.fileId, cand.url);
    const urlKey = `url:${cand.url.replace(/\/+$/, '').toLowerCase()}`;
    const existingIdx = indexByKey.get(primaryKey) ?? indexByKey.get(urlKey);

    if (existingIdx !== undefined) {
      const existing = mergedResources[existingIdx];
      const allUrls = new Set([existing.url, ...(existing.urlVariants || [])]);
      if (!allUrls.has(cand.url)) {
        existing.urlVariants = [...(existing.urlVariants || []), cand.url];
        updatedVariantsCount += 1;
        indexByKey.set(urlKey, existingIdx);
      } else {
        skippedDuplicates += 1;
      }
      continue;
    }

    maxIdNum += 1;
    const newItem = {
      id: `res-${maxIdNum}`,
      ...cand,
    };
    const newIdx = mergedResources.length;
    mergedResources.push(newItem);
    indexByKey.set(primaryKey, newIdx);
    indexByKey.set(urlKey, newIdx);
    addedCount += 1;
  }

  if (args.dryRun) {
    console.log(`[模拟运行 --dry-run] 未修改或生成任何文件`);
    console.log(`  原基准文件 (保持不动): data/${baselineName} (${existingResources.length} 条)`);
    console.log(`  计划生成新日期文件:    data/${targetName}`);
    console.log(`  新增条目: ${addedCount} | 新增备用镜像: ${updatedVariantsCount} | 跳过重复: ${skippedDuplicates}`);
    process.exit(0);
  }

  if (args.skipIfUnchanged && addedCount === 0 && updatedVariantsCount === 0) {
    console.log(`[跳过快照] 未检测到新增条目或备用镜像（skip-if-unchanged），原基准文件 data/${baselineName} 保持不变。`);
    process.exit(0);
  }

  // 第 2 步：严格“先复制原文件再增量写入新文件”，绝对不修改原文件
  fs.copyFileSync(baselinePath, targetPath);
  console.log(`[2/4] 已先复制原文件至新日期快照: data/${targetName}（源文件 data/${baselineName} 完好保留）`);

  const incrementalMeta = {
    baseFile: baselineName,
    targetFile: targetName,
    syncedAt: new Date().toISOString(),
    addedCount,
    updatedVariantsCount,
    skippedDuplicates,
  };

  const nextPayload = {
    meta: recomputeSummary(mergedResources, args.date, baselinePayload.meta, incrementalMeta),
    resources: mergedResources,
  };

  // 安全自检：确保写入前没有任何残留品牌关键词
  const serialized = JSON.stringify(nextPayload);
  if (/webofpharma/i.test(serialized)) {
    fs.unlinkSync(targetPath);
    throw new Error('安全校验失败：增量数据中检测到未清除的原始来源标识，已中止写入并回滚副本。');
  }

  const tmpTarget = path.resolve(DATA_DIR, `.tmp.${targetName}.${process.pid}`);
  fs.writeFileSync(tmpTarget, serialized, 'utf8');
  fs.renameSync(tmpTarget, targetPath);
  console.log(
    `[3/4] 增量写入完成 -> 共 ${mergedResources.length} 条（新增 ${addedCount} 条，补充镜像 ${updatedVariantsCount} 条，去重跳过 ${skippedDuplicates} 条）`,
  );

  // 更新 manifest 与静态打包用 public/data/pharma-resources.json（只保留单份最新资源供 dist 打包，避免静态包体积膨胀）
  if (!fs.existsSync(PUBLIC_DATA_DIR)) {
    fs.mkdirSync(PUBLIC_DATA_DIR, { recursive: true });
  }
  const tmpPub = path.resolve(PUBLIC_DATA_DIR, `.tmp.pharma-resources.${process.pid}`);
  fs.writeFileSync(tmpPub, serialized, 'utf8');
  fs.renameSync(tmpPub, PUBLIC_ACTIVE_FILE);

  updateManifestFiles(targetName, mergedResources.length, incrementalMeta);
  console.log(`[4/4] 已更新清单 data/resources-manifest.json 并同步静态资源副本 public/data/pharma-resources.json`);
}

main().catch((err) => {
  console.error('❌ 增量同步失败:', err instanceof Error ? err.message : err);
  process.exit(1);
});
