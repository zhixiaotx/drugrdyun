import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  computeOverviewStats,
  hashPassword,
  loadDatabase,
  saveDatabase,
  timingSafeStringMatch,
  verifyPassword,
} from './server/db.ts';
import {
  loadResourcesDatabase,
  queryResources,
  saveResourcesDatabase,
} from './server/resourcesDb.ts';
import type {
  Article,
  ArticleCategory,
  CompendiumCode,
  Inquiry,
  InquiryStatus,
  Monograph,
  MonographCategory,
  PublishStatus,
  ResourceItem,
} from './src/types/pharma.ts';

dotenv.config();

const PORT = 3000;
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const VALID_COMPENDIA: CompendiumCode[] = [
  'USP-NF',
  'BP',
  'EP',
  'ChP',
  'JP',
  'IP',
  'IPh',
  'GHP',
];

const VALID_MONO_CATEGORIES: MonographCategory[] = [
  '原料药 (API)',
  '药用辅料 (Excipient)',
  '制剂专论 (Dosage Form)',
  '制药用水 (Pharma Water)',
  '生物与植物药 (Botanical & Biologics)',
];

const VALID_ARTICLE_CATEGORIES: ArticleCategory[] = [
  '质量保证 (QA)',
  '质量控制 (QC)',
  '微生物学 (Microbiology)',
  '验证管理 (Validation)',
  '色谱分析 (Chromatography)',
  '生产与洁净 (Production & Cleaning)',
  '法规与指南 (Regulatory)',
  '制剂通论 (Pharmaceutics)',
];

interface SessionPayload {
  role: 'admin';
  username: string;
  exp: number;
  nonce: string;
}

