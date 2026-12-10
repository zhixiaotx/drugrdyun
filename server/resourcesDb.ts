import fs from 'node:fs';
import path from 'node:path';
import type { ResourceItem, ResourcesQueryResponse, ResourcesSummary } from '../src/types/pharma.ts';

interface ResourcesFilePayload {
  meta: ResourcesSummary & { description?: string };
  resources: ResourceItem[];
}

interface ResourcesManifest {
  activeFile?: string;
  updatedAt?: string;
  totalResources?: number;
  snapshots?: unknown[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const MANIFEST_FILE = path.resolve(DATA_DIR, 'resources-manifest.json');
const BASELINE_RESOURCES_FILE = path.resolve(DATA_DIR, 'pharma-resources.json');
const PUBLIC_DATA_DIR = path.resolve(process.cwd(), 'public', 'data');
const PUBLIC_RESOURCES_FILE = path.resolve(PUBLIC_DATA_DIR, 'pharma-resources.json');
const PUBLIC_MANIFEST_FILE = path.resolve(PUBLIC_DATA_DIR, 'resources-manifest.json');

let cachedPayload: ResourcesFilePayload | null = null;
let cachedSourcePath: string | null = null;
let cachedSourceMtimeMs = 0;

function resolveSafeDataFile(filename: string): string | null {
  const baseName = path.basename(filename);
  if (!/^pharma-resources(?:_\d{4}-\d{2}-\d{2}(?:_\d{6}(?:_\d+)?)?)?\.json$/.test(baseName)) {
    return null;
  }
  const resolved = path.resolve(DATA_DIR, baseName);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

/**
 * 解析当前生效的资源库文件路径：
 * 1. 优先读取 data/resources-manifest.json 中指向的 activeFile（增量更新后的带日期快照）
 * 2. 否则查找 data/ 下最新的带日期快照 pharma-resources_YYYY-MM-DD*.json
 * 3. 回退到初始基线文件 data/pharma-resources.json
 */
export function resolveActiveResourcesFile(): string {
  if (fs.existsSync(MANIFEST_FILE)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8')) as ResourcesManifest;
      if (manifest.activeFile) {
        const candidate = resolveSafeDataFile(manifest.activeFile);
        if (candidate && fs.existsSync(candidate)) {
          return candidate;
        }
      }
    } catch {
      // ignore corrupted manifest and fall back to scanning data/
    }
  }

  if (fs.existsSync(DATA_DIR)) {
    const dated = fs
      .readdirSync(DATA_DIR)
      .filter((f) => /^pharma-resources_\d{4}-\d{2}-\d{2}(?:_\d{6}(?:_\d+)?)?\.json$/.test(f))
      .sort()
      .reverse();
    if (dated.length > 0) {
      const candidate = resolveSafeDataFile(dated[0]);
      if (candidate && fs.existsSync(candidate)) {
        return candidate;
      }
    }
  }

  return BASELINE_RESOURCES_FILE;
}

function recomputeSummary(resources: ResourceItem[], cleanedAt?: string): ResourcesSummary {
  const categories: Record<string, number> = {};
  const compendia: Record<string, number> = {};
  const platforms: Record<string, number> = {};

  for (const r of resources) {
    categories[r.category] = (categories[r.category] || 0) + 1;
    compendia[r.compendium] = (compendia[r.compendium] || 0) + 1;
    platforms[r.platform] = (platforms[r.platform] || 0) + 1;
  }

  return {
    cleanedAt: cleanedAt || new Date().toISOString().slice(0, 10),
    totalResources: resources.length,
    categories,
    compendia,
    platforms,
  };
}

export function loadResourcesDatabase(): ResourcesFilePayload {
  const activeFile = resolveActiveResourcesFile();

  if (!fs.existsSync(activeFile)) {
    const empty: ResourcesFilePayload = {
      meta: {
        cleanedAt: new Date().toISOString().slice(0, 10),
        description: '药研智库全站药典专著与制药技术文献数字资源库',
        totalResources: 0,
        categories: {},
        compendia: {},
        platforms: {},
      },
      resources: [],
    };
    cachedPayload = empty;
    cachedSourcePath = activeFile;
    cachedSourceMtimeMs = 0;
    return cachedPayload;
  }

  try {
    const stat = fs.statSync(activeFile);
    if (cachedPayload && cachedSourcePath === activeFile && cachedSourceMtimeMs === stat.mtimeMs) {
      return cachedPayload;
    }

    const raw = fs.readFileSync(activeFile, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ResourcesFilePayload>;
    const resources = Array.isArray(parsed.resources) ? parsed.resources : [];
    const summary = recomputeSummary(resources, parsed.meta?.cleanedAt);
    cachedPayload = {
      meta: {
        ...summary,
        description: parsed.meta?.description || '药研智库全站药典专著与制药技术文献数字资源库',
      },
      resources,
    };
    cachedSourcePath = activeFile;
    cachedSourceMtimeMs = stat.mtimeMs;
    return cachedPayload;
  } catch {
    const empty: ResourcesFilePayload = {
      meta: recomputeSummary([]),
      resources: [],
    };
    cachedPayload = empty;
    return cachedPayload;
  }
}

export function saveResourcesDatabase(resources: ResourceItem[]): ResourcesSummary {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const today = new Date().toISOString().slice(0, 10);
  const currentActive = resolveActiveResourcesFile();
  let targetFile = currentActive;

  // 保护初始基准源文件不被后台人工编辑覆盖：若当前指向基线文件，自动复制到当日文件后写入
  if (path.basename(currentActive) === 'pharma-resources.json') {
    const datedName = `pharma-resources_${today}.json`;
    targetFile = resolveSafeDataFile(datedName) || path.resolve(DATA_DIR, datedName);
    if (fs.existsSync(currentActive) && !fs.existsSync(targetFile)) {
      fs.copyFileSync(currentActive, targetFile);
    }
  }

  const summary = recomputeSummary(resources, today);
  const payload: ResourcesFilePayload = {
    meta: {
      ...summary,
      description: '药研智库全站药典专著与制药技术文献数字资源库（已清洗脱敏）',
    },
    resources,
  };
  const json = JSON.stringify(payload);
  const targetName = path.basename(targetFile);
  const tempFile = path.resolve(DATA_DIR, `.tmp.${targetName}.${process.pid}`);
  if (!tempFile.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp resources database path');
  }
  fs.writeFileSync(tempFile, json, 'utf8');
  fs.renameSync(tempFile, targetFile);

  // 更新清单文件以指向最新日期文件
  let prevManifest: ResourcesManifest = {};
  if (fs.existsSync(MANIFEST_FILE)) {
    try {
      prevManifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8')) as ResourcesManifest;
    } catch {
      prevManifest = {};
    }
  }
  const manifestJson = JSON.stringify(
    {
      activeFile: targetName,
      updatedAt: new Date().toISOString(),
      totalResources: resources.length,
      snapshots: Array.isArray(prevManifest.snapshots) ? prevManifest.snapshots : [],
    },
    null,
    2,
  );
  const tmpManifest = path.resolve(DATA_DIR, `.tmp.manifest.${process.pid}`);
  fs.writeFileSync(tmpManifest, manifestJson, 'utf8');
  fs.renameSync(tmpManifest, MANIFEST_FILE);

  if (fs.existsSync(PUBLIC_DATA_DIR)) {
    const pubTmp = path.resolve(PUBLIC_DATA_DIR, `pharma-resources.${process.pid}.tmp`);
    if (pubTmp.startsWith(PUBLIC_DATA_DIR + path.sep)) {
      fs.writeFileSync(pubTmp, json, 'utf8');
      fs.renameSync(pubTmp, PUBLIC_RESOURCES_FILE);
    }
    const pubManifestTmp = path.resolve(PUBLIC_DATA_DIR, `resources-manifest.${process.pid}.tmp`);
    if (pubManifestTmp.startsWith(PUBLIC_DATA_DIR + path.sep)) {
      fs.writeFileSync(pubManifestTmp, manifestJson, 'utf8');
      fs.renameSync(pubManifestTmp, PUBLIC_MANIFEST_FILE);
    }
  }

  cachedPayload = payload;
  cachedSourcePath = targetFile;
  cachedSourceMtimeMs = fs.statSync(targetFile).mtimeMs;
  return summary;
}

export function queryResources(params: {
  q?: string;
  category?: string;
  compendium?: string;
  platform?: string;
  page?: number;
  limit?: number;
}): ResourcesQueryResponse {
  const db = loadResourcesDatabase();
  const qRaw = (params.q || '').trim().toLowerCase();
  const orBranches = qRaw
    ? qRaw
        .split('|')
        .map((branch) => branch.trim().split(/\s+/).filter(Boolean))
        .filter((terms) => terms.length > 0)
    : [];
  const category = params.category && params.category !== 'ALL' ? params.category : '';
  const compendium = params.compendium && params.compendium !== 'ALL' ? params.compendium : '';
  const platform = params.platform && params.platform !== 'ALL' ? params.platform : '';

  const filtered = db.resources.filter((item) => {
    if (category && item.category !== category) return false;
    if (compendium && item.compendium !== compendium) return false;
    if (platform && item.platform !== platform) return false;
    if (orBranches.length > 0) {
      const hay = `${item.name} ${item.version} ${item.compendium} ${item.format} ${item.category}`.toLowerCase();
      const matchedAnyBranch = orBranches.some((terms) =>
        terms.every((term) => hay.includes(term)),
      );
      if (!matchedAnyBranch) return false;
    }
    return true;
  });

  const limit = Math.min(Math.max(params.limit || 40, 1), 100);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(Math.max(params.page || 1, 1), totalPages);
  const start = (page - 1) * limit;

  return {
    total,
    page,
    limit,
    totalPages,
    items: filtered.slice(start, start + limit),
    summary: db.meta,
  };
}
