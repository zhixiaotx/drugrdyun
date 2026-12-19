/**
 * @license
 * SPDX-License-Identifier: CC-BY-NC-SA-4.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AboutContactView } from './components/AboutContactView';
import { AdminConsole } from './components/AdminConsole';
import { CalculatorsView } from './components/CalculatorsView';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { KnowledgeView } from './components/KnowledgeView';
import { MobileTabBar } from './components/MobileTabBar';
import { Navbar, type PageRoute } from './components/Navbar';
import { PharmacopoeiaView } from './components/PharmacopoeiaView';
import { ResourceLibraryView } from './components/ResourceLibraryView';
import { SimulationsView } from './components/SimulationsView';
import { pharmaApi } from './services/api';
import type { SimulationId } from './simulations/types';
import type {
  Article,
  CalculatorConfig,
  CompendiumCode,
  Monograph,
  OverviewStats,
} from './types/pharma';

export default function App() {
  const [activeRoute, setActiveRoute] = useState<PageRoute>('home');
  const [darkMode, setDarkMode] = useState(false);

  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [monographs, setMonographs] = useState<Monograph[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [calculatorsConfig, setCalculatorsConfig] = useState<CalculatorConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Navigation context parameters
  const [selectedMonographId, setSelectedMonographId] = useState('');
  const [monoSearchQuery, setMonoSearchQuery] = useState('');
  const [monoCompendiumFilter, setMonoCompendiumFilter] = useState<CompendiumCode | 'ALL'>('ALL');
  const [resQuery, setResQuery] = useState('');
  const [resCategory, setResCategory] = useState('ALL');
  const [resCompendium, setResCompendium] = useState('ALL');
  const [selectedArticleId, setSelectedArticleId] = useState('');
  const [selectedCalculatorId, setSelectedCalculatorId] = useState('calc-api-batch');
  const [selectedSimulationId, setSelectedSimulationId] = useState<SimulationId>('zp17-tablet-press');

  // Admin session token held strictly in React state memory
  const [adminToken, setAdminToken] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const fetchPublicData = useCallback(async () => {
    try {
      setLoadError(null);
      const [ov, monList, artList, calcList] = await Promise.all([
        pharmaApi.getOverview(),
        pharmaApi.getMonographs(),
        pharmaApi.getArticles(),
        pharmaApi.getCalculatorsConfig(),
      ]);
      setStats(ov);
      setMonographs(monList);
      setArticles(artList);
      setCalculatorsConfig(calcList);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : '加载平台数据失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPublicData();
  }, [fetchPublicData]);

  const handleNavigate = (route: PageRoute) => {
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchMonograph = (query: string, compendium: CompendiumCode | 'ALL' = 'ALL') => {
    setSelectedMonographId('');
    setMonoSearchQuery(query);
    setMonoCompendiumFilter(compendium);
    handleNavigate('pharmacopoeia');
  };

  const handleOpenMonograph = (opts: {
    monographId?: string;
    q?: string;
    compendium?: CompendiumCode | 'ALL';
  }) => {
    setSelectedMonographId(opts.monographId ?? '');
    setMonoSearchQuery(opts.q ?? '');
    setMonoCompendiumFilter(opts.compendium ?? 'ALL');
    handleNavigate('pharmacopoeia');
  };

  const handleOpenResources = (opts?: { q?: string; category?: string; compendium?: string }) => {
    setResQuery(opts?.q ?? '');
    setResCategory(opts?.category ?? 'ALL');
    setResCompendium(opts?.compendium ?? 'ALL');
    handleNavigate('resources');
  };

  const handleSelectArticle = (articleId: string) => {
    setSelectedArticleId(articleId);
    handleNavigate('knowledge');
  };

  const handleSelectCalculator = (calcId: string) => {
    setSelectedCalculatorId(calcId);
    handleNavigate('calculators');
  };

  const handleSelectSimulation = (simId: SimulationId) => {
    setSelectedSimulationId(simId);
    handleNavigate('simulations');
  };

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 pb-mobile-dock">
      <Navbar
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        isAdminAuthenticated={Boolean(adminToken)}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((prev) => !prev)}
      />

      <main className="flex-1 min-w-0">
        {loadError && (
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <div className="p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-md flex items-center justify-between text-xs text-rose-700 dark:text-rose-300">
              <span>服务连接提示：{loadError}</span>
              <button
                type="button"
                onClick={fetchPublicData}
                className="font-semibold underline cursor-pointer"
              >
                重试加载
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
            <div className="h-56 sm:h-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl animate-pulse" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {[1, 2, 3, 4].map((k) => (
                <div
                  key={k}
                  className="h-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : (
          <>
            {activeRoute === 'home' && (
              <HomePage
                stats={stats}
                recentArticles={articles}
                onNavigate={handleNavigate}
                onSearchMonograph={handleSearchMonograph}
                onOpenResources={handleOpenResources}
                onSelectArticle={handleSelectArticle}
                onSelectCalculator={handleSelectCalculator}
                onSelectSimulation={handleSelectSimulation}
              />
            )}

            {activeRoute === 'pharmacopoeia' && (
              <PharmacopoeiaView
                monographs={monographs}
                initialQuery={monoSearchQuery}
                initialCompendium={monoCompendiumFilter}
                initialMonographId={selectedMonographId}
                onNavigate={handleNavigate}
                onOpenResources={handleOpenResources}
              />
            )}

            {activeRoute === 'resources' && (
              <ResourceLibraryView
                monographs={monographs}
                initialQuery={resQuery}
                initialCategory={resCategory}
                initialCompendium={resCompendium}
                onOpenMonograph={handleOpenMonograph}
              />
            )}

            {activeRoute === 'simulations' && (
              <SimulationsView
                initialSimulationId={selectedSimulationId}
                onSelectCalculator={handleSelectCalculator}
                onSelectArticle={handleSelectArticle}
              />
            )}

            {activeRoute === 'calculators' && (
              <CalculatorsView
                configs={calculatorsConfig}
                initialCalculatorId={selectedCalculatorId}
              />
            )}

            {activeRoute === 'knowledge' && (
              <KnowledgeView
                articles={articles}
                initialArticleId={selectedArticleId}
                onOpenResources={handleOpenResources}
              />
            )}

            {activeRoute === 'about' && <AboutContactView />}

            {activeRoute === 'admin' && (
              <AdminConsole
                adminToken={adminToken}
                onSetAdminToken={setAdminToken}
                onDataChanged={fetchPublicData}
              />
            )}
          </>
        )}
      </main>

      <Footer
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((prev) => !prev)}
        onNavigate={handleNavigate}
      />

      <MobileTabBar activeRoute={activeRoute} onNavigate={handleNavigate} />
    </div>
  );
}
