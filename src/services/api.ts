import {
  computeStaticOverview,
  loadStaticStore,
  saveStaticStore,
} from '../data/staticFallback';
import {
  computeCredentialDigest,
  generateSaltHex,
  timingSafeHexMatch,
} from '../utils/cryptoHash';
import type {
  Article,
  CalculationLog,
  CalculatorConfig,
  CompendiumCode,
  Inquiry,
  InquiryStatus,
  Monograph,
  OverviewStats,
  ResourceItem,
  ResourcesQueryResponse,
  ResourcesSummary,
} from '../types/pharma';

declare global {
  interface Window {
    desktopApp?: {
      isDesktop?: boolean;
      platform?: string;
      arch?: string;
    };
    Capacitor?: {
      isNativePlatform?: () => boolean;
    };
  }
}

export interface AdminAuthStatusResponse {
  configured: boolean;
  needsBootstrap: boolean;
  envManaged: boolean;
  authenticated: boolean;
  username: string | null;
  staticOnly?: boolean;
  authChannel?: 'server' | 'desktop-env' | 'desktop-local' | 'build-env' | 'mobile-local';
}

const STATIC_AUTH_STORAGE_KEY = 'pharma_static_admin_verifier_v1';
const staticMemorySessions = new Map<string, { username: string; exp: number }>();

interface StoredLocalVerifier {
  username: string;
  salt: string;
  digest: string;
}

function getBuildEnvVerifier(): { configured: boolean; salt: string; digest: string } {
  try {
    if (
      typeof __STATIC_ADMIN_VERIFIER__ !== 'undefined' &&
      __STATIC_ADMIN_VERIFIER__?.configured &&
      __STATIC_ADMIN_VERIFIER__.salt &&
      __STATIC_ADMIN_VERIFIER__.digest
    ) {
      return __STATIC_ADMIN_VERIFIER__;
    }
  } catch {
    // ignore in non-vite environments
  }
  return { configured: false, salt: '', digest: '' };
}

