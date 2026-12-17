import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message || '页面渲染出现未知异常',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Intentionally silent in production UI; recovery controls are presented cleanly to the user.
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  private handleResetAndReload = () => {
    try {
      window.localStorage.removeItem('sigmalab_learner_state_v1');
    } catch {
      // Ignore storage access errors in private browsing modes
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#DC2626]">
            <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <h1 className="text-base font-bold text-[#0F172A]">页面暂时无法显示</h1>
          </div>
          <p className="text-sm text-[#475569] leading-relaxed">
            刷新页面通常即可恢复。如果刷新后仍有问题，可以重置当前状态重新进入。
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              刷新页面
            </button>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="px-3.5 py-2 text-xs font-medium text-[#DC2626] bg-white border border-[#FECACA] hover:bg-[#FEF2F2] rounded-md cursor-pointer"
            >
              重置并重启
            </button>
          </div>
        </div>
      </div>
    );
  }
}
