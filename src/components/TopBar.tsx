import { useLearner } from '../store/LearnerContext';
import type { WorkspaceTab } from '../types';

const NAV_ITEMS: { id: WorkspaceTab; label: string }[] = [
  { id: 'home', label: '总览' },
  { id: 'learn', label: '知识图谱' },
  { id: 'lab', label: '交互实验室' },
  { id: 'cases', label: 'DMAIC 实战' },
  { id: 'exam', label: 'CAQ 模考' },
  { id: 'progress', label: '错题与进度' },
];

export function TopBar() {
  const { activeTab, setActiveTab, launchExam } = useLearner();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
      <div className="max-w-[1440px] mx-auto px-3.5 md:px-8 h-11 md:h-14 flex items-center justify-between gap-4 md:gap-6">
        {/* Zone 1: Single-line geometric brand mark + wordmark */}
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="inline-flex items-center gap-2 text-base md:text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 hover:text-[#1E3A8A] transition-colors cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-[18px] h-[18px] md:w-5 md:h-5 text-[#1E3A8A] shrink-0"
            fill="none"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M16.5 7H8.5L13 12L8.5 17H16.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>SigmaLab</span>
        </button>

        {/* Zone 2: Clean single-line typographic navigation links */}
        <nav aria-label="主导航" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(item.id)}
                className={`relative h-14 px-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active ? 'text-[#1E3A8A]' : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1E3A8A]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => launchExam('mock_green')}
            className="px-3 md:px-4 py-1.5 md:py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            开始模考
          </button>
        </div>
      </div>

      {/* Mobile compact single-row tab bar (total sticky height 80px <= 9.5% of 844px) */}
      <nav
        aria-label="移动导航"
        className="md:hidden flex items-center justify-between gap-1 overflow-x-auto no-scrollbar border-t border-[#E2E8F0] bg-white px-2.5 h-9"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => setActiveTab(item.id)}
              className={`h-full px-1.5 text-[11.5px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-[#1E3A8A] text-[#1E3A8A] font-semibold'
                  : 'border-transparent text-[#64748B]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
