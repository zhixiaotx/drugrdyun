import { Bookmark, Printer, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Article, ArticleCategory } from '../types/pharma';

interface KnowledgeViewProps {
  articles: Article[];
  initialArticleId: string;
  onOpenResources?: (opts: { q?: string; category?: string }) => void;
}

const CATEGORIES: (ArticleCategory | 'ALL')[] = [
  'ALL',
  '质量保证 (QA)',
  '质量控制 (QC)',
  '微生物学 (Microbiology)',
  '验证管理 (Validation)',
  '色谱分析 (Chromatography)',
  '生产与洁净 (Production & Cleaning)',
  '法规与指南 (Regulatory)',
  '制剂通论 (Pharmaceutics)',
];

export function KnowledgeView({
  articles,
  initialArticleId,
  onOpenResources,
}: KnowledgeViewProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ArticleCategory | 'ALL'>('ALL');
  const [selectedId, setSelectedId] = useState(initialArticleId || '');
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('pharma_saved_articles');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (initialArticleId) {
      setSelectedId(initialArticleId);
    }
  }, [initialArticleId]);

  const filtered = articles.filter((a) => {
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.sopCode.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      a.keywords.some((k) => k.toLowerCase().includes(q));
    const matchCat = selectedCategory === 'ALL' || a.category === selectedCategory;
    return matchQuery && matchCat;
  });

  const activeArticle = filtered.find((a) => a.id === selectedId) ?? filtered[0] ?? null;

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('pharma_saved_articles', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
              制药质量体系 SOP 与技术知识库
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              涵盖质量保证（QA）、质量控制（QC）、微生物检测、验证主计划（VMP/HVAC/清洁验证）、色谱分析与 ICH 法规指南
            </p>
          </div>
          {onOpenResources && (
            <button
              type="button"
              onClick={() => onOpenResources({ category: 'SOP 标准操作规程', q: query })}
              className="px-3.5 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              浏览 277 份 SOP 原文附件库
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus-within:border-blue-700">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索 SOP 编号（如 SOP-QA-014）、关键词（如 CAPA、HVAC、HPLC、USP <71>）..."
            className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-950 rounded-md overflow-x-auto no-scrollbar sm:flex-wrap">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-2 sm:py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-200'
                }`}
              >
                {cat === 'ALL' ? '全部分类' : cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden no-print">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>标准操作规程与指南目录</span>
            <span className="font-mono tabular-nums">{filtered.length} 篇</span>
          </div>

          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              未检索到匹配的技术文档。
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[300px] lg:max-h-[680px] overflow-y-auto">
              {filtered.map((art) => {
                const isSelected = activeArticle?.id === art.id;
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(art.id);
                      if (window.innerWidth < 1024) {
                        document.getElementById('article-detail')?.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className={`w-full text-left p-4 min-h-[56px] transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/70 dark:bg-blue-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                        {art.sopCode}
                      </span>
                      <span className="font-mono tabular-nums">{art.updatedAt}</span>
                    </div>
                    <div className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {art.title}
                    </div>
                    <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {art.category} · {art.readMinutes} 分钟阅读
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div id="article-detail" className="lg:col-span-8 scroll-mt-20">
          {activeArticle ? (
            <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-8 space-y-7">
              <div className="border-b border-slate-200 dark:border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">
                      {activeArticle.sopCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeArticle.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>适用部门：{activeArticle.department}</span>
                  </div>
                  <h2 className="text-2xl font-bold text-slate-950 dark:text-white leading-snug">
                    {activeArticle.title}
                  </h2>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    法规依据：{activeArticle.regulatoryBasis} · 更新日期：{activeArticle.updatedAt}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 no-print">
                  <button
                    type="button"
                    onClick={() => toggleSave(activeArticle.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border cursor-pointer ${
                      savedIds.includes(activeArticle.id)
                        ? 'border-blue-700 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {savedIds.includes(activeArticle.id) ? '已收藏' : '收藏'}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    打印 SOP
                  </button>
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeArticle.summary}
              </div>

              <div className="space-y-6">
                {activeArticle.sections.map((sec, idx) => (
                  <section key={idx} className="space-y-2.5">
                    <h3 className="text-base font-bold text-slate-950 dark:text-white">
                      {sec.heading}
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {sec.body}
                    </p>
                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                        {sec.bullets.map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>

              {activeArticle.keywords.length > 0 && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  主题索引：{activeArticle.keywords.join(' · ')}
                </div>
              )}
            </article>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-12 text-center text-sm text-slate-500">
              请在左侧选择一篇技术指南或标准操作规程。
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
