import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  Search,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { pharmaApi } from '../services/api';
import type { CompendiumCode, Monograph, ResourceItem, ResourcesSummary } from '../types/pharma';
import {
  findLinkedMonographForResource,
  getDrivePreviewUrl,
  isSafeHttpUrl,
  resolveUnifiedResourceQuery,
} from '../utils/resourceMatcher';
import { DrivePreviewModal } from './DrivePreviewModal';

interface ResourceLibraryViewProps {
  monographs?: Monograph[];
  initialQuery?: string;
  initialCategory?: string;
  initialCompendium?: string;
  onOpenMonograph?: (opts: {
    monographId?: string;
    q?: string;
    compendium?: CompendiumCode | 'ALL';
  }) => void;
}

const CATEGORY_ORDER = [
  'ALL',
  '药典专著 (Monograph)',
  'SOP 标准操作规程',
  '药典全书 (Pharmacopoeia)',
  '电子书/教材',
  '表单/记录模板',
  '法规/指南',
  '其他资源',
];

const COMPENDIUM_ORDER = [
  'ALL',
  'USP-NF',
  'BP',
  'EP',
  'JP',
  'IPh',
  'ChP',
  'IP',
  '综合药典',
  '通用/技术文献',
];

const PLATFORMS = ['ALL', 'Google Drive', 'MediaFire', 'MEGA', 'OneDrive', 'Dropbox'];

