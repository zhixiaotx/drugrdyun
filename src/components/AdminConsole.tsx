import {
  Activity,
  BookOpen,
  Calculator,
  Database,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FolderOpen,
  Inbox,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { pharmaApi, type AdminAuthStatusResponse } from '../services/api';
import type {
  Article,
  ArticleCategory,
  CalculationLog,
  CalculatorConfig,
  CompendiumCode,
  Inquiry,
  InquiryStatus,
  Monograph,
  MonographCategory,
  OverviewStats,
  PublishStatus,
  ResourceItem,
} from '../types/pharma';

interface AdminConsoleProps {
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onDataChanged: () => void;
}

type AdminTab = 'overview' | 'monographs' | 'resources' | 'articles' | 'calculators' | 'inquiries';

const ALL_COMPENDIA: CompendiumCode[] = ['ChP', 'USP-NF', 'EP', 'BP', 'JP', 'IP', 'IPh', 'GHP'];

const MONO_CATEGORIES: MonographCategory[] = [
  '原料药 (API)',
  '药用辅料 (Excipient)',
  '制剂专论 (Dosage Form)',
  '制药用水 (Pharma Water)',
  '生物与植物药 (Botanical & Biologics)',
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

export function AdminConsole({
  adminToken,
  onSetAdminToken,
  onDataChanged,
}: AdminConsoleProps) {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatusResponse | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmResetLocal, setConfirmResetLocal] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [monographs, setMonographs] = useState<Monograph[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [calculators, setCalculators] = useState<CalculatorConfig[]>([]);
  const [calcLogs, setCalcLogs] = useState<CalculationLog[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [adminNotice, setAdminNotice] = useState<string | null>(null);

  // Filters & Edit modals
  const [monoFilter, setMonoFilter] = useState('');
  const [editingMono, setEditingMono] = useState<Partial<Monograph> | null>(null);
  const [isNewMono, setIsNewMono] = useState(false);

  const [artFilter, setArtFilter] = useState('');
  const [editingArticle, setEditingArticle] = useState<Partial<Article> | null>(null);
  const [isNewArticle, setIsNewArticle] = useState(false);

  const [resItems, setResItems] = useState<ResourceItem[]>([]);
  const [resTotal, setResTotal] = useState(0);
  const [resPage, setResPage] = useState(1);
  const [resTotalPages, setResTotalPages] = useState(1);
  const [resFilter, setResFilter] = useState('');
  const [resCatFilter, setResCatFilter] = useState('ALL');
  const [editingResource, setEditingResource] = useState<Partial<ResourceItem> | null>(null);
  const [isNewResource, setIsNewResource] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const checkAuthStatus = useCallback(async () => {
    try {
      const status = await pharmaApi.getAdminAuthStatus(adminToken);
      setAuthStatus(status);
      if (adminToken && !status.authenticated) {
        onSetAdminToken(null);
      }
    } catch {
      // ignore transient errors
    }
  }, [adminToken, onSetAdminToken]);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const loadAdminData = useCallback(async () => {
    if (!adminToken) return;
    setLoadingData(true);
    try {
      const [ov, monList, artList, calcList, logsList, inqList] = await Promise.all([
        pharmaApi.getOverview(),
        pharmaApi.getMonographs({ includeDrafts: true, token: adminToken }),
        pharmaApi.getArticles({ includeDrafts: true, token: adminToken }),
        pharmaApi.getCalculatorsConfig(),
        pharmaApi.getCalculationLogs(adminToken),
        pharmaApi.getInquiries(adminToken),
      ]);
      setStats(ov);
      setMonographs(monList);
      setArticles(artList);
      setCalculators(calcList);
      setCalcLogs(logsList);
      setInquiries(inqList);
    } catch (err) {
      setAdminNotice(err instanceof Error ? err.message : '加载后台数据失败');
    } finally {
      setLoadingData(false);
    }
  }, [adminToken]);

  const loadAdminResources = useCallback(async () => {
    if (!adminToken) return;
    try {
      const res = await pharmaApi.getResources({
        q: resFilter.trim(),
        category: resCatFilter,
        page: resPage,
        limit: 20,
      });
      setResItems(res.items);
      setResTotal(res.total);
      setResTotalPages(res.totalPages);
    } catch {
      // ignore transient error
    }
  }, [adminToken, resFilter, resCatFilter, resPage]);

  useEffect(() => {
    if (adminToken) {
      loadAdminData();
    }
  }, [adminToken, loadAdminData]);

  useEffect(() => {
    if (adminToken && activeTab === 'resources') {
      loadAdminResources();
    }
  }, [adminToken, activeTab, loadAdminResources]);

  const handleBootstrap = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const cleanUser = username.trim();
    const cleanPass = password.trim();
    if (cleanUser.length < 2) {
      setAuthError('管理员账号长度至少需要 2 个字符。');
      return;
    }
    if (cleanPass.length < 6) {
      setAuthError('管理员密码长度至少需要 6 位字符。');
      return;
    }
    if (cleanPass !== confirmPassword.trim()) {
      setAuthError('两次输入的密码不一致。');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await pharmaApi.bootstrapAdmin(cleanUser, cleanPass);
      setAuthStatus((prev) => ({
        configured: true,
        needsBootstrap: false,
        envManaged: prev?.envManaged ?? false,
        authenticated: true,
        username: res.username,
        staticOnly: prev?.staticOnly,
        authChannel: prev?.authChannel,
      }));
      onSetAdminToken(res.token);
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : '初始化失败');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const cleanUser = username.trim();
    const cleanPass = password.trim();
    if (!cleanUser || !cleanPass) {
      setAuthError('请输入管理员账号与密码。');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await pharmaApi.loginAdmin(cleanUser, cleanPass);
      setAuthStatus((prev) => ({
        configured: true,
        needsBootstrap: false,
        envManaged: prev?.envManaged ?? false,
        authenticated: true,
        username: res.username,
        staticOnly: prev?.staticOnly,
        authChannel: prev?.authChannel,
      }));
      onSetAdminToken(res.token);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : '登录失败');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleExportJson = async () => {
    if (!adminToken) return;
    try {
      const data = await pharmaApi.exportDatabase(adminToken);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pharma-knowledge-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setAdminNotice('全站数据备份已成功导出为 JSON 文件。');
    } catch (err) {
      setAdminNotice(err instanceof Error ? err.message : '导出失败');
    }
  };

  // Monograph CRUD handlers
  const handleSaveMonograph = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken || !editingMono) return;
    try {
      if (isNewMono) {
        await pharmaApi.createMonograph(adminToken, editingMono);
        setAdminNotice('已新增药典专论条目。');
      } else if (editingMono.id) {
        await pharmaApi.updateMonograph(adminToken, editingMono.id, editingMono);
        setAdminNotice('已更新药典专论条目。');
      }
      setEditingMono(null);
      await loadAdminData();
      onDataChanged();
    } catch (err) {
      setAdminNotice(err instanceof Error ? err.message : '保存失败');
    }
  };

  const handleDeleteMonograph = async (id: string) => {
    if (!adminToken) return;
    try {
      await pharmaApi.deleteMonograph(adminToken, id);
      setConfirmDeleteId(null);
      setAdminNotice('已删除指定药典专论。');
      await loadAdminData();
      onDataChanged();
    } catch (err) {
      setAdminNotice(err instanceof Error ? err.message : '删除失败');
    }
  };

  // Article CRUD handlers
  const handleSaveArticle = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken || !editingArticle) return;
    try {
      if (isNewArticle) {
        await pharmaApi.createArticle(adminToken, editingArticle);
        setAdminNotice('已发布新 SOP / 技术指南文档。');
      } else if (editingArticle.id) {
        await pharmaApi.updateArticle(adminToken, editingArticle.id, editingArticle);
        setAdminNotice('已更新 SOP / 技术指南文档。');
      }
      setEditingArticle(null);
      await loadAdminData();
      onDataChanged();
    } catch (err) {
      setAdminNotice(err instanceof Error ? err.message : '保存失败');
    }
  };

  const handleDeleteArticle = async (id: string) => {
    if (!adminToken) return;
    try {
      await pharmaApi.deleteArticle(adminToken, id);
      setConfirmDeleteId(null);
      setAdminNotice('已删除指定技术文档。');
      await loadAdminData();
      onDataChanged();
    } catch (err) {
      setAdminNotice(err instanceof Error ? err.message : '删除失败');
    }
  };

  // Calculator config handler
  const handleUpdateCalcConfig = async (
    id: string,
    patch: { enabled?: boolean; thresholdValue?: number; notes?: string },
  ) => {
    if (!adminToken) return;
    try {
      await pharmaApi.updateCalculatorConfig(adminToken, id, patch);
      setAdminNotice('已同步更新计算器运行参数与药典限度配置。');
      await loadAdminData();
      onDataChanged();
    } catch (err) {
      setAdminNotice(err instanceof Error ? err.message : '更新失败');
    }
  };

  // Inquiry handlers
  const handleUpdateInquiry = async (id: string, status: InquiryStatus, adminNote: string) => {
    if (!adminToken) return;
    try {
      await pharmaApi.updateInquiry(adminToken, id, { status, adminNote });
      setAdminNotice('工单处理状态与回复备注已保存。');
      await loadAdminData();
      onDataChanged();
    } catch (err) {
      setAdminNotice(err instanceof Error ? err.message : '更新失败');
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!adminToken) return;
    try {
      await pharmaApi.deleteInquiry(adminToken, id);
      setConfirmDeleteId(null);
      setAdminNotice('工单记录已移除。');
      await loadAdminData();
      onDataChanged();
    } catch (err) {
      setAdminNotice(err instanceof Error ? err.message : '删除失败');
    }
  };

  // Resource CRUD handlers
  const handleSaveResource = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken || !editingResource) return;
    try {
      if (isNewResource) {
        await pharmaApi.createResource(adminToken, editingResource);
        setAdminNotice('已新增全库资源链接条目。');
      } else if (editingResource.id) {
        await pharmaApi.updateResource(adminToken, editingResource.id, editingResource);
        setAdminNotice('已更新全库资源条目。');
      }
      setEditingResource(null);
      await loadAdminResources();
      await loadAdminData();
      onDataChanged();
    } catch (err) {
      setAdminNotice(err instanceof Error ? err.message : '保存资源失败');
    }
  };

  const handleDeleteResource = async (id: string) => {
    if (!adminToken) return;
    try {
      await pharmaApi.deleteResource(adminToken, id);
      setConfirmDeleteId(null);
      setAdminNotice('已删除指定资源条目。');
      await loadAdminResources();
      await loadAdminData();
      onDataChanged();
    } catch (err) {
      setAdminNotice(err instanceof Error ? err.message : '删除资源失败');
    }
  };

  // Unauthenticated view (First-run Bootstrap or Login across Web, Desktop .exe & Android .apk)
  if (!adminToken) {
    if (!authStatus) {
      return (
        <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            正在检测当前运行环境与鉴权状态...
          </div>
        </div>
      );
    }

    const needsBootstrap = authStatus.needsBootstrap;
    const channelLabel =
      authStatus.authChannel === 'desktop-env'
        ? 'Windows 桌面端环境变量鉴权 (.env)'
        : authStatus.authChannel === 'desktop-local'
          ? 'Windows 桌面端本地加密鉴权'
          : authStatus.authChannel === 'build-env'
            ? '移动端 / 纯静态环境变量鉴权'
            : authStatus.authChannel === 'mobile-local'
              ? '移动端 / 离线本地加密鉴权'
              : 'Web 全栈服务端受控认证中心';

    const channelDescription = needsBootstrap
      ? '尚未检测到管理员账号与密码配置。请在下方完成首次管理员初始化（也可在 .env 或构建环境变量中预设 ADMIN_USERNAME 与 ADMIN_PASSCODE）。'
      : authStatus.envManaged
        ? '当前运行环境已启用 ADMIN_USERNAME 与 ADMIN_PASSCODE 环境变量鉴权。请输入对应账号和密码登录管理控制台。'
        : '请输入管理员账号与密码以管理药典专论、全库资源链接、SOP 文库、计算器限度及用户工单。';

    return (
      <div className="max-w-md mx-auto px-4 py-10 sm:py-16">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6 sm:p-8 space-y-6">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{channelLabel}</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-950 dark:text-white">
              {needsBootstrap ? '首次启用：设置管理员账号与密码' : '管理后台安全登录'}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {channelDescription}
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-lg text-xs text-rose-700 dark:text-rose-300">
              {authError}
            </div>
          )}

          <form onSubmit={needsBootstrap ? handleBootstrap : handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {needsBootstrap ? '设置管理员账号（≥ 2 位字符）' : '管理员账号'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="例如：admin"
                  className="w-full pl-9 pr-3 py-2.5 min-h-[44px] text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {needsBootstrap ? '设置管理员密码（≥ 6 位）' : '管理员密码'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={needsBootstrap ? 'new-password' : 'current-password'}
                  enterKeyHint={needsBootstrap ? 'next' : 'done'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 min-h-[44px] text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? '隐藏密码' : '显示密码'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {needsBootstrap && (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  确认管理员密码
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    enterKeyHint="done"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="再次输入以确认"
                    className="w-full pl-9 pr-3 py-2.5 min-h-[44px] text-sm bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-700 hover:bg-blue-800 active:scale-[0.99] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-all cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              {authLoading ? '正在验证凭据...' : needsBootstrap ? '保存凭据并进入后台' : '登录管理后台'}
            </button>
          </form>

          {!needsBootstrap && !authStatus.envManaged && authStatus.authChannel === 'mobile-local' && (
            <div className="pt-1 text-center">
              {confirmResetLocal ? (
                <div className="p-2.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg text-xs space-y-2">
                  <div className="text-amber-800 dark:text-amber-300">
                    确认清除本机已保存的本地后台账号密码并重新设置？
                  </div>
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={async () => {
                        pharmaApi.resetLocalAdminCredentials();
                        setConfirmResetLocal(false);
                        setAuthError(null);
                        setPassword('');
                        await checkAuthStatus();
                      }}
                      className="px-3 py-1 bg-rose-600 text-white rounded font-semibold cursor-pointer"
                    >
                      确认重置
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetLocal(false)}
                      className="px-3 py-1 text-slate-600 dark:text-slate-300 underline cursor-pointer"
                    >
                      取消
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmResetLocal(true)}
                  className="text-xs text-slate-500 hover:text-blue-700 dark:hover:text-blue-400 underline cursor-pointer"
                >
                  忘记本机初始化密码？重置本地管理员凭据
                </button>
              )}
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed space-y-1">
            <div>
              环境变量支持：支持通过 <code className="font-mono text-slate-700 dark:text-slate-300">ADMIN_USERNAME</code> 与{' '}
              <code className="font-mono text-slate-700 dark:text-slate-300">ADMIN_PASSCODE</code> 统一管理 Web 端、Windows 桌面端及 Android APK 后台登录凭据。
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filteredMonos = monographs.filter((m) => {
    const q = monoFilter.trim().toLowerCase();
    return (
      !q ||
      m.nameCn.toLowerCase().includes(q) ||
      m.nameEn.toLowerCase().includes(q) ||
      m.casNumber.toLowerCase().includes(q)
    );
  });

  const filteredArts = articles.filter((a) => {
    const q = artFilter.trim().toLowerCase();
    return (
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.sopCode.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-5 sm:py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Left Admin Sidebar (horizontal scrollable strip on mobile, vertical sidebar on lg+) */}
        <aside className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 sm:p-4 space-y-2">
          <div className="flex items-center justify-between lg:block px-2 lg:px-3 py-1.5 lg:py-2 border-b border-slate-200 dark:border-slate-800 mb-2">
            <div>
              <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                后台管理系统
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                内容与数据控制台
              </div>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 lg:mt-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
                {authStatus?.username || 'admin'}
              </span>
            </div>
          </div>

          <div className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            <SidebarBtn
              active={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              icon={<Activity className="w-4 h-4 shrink-0" />}
              label="数据总览与备份"
            />
            <SidebarBtn
              active={activeTab === 'monographs'}
              onClick={() => setActiveTab('monographs')}
              icon={<Database className="w-4 h-4 shrink-0" />}
              label={`精编专论 (${monographs.length})`}
            />
            <SidebarBtn
              active={activeTab === 'resources'}
              onClick={() => setActiveTab('resources')}
              icon={<FolderOpen className="w-4 h-4 shrink-0" />}
              label={`全库资源 (${(stats?.totalResources ?? 25998).toLocaleString()})`}
            />
            <SidebarBtn
              active={activeTab === 'articles'}
              onClick={() => setActiveTab('articles')}
              icon={<BookOpen className="w-4 h-4 shrink-0" />}
              label={`SOP 文库 (${articles.length})`}
            />
            <SidebarBtn
              active={activeTab === 'calculators'}
              onClick={() => setActiveTab('calculators')}
              icon={<Calculator className="w-4 h-4 shrink-0" />}
              label={`计算器 (${calcLogs.length})`}
            />
            <SidebarBtn
              active={activeTab === 'inquiries'}
              onClick={() => setActiveTab('inquiries')}
              icon={<Inbox className="w-4 h-4 shrink-0" />}
              label={`工单 (${inquiries.filter((i) => i.status !== 'resolved').length})`}
            />
          </div>

          <div className="pt-2 lg:pt-4 mt-1 lg:mt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onSetAdminToken(null)}
              className="w-full min-h-[44px] lg:min-h-0 flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              退出后台会话
            </button>
          </div>
        </aside>

        {/* Right Main Admin Viewport */}
        <main className="lg:col-span-9 space-y-5 sm:space-y-6">
          {adminNotice && (
            <div className="flex items-center justify-between gap-4 px-4 py-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl text-xs text-blue-900 dark:text-blue-200">
              <span>{adminNotice}</span>
              <button
                type="button"
                onClick={() => setAdminNotice(null)}
                className="font-semibold hover:underline cursor-pointer shrink-0"
              >
                关闭
              </button>
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-5 sm:space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white">
                    平台运行指标与数据库统计
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    当前登录管理员：<span className="font-mono font-semibold text-slate-700 dark:text-slate-300">{authStatus?.username || 'admin'}</span> · 支持全库 JSON 快照导出
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] sm:min-h-0 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 text-xs font-semibold rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  导出全库 JSON 备份
                </button>
              </div>

              {/* 4 KPI Metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard
                  label="全库清洗数字文献"
                  value={`${(stats?.totalResources ?? 25998).toLocaleString()}`}
                />
                <KpiCard
                  label="精编专论 / SOP 文档"
                  value={`${stats?.publishedMonographs ?? 0} / ${stats?.publishedArticles ?? 0}`}
                />
                <KpiCard
                  label="启用计算器 / 审计日志"
                  value={`${stats?.enabledCalculators ?? 0} / ${stats?.totalCalculationsLogged ?? 0}`}
                />
                <KpiCard
                  label="待处理用户工单"
                  value={`${stats?.pendingInquiries ?? 0}`}
                />
              </div>

              {/* Distribution Matrix */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    八大药典收载覆盖分布
                  </h3>
                  <div className="space-y-3">
                    {(stats?.compendiaDistribution ?? []).map((item) => {
                      const maxCount = Math.max(
                        ...(stats?.compendiaDistribution ?? []).map((x) => x.count),
                        1,
                      );
                      const pct = Math.round((item.count / maxCount) * 100);
                      return (
                        <div key={item.code} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                              <span className="font-mono font-semibold text-blue-700 dark:text-blue-400 mr-2">
                                {item.code}
                              </span>
                              {item.label}
                            </span>
                            <span className="font-mono tabular-nums text-slate-500">
                              {item.count} 项
                            </span>
                          </div>
                          <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded overflow-hidden">
                            <div
                              className="h-full bg-blue-700 dark:bg-blue-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    知识库 SOP 与指南分类分布
                  </h3>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(stats?.categoryDistribution ?? []).map((cat) => (
                      <div
                        key={cat.category}
                        className="py-2.5 flex items-center justify-between text-xs"
                      >
                        <span className="text-slate-700 dark:text-slate-300">{cat.category}</span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                          {cat.count} 篇
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MONOGRAPHS CRUD */}
          {activeTab === 'monographs' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={monoFilter}
                    onChange={(e) => setMonoFilter(e.target.value)}
                    placeholder="过滤专论中文名、英文名或 CAS 号..."
                    className="w-full bg-transparent text-xs focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewMono(true);
                    setEditingMono({
                      nameCn: '',
                      nameEn: '',
                      casNumber: '',
                      molecularFormula: '',
                      molecularWeight: '',
                      category: '原料药 (API)',
                      compendia: ['ChP', 'USP-NF'],
                      edition: 'ChP 2025 / USP 48',
                      chapterCode: '',
                      definition: '',
                      appearance: '',
                      identification: ['红外吸收光谱法与对照品一致'],
                      assaySpec: '98.0% – 102.0%（HPLC 法）',
                      impurityLimits: '单个未知杂质 ≤ 0.1%，总杂质 ≤ 0.5%',
                      microbialLimits: 'TAMC ≤ 1000 CFU/g，TYMC ≤ 100 CFU/g',
                      storage: '遮光，密封保存',
                      relatedChapters: ['USP <621>'],
                      status: 'published',
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-md cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  新增药典专论
                </button>
              </div>

              {editingMono && (
                <form
                  onSubmit={handleSaveMonograph}
                  className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {isNewMono ? '新建药典专论' : `编辑专论：${editingMono.nameCn}`}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingMono(null)}
                      className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      取消
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <TextField
                      label="中文通用名 *"
                      required
                      value={editingMono.nameCn ?? ''}
                      onChange={(v) => setEditingMono({ ...editingMono, nameCn: v })}
                    />
                    <TextField
                      label="英文名称 *"
                      required
                      value={editingMono.nameEn ?? ''}
                      onChange={(v) => setEditingMono({ ...editingMono, nameEn: v })}
                    />
                    <TextField
                      label="CAS 登记号"
                      value={editingMono.casNumber ?? ''}
                      onChange={(v) => setEditingMono({ ...editingMono, casNumber: v })}
                    />
                    <TextField
                      label="分子式"
                      value={editingMono.molecularFormula ?? ''}
                      onChange={(v) => setEditingMono({ ...editingMono, molecularFormula: v })}
                    />
                    <TextField
                      label="分子量"
                      value={editingMono.molecularWeight ?? ''}
                      onChange={(v) => setEditingMono({ ...editingMono, molecularWeight: v })}
                    />
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        品种分类
                      </label>
                      <select
                        value={editingMono.category ?? '原料药 (API)'}
                        onChange={(e) =>
                          setEditingMono({
                            ...editingMono,
                            category: e.target.value as MonographCategory,
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                      >
                        {MONO_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      收载药典体系（多选）
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {ALL_COMPENDIA.map((code) => {
                        const checked = editingMono.compendia?.includes(code) ?? false;
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => {
                              const curr = editingMono.compendia ?? [];
                              const next = checked
                                ? curr.filter((x) => x !== code)
                                : [...curr, code];
                              setEditingMono({ ...editingMono, compendia: next });
                            }}
                            className={`px-2.5 py-1 text-xs font-mono rounded border cursor-pointer ${
                              checked
                                ? 'bg-blue-700 text-white border-blue-700'
                                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                            }`}
                          >
                            {code}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <TextField
                      label="药典版本"
                      value={editingMono.edition ?? ''}
                      onChange={(v) => setEditingMono({ ...editingMono, edition: v })}
                    />
                    <TextField
                      label="章节号"
                      value={editingMono.chapterCode ?? ''}
                      onChange={(v) => setEditingMono({ ...editingMono, chapterCode: v })}
                    />
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        发布状态
                      </label>
                      <select
                        value={editingMono.status ?? 'published'}
                        onChange={(e) =>
                          setEditingMono({
                            ...editingMono,
                            status: e.target.value as PublishStatus,
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                      >
                        <option value="published">已发布 (公开检索)</option>
                        <option value="draft">草稿 (仅后台可见)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextAreaField
                      label="定义与标准范围"
                      value={editingMono.definition ?? ''}
                      onChange={(v) => setEditingMono({ ...editingMono, definition: v })}
                    />
                    <TextAreaField
                      label="性状描述"
                      value={editingMono.appearance ?? ''}
                      onChange={(v) => setEditingMono({ ...editingMono, appearance: v })}
                    />
                    <TextAreaField
                      label="含量测定方法 (Assay)"
                      value={editingMono.assaySpec ?? ''}
                      onChange={(v) => setEditingMono({ ...editingMono, assaySpec: v })}
                    />
                    <TextAreaField
                      label="有关物质与杂质限度"
                      value={editingMono.impurityLimits ?? ''}
                      onChange={(v) => setEditingMono({ ...editingMono, impurityLimits: v })}
                    />
                    <TextAreaField
                      label="微生物限度 / 内毒素"
                      value={editingMono.microbialLimits ?? ''}
                      onChange={(v) => setEditingMono({ ...editingMono, microbialLimits: v })}
                    />
                    <TextAreaField
                      label="鉴别项目（每行一条）"
                      value={(editingMono.identification ?? []).join('\n')}
                      onChange={(v) =>
                        setEditingMono({
                          ...editingMono,
                          identification: v.split('\n').filter((s) => s.trim()),
                        })
                      }
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingMono(null)}
                      className="px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded cursor-pointer"
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded cursor-pointer"
                    >
                      保存专论数据
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
                    <tr>
                      <th className="text-left px-3 py-2.5 font-medium">品种名称</th>
                      <th className="text-left px-3 py-2.5 font-medium">CAS 号</th>
                      <th className="text-left px-3 py-2.5 font-medium">收载药典</th>
                      <th className="text-left px-3 py-2.5 font-medium">状态</th>
                      <th className="text-right px-3 py-2.5 font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredMonos.map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-3 py-2.5">
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {m.nameCn}
                          </div>
                          <div className="text-slate-500">{m.nameEn}</div>
                        </td>
                        <td className="px-3 py-2.5 font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          {m.casNumber}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-blue-700 dark:text-blue-400">
                          {m.compendia.join(', ')}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={
                              m.status === 'published'
                                ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                                : 'text-amber-700 dark:text-amber-400 font-medium'
                            }
                          >
                            {m.status === 'published' ? '● 已发布' : '▲ 草稿'}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setIsNewMono(false);
                              setEditingMono({ ...m });
                            }}
                            className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline mr-3 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            编辑
                          </button>
                          {confirmDeleteId === m.id ? (
                            <span className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleDeleteMonograph(m.id)}
                                className="text-rose-600 font-semibold hover:underline cursor-pointer"
                              >
                                确认删除
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-slate-500 hover:underline cursor-pointer"
                              >
                                取消
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(m.id)}
                              className="inline-flex items-center gap-1 text-rose-600 hover:underline cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              删除
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2B: FULL RESOURCE ARCHIVE CRUD (25,998+ CLEANED RESOURCES) */}
          {activeTab === 'resources' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col sm:flex-row gap-2 flex-1">
                  <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md flex-1">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={resFilter}
                      onChange={(e) => {
                        setResFilter(e.target.value);
                        setResPage(1);
                      }}
                      placeholder="按文献名、药典或版本搜索全库资源..."
                      className="w-full bg-transparent text-xs focus:outline-none"
                    />
                  </div>
                  <select
                    value={resCatFilter}
                    onChange={(e) => {
                      setResCatFilter(e.target.value);
                      setResPage(1);
                    }}
                    className="px-3 py-2 min-h-[44px] sm:min-h-0 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
                  >
                    <option value="ALL">全部分类</option>
                    <option value="药典专著 (Monograph)">药典专著 (Monograph)</option>
                    <option value="SOP 标准操作规程">SOP 标准操作规程</option>
                    <option value="药典全书 (Pharmacopoeia)">药典全书 (Pharmacopoeia)</option>
                    <option value="电子书/教材">电子书/教材</option>
                    <option value="表单/记录模板">表单/记录模板</option>
                    <option value="法规/指南">法规/指南</option>
                    <option value="其他资源">其他资源</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewResource(true);
                    setEditingResource({
                      name: '',
                      category: '药典专著 (Monograph)',
                      compendium: 'USP-NF',
                      version: '2025',
                      format: 'PDF',
                      platform: 'Google Drive',
                      url: '',
                    });
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] sm:min-h-0 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-md cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  新增文献链接
                </button>
              </div>

              {editingResource && (
                <form
                  onSubmit={handleSaveResource}
                  className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {isNewResource ? '新增资源条目' : `编辑资源：${editingResource.name}`}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingResource(null)}
                      className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      取消
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextField
                      label="资源名称 *"
                      required
                      value={editingResource.name ?? ''}
                      onChange={(v) => setEditingResource({ ...editingResource, name: v })}
                    />
                    <TextField
                      label="资源下载 / 预览链接 (https://...) *"
                      required
                      value={editingResource.url ?? ''}
                      onChange={(v) => setEditingResource({ ...editingResource, url: v })}
                    />
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        资源类别
                      </label>
                      <select
                        value={editingResource.category ?? '药典专著 (Monograph)'}
                        onChange={(e) =>
                          setEditingResource({ ...editingResource, category: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                      >
                        <option value="药典专著 (Monograph)">药典专著 (Monograph)</option>
                        <option value="SOP 标准操作规程">SOP 标准操作规程</option>
                        <option value="药典全书 (Pharmacopoeia)">药典全书 (Pharmacopoeia)</option>
                        <option value="电子书/教材">电子书/教材</option>
                        <option value="表单/记录模板">表单/记录模板</option>
                        <option value="法规/指南">法规/指南</option>
                        <option value="其他资源">其他资源</option>
                      </select>
                    </div>
                    <TextField
                      label="所属药典（如 USP-NF / BP / EP / JP / ChP）"
                      value={editingResource.compendium ?? ''}
                      onChange={(v) => setEditingResource({ ...editingResource, compendium: v })}
                    />
                    <TextField
                      label="版本/年份"
                      value={editingResource.version ?? ''}
                      onChange={(v) => setEditingResource({ ...editingResource, version: v })}
                    />
                    <TextField
                      label="文件格式与网盘平台"
                      value={editingResource.format ?? ''}
                      onChange={(v) => setEditingResource({ ...editingResource, format: v })}
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingResource(null)}
                      className="px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded cursor-pointer"
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded cursor-pointer"
                    >
                      保存资源条目
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
                    <tr>
                      <th className="text-left px-3 py-2.5 font-medium">资源标题</th>
                      <th className="text-left px-3 py-2.5 font-medium">药典</th>
                      <th className="text-left px-3 py-2.5 font-medium">分类</th>
                      <th className="text-left px-3 py-2.5 font-medium">平台</th>
                      <th className="text-right px-3 py-2.5 font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {resItems.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-3 py-2.5 font-medium text-slate-900 dark:text-slate-100 max-w-[200px] sm:max-w-xs truncate">
                          {r.name}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-blue-700 dark:text-blue-400 whitespace-nowrap">
                          {r.compendium}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {r.category}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-slate-500 whitespace-nowrap">
                          {r.platform}
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setIsNewResource(false);
                              setEditingResource({ ...r });
                            }}
                            className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline mr-3 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            编辑
                          </button>
                          {confirmDeleteId === r.id ? (
                            <span className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleDeleteResource(r.id)}
                                className="text-rose-600 font-semibold hover:underline cursor-pointer"
                              >
                                确认删除
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-slate-500 hover:underline cursor-pointer"
                              >
                                取消
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(r.id)}
                              className="inline-flex items-center gap-1 text-rose-600 hover:underline cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              删除
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
                <span className="font-mono tabular-nums">
                  第 {resPage} / {resTotalPages} 页 · 匹配 {resTotal.toLocaleString()} 条
                </span>
                <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
                  <button
                    type="button"
                    disabled={resPage <= 1}
                    onClick={() => setResPage((p) => Math.max(1, p - 1))}
                    className="flex-1 sm:flex-none px-3 py-2 min-h-[44px] sm:min-h-[34px] border border-slate-300 dark:border-slate-700 rounded disabled:opacity-40 cursor-pointer"
                  >
                    上一页
                  </button>
                  <button
                    type="button"
                    disabled={resPage >= resTotalPages}
                    onClick={() => setResPage((p) => Math.min(resTotalPages, p + 1))}
                    className="flex-1 sm:flex-none px-3 py-2 min-h-[44px] sm:min-h-[34px] border border-slate-300 dark:border-slate-700 rounded disabled:opacity-40 cursor-pointer"
                  >
                    下一页
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ARTICLES / SOPS CRUD */}
          {activeTab === 'articles' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={artFilter}
                    onChange={(e) => setArtFilter(e.target.value)}
                    placeholder="过滤 SOP 编号、标题或分类..."
                    className="w-full bg-transparent text-xs focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewArticle(true);
                    setEditingArticle({
                      title: '',
                      sopCode: 'SOP-QA-NEW',
                      category: '质量保证 (QA)',
                      department: '质量保证部 (QA)',
                      regulatoryBasis: 'GMP / ICH 指南',
                      summary: '',
                      readMinutes: 6,
                      sections: [{ heading: '1. 目的与适用范围', body: '', bullets: [] }],
                      keywords: [],
                      status: 'published',
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-md cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  新建 SOP / 技术文章
                </button>
              </div>

              {editingArticle && (
                <form
                  onSubmit={handleSaveArticle}
                  className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {isNewArticle ? '新建 SOP / 技术指南' : `编辑文档：${editingArticle.sopCode}`}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingArticle(null)}
                      className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      取消
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <TextField
                        label="文档标题 *"
                        required
                        value={editingArticle.title ?? ''}
                        onChange={(v) => setEditingArticle({ ...editingArticle, title: v })}
                      />
                    </div>
                    <TextField
                      label="SOP 文件编号"
                      value={editingArticle.sopCode ?? ''}
                      onChange={(v) => setEditingArticle({ ...editingArticle, sopCode: v })}
                    />
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        所属专业板块
                      </label>
                      <select
                        value={editingArticle.category ?? '质量保证 (QA)'}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            category: e.target.value as ArticleCategory,
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                      >
                        {ARTICLE_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <TextField
                      label="适用部门"
                      value={editingArticle.department ?? ''}
                      onChange={(v) => setEditingArticle({ ...editingArticle, department: v })}
                    />
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        发布状态
                      </label>
                      <select
                        value={editingArticle.status ?? 'published'}
                        onChange={(e) =>
                          setEditingArticle({
                            ...editingArticle,
                            status: e.target.value as PublishStatus,
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded"
                      >
                        <option value="published">已发布</option>
                        <option value="draft">草稿</option>
                      </select>
                    </div>
                  </div>

                  <TextField
                    label="法规依据"
                    value={editingArticle.regulatoryBasis ?? ''}
                    onChange={(v) => setEditingArticle({ ...editingArticle, regulatoryBasis: v })}
                  />

                  <TextAreaField
                    label="摘要概述"
                    value={editingArticle.summary ?? ''}
                    onChange={(v) => setEditingArticle({ ...editingArticle, summary: v })}
                  />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        正文章节内容
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingArticle({
                            ...editingArticle,
                            sections: [
                              ...(editingArticle.sections ?? []),
                              {
                                heading: `${(editingArticle.sections?.length ?? 0) + 1}. 新增章节`,
                                body: '',
                              },
                            ],
                          })
                        }
                        className="text-xs text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        + 添加正文章节
                      </button>
                    </div>

                    {(editingArticle.sections ?? []).map((sec, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={sec.heading}
                            onChange={(e) => {
                              const next = [...(editingArticle.sections ?? [])];
                              next[idx] = { ...sec, heading: e.target.value };
                              setEditingArticle({ ...editingArticle, sections: next });
                            }}
                            placeholder="章节小标题"
                            className="flex-1 px-2 py-1 text-xs font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = (editingArticle.sections ?? []).filter((_, i) => i !== idx);
                              setEditingArticle({ ...editingArticle, sections: next });
                            }}
                            className="text-xs text-rose-600 hover:underline cursor-pointer"
                          >
                            移除
                          </button>
                        </div>
                        <textarea
                          rows={3}
                          value={sec.body}
                          onChange={(e) => {
                            const next = [...(editingArticle.sections ?? [])];
                            next[idx] = { ...sec, body: e.target.value };
                            setEditingArticle({ ...editingArticle, sections: next });
                          }}
                          placeholder="章节正文内容..."
                          className="w-full px-2 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingArticle(null)}
                      className="px-4 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded cursor-pointer"
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded cursor-pointer"
                    >
                      保存技术文档
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
                    <tr>
                      <th className="text-left px-3 py-2.5 font-medium">SOP 编号</th>
                      <th className="text-left px-3 py-2.5 font-medium">文档标题</th>
                      <th className="text-left px-3 py-2.5 font-medium">分类</th>
                      <th className="text-left px-3 py-2.5 font-medium">状态</th>
                      <th className="text-right px-3 py-2.5 font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredArts.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-3 py-2.5 font-mono font-semibold text-blue-700 dark:text-blue-400 whitespace-nowrap">
                          {a.sopCode}
                        </td>
                        <td className="px-3 py-2.5 font-medium text-slate-900 dark:text-slate-100 max-w-xs truncate">
                          {a.title}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {a.category}
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap">
                          <span
                            className={
                              a.status === 'published'
                                ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                                : 'text-amber-700 dark:text-amber-400 font-medium'
                            }
                          >
                            {a.status === 'published' ? '● 已发布' : '▲ 草稿'}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setIsNewArticle(false);
                              setEditingArticle({ ...a });
                            }}
                            className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline mr-3 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            编辑
                          </button>
                          {confirmDeleteId === a.id ? (
                            <span className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleDeleteArticle(a.id)}
                                className="text-rose-600 font-semibold hover:underline cursor-pointer"
                              >
                                确认删除
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-slate-500 hover:underline cursor-pointer"
                              >
                                取消
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(a.id)}
                              className="inline-flex items-center gap-1 text-rose-600 hover:underline cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              删除
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: CALCULATORS CONFIG & LOGS */}
          {activeTab === 'calculators' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-950 dark:text-white">
                    16 项制药计算器开关与药典警戒限度配置
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    在此调整的限度参数（如脆碎度上限、收率警戒线）将即时生效于前台计算工具判定逻辑
                  </p>
                </div>

                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
                      <tr>
                        <th className="text-left px-3 py-2.5 font-medium">计算器名称</th>
                        <th className="text-left px-3 py-2.5 font-medium">分类</th>
                        <th className="text-left px-3 py-2.5 font-medium">限度参数说明</th>
                        <th className="text-right px-3 py-2.5 font-medium">当前限度值</th>
                        <th className="text-right px-3 py-2.5 font-medium">状态切换</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {calculators.map((calc) => (
                        <tr key={calc.id}>
                          <td className="px-3 py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                            {calc.name}
                          </td>
                          <td className="px-3 py-2.5 text-slate-500">{calc.category}</td>
                          <td className="px-3 py-2.5 text-slate-600 dark:text-slate-400">
                            {calc.defaultLimitLabel}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <input
                              type="number"
                              step="0.1"
                              defaultValue={calc.thresholdValue}
                              onBlur={(e) => {
                                const val = Number(e.target.value);
                                if (Number.isFinite(val) && val !== calc.thresholdValue) {
                                  handleUpdateCalcConfig(calc.id, { thresholdValue: val });
                                }
                              }}
                              className="w-20 text-right font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded px-2 py-1"
                            />
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateCalcConfig(calc.id, { enabled: !calc.enabled })
                              }
                              className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                                calc.enabled
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              {calc.enabled ? '已启用' : '已停用'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Calculation Audit Logs */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4">
                <h3 className="text-base font-bold text-slate-950 dark:text-white">
                  计算执行审计日志（服务端存证）
                </h3>
                {calcLogs.length === 0 ? (
                  <p className="text-xs text-slate-500">暂无计算存证记录。</p>
                ) : (
                  <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-md">
                    <table className="w-full text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
                        <tr>
                          <th className="text-left px-3 py-2 font-medium">时间</th>
                          <th className="text-left px-3 py-2 font-medium">工具名称</th>
                          <th className="text-left px-3 py-2 font-medium">输入参数</th>
                          <th className="text-left px-3 py-2 font-medium">计算结果</th>
                          <th className="text-left px-3 py-2 font-medium">判定</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {calcLogs.map((log) => (
                          <tr key={log.id}>
                            <td className="px-3 py-2 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                              {new Date(log.createdAt).toLocaleString('zh-CN')}
                            </td>
                            <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                              {log.calculatorName}
                            </td>
                            <td className="px-3 py-2 font-mono text-slate-600 dark:text-slate-400">
                              {log.inputsSummary}
                            </td>
                            <td className="px-3 py-2 font-mono font-semibold text-slate-900 dark:text-slate-100">
                              {log.resultSummary}
                            </td>
                            <td className="px-3 py-2 whitespace-nowrap">{log.statusTag}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: INQUIRIES */}
          {activeTab === 'inquiries' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
              <div>
                <h2 className="text-base font-bold text-slate-950 dark:text-white">
                  专论收录申请与用户技术反馈工单
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  受理来自“联系与关于”页面提交的药典品种增补申请、法规咨询及工程建议
                </p>
              </div>

              {inquiries.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">暂无用户反馈记录。</div>
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inq) => (
                    <InquiryRow
                      key={inq.id}
                      inquiry={inq}
                      confirmDelete={confirmDeleteId === inq.id}
                      onAskDelete={() => setConfirmDeleteId(inq.id)}
                      onCancelDelete={() => setConfirmDeleteId(null)}
                      onDelete={() => handleDeleteInquiry(inq.id)}
                      onSave={(status, note) => handleUpdateInquiry(inq.id, status, note)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {loadingData && (
            <div className="text-xs text-slate-500 text-center py-2">同步服务端数据中...</div>
          )}
        </main>
      </div>
    </div>
  );
}

function SidebarBtn({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`lg:w-full shrink-0 whitespace-nowrap flex items-center gap-2 px-3 py-2.5 min-h-[40px] text-xs font-semibold rounded-md transition-colors cursor-pointer ${
        active
          ? 'bg-blue-700 text-white'
          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
      }`}
    >
      {icon}
      <span className="lg:truncate">{label}</span>
    </button>
  );
}

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
      <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
        {value}
      </div>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
        {label}
      </label>
      <input
        type="text"
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded focus:outline-none focus:border-blue-700"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
        {label}
      </label>
      <textarea
        rows={2}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded focus:outline-none focus:border-blue-700"
      />
    </div>
  );
}

function InquiryRow({
  inquiry,
  confirmDelete,
  onAskDelete,
  onCancelDelete,
  onDelete,
  onSave,
}: {
  inquiry: Inquiry;
  confirmDelete: boolean;
  onAskDelete: () => void;
  onCancelDelete: () => void;
  onDelete: () => void;
  onSave: (status: InquiryStatus, note: string) => void;
}) {
  const [status, setStatus] = useState<InquiryStatus>(inquiry.status);
  const [note, setNote] = useState(inquiry.adminNote);

  return (
    <div className="p-4 border border-slate-200 dark:border-slate-800 rounded-md space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
            {inquiry.id}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-slate-900 dark:text-white">{inquiry.name}</span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-500">{inquiry.organization}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-slate-500">{inquiry.email}</span>
        </div>
        <div className="text-slate-500 font-mono tabular-nums">
          {inquiry.topic} · {new Date(inquiry.createdAt).toLocaleDateString('zh-CN')}
        </div>
      </div>

      <p className="text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 p-3 rounded border border-slate-100 dark:border-slate-800">
        {inquiry.message}
      </p>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as InquiryStatus)}
          className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
        >
          <option value="pending">待处理</option>
          <option value="in_progress">处理中</option>
          <option value="resolved">已解决</option>
        </select>

        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="填写管理员处理备注或回复内容..."
          className="flex-1 px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded"
        />

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSave(status, note)}
            className="px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded cursor-pointer"
          >
            保存处理
          </button>
          {confirmDelete ? (
            <span className="inline-flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={onDelete}
                className="text-rose-600 font-semibold hover:underline cursor-pointer"
              >
                确认删除
              </button>
              <button
                type="button"
                onClick={onCancelDelete}
                className="text-slate-500 hover:underline cursor-pointer"
              >
                取消
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={onAskDelete}
              className="px-2 py-1.5 text-xs text-rose-600 hover:underline cursor-pointer"
            >
              删除
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
