import { ArrowRight, Bookmark, ExternalLink, Eye, FileText, Printer, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { pharmaApi } from '../services/api';
import type { CompendiumCode, Monograph, MonographCategory, ResourceItem } from '../types/pharma';
import {
  buildMonographResourceQuery,
  getDrivePreviewUrl,
  isSafeHttpUrl,
  resolveUnifiedResourceQuery,
} from '../utils/resourceMatcher';
import { DrivePreviewModal } from './DrivePreviewModal';
import type { PageRoute } from './Navbar';

interface PharmacopoeiaViewProps {
  monographs: Monograph[];
  initialQuery: string;
  initialCompendium: CompendiumCode | 'ALL';
  initialMonographId?: string;
  onNavigate: (route: PageRoute) => void;
  onOpenResources?: (opts: { q?: string; category?: string; compendium?: string }) => void;
}

const COMPENDIUM_TABS: { code: CompendiumCode | 'ALL'; label: string }[] = [
  { code: 'ALL', label: '全部药典' },
  { code: 'ChP', label: '中国药典 ChP' },
  { code: 'USP-NF', label: '美国药典 USP-NF' },
  { code: 'EP', label: '欧洲药典 EP' },
  { code: 'BP', label: '英国药典 BP' },
  { code: 'JP', label: '日本药局方 JP' },
  { code: 'IP', label: '印度药典 IP' },
  { code: 'IPh', label: '国际药典 IPh' },
  { code: 'GHP', label: '德国顺势 GHP' },
];

const CATEGORY_OPTIONS: (MonographCategory | 'ALL')[] = [
  'ALL',
  '原料药 (API)',
  '药用辅料 (Excipient)',
  '制剂专论 (Dosage Form)',
  '制药用水 (Pharma Water)',
  '生物与植物药 (Botanical & Biologics)',
];

export function PharmacopoeiaView({
  monographs,
  initialQuery,
  initialCompendium,
  initialMonographId = '',
  onNavigate,
  onOpenResources,
}: PharmacopoeiaViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [selectedCompendium, setSelectedCompendium] = useState<CompendiumCode | 'ALL'>(
    initialCompendium,
  );
  const [selectedCategory, setSelectedCategory] = useState<MonographCategory | 'ALL'>('ALL');
  const [selectedId, setSelectedId] = useState<string>(initialMonographId);
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('pharma_bookmarked_monographs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  // 与资源文库 25,998+ 条实时联动状态
  const [searchLinkedResources, setSearchLinkedResources] = useState<ResourceItem[]>([]);
  const [searchLinkedTotal, setSearchLinkedTotal] = useState(0);
  const [loadingSearchResources, setLoadingSearchResources] = useState(false);

  const [dossierLinkedResources, setDossierLinkedResources] = useState<ResourceItem[]>([]);
  const [dossierLinkedTotal, setDossierLinkedTotal] = useState(0);
  const [loadingDossierResources, setLoadingDossierResources] = useState(false);

  const [previewItem, setPreviewItem] = useState<ResourceItem | null>(null);

  useEffect(() => {
    setQuery(initialQuery);
    setDebouncedQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setSelectedCompendium(initialCompendium);
  }, [initialCompendium]);

  useEffect(() => {
    if (initialMonographId) {
      setSelectedId(initialMonographId);
    }
  }, [initialMonographId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query]);

  const filtered = monographs.filter((m) => {
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      m.nameCn.toLowerCase().includes(q) ||
      m.nameEn.toLowerCase().includes(q) ||
      m.casNumber.toLowerCase().includes(q) ||
      m.chapterCode.toLowerCase().includes(q) ||
      m.definition.toLowerCase().includes(q);
    const matchComp =
      selectedCompendium === 'ALL' || m.compendia.includes(selectedCompendium);
    const matchCat = selectedCategory === 'ALL' || m.category === selectedCategory;
    const matchBookmark = !onlyBookmarked || bookmarks.includes(m.id);
    return matchQuery && matchComp && matchCat && matchBookmark;
  });

  const activeMonograph =
    filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null;

  // 1. 左侧搜索词 / 药典体系 -> 实时联动检索全库 25,998 条资源文库
  useEffect(() => {
    let cancelled = false;
    const resolved = resolveUnifiedResourceQuery(debouncedQuery, monographs);
    const hasFilter = Boolean(resolved.apiQuery) || selectedCompendium !== 'ALL';

    if (!hasFilter) {
      setSearchLinkedResources([]);
      setSearchLinkedTotal(0);
      return;
    }

    setLoadingSearchResources(true);
    pharmaApi
      .getResources({
        q: resolved.apiQuery,
        compendium:
          selectedCompendium === 'ALL' || selectedCompendium === 'GHP'
            ? 'ALL'
            : selectedCompendium,
        limit: 8,
      })
      .then((res) => {
        if (cancelled) return;
        setSearchLinkedResources(res.items);
        setSearchLinkedTotal(res.total);
      })
      .catch(() => {
        if (cancelled) return;
        setSearchLinkedResources([]);
        setSearchLinkedTotal(0);
      })
      .finally(() => {
        if (!cancelled) setLoadingSearchResources(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, selectedCompendium, monographs]);

  // 2. 当前选中的中文精编专论 -> 实时匹配全库关联 PDF 原版文件
  useEffect(() => {
    if (!activeMonograph) {
      setDossierLinkedResources([]);
      setDossierLinkedTotal(0);
      return;
    }

    let cancelled = false;
    const linkedQuery = buildMonographResourceQuery(activeMonograph);
    setLoadingDossierResources(true);

    pharmaApi
      .getResources({
        q: linkedQuery,
        compendium:
          selectedCompendium === 'ALL' || selectedCompendium === 'GHP'
            ? 'ALL'
            : selectedCompendium,
        limit: 6,
      })
      .then((res) => {
        if (cancelled) return;
        setDossierLinkedResources(res.items);
        setDossierLinkedTotal(res.total);
      })
      .catch(() => {
        if (cancelled) return;
        setDossierLinkedResources([]);
        setDossierLinkedTotal(0);
      })
      .finally(() => {
        if (!cancelled) setLoadingDossierResources(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeMonograph, selectedCompendium]);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('pharma_bookmarked_monographs', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const resolvedSearchForLink = resolveUnifiedResourceQuery(query, monographs).apiQuery || query;
  const resourceCompendiumParam =
    selectedCompendium === 'ALL' || selectedCompendium === 'GHP' ? 'ALL' : selectedCompendium;

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Header & Search Controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-6 space-y-5 no-print">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
              全球药典专论联合检索引擎
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              同步检阅八大药典中文精编标准，并与全库 25,998 份原版 PDF 专著及全书卷册实时互通
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {onOpenResources && (
              <button
                type="button"
                onClick={() =>
                  onOpenResources({
                    q: resolvedSearchForLink,
                    compendium: resourceCompendiumParam,
                    category: 'ALL',
                  })
                }
                className="px-3.5 py-2 min-h-[40px] text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-md whitespace-nowrap cursor-pointer"
              >
                前往资源文库检索
                {searchLinkedTotal > 0 ? ` (${searchLinkedTotal.toLocaleString()} 条匹配)` : ''}
              </button>
            )}
            <button
              type="button"
              onClick={() => setOnlyBookmarked((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                onlyBookmarked
                  ? 'border-blue-700 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              已收藏专论 ({bookmarks.length})
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="px-3.5 py-2 min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-md whitespace-nowrap cursor-pointer"
            >
              申请增补专论
            </button>
          </div>
        </div>

        {/* Search Input + Category Filter */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 flex items-center gap-2.5 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus-within:border-blue-700">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="输入中文名、英文药名（如 Paracetamol / Azithromycin）、CAS 号或章节编号..."
              className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as MonographCategory | 'ALL')}
              aria-label="品种分类筛选"
              className="w-full h-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-700"
            >
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'ALL' ? '全部分类（API / 辅料 / 制剂 / 制药用水）' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Interactive Compendium Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-950 rounded-md overflow-x-auto no-scrollbar sm:flex-wrap">
          {COMPENDIUM_TABS.map((tab) => {
            const active = selectedCompendium === tab.code;
            return (
              <button
                key={tab.code}
                type="button"
                onClick={() => setSelectedCompendium(tab.code)}
                className={`px-3 py-2 sm:py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Master-Detail Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List: Curated Monographs + Live Linked PDF Resource Hits */}
        <div id="monograph-list" className="lg:col-span-4 space-y-4 no-print">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>中文精编标准专论</span>
              <span className="font-mono tabular-nums font-medium">{filtered.length} 条</span>
            </div>

            {filtered.length === 0 ? (
              <div className="p-6 text-center space-y-3">
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  中文精编库暂未收录“{query || selectedCompendium}”，
                  {searchLinkedTotal > 0
                    ? `但已从全库数字文献库同步命中 ${searchLinkedTotal.toLocaleString()} 条原版药典 PDF 文件（见下方）。`
                    : '建议更换英文通用名或提交专论增补申请。'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSelectedCompendium('ALL');
                    setSelectedCategory('ALL');
                    setOnlyBookmarked(false);
                  }}
                  className="px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-blue-400 border border-blue-700/30 rounded-md hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
                >
                  重置筛选条件
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[300px] lg:max-h-[520px] overflow-y-auto">
                {filtered.map((item) => {
                  const isSelected = activeMonograph?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(item.id);
                        if (window.innerWidth < 1024) {
                          document
                            .getElementById('monograph-detail')
                            ?.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                      className={`w-full text-left p-4 min-h-[56px] transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50/70 dark:bg-blue-950/30'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-bold text-slate-900 dark:text-white">
                          {item.nameCn}
                        </div>
                        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                          {item.casNumber}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 truncate">
                        {item.nameEn}
                      </div>
                      <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-blue-700 dark:text-blue-400">
                          {item.compendia.join(' / ')}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Real-time Linked PDF Results Card in Left Column */}
          {(loadingSearchResources || searchLinkedResources.length > 0) && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  全库 PDF 文献实时联动
                </span>
                <span className="font-mono tabular-nums text-blue-700 dark:text-blue-400 font-semibold">
                  {loadingSearchResources ? '检索中...' : `${searchLinkedTotal.toLocaleString()} 条`}
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[340px] overflow-y-auto">
                {searchLinkedResources.map((resItem) => {
                  const canPreview = Boolean(getDrivePreviewUrl(resItem));
                  return (
                    <div key={resItem.id} className="p-3.5 space-y-2">
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100 break-words [overflow-wrap:anywhere]">
                        {resItem.name}
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-mono text-blue-700 dark:text-blue-400">
                          {resItem.compendium} · {resItem.platform}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          {canPreview && (
                            <button
                              type="button"
                              onClick={() => setPreviewItem(resItem)}
                              className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400 hover:underline cursor-pointer font-medium"
                            >
                              <Eye className="w-3 h-3" />
                              预览
                            </button>
                          )}
                          {isSafeHttpUrl(resItem.url) && (
                            <a
                              href={resItem.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-blue-700 font-medium"
                            >
                              下载
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {onOpenResources && searchLinkedTotal > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenResources({
                      q: resolvedSearchForLink,
                      compendium: resourceCompendiumParam,
                      category: 'ALL',
                    })
                  }
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-xs font-semibold text-blue-700 dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>在资源文库查看全部 {searchLinkedTotal.toLocaleString()} 条</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Monograph Dossier */}
        <div id="monograph-detail" className="lg:col-span-8 scroll-mt-20">
          {activeMonograph ? (
            <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-8 space-y-7">
              {/* Header */}
              <div className="border-b border-slate-200 dark:border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                    <span>{activeMonograph.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{activeMonograph.chapterCode}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{activeMonograph.edition}</span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-950 dark:text-white">
                    {activeMonograph.nameCn}
                  </h2>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    {activeMonograph.nameEn}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 no-print">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(activeMonograph.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-md border cursor-pointer ${
                      bookmarks.includes(activeMonograph.id)
                        ? 'border-blue-700 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {bookmarks.includes(activeMonograph.id) ? '已收藏' : '收藏'}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    打印专论
                  </button>
                </div>
              </div>

              {/* Key Physicochemical Spec Matrix */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">CAS 登记号</div>
                  <div className="mt-1 text-sm font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {activeMonograph.casNumber}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">分子式</div>
                  <div className="mt-1 text-sm font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {activeMonograph.molecularFormula}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">分子量</div>
                  <div className="mt-1 text-sm font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {activeMonograph.molecularWeight}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">收载药典</div>
                  <div className="mt-1 text-sm font-mono font-semibold text-blue-700 dark:text-blue-400">
                    {activeMonograph.compendia.join(' · ')}
                  </div>
                </div>
              </div>

              {/* Structured Sections */}
              <div className="space-y-6 text-sm leading-relaxed">
                <section className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                    定义与含量标准范围
                  </h3>
                  <p className="text-slate-700 dark:text-slate-300">{activeMonograph.definition}</p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                    性状与溶解度特征
                  </h3>
                  <p className="text-slate-700 dark:text-slate-300">{activeMonograph.appearance}</p>
                </section>

                <section className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                    鉴别项 (Identification)
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300">
                    {activeMonograph.identification.map((idItem, idx) => (
                      <li key={idx}>{idItem}</li>
                    ))}
                  </ul>
                </section>

                <section className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                    含量测定方法与限度 (Assay)
                  </h3>
                  <p className="font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 rounded-md">
                    {activeMonograph.assaySpec}
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                    有关物质、重金属与杂质控制 (Impurities)
                  </h3>
                  <p className="text-slate-700 dark:text-slate-300">
                    {activeMonograph.impurityLimits}
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                    微生物限度 / 无菌与内毒素要求
                  </h3>
                  <p className="text-slate-700 dark:text-slate-300">
                    {activeMonograph.microbialLimits}
                  </p>
                </section>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      贮藏条件
                    </h3>
                    <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
                      {activeMonograph.storage}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      关联药典通则与指导原则
                    </h3>
                    <p className="mt-1 text-sm font-mono text-slate-800 dark:text-slate-200">
                      {activeMonograph.relatedChapters.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Linked Original PDF Monographs from Full 25,998 Archive */}
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4 no-print">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                      关联原版药典 PDF 文件（来自全库资源文库）
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      已自动匹配与「{activeMonograph.nameCn}」相关的各版药典 PDF 专著与制剂标准
                    </p>
                  </div>
                  {onOpenResources && dossierLinkedTotal > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenResources({
                          q: buildMonographResourceQuery(activeMonograph),
                          compendium: resourceCompendiumParam,
                          category: 'ALL',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-400 border border-blue-700/30 rounded-md hover:bg-blue-50 dark:hover:bg-blue-950/30 whitespace-nowrap cursor-pointer self-start sm:self-auto"
                    >
                      <span>查看全部 {dossierLinkedTotal.toLocaleString()} 条关联文献</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {loadingDossierResources ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((k) => (
                      <div
                        key={k}
                        className="h-12 bg-slate-100 dark:bg-slate-800/60 rounded animate-pulse"
                      />
                    ))}
                  </div>
                ) : dossierLinkedResources.length === 0 ? (
                  <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md text-xs text-slate-500">
                    暂未在当前限定药典筛选下匹配到同名原版 PDF，可切换“全部药典”或前往资源文库检索。
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5">
                    {dossierLinkedResources.map((resItem) => {
                      const canPreview = Boolean(getDrivePreviewUrl(resItem));
                      return (
                        <div
                          key={resItem.id}
                          className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex items-start gap-2.5">
                            <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 break-words [overflow-wrap:anywhere]">
                                {resItem.name}
                              </div>
                              <div className="mt-0.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                {resItem.compendium} · {resItem.version} · {resItem.platform}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 pl-6 sm:pl-0">
                            {canPreview && (
                              <button
                                type="button"
                                onClick={() => setPreviewItem(resItem)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[38px] text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                              >
                                <Eye className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                                在线预览
                              </button>
                            )}
                            {isSafeHttpUrl(resItem.url) && (
                              <a
                                href={resItem.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[38px] text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded whitespace-nowrap"
                              >
                                打开 / 下载
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </article>
          ) : searchLinkedResources.length > 0 ? (
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                    全库药典文献直接匹配结果
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    已在 25,998 份全库文献中检索到 {searchLinkedTotal.toLocaleString()} 条匹配文档，可直接在线预览或前往资源文库查看全部分页
                  </p>
                </div>
                {onOpenResources && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenResources({
                        q: resolvedSearchForLink,
                        compendium: resourceCompendiumParam,
                        category: 'ALL',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-md cursor-pointer self-start sm:self-auto"
                  >
                    展开全部分页结果
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {searchLinkedResources.map((resItem) => {
                  const canPreview = Boolean(getDrivePreviewUrl(resItem));
                  return (
                    <div
                      key={resItem.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 break-words [overflow-wrap:anywhere]">
                          {resItem.name}
                        </div>
                        <div className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400">
                          {resItem.compendium} · {resItem.category} · {resItem.version} · {resItem.platform}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {canPreview && (
                          <button
                            type="button"
                            onClick={() => setPreviewItem(resItem)}
                            className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                            在线预览
                          </button>
                        )}
                        {isSafeHttpUrl(resItem.url) && (
                          <a
                            href={resItem.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-md"
                          >
                            打开 / 下载
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-12 text-center text-sm text-slate-500">
              请在左侧选择一条药典专论或输入英文药名检索全库原版 PDF 文献。
            </div>
          )}
        </div>
      </div>

      <DrivePreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />
    </div>
  );
}