function loadLocalStaticVerifier(): StoredLocalVerifier | null {
  try {
    const raw = localStorage.getItem(STATIC_AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredLocalVerifier>;
    if (
      typeof parsed.username === 'string' &&
      typeof parsed.salt === 'string' &&
      typeof parsed.digest === 'string'
    ) {
      return { username: parsed.username, salt: parsed.salt, digest: parsed.digest };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function saveLocalStaticVerifier(v: StoredLocalVerifier): void {
  try {
    localStorage.setItem(STATIC_AUTH_STORAGE_KEY, JSON.stringify(v));
  } catch {
    // ignore storage errors
  }
}

function issueStaticSession(username: string): string {
  const token = `local_${generateSaltHex(24)}`;
  staticMemorySessions.set(token, {
    username,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  });
  return token;
}

function verifyStaticSession(token: string | null): { username: string } | null {
  if (!token) return null;
  const sess = staticMemorySessions.get(token);
  if (!sess) return null;
  if (sess.exp <= Date.now()) {
    staticMemorySessions.delete(token);
    return null;
  }
  return { username: sess.username };
}

function isDesktopEnv(): boolean {
  return typeof window !== 'undefined' && Boolean(window.desktopApp?.isDesktop);
}

function isCapacitorNative(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof window.Capacitor?.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) {
    return true;
  }
  return (
    window.location.protocol === 'capacitor:' ||
    (window.location.protocol === 'https:' && window.location.hostname === 'localhost')
  );
}

function isOfflineBackendError(err: unknown): boolean {
  if (!(err instanceof Error)) return true;
  if (err.message === 'BACKEND_UNAVAILABLE') return true;
  if (err.name === 'TypeError' || err.name === 'AbortError') return true;
  const msg = err.message.toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('load failed') ||
    msg.includes('network') ||
    msg.includes('err_')
  );
}

let isStaticMode = false;
let staticResourcesCache: ResourceItem[] | null = null;
const STATIC_RES_PATCH_KEY = 'pharma_static_resources_patch_v1';

interface StaticResourcePatch {
  added: ResourceItem[];
  updated: Record<string, ResourceItem>;
  deleted: string[];
}

function loadStaticResourcePatch(): StaticResourcePatch {
  try {
    const raw = localStorage.getItem(STATIC_RES_PATCH_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StaticResourcePatch>;
      return {
        added: Array.isArray(parsed.added) ? parsed.added : [],
        updated: parsed.updated && typeof parsed.updated === 'object' ? parsed.updated : {},
        deleted: Array.isArray(parsed.deleted) ? parsed.deleted : [],
      };
    }
  } catch {
    // ignore storage errors
  }
  return { added: [], updated: {}, deleted: [] };
}

function saveStaticResourcePatch(patch: StaticResourcePatch): void {
  try {
    localStorage.setItem(STATIC_RES_PATCH_KEY, JSON.stringify(patch));
  } catch {
    // ignore storage errors
  }
}

async function getStaticResourcesList(): Promise<ResourceItem[]> {
  if (!staticResourcesCache) {
    const res = await fetch('./data/pharma-resources.json');
    if (!res.ok) {
      staticResourcesCache = [];
    } else {
      const data = (await res.json()) as { resources?: ResourceItem[] };
      staticResourcesCache = Array.isArray(data.resources) ? data.resources : [];
    }
  }
  const patch = loadStaticResourcePatch();
  const deletedSet = new Set(patch.deleted);
  const baseMerged = staticResourcesCache
    .filter((item) => !deletedSet.has(item.id))
    .map((item) => patch.updated[item.id] ?? item);
  return [...patch.added.filter((item) => !deletedSet.has(item.id)), ...baseMerged];
}

function summarizeResources(list: ResourceItem[]): ResourcesSummary {
  const categories: Record<string, number> = {};
  const compendia: Record<string, number> = {};
  const platforms: Record<string, number> = {};
  for (const r of list) {
    categories[r.category] = (categories[r.category] || 0) + 1;
    compendia[r.compendium] = (compendia[r.compendium] || 0) + 1;
    platforms[r.platform] = (platforms[r.platform] || 0) + 1;
  }
  return { totalResources: list.length, categories, compendia, platforms };
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  // Use relative path ("./api/...") so subpath deployments resolve cleanly
  const relativeUrl = url.startsWith('/') ? `.${url}` : url;
  const res = await fetch(relativeUrl, options);
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('BACKEND_UNAVAILABLE');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : `请求失败 (${res.status})`);
  }
  return data as T;
}

function authHeaders(token: string | null): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export function getRuntimeMode(): 'fullstack' | 'static' {
  return isStaticMode ? 'static' : 'fullstack';
}

