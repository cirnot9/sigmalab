import { useEffect } from 'react';
import { Check } from 'lucide-react';
import { AppErrorBoundary } from './components/AppErrorBoundary';
import { CaseSandboxWorkspace } from './components/CaseSandboxWorkspace';
import { CommandPalette } from './components/CommandPalette';
import { ExamWorkspace } from './components/ExamWorkspace';
import { HomeWorkspace } from './components/HomeWorkspace';
import { LabWorkspace } from './components/LabWorkspace';
import { LearnWorkspace } from './components/LearnWorkspace';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ProgressWorkspace } from './components/ProgressWorkspace';
import { TopBar } from './components/TopBar';
import { LearnerProvider, useLearner } from './store/LearnerContext';

function AppShell() {
  const { activeTab, selectedTopicId, showOnboarding, toast } = useLearner();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab, selectedTopicId]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopBar />
      <main className="flex-1">
        <div key={activeTab} className="motion-enter">
          {activeTab === 'home' && <HomeWorkspace />}
          {activeTab === 'learn' && <LearnWorkspace />}
          {activeTab === 'lab' && <LabWorkspace />}
          {activeTab === 'cases' && <CaseSandboxWorkspace />}
          {activeTab === 'exam' && <ExamWorkspace />}
          {activeTab === 'progress' && <ProgressWorkspace />}
        </div>
      </main>

      {showOnboarding && <OnboardingFlow />}
      <CommandPalette />

      {/* Restrained immediate tactile feedback toast */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          data-testid="global-toast"
          className="fixed bottom-5 right-5 z-50 motion-toast pointer-events-none"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#0F172A] text-white text-xs font-medium shadow-md">
            {toast.tone === 'success' && (
              <Check className="w-3.5 h-3.5 text-[#34D399] shrink-0" aria-hidden="true" />
            )}
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>SigmaLab · 六西格玛学习与认证</span>
          <span>参考教材：《六西格玛绿带手册》《六西格玛管理（第三版）》</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <LearnerProvider>
        <AppShell />
      </LearnerProvider>
    </AppErrorBoundary>
  );
}
