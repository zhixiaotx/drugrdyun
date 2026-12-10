import { Moon, Sun } from 'lucide-react';
import type { PageRoute } from './Navbar';

interface FooterProps {
  darkMode: boolean;
  onToggleDark: () => void;
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ darkMode, onToggleDark, onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 mt-auto">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 text-xs text-slate-500 dark:text-slate-400">
        <div className="space-y-1">
          <div className="font-semibold text-slate-900 dark:text-slate-100">
            药研智库 · 全球药典检索与制药工程数字知识平台
            <span className="ml-2 text-[11px] font-mono font-normal text-slate-400 dark:text-slate-500">
              v{typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0'}
            </span>
          </div>
          <div className="leading-relaxed">
            非营利药学教育与 GMP 合规技术参考库 · 涵盖 ChP / USP-NF / EP / BP / JP / IP / IPh / GHP
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
          <button
            type="button"
            onClick={() => onNavigate('pharmacopoeia')}
            className="py-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            药典检索
          </button>
          <button
            type="button"
            onClick={() => onNavigate('resources')}
            className="py-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            数字资源库
          </button>
          <button
            type="button"
            onClick={() => onNavigate('simulations')}
            className="py-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            制药 3D 仿真
          </button>
          <button
            type="button"
            onClick={() => onNavigate('calculators')}
            className="py-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            制药计算器
          </button>
          <button
            type="button"
            onClick={() => onNavigate('knowledge')}
            className="py-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            SOP 知识库
          </button>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="py-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            免责声明与反馈
          </button>
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={darkMode ? '切换为浅色主题' : '切换为深色主题'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
          >
            {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{darkMode ? '浅色模式' : '深色模式'}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
