import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  Article,
  ArticleCategory,
  CompendiumCode,
  OverviewStats,
  PharmaDatabase,
} from '../src/types/pharma.ts';
import { INITIAL_DB } from './seedData.ts';
import { loadResourcesDatabase } from './resourcesDb.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'pharma-db.json');

// Ensure resolved path remains strictly confined inside DATA_DIR
if (!DB_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid database path configuration');
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadDatabase(): PharmaDatabase {
  ensureDataDir();
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2), 'utf8');
    return structuredClone(INITIAL_DB);
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PharmaDatabase>;
    return {
      monographs: Array.isArray(parsed.monographs) ? parsed.monographs : INITIAL_DB.monographs,
      articles: Array.isArray(parsed.articles) ? parsed.articles : INITIAL_DB.articles,
      calculators: Array.isArray(parsed.calculators) ? parsed.calculators : INITIAL_DB.calculators,
      calculationLogs: Array.isArray(parsed.calculationLogs)
        ? parsed.calculationLogs
        : INITIAL_DB.calculationLogs,
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : INITIAL_DB.inquiries,
      adminUsername:
        typeof parsed.adminUsername === 'string' && parsed.adminUsername.trim()
          ? parsed.adminUsername.trim()
          : null,
      adminCredentialHash:
        typeof parsed.adminCredentialHash === 'string' ? parsed.adminCredentialHash : null,
    };
  } catch {
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2), 'utf8');
    return structuredClone(INITIAL_DB);
  }
}

export function saveDatabase(db: PharmaDatabase): void {
  ensureDataDir();
  const tempFile = path.resolve(DATA_DIR, `pharma-db.${process.pid}.tmp`);
  if (!tempFile.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp database path');
  }
  fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tempFile, DB_FILE);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derivedBuf.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, keyBuf);
}

export function timingSafeStringMatch(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

const COMPENDIUM_META: { code: CompendiumCode; label: string; edition: string }[] = [
  { code: 'ChP', label: '中国药典', edition: 'ChP 2025 / 2020' },
  { code: 'USP-NF', label: '美国药典与处方集', edition: 'USP 48 - NF 43' },
  { code: 'EP', label: '欧洲药典', edition: 'EP 11th Edition' },
  { code: 'BP', label: '英国药典', edition: 'BP 2026 / 2025' },
  { code: 'JP', label: '日本药局方', edition: 'JP XVIII' },
  { code: 'IP', label: '印度药典', edition: 'IP 2022' },
  { code: 'IPh', label: '世界卫生组织国际药典', edition: 'IPh 11th Edition' },
  { code: 'GHP', label: '德国顺势疗法药典', edition: 'GHP / HAB' },
];

const ARTICLE_CATEGORIES: ArticleCategory[] = [
  '质量保证 (QA)',
  '质量控制 (QC)',
  '微生物学 (Microbiology)',
  '验证管理 (Validation)',
  '色谱分析 (Chromatography)',
  '生产与洁净 (Production & Cleaning)',
  '法规与指南 (Regulatory)',
  '制剂通论 (Pharmaceutics)',
];

export function computeOverviewStats(db: PharmaDatabase): OverviewStats {
  const publishedMonographs = db.monographs.filter((m) => m.status === 'published');
  const publishedArticles = db.articles.filter((a) => a.status === 'published');
  const resourcesMeta = loadResourcesDatabase().meta;

  const compendiaDistribution = COMPENDIUM_META.map((item) => ({
    ...item,
    count: publishedMonographs.filter((m) => m.compendia.includes(item.code)).length,
  }));

  const categoryDistribution = ARTICLE_CATEGORIES.map((cat) => ({
    category: cat,
    count: publishedArticles.filter((a: Article) => a.category === cat).length,
  })).filter((c) => c.count > 0);

  return {
    totalMonographs: db.monographs.length,
    publishedMonographs: publishedMonographs.length,
    totalArticles: db.articles.length,
    publishedArticles: publishedArticles.length,
    enabledCalculators: db.calculators.filter((c) => c.enabled).length,
    totalCalculationsLogged: db.calculationLogs.length,
    pendingInquiries: db.inquiries.filter((i) => i.status !== 'resolved').length,
    totalResources: resourcesMeta.totalResources,
    resourceCategories: resourcesMeta.categories,
    resourceCompendia: resourcesMeta.compendia,
    compendiaDistribution,
    categoryDistribution,
  };
}
