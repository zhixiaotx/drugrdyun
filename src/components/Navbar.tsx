import { Menu, X } from 'lucide-react';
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

export function Navbar({ activeRoute, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (route: PageRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Single-line Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-sm py-1"
        >
          药研智库
        </button>

        {/* Zone 2: Responsive single-line navigation links */}
        <nav
          aria-label="主导航"
          className="hidden md:flex items-center md:gap-3.5 lg:gap-6 md:text-xs lg:text-sm font-medium"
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

        {/* Zone 3: 1 Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('admin')}
            className={`px-3.5 sm:px-4 py-2 min-h-[44px] sm:min-h-[40px] text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
              activeRoute === 'admin'
                ? 'bg-blue-700 text-white'
                : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 hover:bg-blue-700 dark:hover:bg-blue-400 dark:hover:text-slate-950'
            }`}
          >
            管理后台
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? '关闭菜单' : '打开菜单'}
            aria-expanded={mobileOpen}
            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-2.5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-3 py-3 min-h-[44px] text-sm rounded-md flex items-center ${
                  isActive
                    ? 'bg-slate-100 dark:bg-slate-900 text-blue-700 dark:text-blue-400 font-semibold'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
