import { ArrowUp, ChevronRight, Moon, Sun } from 'lucide-react';
import type { PageRoute } from './Navbar';

interface FooterProps {
  darkMode: boolean;
  onToggleDark: () => void;
  onNavigate: (route: PageRoute) => void;
}

const FOOTER_LINKS: { id: PageRoute; label: string }[] = [
  { id: 'pharmacopoeia', label: '药典检索' },
  { id: 'resources', label: '数字资源库' },
  { id: 'simulations', label: '制药 3D 仿真' },
  { id: 'calculators', label: '制药计算器' },
  { id: 'knowledge', label: 'SOP 知识库' },
  { id: 'about', label: '免责与反馈' },
];

export function Footer({ darkMode, onToggleDark, onNavigate }: FooterProps) {
  const version = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 mt-auto">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Top Row: Brand Identity + Mobile Theme Action + Desktop Nav */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
          {/* Brand & Scope */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="./logo.png"
                  alt="药研智库 Logo"
                  className="w-7 h-7 rounded-lg shrink-0 object-contain"
                />
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-bold text-slate-950 dark:text-white whitespace-nowrap">
                      药研智库
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500 whitespace-nowrap">
                      v{version}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    全球药典检索与制药工程数字知识平台
                  </p>
                </div>
              </div>

              {/* Mobile-only compact Theme Toggle aligned cleanly in brand header */}
              <button
                type="button"
                onClick={onToggleDark}
                aria-label={darkMode ? '切换为浅色主题' : '切换为深色主题'}
                className="sm:hidden inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{darkMode ? '浅色' : '深色'}</span>
              </button>
            </div>

            <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              非营利药学教育与 GMP 合规参考库 · 涵盖 ChP / USP-NF / EP / BP / JP / IP / IPh / GHP
            </div>
          </div>

          {/* Navigation Links: Symmetrical 2-column touch grid on mobile, clean inline row on tablet/desktop */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-x-5 sm:gap-y-2">
            <nav
              aria-label="页脚快捷导航"
              className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-x-5 sm:gap-y-2"
            >
              {FOOTER_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className="group flex items-center justify-between sm:justify-start px-3 py-2.5 sm:px-0 sm:py-1 min-h-[42px] sm:min-h-0 rounded-lg sm:rounded-none bg-slate-50 dark:bg-slate-900/70 sm:bg-transparent sm:dark:bg-transparent border border-slate-200/80 dark:border-slate-800 sm:border-0 text-xs font-medium sm:font-normal text-slate-700 dark:text-slate-300 sm:text-slate-500 sm:dark:text-slate-400 hover:border-blue-600/40 hover:text-blue-700 dark:hover:text-blue-400 sm:hover:text-slate-950 sm:dark:hover:text-white whitespace-nowrap transition-colors cursor-pointer"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 sm:hidden shrink-0" />
                </button>
              ))}
            </nav>

            {/* Tablet/Desktop Theme Toggle */}
            <button
              type="button"
              onClick={onToggleDark}
              aria-label={darkMode ? '切换为浅色主题' : '切换为深色主题'}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{darkMode ? '浅色模式' : '深色模式'}</span>
            </button>
          </div>
        </div>

        {/* Bottom Hairline Meta Row */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-col-reverse sm:flex-row items-start sm:items-center justify-between gap-2.5 text-[11px] text-slate-400 dark:text-slate-500">
          <div className="leading-relaxed">
            © 2026 药研智库开放科学平台 · 仅供学术交流与工艺测算参考，正式放行请以现行官方药典为准
          </div>
          <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
            <span className="font-mono tabular-nums sm:hidden">Build v{version}</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 py-1 text-slate-500 dark:text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 whitespace-nowrap cursor-pointer transition-colors"
            >
              <ArrowUp className="w-3 h-3" />
              <span>返回顶部</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
