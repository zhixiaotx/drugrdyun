import { Lock, Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react';
import { useState } from 'react';

export type PageRoute =
  | 'home'
  | 'pharmacopoeia'
  | 'resources'
  | 'simulations'
  | 'calculators'
  | 'knowledge'
  | 'about'
  | 'admin';

interface NavbarProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  isAdminAuthenticated?: boolean;
  darkMode?: boolean;
  onToggleDark?: () => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: '首页' },
  { id: 'pharmacopoeia', label: '药典检索' },
  { id: 'resources', label: '资源文库' },
  { id: 'simulations', label: '3D仿真' },
  { id: 'calculators', label: '计算工具' },
  { id: 'knowledge', label: '知识库' },
  { id: 'about', label: '关于与反馈' },
];

export function Navbar({
  activeRoute,
  onNavigate,
  isAdminAuthenticated = false,
  darkMode = false,
  onToggleDark,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (route: PageRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 pt-safe bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-12 sm:h-16 flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Unified Brand Logo + Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="inline-flex items-center gap-2 sm:gap-2.5 text-base sm:text-lg font-bold tracking-tight text-slate-950 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-md py-1"
        >
          <img
            src="./logo.png"
            alt="药研智库 Logo"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg shrink-0 object-contain"
          />
          <span>药研智库</span>
        </button>

        {/* Zone 2: Responsive single-line navigation links */}
        <nav
          aria-label="主导航"
          className="hidden md:flex items-center md:gap-4 lg:gap-6 md:text-xs lg:text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`py-2 border-b-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  isActive
                    ? 'border-blue-700 dark:border-blue-400 text-slate-950 dark:text-white font-semibold'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action (Focus-selected button) + Mobile Drawer Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('admin')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 min-h-[38px] sm:min-h-[40px] text-xs font-semibold rounded-lg border transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
              activeRoute === 'admin'
                ? 'bg-blue-700 border-blue-700 text-white shadow-xs'
                : isAdminAuthenticated
                  ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 dark:hover:bg-blue-950/40 dark:hover:border-blue-700 dark:hover:text-blue-300'
            }`}
          >
            {isAdminAuthenticated ? (
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Lock className="w-3.5 h-3.5 shrink-0 opacity-75" />
            )}
            <span>{isAdminAuthenticated ? '后台已登录' : '管理后台'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? '关闭菜单' : '打开菜单'}
            aria-expanded={mobileOpen}
            className="md:hidden min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 pt-3 pb-5 space-y-2 shadow-lg max-h-[calc(100dvh-7.5rem-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))] overflow-y-auto">
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`text-left px-3 py-2.5 min-h-[44px] text-sm rounded-lg flex items-center transition-colors ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 font-semibold border border-blue-200 dark:border-blue-800'
                      : 'text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/60 border border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          {onToggleDark && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">界面外观模式</span>
              <button
                type="button"
                onClick={onToggleDark}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
              >
                {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{darkMode ? '切换浅色模式' : '切换深色模式'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
