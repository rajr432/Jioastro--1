import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let displayMessage = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string };
        if (parsed.error) {
          displayMessage = `Firestore (${parsed.operationType || 'operation'}): ${parsed.error}`;
        }
      } catch {
        // plain string error
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#070B19] px-4">
          <div className="surface-panel max-w-md w-full rounded-3xl p-8 text-center space-y-4">
            <AlertTriangle className="mx-auto h-10 w-10 text-amber-300" />
            <h1 className="font-display text-xl font-bold text-white">
              Something went wrong
            </h1>
            <p className="text-xs text-slate-300 break-words leading-relaxed">
              {displayMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-gold !py-2.5 !px-5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reload JioAstro
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
