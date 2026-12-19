import { ActivePage, BranchId } from '../types/curriculum';
import { BRANCHES } from '../data/curriculumData';

interface TopNavProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
}

const BRANCH_NAV_STYLES: Record<BranchId, { solid: string; activeRing: string }> = {
  ratio: {
    solid: 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_3px_0_#047857]',
    activeRing: 'ring-3 ring-emerald-200 border-emerald-700',
  },
  direct: {
    solid: 'bg-sky-500 hover:bg-sky-600 text-white shadow-[0_3px_0_#0369a1]',
    activeRing: 'ring-3 ring-sky-200 border-sky-700',
  },
  inverse: {
    solid: 'bg-orange-500 hover:bg-orange-600 text-white shadow-[0_3px_0_#c2410c]',
    activeRing: 'ring-3 ring-orange-200 border-orange-700',
  },
  scale: {
    solid: 'bg-violet-500 hover:bg-violet-600 text-white shadow-[0_3px_0_#6d28d9]',
    activeRing: 'ring-3 ring-violet-200 border-violet-700',
  },
};

export function TopNav({ activePage, onNavigate }: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-6">
        {/* Zone 1: Single-line brand title */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 hover:text-indigo-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Rasio &amp; Proporsi
        </button>

        {/* Zone 2: Colorful solid block navigation buttons */}
        <nav
          aria-label="Navigasi utama materi"
          className="hidden md:flex items-center gap-2 lg:gap-2.5 text-xs lg:text-sm font-bold"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`btn-tactile px-3.5 py-2 rounded-xl border whitespace-nowrap shrink-0 cursor-pointer bg-indigo-500 hover:bg-indigo-600 text-white shadow-[0_3px_0_#4338ca] ${
              activePage === 'home'
                ? 'ring-3 ring-indigo-200 border-indigo-700 scale-[1.03]'
                : 'border-indigo-600 opacity-90 hover:opacity-100'
            }`}
          >
            Peta Konsep
          </button>

          {BRANCHES.map((branch) => {
            const isActive = activePage === branch.id;
            const style = BRANCH_NAV_STYLES[branch.id];
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => onNavigate(branch.id)}
                className={`btn-tactile px-3.5 py-2 rounded-xl border whitespace-nowrap shrink-0 cursor-pointer ${
                  style.solid
                } ${
                  isActive
                    ? `${style.activeRing} scale-[1.03]`
                    : 'border-transparent opacity-90 hover:opacity-100'
                }`}
              >
                {branch.shortTitle}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary colorful action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className={`btn-tactile px-4 py-2 rounded-xl border text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-[0_3px_0_#d97706] ${
              activePage === 'quiz'
                ? 'ring-3 ring-amber-200 border-amber-600 scale-[1.03]'
                : 'border-amber-500'
            }`}
          >
            Kuis Cepat
          </button>
        </div>
      </div>

      {/* Compact mobile colorful block navigation row */}
      <nav
        aria-label="Navigasi materi seluler"
        className="md:hidden flex items-center gap-2 overflow-x-auto px-4 pb-2.5 pt-0.5 text-xs font-bold"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`px-3 py-1.5 rounded-xl whitespace-nowrap shrink-0 cursor-pointer bg-indigo-500 text-white shadow-[0_2px_0_#4338ca] ${
            activePage === 'home' ? 'ring-2 ring-indigo-200' : 'opacity-90'
          }`}
        >
          Peta Konsep
        </button>
        {BRANCHES.map((branch) => {
          const isActive = activePage === branch.id;
          const style = BRANCH_NAV_STYLES[branch.id];
          return (
            <button
              key={branch.id}
              type="button"
              onClick={() => onNavigate(branch.id)}
              className={`px-3 py-1.5 rounded-xl whitespace-nowrap shrink-0 cursor-pointer ${
                style.solid
              } ${isActive ? 'ring-2 ring-slate-900/25' : 'opacity-90'}`}
            >
              {branch.shortTitle}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
