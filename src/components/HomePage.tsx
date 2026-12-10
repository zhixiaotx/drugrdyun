import { ArrowRight, Box, Calculator, ChevronRight, FileText, Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { SIMULATIONS_CATALOG } from '../simulations/catalog';
import type { SimulationId } from '../simulations/types';
import type { Article, CompendiumCode, OverviewStats } from '../types/pharma';
import { ImageWithFallback } from './ImageWithFallback';
import type { PageRoute } from './Navbar';

interface HomePageProps {
  stats: OverviewStats | null;
  recentArticles: Article[];
  onNavigate: (route: PageRoute) => void;
  onSearchMonograph: (query: string, compendium?: CompendiumCode | 'ALL') => void;
  onOpenResources: (opts?: { q?: string; category?: string; compendium?: string }) => void;
  onSelectArticle: (articleId: string) => void;
  onSelectCalculator: (calcId: string) => void;
  onSelectSimulation: (simId: SimulationId) => void;
}

const FEATURED_CALCULATORS = [
  { id: 'calc-api-batch', title: '原料药批次投料量计算', group: '生产工艺' },
  { id: 'calc-dwell-time', title: '压片停留时间 (Dwell Time)', group: '生产工艺' },
  { id: 'calc-blender-capacity', title: '混合机装料容积与负载', group: '设备产能' },
  { id: 'calc-friability', title: '片剂脆碎度失重率 (USP <1216>)', group: '质控检验' },
  { id: 'calc-pellet-capsule', title: '微丸胶囊装量与囊号匹配', group: '制剂处方' },
  { id: 'calc-shelf-life', title: '药品有效期与剩余效期核算', group: '稳定性评估' },
];

export function HomePage({
  stats,
  recentArticles,
  onNavigate,
  onSearchMonograph,
  onOpenResources,
  onSelectArticle,
  onSelectCalculator,
  onSelectSimulation,
}: HomePageProps) {
  const [heroQuery, setHeroQuery] = useState('');

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    onSearchMonograph(heroQuery.trim(), 'ALL');
  };

  return (
    <div className="space-y-10 sm:space-y-16 pb-10 sm:pb-16">
      {/* Hero Split Section */}
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6 sm:space-y-8">
              <div className="space-y-3.5 sm:space-y-5">
                <p className="text-xs font-semibold tracking-wider text-blue-700 dark:text-blue-400">
                  非营利制药科学开放平台 · GMP / 全球药典 / 工艺工程
                </p>
                <h1 className="text-2xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-950 dark:text-white leading-[1.22] [text-wrap:balance]">
                  全球药典标准检索与制药工艺数字工作台
                </h1>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  专为药品研发、质量保证（QA）、质量控制（QC）、生产验证及药学研究者构建。一站式覆盖八大国际药典专论检索、16 项工程与制剂计算工具及标准操作规程（SOP）技术文档库。
                </p>
              </div>

              {/* Unified Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs"
              >
                <div className="flex-1 flex items-center gap-2.5 px-2.5 sm:px-3">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="检索药典专论、CAS 登记号或英文通用名（如：对乙酰氨基酚）"
                    className="w-full py-2 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 min-h-[44px] sm:min-h-[40px] bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer"
                >
                  检索药典专论
                </button>
              </form>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenResources({})}
                  className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] bg-blue-700 dark:bg-blue-600 border border-blue-700 dark:border-blue-500 text-white hover:bg-blue-800 dark:hover:bg-blue-500 active:scale-[0.99] text-xs sm:text-sm font-semibold rounded-lg shadow-xs transition-all whitespace-nowrap cursor-pointer"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  检索 {(stats?.totalResources ?? 25998).toLocaleString()} 份全库文献
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('simulations')}
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 min-h-[44px] border border-blue-700/40 bg-blue-50 dark:bg-blue-950/30 text-blue-800 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Box className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                  3D 仿真 (7 项)
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('calculators')}
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 min-h-[44px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Calculator className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
                  16 项计算器
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('knowledge')}
                  className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 transition-colors whitespace-nowrap cursor-pointer"
                >
                  SOP 知识库
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 min-h-[190px] sm:min-h-[280px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
              <ImageWithFallback
                src="./src/assets/images/hero_pharma_lab_1796867815483.jpg"
                alt="现代化制药分析实验室与洁净区通道"
                fallbackTitle="现代化制药分析实验室与洁净工程中心"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* 4-Column KPI Strip directly below hero split */}
          <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">收录全库数字文献</div>
              <div className="mt-1 text-xl sm:text-3xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
                {(stats?.totalResources ?? 25998).toLocaleString()}{' '}
                <span className="text-xs sm:text-sm font-normal text-slate-500">份</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">药典专著与卷册</div>
              <div className="mt-1 text-xl sm:text-3xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
                {((stats?.resourceCategories?.['药典专著 (Monograph)'] ?? 25512) +
                  (stats?.resourceCategories?.['药典全书 (Pharmacopoeia)'] ?? 150)).toLocaleString()}{' '}
                <span className="text-xs sm:text-sm font-normal text-slate-500">份</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">工艺与质控工具</div>
              <div className="mt-1 text-xl sm:text-3xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
                {stats?.enabledCalculators ?? 16}{' '}
                <span className="text-xs sm:text-sm font-normal text-slate-500">项</span>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">SOP 与电子教材</div>
              <div className="mt-1 text-xl sm:text-3xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
                {((stats?.resourceCategories?.['SOP 标准操作规程'] ?? 277) +
                  (stats?.resourceCategories?.['电子书/教材'] ?? 52) +
                  (stats?.publishedArticles ?? 8)).toLocaleString()}{' '}
                <span className="text-xs sm:text-sm font-normal text-slate-500">篇</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: 8 Global Pharmacopoeias Matrix */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
              全球八大药典同步检索引擎
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              按药典版本直达原料药（API）、药用辅料及制剂质量标准专论，快速核对鉴别、含量与杂质限度
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSearchMonograph('', 'ALL')}
            className="text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap cursor-pointer self-start sm:self-auto"
          >
            进入完整药典库
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {(stats?.compendiaDistribution ?? [
            { code: 'ChP', label: '中国药典', edition: 'ChP 2025 / 2020', count: 10 },
            { code: 'USP-NF', label: '美国药典与处方集', edition: 'USP 48 - NF 43', count: 11 },
            { code: 'EP', label: '欧洲药典', edition: 'EP 11th Edition', count: 12 },
            { code: 'BP', label: '英国药典', edition: 'BP 2026 / 2025', count: 10 },
            { code: 'JP', label: '日本药局方', edition: 'JP XVIII', count: 7 },
            { code: 'IP', label: '印度药典', edition: 'IP 2022', count: 7 },
            { code: 'IPh', label: '世界卫生组织国际药典', edition: 'IPh 11th Edition', count: 4 },
            { code: 'GHP', label: '德国顺势疗法药典', edition: 'GHP / HAB', count: 1 },
          ]).map((comp) => {
            const pdfCount = stats?.resourceCompendia?.[comp.code] ?? 0;
            return (
              <button
                key={comp.code}
                type="button"
                onClick={() =>
                  pdfCount > 0
                    ? onOpenResources({ compendium: comp.code })
                    : onSearchMonograph('', comp.code)
                }
                className="group text-left p-3.5 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-700 dark:hover:border-blue-500 rounded-xl transition-colors duration-150 active:scale-[0.99] cursor-pointer"
              >
                <div className="flex items-baseline justify-between gap-1.5">
                  <span className="text-sm sm:text-base font-bold font-mono text-blue-700 dark:text-blue-400">
                    {comp.code}
                  </span>
                  <span className="text-[11px] sm:text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate">
                    {pdfCount > 0 ? `${pdfCount.toLocaleString()} 份` : `${comp.count} 项`}
                  </span>
                </div>
                <div className="mt-1.5 sm:mt-2 text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors truncate">
                  {comp.label}
                </div>
                <div className="mt-0.5 sm:mt-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                  {comp.edition}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 2: Three Core Pillars Visual Showcase */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
            核心制药专业模块
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            覆盖药物分析实验室标准对照、固体制剂生产设备工程及洁净室微生物与无菌验证全链条
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[16/10] sm:aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <ImageWithFallback
                src="./src/assets/images/monograph_compendia_desk_1796867817365.jpg"
                alt="药品对照品与精密分析天平"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between space-y-3 sm:space-y-4">
              <div className="space-y-1.5 sm:space-y-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  药典标准 · 鉴别 · 杂质控制
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  多国药典标准对比与 CAS 检索
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  汇总活性成分（API）、药用辅料及制药用水在 ChP、USP、EP、BP 与 JP 中的关键限度差异与检验方法。
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('pharmacopoeia')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                查询药典数据库
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[16/10] sm:aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <ImageWithFallback
                src="./src/assets/images/tablet_compression_unit_1796867818328.jpg"
                alt="旋转式压片机转台与片剂生产"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between space-y-3 sm:space-y-4">
              <div className="space-y-1.5 sm:space-y-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  工艺放大 · 设备选型 · 脆碎度
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  16 项制药工程与制剂处方计算器
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  涵盖原料药折算投料、压片停留时间、混合机与料斗容积、胶囊装量、脆碎度与效期核算，支持日志存证打印。
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('calculators')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                启动计算工作台
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[16/10] sm:aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <ImageWithFallback
                src="./src/assets/images/microbiology_cleanroom_1796867816411.jpg"
                alt="无菌薄膜过滤与微生物洁净实验室"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between space-y-3 sm:space-y-4">
              <div className="space-y-1.5 sm:space-y-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  QA / QC · 微生物 · 验证与合规
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  GMP 质量体系与 SOP 技术文库
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  覆盖 BMR 归档、CAPA 根因分析、USP &lt;61&gt;/&lt;71&gt; 无菌检查、HVAC 与清洁验证、HPLC 数据完整性及 ICH Q12。
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('knowledge')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                阅读技术规程
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2.5: Interactive Learning · Pharmaceutical 3D Simulations */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-blue-700 dark:text-blue-400">
              互动式学习 · 制药三维仿真实验室
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
              制药三维仿真（Interactive 3D Simulations）
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              通过可视化、互动的学习资源探索核心制药设备结构与制剂/分析工艺，支持 360° 解剖拆解、参数实时模拟与 SOP 分步演练
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('simulations')}
            className="text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap cursor-pointer self-start sm:self-auto"
          >
            进入 3D 虚拟实训台
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {SIMULATIONS_CATALOG.map((sim) => (
            <button
              key={sim.id}
              type="button"
              onClick={() => onSelectSimulation(sim.id)}
              className="group text-left p-4 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-700 dark:hover:border-blue-500 rounded-xl transition-colors duration-150 flex flex-col justify-between space-y-3 sm:space-y-4 active:scale-[0.99] cursor-pointer"
            >
              <div className="space-y-1.5 sm:space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-blue-700 dark:text-blue-400">
                    {sim.category}
                  </span>
                  <Box className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-950 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                  {sim.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {sim.summary}
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>
                  {sim.parts.length} 部件解剖 · {sim.steps.length} 步演练
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Section 3: Quick Calculators & Latest SOPs Split */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8">
        {/* Left: Latest Knowledge & SOPs */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3.5 sm:pb-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white">
              最新发布的标准操作规程与法规指南
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('knowledge')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              查看全部
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentArticles.slice(0, 5).map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => onSelectArticle(art.id)}
                className="w-full py-3 sm:py-3.5 text-left flex items-start justify-between gap-3 sm:gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-medium text-blue-700 dark:text-blue-400">
                      {art.sopCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{art.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{art.readMinutes} 分钟阅读</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {art.title}
                  </div>
                </div>
                <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Quick Calculator Launchpad */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3.5 sm:pb-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white">
              高频实验室与工程计算器
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('calculators')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              全部 16 项
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {FEATURED_CALCULATORS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCalculator(item.id)}
                className="w-full py-3 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{item.group}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