function signAdminToken(username: string): string {
  const payload: SessionPayload = {
    role: 'admin',
    username,
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
    nonce: crypto.randomBytes(12).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function parseVerifiedAdminToken(token: string | undefined): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now()) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function verifyAdminToken(token: string | undefined): boolean {
  return parseVerifiedAdminToken(token) !== null;
}

function getBearerToken(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return auth.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = getBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: '管理员会话无效或已过期，请重新登录。' });
    return;
  }
  next();
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeStringArray(value: unknown, maxItems = 20, maxLen = 240): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Ensure initial DBs exist on startup
  loadDatabase();
  loadResourcesDatabase();

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Public overview
  app.get('/api/overview', (_req, res) => {
    const db = loadDatabase();
    res.json(computeOverviewStats(db));
  });

  // Admin auth status
  app.get('/api/admin/auth/status', (req, res) => {
    const db = loadDatabase();
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() ?? '';
    const hasEnvPasscode = envPasscode.length > 0;
    const hasSavedHash = Boolean(db.adminCredentialHash);
    const session = parseVerifiedAdminToken(getBearerToken(req));
    res.json({
      configured: hasEnvPasscode || hasSavedHash,
      needsBootstrap: !hasEnvPasscode && !hasSavedHash,
      envManaged: hasEnvPasscode,
      authenticated: session !== null,
      username: session?.username ?? null,
    });
  });

  // First-run admin bootstrap (only works when no env passcode and no saved hash)
  app.post('/api/admin/auth/bootstrap', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() ?? '';
    if (envPasscode.length > 0) {
      res.status(403).json({ error: '管理员账号密码已通过环境变量配置，无法重复初始化。' });
      return;
    }
    const db = loadDatabase();
    if (db.adminCredentialHash) {
      res.status(409).json({ error: '管理员账号密码已完成初始化，请直接登录。' });
      return;
    }
    const envDefaultUsername = process.env.ADMIN_USERNAME?.trim() ?? '';
    const username = sanitizeText(req.body?.username, 64) || envDefaultUsername;
    const password = sanitizeText(req.body?.password, 128);
    if (username.length < 2) {
      res.status(400).json({ error: '管理员账号长度至少需要 2 个字符。' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: '管理员密码长度至少需要 6 位字符。' });
      return;
    }
    db.adminUsername = username;
    db.adminCredentialHash = hashPassword(password);
    saveDatabase(db);
    const token = signAdminToken(username);
    res.status(201).json({ token, username });
  });

  // Admin login
  app.post('/api/admin/auth/login', (req, res) => {
    const username = sanitizeText(req.body?.username, 64);
    const password = sanitizeText(req.body?.password, 128);
    if (!username || !password) {
      res.status(400).json({ error: '请输入管理员账号与密码。' });
      return;
    }
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() ?? '';
    const envUsername = (process.env.ADMIN_USERNAME?.trim() || 'admin');
    const db = loadDatabase();

    let valid = false;
    let verifiedUsername = username;
    if (envPasscode.length > 0) {
      valid =
        timingSafeStringMatch(username.toLowerCase(), envUsername.toLowerCase()) &&
        timingSafeStringMatch(password, envPasscode);
      verifiedUsername = envUsername;
    } else if (db.adminCredentialHash) {
      const savedUsername = db.adminUsername?.trim() || process.env.ADMIN_USERNAME?.trim() || 'admin';
      valid =
        timingSafeStringMatch(username.toLowerCase(), savedUsername.toLowerCase()) &&
        verifyPassword(password, db.adminCredentialHash);
      verifiedUsername = savedUsername;
    } else {
      res.status(409).json({ error: '尚未设置管理员账号密码，请先完成首次初始化。' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: '管理员账号或密码不正确。' });
      return;
    }

    res.json({ token: signAdminToken(verifiedUsername), username: verifiedUsername });
  });

  // Monographs (Public read published; Admin reads all)
  app.get('/api/monographs', (req, res) => {
    const db = loadDatabase();
    const isAdmin = verifyAdminToken(getBearerToken(req));
    const q = sanitizeText(req.query.q, 100).toLowerCase();
    const compendium = sanitizeText(req.query.compendium, 20);
    const category = sanitizeText(req.query.category, 60);
    const includeDrafts = isAdmin && req.query.includeDrafts === 'true';

    let list = db.monographs.filter((m) => (includeDrafts ? true : m.status === 'published'));

    if (q) {
      list = list.filter(
        (m) =>
          m.nameCn.toLowerCase().includes(q) ||
          m.nameEn.toLowerCase().includes(q) ||
          m.casNumber.toLowerCase().includes(q) ||
          m.chapterCode.toLowerCase().includes(q) ||
          m.definition.toLowerCase().includes(q),
      );
    }
    if (compendium && compendium !== 'ALL') {
      list = list.filter((m) => m.compendia.includes(compendium as CompendiumCode));
    }
    if (category && category !== 'ALL') {
      list = list.filter((m) => m.category === category);
    }

    res.json(list);
  });

  app.post('/api/monographs', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    const nameCn = sanitizeText(body.nameCn, 120);
    const nameEn = sanitizeText(body.nameEn, 120);
    if (!nameCn || !nameEn) {
      res.status(400).json({ error: '中文名称与英文名称为必填项。' });
      return;
    }

    const compendia = Array.isArray(body.compendia)
      ? body.compendia.filter((c: unknown): c is CompendiumCode =>
          VALID_COMPENDIA.includes(c as CompendiumCode),
        )
      : [];
    if (compendia.length === 0) {
      res.status(400).json({ error: '请至少选择一个收录药典。' });
      return;
    }

    const category = VALID_MONO_CATEGORIES.includes(body.category)
      ? (body.category as MonographCategory)
      : '原料药 (API)';

    const status: PublishStatus = body.status === 'draft' ? 'draft' : 'published';

    const newMono: Monograph = {
      id: `mono-${crypto.randomBytes(4).toString('hex')}`,
      nameCn,
      nameEn,
      casNumber: sanitizeText(body.casNumber, 40) || 'N/A',
      molecularFormula: sanitizeText(body.molecularFormula, 80) || 'N/A',
      molecularWeight: sanitizeText(body.molecularWeight, 40) || 'N/A',
      category,
      compendia,
      edition: sanitizeText(body.edition, 120) || 'ChP 2025 / USP 48',
      chapterCode: sanitizeText(body.chapterCode, 80) || '标准专论',
      definition: sanitizeText(body.definition, 1200),
      appearance: sanitizeText(body.appearance, 600),
      identification: sanitizeStringArray(body.identification, 12, 300),
      assaySpec: sanitizeText(body.assaySpec, 500),
      impurityLimits: sanitizeText(body.impurityLimits, 800),
      microbialLimits: sanitizeText(body.microbialLimits, 500),
      storage: sanitizeText(body.storage, 300),
      relatedChapters: sanitizeStringArray(body.relatedChapters, 10, 120),
      status,
      updatedAt: new Date().toISOString(),
      views: 0,
    };

    const db = loadDatabase();
    db.monographs.unshift(newMono);
    saveDatabase(db);
    res.status(201).json(newMono);
  });

  app.put('/api/monographs/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const db = loadDatabase();
    const idx = db.monographs.findIndex((m) => m.id === id);
    if (idx === -1) {
      res.status(404).json({ error: '未找到指定药典专论。' });
      return;
    }
    const existing = db.monographs[idx];
    const body = req.body ?? {};

    const compendia = Array.isArray(body.compendia)
      ? body.compendia.filter((c: unknown): c is CompendiumCode =>
          VALID_COMPENDIA.includes(c as CompendiumCode),
        )
      : existing.compendia;

    const updated: Monograph = {
      ...existing,
      nameCn: sanitizeText(body.nameCn, 120) || existing.nameCn,
      nameEn: sanitizeText(body.nameEn, 120) || existing.nameEn,
      casNumber: sanitizeText(body.casNumber, 40) || existing.casNumber,
      molecularFormula: sanitizeText(body.molecularFormula, 80) || existing.molecularFormula,
      molecularWeight: sanitizeText(body.molecularWeight, 40) || existing.molecularWeight,
      category: VALID_MONO_CATEGORIES.includes(body.category)
        ? body.category
        : existing.category,
      compendia: compendia.length > 0 ? compendia : existing.compendia,
      edition: sanitizeText(body.edition, 120) || existing.edition,
      chapterCode: sanitizeText(body.chapterCode, 80) || existing.chapterCode,
      definition:
        typeof body.definition === 'string'
          ? sanitizeText(body.definition, 1200)
          : existing.definition,
      appearance:
        typeof body.appearance === 'string'
          ? sanitizeText(body.appearance, 600)
          : existing.appearance,
      identification: Array.isArray(body.identification)
        ? sanitizeStringArray(body.identification, 12, 300)
        : existing.identification,
      assaySpec:
        typeof body.assaySpec === 'string'
          ? sanitizeText(body.assaySpec, 500)
          : existing.assaySpec,
      impurityLimits:
        typeof body.impurityLimits === 'string'
          ? sanitizeText(body.impurityLimits, 800)
          : existing.impurityLimits,
      microbialLimits:
        typeof body.microbialLimits === 'string'
          ? sanitizeText(body.microbialLimits, 500)
          : existing.microbialLimits,
      storage:
        typeof body.storage === 'string' ? sanitizeText(body.storage, 300) : existing.storage,
      relatedChapters: Array.isArray(body.relatedChapters)
        ? sanitizeStringArray(body.relatedChapters, 10, 120)
        : existing.relatedChapters,
      status: body.status === 'draft' || body.status === 'published' ? body.status : existing.status,
      updatedAt: new Date().toISOString(),
    };

    db.monographs[idx] = updated;
    saveDatabase(db);
    res.json(updated);
  });

  app.delete('/api/monographs/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const db = loadDatabase();
    const next = db.monographs.filter((m) => m.id !== id);
    if (next.length === db.monographs.length) {
      res.status(404).json({ error: '未找到指定药典专论。' });
      return;
    }
    db.monographs = next;
    saveDatabase(db);
    res.json({ deleted: id });
  });

  // Articles / SOPs
  app.get('/api/articles', (req, res) => {
    const db = loadDatabase();
    const isAdmin = verifyAdminToken(getBearerToken(req));
    const q = sanitizeText(req.query.q, 100).toLowerCase();
    const category = sanitizeText(req.query.category, 60);
    const includeDrafts = isAdmin && req.query.includeDrafts === 'true';

    let list = db.articles.filter((a) => (includeDrafts ? true : a.status === 'published'));

    if (q) {
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.sopCode.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.keywords.some((k) => k.toLowerCase().includes(q)),
      );
    }
    if (category && category !== 'ALL') {
      list = list.filter((a) => a.category === category);
    }

    res.json(list);
  });

  app.post('/api/articles', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    const title = sanitizeText(body.title, 180);
    if (!title) {
      res.status(400).json({ error: '文章或 SOP 标题不能为空。' });
      return;
    }

    const category = VALID_ARTICLE_CATEGORIES.includes(body.category)
      ? (body.category as ArticleCategory)
      : '质量保证 (QA)';

    const sections = Array.isArray(body.sections)
      ? body.sections
          .filter((s: unknown) => typeof s === 'object' && s !== null)
          .slice(0, 15)
          .map((s: Record<string, unknown>) => ({
            heading: sanitizeText(s.heading, 120) || '章节正文',
            body: sanitizeText(s.body, 3000),
            bullets: sanitizeStringArray(s.bullets, 10, 300),
          }))
      : [];

    const today = new Date().toISOString().slice(0, 10);
    const newArticle: Article = {
      id: `art-${crypto.randomBytes(4).toString('hex')}`,
      title,
      sopCode: sanitizeText(body.sopCode, 40) || 'SOP-DOC-NEW',
      category,
      department: sanitizeText(body.department, 80) || '质量与生产部',
      regulatoryBasis: sanitizeText(body.regulatoryBasis, 160) || 'GMP / ICH 指南',
      summary: sanitizeText(body.summary, 600),
      readMinutes:
        typeof body.readMinutes === 'number' && body.readMinutes >= 1 && body.readMinutes <= 120
          ? Math.round(body.readMinutes)
          : 6,
      sections:
        sections.length > 0
          ? sections
          : [{ heading: '1. 核心规程概述', body: sanitizeText(body.summary, 2000) || title }],
      keywords: sanitizeStringArray(body.keywords, 10, 40),
      status: body.status === 'draft' ? 'draft' : 'published',
      publishedAt: today,
      updatedAt: today,
      views: 0,
    };

    const db = loadDatabase();
    db.articles.unshift(newArticle);
    saveDatabase(db);
    res.status(201).json(newArticle);
  });

  app.put('/api/articles/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const db = loadDatabase();
    const idx = db.articles.findIndex((a) => a.id === id);
    if (idx === -1) {
      res.status(404).json({ error: '未找到指定技术文档。' });
      return;
    }
    const existing = db.articles[idx];
    const body = req.body ?? {};
    const sections = Array.isArray(body.sections)
      ? body.sections
          .filter((s: unknown) => typeof s === 'object' && s !== null)
          .slice(0, 15)
          .map((s: Record<string, unknown>) => ({
            heading: sanitizeText(s.heading, 120) || '章节正文',
            body: sanitizeText(s.body, 3000),
            bullets: sanitizeStringArray(s.bullets, 10, 300),
          }))
      : existing.sections;

    const updated: Article = {
      ...existing,
      title: sanitizeText(body.title, 180) || existing.title,
      sopCode: sanitizeText(body.sopCode, 40) || existing.sopCode,
      category: VALID_ARTICLE_CATEGORIES.includes(body.category)
        ? body.category
        : existing.category,
      department: sanitizeText(body.department, 80) || existing.department,
      regulatoryBasis: sanitizeText(body.regulatoryBasis, 160) || existing.regulatoryBasis,
      summary: typeof body.summary === 'string' ? sanitizeText(body.summary, 600) : existing.summary,
      readMinutes:
        typeof body.readMinutes === 'number' && body.readMinutes >= 1 && body.readMinutes <= 120
          ? Math.round(body.readMinutes)
          : existing.readMinutes,
      sections: sections.length > 0 ? sections : existing.sections,
      keywords: Array.isArray(body.keywords)
        ? sanitizeStringArray(body.keywords, 10, 40)
        : existing.keywords,
      status: body.status === 'draft' || body.status === 'published' ? body.status : existing.status,
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    db.articles[idx] = updated;
    saveDatabase(db);
    res.json(updated);
  });

  app.delete('/api/articles/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const db = loadDatabase();
    const next = db.articles.filter((a) => a.id !== id);
    if (next.length === db.articles.length) {
      res.status(404).json({ error: '未找到指定技术文档。' });
      return;
    }
    db.articles = next;
    saveDatabase(db);
    res.json({ deleted: id });
  });

  // Calculators config & calculation logs
  app.get('/api/calculators/config', (_req, res) => {
    const db = loadDatabase();
    res.json(db.calculators);
  });

  app.put('/api/calculators/config/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const db = loadDatabase();
    const idx = db.calculators.findIndex((c) => c.id === id);
    if (idx === -1) {
      res.status(404).json({ error: '未找到指定计算器配置。' });
      return;
    }
    const existing = db.calculators[idx];
    const body = req.body ?? {};
    const thresholdValue =
      typeof body.thresholdValue === 'number' && Number.isFinite(body.thresholdValue)
        ? body.thresholdValue
        : existing.thresholdValue;

    const updated = {
      ...existing,
      enabled: typeof body.enabled === 'boolean' ? body.enabled : existing.enabled,
      thresholdValue,
      notes: typeof body.notes === 'string' ? sanitizeText(body.notes, 500) : existing.notes,
    };
    db.calculators[idx] = updated;
    saveDatabase(db);
    res.json(updated);
  });

  app.post('/api/calculators/logs', (req, res) => {
    const body = req.body ?? {};
    const calculatorId = sanitizeText(body.calculatorId, 80);
    const calculatorName = sanitizeText(body.calculatorName, 120);
    const inputsSummary = sanitizeText(body.inputsSummary, 300);
    const resultSummary = sanitizeText(body.resultSummary, 300);
    const statusTag = sanitizeText(body.statusTag, 40) || '已计算';

    if (!calculatorId || !calculatorName || !resultSummary) {
      res.status(400).json({ error: '计算记录参数不完整。' });
      return;
    }

    const db = loadDatabase();
    const newLog = {
      id: `log-${crypto.randomBytes(4).toString('hex')}`,
      calculatorId,
      calculatorName,
      inputsSummary,
      resultSummary,
      statusTag,
      createdAt: new Date().toISOString(),
    };
    db.calculationLogs.unshift(newLog);
    if (db.calculationLogs.length > 200) {
      db.calculationLogs = db.calculationLogs.slice(0, 200);
    }
    saveDatabase(db);
    res.status(201).json(newLog);
  });

  app.get('/api/calculators/logs', requireAdmin, (_req, res) => {
    const db = loadDatabase();
    res.json(db.calculationLogs);
  });

  // Inquiries / Monograph Requests
  app.post('/api/inquiries', (req, res) => {
    const body = req.body ?? {};
    const name = sanitizeText(body.name, 60);
    const email = sanitizeText(body.email, 120);
    const organization = sanitizeText(body.organization, 120);
    const message = sanitizeText(body.message, 1500);

    if (!name || !email || !message) {
      res.status(400).json({ error: '姓名、联系邮箱及具体需求内容为必填项。' });
      return;
    }

    const validTopics: Inquiry['topic'][] = [
      '专论收录申请',
      'SOP/法规咨询',
      '计算工具建议',
      '技术合作反馈',
    ];
    const topic = validTopics.includes(body.topic) ? body.topic : '专论收录申请';

    const now = new Date().toISOString();
    const newInquiry: Inquiry = {
      id: `inq-${crypto.randomBytes(4).toString('hex')}`,
      name,
      email,
      organization: organization || '个人研究者',
      topic,
      message,
      status: 'pending',
      adminNote: '',
      createdAt: now,
      updatedAt: now,
    };

    const db = loadDatabase();
    db.inquiries.unshift(newInquiry);
    saveDatabase(db);
    res.status(201).json({ id: newInquiry.id, status: newInquiry.status });
  });

  app.get('/api/inquiries', requireAdmin, (_req, res) => {
    const db = loadDatabase();
    res.json(db.inquiries);
  });

  app.patch('/api/inquiries/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const db = loadDatabase();
    const idx = db.inquiries.findIndex((i) => i.id === id);
    if (idx === -1) {
      res.status(404).json({ error: '未找到该反馈记录。' });
      return;
    }
    const body = req.body ?? {};
    const validStatuses: InquiryStatus[] = ['pending', 'in_progress', 'resolved'];
    const status = validStatuses.includes(body.status) ? body.status : db.inquiries[idx].status;
    const adminNote =
      typeof body.adminNote === 'string'
        ? sanitizeText(body.adminNote, 800)
        : db.inquiries[idx].adminNote;

    db.inquiries[idx] = {
      ...db.inquiries[idx],
      status,
      adminNote,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase(db);
    res.json(db.inquiries[idx]);
  });

  app.delete('/api/inquiries/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const db = loadDatabase();
    const next = db.inquiries.filter((i) => i.id !== id);
    if (next.length === db.inquiries.length) {
      res.status(404).json({ error: '未找到该反馈记录。' });
      return;
    }
    db.inquiries = next;
    saveDatabase(db);
    res.json({ deleted: id });
  });

  // Full-site Cleaned Digital Resources Archive (25,998+ documents)
  const sanitizeHttpUrl = (value: unknown): string => {
    const raw = sanitizeText(value, 600);
    if (!raw) return '';
    try {
      const parsed = new URL(raw);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
      return raw;
    } catch {
      return '';
    }
  };

  app.get('/api/resources', (req, res) => {
    const q = sanitizeText(req.query.q, 120);
    const category = sanitizeText(req.query.category, 60);
    const compendium = sanitizeText(req.query.compendium, 40);
    const platform = sanitizeText(req.query.platform, 40);
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 40;
    res.json(queryResources({ q, category, compendium, platform, page, limit }));
  });

  app.post('/api/resources', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    const name = sanitizeText(body.name, 220);
    const url = sanitizeHttpUrl(body.url);
    if (!name || !url) {
      res.status(400).json({ error: '资源名称与合法的 http(s) 链接为必填项。' });
      return;
    }
    const db = loadResourcesDatabase();
    const platform = sanitizeText(body.platform, 40) || 'Google Drive';
    const driveMatch = url.match(/\/file\/d\/([A-Za-z0-9_-]+)/);
    const newItem: ResourceItem = {
      id: `res-${crypto.randomBytes(4).toString('hex')}`,
      name,
      category: sanitizeText(body.category, 60) || '药典专著 (Monograph)',
      compendium: sanitizeText(body.compendium, 40) || '综合药典',
      version: sanitizeText(body.version, 60) || '标准版',
      format: sanitizeText(body.format, 40) || 'PDF',
      platform,
      fileId: driveMatch ? driveMatch[1] : url,
      url,
    };
    const next = [newItem, ...db.resources];
    saveResourcesDatabase(next);
    res.status(201).json(newItem);
  });

  app.put('/api/resources/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const db = loadResourcesDatabase();
    const idx = db.resources.findIndex((r) => r.id === id);
    if (idx === -1) {
      res.status(404).json({ error: '未找到指定资源条目。' });
      return;
    }
    const existing = db.resources[idx];
    const body = req.body ?? {};
    const nextUrl = body.url !== undefined ? sanitizeHttpUrl(body.url) : existing.url;
    if (!nextUrl) {
      res.status(400).json({ error: '请提供合法的 http(s) 资源链接。' });
      return;
    }
    const driveMatch = nextUrl.match(/\/file\/d\/([A-Za-z0-9_-]+)/);
    const updated: ResourceItem = {
      ...existing,
      name: sanitizeText(body.name, 220) || existing.name,
      category: sanitizeText(body.category, 60) || existing.category,
      compendium: sanitizeText(body.compendium, 40) || existing.compendium,
      version: sanitizeText(body.version, 60) || existing.version,
      format: sanitizeText(body.format, 40) || existing.format,
      platform: sanitizeText(body.platform, 40) || existing.platform,
      fileId: driveMatch ? driveMatch[1] : existing.fileId,
      url: nextUrl,
    };
    const nextList = [...db.resources];
    nextList[idx] = updated;
    saveResourcesDatabase(nextList);
    res.json(updated);
  });

  app.delete('/api/resources/:id', requireAdmin, (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const db = loadResourcesDatabase();
    const next = db.resources.filter((r) => r.id !== id);
    if (next.length === db.resources.length) {
      res.status(404).json({ error: '未找到指定资源条目。' });
      return;
    }
    saveResourcesDatabase(next);
    res.json({ deleted: id });
  });

  // Admin full JSON backup export (excludes credential hash)
  app.get('/api/admin/export', requireAdmin, (_req, res) => {
    const db = loadDatabase();
    const resourcesDb = loadResourcesDatabase();
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      monographs: db.monographs,
      articles: db.articles,
      calculators: db.calculators,
      calculationLogs: db.calculationLogs,
      inquiries: db.inquiries,
      resourcesSummary: resourcesDb.meta,
    };
    res.json(exportPayload);
  });

  const httpServer = http.createServer(app);
  const disableHmr = process.env.DISABLE_HMR === 'true';

  // Vite dev middleware or production static build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: disableHmr
        ? { middlewareMode: true, hmr: false, ws: false }
        : { middlewareMode: { server: httpServer }, ws: { server: httpServer } },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
