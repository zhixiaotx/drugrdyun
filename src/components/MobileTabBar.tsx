import { BookOpen, Box, Calculator, FolderSearch, Home } from 'lucide-react';
import type { PageRoute } from './Navbar';

interface MobileTabBarProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

const MOBILE_TABS: { id: PageRoute; label: string; icon: typeof Home }[] = [
  { id: 'home', label: '首页', icon: Home },
  { id: 'pharmacopoeia', label: '药典', icon: BookOpen },
  { id: 'resources', label: '文库', icon: FolderSearch },
  { id: 'simulations', label: '3D仿真', icon: Box },
  { id: 'calculators', label: '计算', icon: Calculator },
];

export function MobileTabBar({ activeRoute, onNavigate }: MobileTabBarProps) {
  return (
    <nav
      aria-label="移动端快捷导航"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom,0px)] no-print"
    >
      <div className="grid grid-cols-5 h-14 items-center">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeRoute === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`relative flex flex-col items-center justify-center min-h-[44px] h-full px-1 gap-0.5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-700 ${
                active
                  ? 'text-blue-700 dark:text-blue-400 font-semibold'
                  : 'text-slate-500 dark:text-slate-400 active:text-slate-900 dark:active:text-slate-200'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-blue-700 dark:bg-blue-400 rounded-b"
                />
              )}
              <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={active ? 2.25 : 1.75} />
              <span className="text-[10px] min-[375px]:text-[11px] leading-tight whitespace-nowrap truncate max-w-full">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