export const pharmaApi = {
  getOverview: async (): Promise<OverviewStats> => {
    try {
      const data = await requestJson<OverviewStats>('/api/overview');
      isStaticMode = false;
      return data;
    } catch (err) {
      if (err instanceof Error && (err.message === 'BACKEND_UNAVAILABLE' || err.name === 'TypeError')) {
        isStaticMode = true;
        return computeStaticOverview(loadStaticStore());
      }
      throw err;
    }
  },

  getMonographs: async (params?: {
    q?: string;
    compendium?: string;
    category?: string;
    includeDrafts?: boolean;
    token?: string | null;
  }): Promise<Monograph[]> => {
    const sp = new URLSearchParams();
    if (params?.q) sp.set('q', params.q);
    if (params?.compendium && params.compendium !== 'ALL') sp.set('compendium', params.compendium);
    if (params?.category && params.category !== 'ALL') sp.set('category', params.category);
    if (params?.includeDrafts) sp.set('includeDrafts', 'true');
    const qs = sp.toString();

    try {
      return await requestJson(`/api/monographs${qs ? `?${qs}` : ''}`, {
        headers: params?.token ? { Authorization: `Bearer ${params.token}` } : undefined,
      });
    } catch (err) {
      if (err instanceof Error && (err.message === 'BACKEND_UNAVAILABLE' || err.name === 'TypeError')) {
        isStaticMode = true;
        const store = loadStaticStore();
        let list = store.monographs.filter((m) =>
          params?.includeDrafts ? true : m.status === 'published',
        );
        if (params?.q) {
          const q = params.q.toLowerCase();
          list = list.filter(
            (m) =>
              m.nameCn.toLowerCase().includes(q) ||
              m.nameEn.toLowerCase().includes(q) ||
              m.casNumber.toLowerCase().includes(q),
          );
        }
        if (params?.compendium && params.compendium !== 'ALL') {
          list = list.filter((m) => m.compendia.includes(params.compendium as CompendiumCode));
        }
        if (params?.category && params.category !== 'ALL') {
          list = list.filter((m) => m.category === params.category);
        }
        return list;
      }
      throw err;
    }
  },

  createMonograph: async (token: string, payload: Partial<Monograph>): Promise<Monograph> => {
    if (isStaticMode) {
      const store = loadStaticStore();
      const created: Monograph = {
        id: `mono-${Date.now()}`,
        nameCn: payload.nameCn || '未命名品种',
        nameEn: payload.nameEn || 'Unnamed API',
        casNumber: payload.casNumber || 'N/A',
        molecularFormula: payload.molecularFormula || 'N/A',
        molecularWeight: payload.molecularWeight || 'N/A',
        category: payload.category || '原料药 (API)',
        compendia: payload.compendia?.length ? payload.compendia : ['ChP'],
        edition: payload.edition || 'ChP 2025',
        chapterCode: payload.chapterCode || '标准专论',
        definition: payload.definition || '',
        appearance: payload.appearance || '',
        identification: payload.identification || [],
        assaySpec: payload.assaySpec || '',
        impurityLimits: payload.impurityLimits || '',
        microbialLimits: payload.microbialLimits || '',
        storage: payload.storage || '密封保存',
        relatedChapters: payload.relatedChapters || [],
        status: payload.status || 'published',
        updatedAt: new Date().toISOString(),
        views: 0,
      };
      store.monographs.unshift(created);
      saveStaticStore(store);
      return created;
    }
    return requestJson('/api/monographs', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
  },

  updateMonograph: async (
    token: string,
    id: string,
    payload: Partial<Monograph>,
  ): Promise<Monograph> => {
    if (isStaticMode) {
      const store = loadStaticStore();
      const idx = store.monographs.findIndex((m) => m.id === id);
      if (idx === -1) throw new Error('未找到专论');
      store.monographs[idx] = {
        ...store.monographs[idx],
        ...payload,
        updatedAt: new Date().toISOString(),
      };
      saveStaticStore(store);
      return store.monographs[idx];
    }
    return requestJson(`/api/monographs/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
  },

  deleteMonograph: async (token: string, id: string): Promise<{ deleted: string }> => {
    if (isStaticMode) {
      const store = loadStaticStore();
      store.monographs = store.monographs.filter((m) => m.id !== id);
      saveStaticStore(store);
      return { deleted: id };
    }
    return requestJson(`/api/monographs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    });
  },

  getArticles: async (params?: {
    q?: string;
    category?: string;
    includeDrafts?: boolean;
    token?: string | null;
  }): Promise<Article[]> => {
    const sp = new URLSearchParams();
    if (params?.q) sp.set('q', params.q);
    if (params?.category && params.category !== 'ALL') sp.set('category', params.category);
    if (params?.includeDrafts) sp.set('includeDrafts', 'true');
    const qs = sp.toString();

    try {
      return await requestJson(`/api/articles${qs ? `?${qs}` : ''}`, {
        headers: params?.token ? { Authorization: `Bearer ${params.token}` } : undefined,
      });
    } catch (err) {
      if (err instanceof Error && (err.message === 'BACKEND_UNAVAILABLE' || err.name === 'TypeError')) {
        isStaticMode = true;
        const store = loadStaticStore();
        return store.articles.filter((a) =>
          params?.includeDrafts ? true : a.status === 'published',
        );
      }
      throw err;
    }
  },

  createArticle: async (token: string, payload: Partial<Article>): Promise<Article> => {
    if (isStaticMode) {
      const store = loadStaticStore();
      const today = new Date().toISOString().slice(0, 10);
      const created: Article = {
        id: `art-${Date.now()}`,
        title: payload.title || '新 SOP 文档',
        sopCode: payload.sopCode || 'SOP-DOC-NEW',
        category: payload.category || '质量保证 (QA)',
        department: payload.department || '质量保证部',
        regulatoryBasis: payload.regulatoryBasis || 'GMP',
        summary: payload.summary || '',
        readMinutes: payload.readMinutes || 6,
        sections: payload.sections?.length
          ? payload.sections
          : [{ heading: '1. 概述', body: payload.summary || '' }],
        keywords: payload.keywords || [],
        status: payload.status || 'published',
        publishedAt: today,
        updatedAt: today,
        views: 0,
      };
      store.articles.unshift(created);
      saveStaticStore(store);
      return created;
    }
    return requestJson('/api/articles', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
  },

  updateArticle: async (
    token: string,
    id: string,
    payload: Partial<Article>,
  ): Promise<Article> => {
    if (isStaticMode) {
      const store = loadStaticStore();
      const idx = store.articles.findIndex((a) => a.id === id);
      if (idx === -1) throw new Error('未找到文章');
      store.articles[idx] = {
        ...store.articles[idx],
        ...payload,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      saveStaticStore(store);
      return store.articles[idx];
    }
    return requestJson(`/api/articles/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
  },

  deleteArticle: async (token: string, id: string): Promise<{ deleted: string }> => {
    if (isStaticMode) {
      const store = loadStaticStore();
      store.articles = store.articles.filter((a) => a.id !== id);
      saveStaticStore(store);
      return { deleted: id };
    }
    return requestJson(`/api/articles/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    });
  },

  getCalculatorsConfig: async (): Promise<CalculatorConfig[]> => {
    try {
      return await requestJson('/api/calculators/config');
    } catch (err) {
      if (err instanceof Error && (err.message === 'BACKEND_UNAVAILABLE' || err.name === 'TypeError')) {
        isStaticMode = true;
        return loadStaticStore().calculators;
      }
      throw err;
    }
  },

  updateCalculatorConfig: async (
    token: string,
    id: string,
    payload: { enabled?: boolean; thresholdValue?: number; notes?: string },
  ): Promise<CalculatorConfig> => {
    if (isStaticMode) {
      const store = loadStaticStore();
      const idx = store.calculators.findIndex((c) => c.id === id);
      if (idx === -1) throw new Error('未找到计算器');
      store.calculators[idx] = { ...store.calculators[idx], ...payload };
      saveStaticStore(store);
      return store.calculators[idx];
    }
    return requestJson(`/api/calculators/config/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
  },

  logCalculation: async (payload: {
    calculatorId: string;
    calculatorName: string;
    inputsSummary: string;
    resultSummary: string;
    statusTag: string;
  }): Promise<CalculationLog> => {
    if (isStaticMode) {
      const store = loadStaticStore();
      const log: CalculationLog = {
        id: `log-${Date.now()}`,
        ...payload,
        createdAt: new Date().toISOString(),
      };
      store.calculationLogs.unshift(log);
      saveStaticStore(store);
      return log;
    }
    return requestJson('/api/calculators/logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  getCalculationLogs: async (token: string): Promise<CalculationLog[]> => {
    if (isStaticMode) {
      return loadStaticStore().calculationLogs;
    }
    return requestJson('/api/calculators/logs', {
      headers: authHeaders(token),
    });
  },

  submitInquiry: async (payload: {
    name: string;
    email: string;
    organization: string;
    topic: Inquiry['topic'];
    message: string;
  }): Promise<{ id: string; status: string }> => {
    if (isStaticMode) {
      const store = loadStaticStore();
      const now = new Date().toISOString();
      const created: Inquiry = {
        id: `inq-${Date.now()}`,
        name: payload.name,
        email: payload.email,
        organization: payload.organization || '个人研究者',
        topic: payload.topic,
        message: payload.message,
        status: 'pending',
        adminNote: '',
        createdAt: now,
        updatedAt: now,
      };
      store.inquiries.unshift(created);
      saveStaticStore(store);
      return { id: created.id, status: created.status };
    }
    return requestJson('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  getInquiries: async (token: string): Promise<Inquiry[]> => {
    if (isStaticMode) {
      return loadStaticStore().inquiries;
    }
    return requestJson('/api/inquiries', {
      headers: authHeaders(token),
    });
  },

  updateInquiry: async (
    token: string,
    id: string,
    payload: { status: InquiryStatus; adminNote: string },
  ): Promise<Inquiry> => {
    if (isStaticMode) {
      const store = loadStaticStore();
      const idx = store.inquiries.findIndex((i) => i.id === id);
      if (idx === -1) throw new Error('未找到工单');
      store.inquiries[idx] = {
        ...store.inquiries[idx],
        status: payload.status,
        adminNote: payload.adminNote,
        updatedAt: new Date().toISOString(),
      };
      saveStaticStore(store);
      return store.inquiries[idx];
    }
    return requestJson(`/api/inquiries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
  },

  deleteInquiry: async (token: string, id: string): Promise<{ deleted: string }> => {
    if (isStaticMode) {
      const store = loadStaticStore();
      store.inquiries = store.inquiries.filter((i) => i.id !== id);
      saveStaticStore(store);
      return { deleted: id };
    }
    return requestJson(`/api/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    });
  },

  getAdminAuthStatus: async (token: string | null): Promise<AdminAuthStatusResponse> => {
    const buildVerifier = getBuildEnvVerifier();

    if (isDesktopEnv()) {
      isStaticMode = true;
      try {
        const dt = await requestJson<{
          desktopRuntime: boolean;
          envManaged: boolean;
          hasSavedAuth: boolean;
          authenticated: boolean;
          username: string | null;
        }>('/api/desktop-auth/status', {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });

        if (dt.envManaged) {
          return {
            configured: true,
            needsBootstrap: false,
            envManaged: true,
            authenticated: dt.authenticated,
            username: dt.username,
            staticOnly: true,
            authChannel: 'desktop-env',
          };
        }
        if (buildVerifier.configured) {
          const mem = verifyStaticSession(token);
          return {
            configured: true,
            needsBootstrap: false,
            envManaged: true,
            authenticated: mem !== null,
            username: mem?.username ?? null,
            staticOnly: true,
            authChannel: 'build-env',
          };
        }
        return {
          configured: dt.hasSavedAuth,
          needsBootstrap: !dt.hasSavedAuth,
          envManaged: false,
          authenticated: dt.authenticated,
          username: dt.username,
          staticOnly: true,
          authChannel: 'desktop-local',
        };
      } catch {
        // fallback to build-env / local verifier if desktop IPC HTTP unavailable
      }
    }

    const resolveStaticAuthStatus = (): AdminAuthStatusResponse => {
      isStaticMode = true;
      const mem = verifyStaticSession(token);
      if (buildVerifier.configured) {
        return {
          configured: true,
          needsBootstrap: false,
          envManaged: true,
          authenticated: mem !== null,
          username: mem?.username ?? null,
          staticOnly: true,
          authChannel: 'build-env',
        };
      }
      const localSaved = loadLocalStaticVerifier();
      return {
        configured: localSaved !== null,
        needsBootstrap: localSaved === null,
        envManaged: false,
        authenticated: mem !== null,
        username: mem?.username ?? null,
        staticOnly: true,
        authChannel: 'mobile-local',
      };
    };

    if (isCapacitorNative() || isStaticMode) {
      return resolveStaticAuthStatus();
    }

    try {
      const serverStatus = await requestJson<AdminAuthStatusResponse>('/api/admin/auth/status', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      isStaticMode = false;
      return { ...serverStatus, authChannel: 'server' };
    } catch (err) {
      if (isOfflineBackendError(err)) {
        return resolveStaticAuthStatus();
      }
      throw err;
    }
  },

  bootstrapAdmin: async (
    username: string,
    password: string,
  ): Promise<{ token: string; username: string }> => {
    const cleanUser = username.trim();
    const cleanPass = password.trim();
    if (cleanUser.length < 2) throw new Error('管理员账号长度至少需要 2 个字符。');
    if (cleanPass.length < 6) throw new Error('管理员密码长度至少需要 6 位字符。');

    if (isDesktopEnv()) {
      const res = await requestJson<{ token: string; username: string }>(
        '/api/desktop-auth/bootstrap',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: cleanUser, password: cleanPass }),
        },
      );
      return res;
    }

    if (!isStaticMode && !isCapacitorNative()) {
      try {
        return await requestJson('/api/admin/auth/bootstrap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: cleanUser, password: cleanPass }),
        });
      } catch (err) {
        if (!isOfflineBackendError(err)) {
          throw err;
        }
        isStaticMode = true;
      }
    }

    isStaticMode = true;
    const buildVerifier = getBuildEnvVerifier();
    if (buildVerifier.configured) {
      throw new Error('已通过环境变量配置管理员账号密码，请直接登录。');
    }
    if (loadLocalStaticVerifier()) {
      throw new Error('本地管理员账号已初始化，请直接登录。');
    }
    const salt = generateSaltHex(16);
    const digest = computeCredentialDigest(salt, cleanUser, cleanPass);
    saveLocalStaticVerifier({ username: cleanUser, salt, digest });
    const token = issueStaticSession(cleanUser);
    return { token, username: cleanUser };
  },

  loginAdmin: async (
    username: string,
    password: string,
  ): Promise<{ token: string; username: string }> => {
    const cleanUser = username.trim();
    const cleanPass = password.trim();
    if (!cleanUser || !cleanPass) {
      throw new Error('请输入管理员账号与密码。');
    }

    const buildVerifier = getBuildEnvVerifier();

    if (isDesktopEnv()) {
      const dtStatus = await requestJson<{ envManaged: boolean; hasSavedAuth: boolean }>(
        '/api/desktop-auth/status',
      );
      if (dtStatus.envManaged || (!buildVerifier.configured && dtStatus.hasSavedAuth)) {
        return requestJson('/api/desktop-auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: cleanUser, password: cleanPass }),
        });
      }
      if (buildVerifier.configured) {
        const candidate = computeCredentialDigest(buildVerifier.salt, cleanUser, cleanPass);
        if (!timingSafeHexMatch(candidate, buildVerifier.digest)) {
          throw new Error('管理员账号或密码不正确。');
        }
        return { token: issueStaticSession(cleanUser), username: cleanUser };
      }
      throw new Error('请先设置桌面端管理员账号与密码。');
    }

    if (!isStaticMode && !isCapacitorNative()) {
      try {
        return await requestJson('/api/admin/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: cleanUser, password: cleanPass }),
        });
      } catch (err) {
        if (!isOfflineBackendError(err)) {
          throw err;
        }
        isStaticMode = true;
      }
    }

    isStaticMode = true;
    if (buildVerifier.configured) {
      const candidate = computeCredentialDigest(buildVerifier.salt, cleanUser, cleanPass);
      if (!timingSafeHexMatch(candidate, buildVerifier.digest)) {
        throw new Error('管理员账号或密码不正确。');
      }
      return { token: issueStaticSession(cleanUser), username: cleanUser };
    }

    const localSaved = loadLocalStaticVerifier();
    if (!localSaved) {
      throw new Error('尚未设置管理员账号与密码，请先完成首次初始化。');
    }
    const candidate = computeCredentialDigest(localSaved.salt, cleanUser, cleanPass);
    if (
      cleanUser.toLowerCase() !== localSaved.username.toLowerCase() ||
      !timingSafeHexMatch(candidate, localSaved.digest)
    ) {
      throw new Error('管理员账号或密码不正确。');
    }
    return { token: issueStaticSession(localSaved.username), username: localSaved.username };
  },

  resetLocalAdminCredentials: (): void => {
    const buildVerifier = getBuildEnvVerifier();
    if (buildVerifier.configured) return;
    try {
      localStorage.removeItem(STATIC_AUTH_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  },

  exportDatabase: async (token: string): Promise<Record<string, unknown>> => {
    if (isStaticMode) {
      const store = loadStaticStore();
      return {
        exportedAt: new Date().toISOString(),
        mode: 'static-browser-storage',
        ...store,
      };
    }
    return requestJson('/api/admin/export', {
      headers: authHeaders(token),
    });
  },

  getResources: async (params?: {
    q?: string;
    category?: string;
    compendium?: string;
    platform?: string;
    page?: number;
    limit?: number;
  }): Promise<ResourcesQueryResponse> => {
    const sp = new URLSearchParams();
    if (params?.q) sp.set('q', params.q);
    if (params?.category && params.category !== 'ALL') sp.set('category', params.category);
    if (params?.compendium && params.compendium !== 'ALL') sp.set('compendium', params.compendium);
    if (params?.platform && params.platform !== 'ALL') sp.set('platform', params.platform);
    if (params?.page) sp.set('page', String(params.page));
    if (params?.limit) sp.set('limit', String(params.limit));
    const qs = sp.toString();

    try {
      return await requestJson(`/api/resources${qs ? `?${qs}` : ''}`);
    } catch (err) {
      if (err instanceof Error && (err.message === 'BACKEND_UNAVAILABLE' || err.name === 'TypeError')) {
        isStaticMode = true;
        const all = await getStaticResourcesList();
        const qRaw = (params?.q || '').trim().toLowerCase();
        const orBranches = qRaw
          ? qRaw
              .split('|')
              .map((branch) => branch.trim().split(/\s+/).filter(Boolean))
              .filter((terms) => terms.length > 0)
          : [];
        const category = params?.category && params.category !== 'ALL' ? params.category : '';
        const compendium = params?.compendium && params.compendium !== 'ALL' ? params.compendium : '';
        const platform = params?.platform && params.platform !== 'ALL' ? params.platform : '';

        const filtered = all.filter((item) => {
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

        const limit = Math.min(Math.max(params?.limit || 40, 1), 100);
        const total = filtered.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const page = Math.min(Math.max(params?.page || 1, 1), totalPages);
        const start = (page - 1) * limit;

        return {
          total,
          page,
          limit,
          totalPages,
          items: filtered.slice(start, start + limit),
          summary: summarizeResources(all),
        };
      }
      throw err;
    }
  },

  createResource: async (token: string, payload: Partial<ResourceItem>): Promise<ResourceItem> => {
    if (isStaticMode) {
      const url = (payload.url || '').trim();
      const driveMatch = url.match(/\/file\/d\/([A-Za-z0-9_-]+)/);
      const created: ResourceItem = {
        id: `res-${Date.now()}`,
        name: payload.name || '未命名文献',
        category: payload.category || '药典专著 (Monograph)',
        compendium: payload.compendium || '综合药典',
        version: payload.version || '标准版',
        format: payload.format || 'PDF',
        platform: payload.platform || 'Google Drive',
        fileId: driveMatch ? driveMatch[1] : url,
        url,
      };
      const patch = loadStaticResourcePatch();
      patch.added.unshift(created);
      saveStaticResourcePatch(patch);
      return created;
    }
    return requestJson('/api/resources', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
  },

  updateResource: async (
    token: string,
    id: string,
    payload: Partial<ResourceItem>,
  ): Promise<ResourceItem> => {
    if (isStaticMode) {
      const list = await getStaticResourcesList();
      const existing = list.find((r) => r.id === id);
      if (!existing) throw new Error('未找到指定资源');
      const updated: ResourceItem = { ...existing, ...payload };
      const patch = loadStaticResourcePatch();
      const addedIdx = patch.added.findIndex((r) => r.id === id);
      if (addedIdx !== -1) {
        patch.added[addedIdx] = updated;
      } else {
        patch.updated[id] = updated;
      }
      saveStaticResourcePatch(patch);
      return updated;
    }
    return requestJson(`/api/resources/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(payload),
    });
  },

  deleteResource: async (token: string, id: string): Promise<{ deleted: string }> => {
    if (isStaticMode) {
      const patch = loadStaticResourcePatch();
      patch.added = patch.added.filter((r) => r.id !== id);
      delete patch.updated[id];
      if (!patch.deleted.includes(id)) patch.deleted.push(id);
      saveStaticResourcePatch(patch);
      return { deleted: id };
    }
    return requestJson(`/api/resources/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    });
  },
};