export function ResourceLibraryView({
  monographs = [],
  initialQuery = '',
  initialCategory = 'ALL',
  initialCompendium = 'ALL',
  onOpenMonograph,
}: ResourceLibraryViewProps) {
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory || 'ALL');
  const [compendium, setCompendium] = useState(initialCompendium || 'ALL');
  const [platform, setPlatform] = useState('ALL');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<ResourceItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [summary, setSummary] = useState<ResourcesSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<ResourceItem | null>(null);

  useEffect(() => {
    setQueryInput(initialQuery);
    setDebouncedQuery(initialQuery);
    setPage(1);
  }, [initialQuery]);

  useEffect(() => {
    setCategory(initialCategory || 'ALL');
    setPage(1);
  }, [initialCategory]);

  useEffect(() => {
    setCompendium(initialCompendium || 'ALL');
    setPage(1);
  }, [initialCompendium]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(queryInput.trim());
      setPage(1);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [queryInput]);

  // 自动将中文药名 / CAS 号扩展为英文 INN 通用名检索，并找出匹配的中文精编专论
  const unifiedQuery = useMemo(
    () => resolveUnifiedResourceQuery(debouncedQuery, monographs),
    [debouncedQuery, monographs],
  );

  const compendiumMatchedMonographs = useMemo(() => {
    if (unifiedQuery.matchedMonographs.length > 0) {
      return unifiedQuery.matchedMonographs.slice(0, 6);
    }
    if (compendium !== 'ALL' && ['USP-NF', 'BP', 'EP', 'ChP', 'JP', 'IP', 'IPh'].includes(compendium)) {
      return monographs
        .filter((m) => m.compendia.includes(compendium as CompendiumCode))
        .slice(0, 4);
    }
    return [];
  }, [unifiedQuery.matchedMonographs, compendium, monographs]);

  const fetchResources = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await pharmaApi.getResources({
        q: unifiedQuery.apiQuery,
        category,
        compendium,
        platform,
        page,
        limit: 40,
      });
      setItems(res.items);
      setTotal(res.total);
      setTotalPages(res.totalPages);
      setSummary(res.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载资源库失败');
    } finally {
      setLoading(false);
    }
  }, [unifiedQuery.apiQuery, category, compendium, platform, page]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const handleCopy = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const resetFilters = () => {
    setQueryInput('');
    setDebouncedQuery('');
    setCategory('ALL');
    setCompendium('ALL');
    setPlatform('ALL');
    setPage(1);
  };

  const mappedMonoCompendium: CompendiumCode | 'ALL' = ['USP-NF', 'BP', 'EP', 'ChP', 'JP', 'IP', 'IPh'].includes(compendium)
    ? (compendium as CompendiumCode)
    : 'ALL';

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Header & Search Controls */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
              全站药典与制药数字文献资源库
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              已清洗脱敏并结构化收录{' '}
              <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                {(summary?.totalResources ?? 25998).toLocaleString()}
              </span>{' '}
              份全球药典专著 PDF、完整药典卷册、SOP 标准操作规程及合规表单模板，支持中文名/CAS 号与药典检索实时互通
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              当前匹配：<strong className="text-slate-900 dark:text-white">{total.toLocaleString()}</strong> 条文献
            </div>
            {onOpenMonograph && (
              <button
                type="button"
                onClick={() =>
                  onOpenMonograph({
                    q: debouncedQuery,
                    compendium: mappedMonoCompendium,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400 border border-blue-700/30 rounded-md hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5" />
                切换药典精编视图
              </button>
            )}
          </div>
        </div>

        {/* Search + Platform Filter */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-9 flex items-center gap-2.5 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus-within:border-blue-700">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="支持中文药名/CAS号/英文检索（如 对乙酰氨基酚、103-90-2、Paracetamol、BP 2024）..."
              className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
            {queryInput && (
              <button
                type="button"
                onClick={() => setQueryInput('')}
                aria-label="清空搜索"
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <select
              value={platform}
              onChange={(e) => {
                setPlatform(e.target.value);
                setPage(1);
              }}
              aria-label="按云盘平台筛选"
              className="w-full h-full min-h-[44px] px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-700"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p === 'ALL'
                    ? '全部云盘节点'
                    : `${p} (${(summary?.platforms?.[p] ?? 0).toLocaleString()})`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Bilingual / CAS Expansion Hint */}
        {unifiedQuery.expandedHint && (
          <div className="px-3.5 py-2 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded-md text-xs text-blue-900 dark:text-blue-200">
            已自动关联中文专论并扩展英文药名检索：<span className="font-mono font-semibold">{unifiedQuery.expandedHint}</span>
          </div>
        )}

        {/* Category Filter Strip */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-950 rounded-md overflow-x-auto no-scrollbar sm:flex-wrap">
            {CATEGORY_ORDER.map((cat) => {
              const active = category === cat;
              const count =
                cat === 'ALL'
                  ? (summary?.totalResources ?? 25998)
                  : (summary?.categories?.[cat] ?? 0);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
                  }}
                  className={`px-3 py-2 sm:py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-200'
                  }`}
                >
                  {cat === 'ALL' ? '全部分类' : cat}{' '}
                  <span className="font-mono tabular-nums opacity-75">
                    ({count.toLocaleString()})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Compendium Filter Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pt-0.5">
            <span className="text-xs text-slate-500 dark:text-slate-400 mr-1 whitespace-nowrap shrink-0">
              药典/来源：
            </span>
            {COMPENDIUM_ORDER.map((comp) => {
              const active = compendium === comp;
              const count =
                comp === 'ALL'
                  ? (summary?.totalResources ?? 25998)
                  : (summary?.compendia?.[comp] ?? 0);
              if (comp !== 'ALL' && count === 0) return null;
              return (
                <button
                  key={comp}
                  type="button"
                  onClick={() => {
                    setCompendium(comp);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 text-xs rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-blue-700 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="font-mono">{comp === 'ALL' ? '全部' : comp}</span>{' '}
                  {comp !== 'ALL' && (
                    <span className="font-mono tabular-nums opacity-70">
                      {count.toLocaleString()}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Linked Chinese Curated Monographs Bar */}
      {onOpenMonograph && compendiumMatchedMonographs.length > 0 && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 sm:px-6 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              关联中文精编药典专论（可直接查看性状、鉴别、含量限度中文解析）
            </span>
            <button
              type="button"
              onClick={() =>
                onOpenMonograph({
                  q: debouncedQuery,
                  compendium: mappedMonoCompendium,
                })
              }
              className="text-blue-700 dark:text-blue-400 hover:underline font-medium shrink-0 cursor-pointer"
            >
              进入药典检索页 →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {compendiumMatchedMonographs.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  onOpenMonograph({
                    monographId: m.id,
                    compendium: mappedMonoCompendium,
                  })
                }
                className="text-left p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-blue-700 rounded-md transition-colors cursor-pointer flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {m.nameCn}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {m.nameEn} · CAS {m.casNumber}
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Error State */}
      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-lg text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={fetchResources} className="font-semibold underline cursor-pointer">
            重试
          </button>
        </div>
      )}

      {/* Results List */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="h-16 bg-slate-100 dark:bg-slate-800/60 rounded animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <FolderOpen className="w-8 h-8 text-slate-400 mx-auto" />
            <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
              未检索到匹配的药典或文献资源
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 text-xs font-semibold text-blue-700 dark:text-blue-400 border border-blue-700/30 rounded-md hover:bg-blue-50 dark:hover:bg-blue-950/30 cursor-pointer"
            >
              重置全部筛选条件
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item) => {
              const canPreview = Boolean(getDrivePreviewUrl(item));
              const validPrimary = isSafeHttpUrl(item.url);
              const linkedMonograph =
                onOpenMonograph && monographs.length > 0
                  ? findLinkedMonographForResource(item, monographs)
                  : null;

              return (
                <div
                  key={item.id}
                  className="p-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-start gap-2.5">
                      <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                      <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 break-words [overflow-wrap:anywhere] leading-snug">
                        {item.name}
                      </h2>
                    </div>
                    <div className="pl-6.5 flex flex-wrap items-center gap-x-2.5 sm:gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                        {item.compendium}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>版本：{item.version}</span>
                      <span aria-hidden="true">·</span>
                      <span>格式：{item.format}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{item.platform}</span>
                    </div>
                  </div>

                  <div className="pl-0 sm:pl-6.5 lg:pl-0 flex flex-wrap items-center gap-2 shrink-0">
                    {linkedMonograph && onOpenMonograph && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenMonograph({
                            monographId: linkedMonograph.id,
                            compendium: mappedMonoCompendium,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-medium rounded-md border border-blue-700/30 bg-blue-50/60 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-blue-950/60 cursor-pointer whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        中文标准：{linkedMonograph.nameCn}
                      </button>
                    )}

                    {canPreview && (
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                        在线预览
                      </button>
                    )}

                    {validPrimary && (
                      <button
                        type="button"
                        onClick={() => handleCopy(item.id, item.url)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700 dark:text-emerald-400">已复制</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>复制链接</span>
                          </>
                        )}
                      </button>
                    )}

                    {validPrimary && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-semibold rounded-md bg-blue-700 hover:bg-blue-800 text-white transition-colors whitespace-nowrap"
                      >
                        <span>打开 / 下载</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    {item.urlVariants &&
                      item.urlVariants
                        .filter((v) => isSafeHttpUrl(v))
                        .slice(0, 1)
                        .map((variant, vIdx) => (
                          <a
                            key={vIdx}
                            href={variant}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                          >
                            备用镜像
                          </a>
                        ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Bar */}
        {!loading && total > 0 && (
          <div className="px-4 sm:px-6 py-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs">
            <div className="text-slate-600 dark:text-slate-400 font-mono tabular-nums text-center sm:text-left">
              第 {page} / {totalPages} 页 · 共 {total.toLocaleString()} 条匹配结果
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[44px] sm:min-h-[38px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                上一页
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[44px] sm:min-h-[38px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                下一页
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      <DrivePreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />
    </div>
  );
}
