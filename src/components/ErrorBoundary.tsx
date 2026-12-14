import React from 'react';
import { GoldenEagleBadge } from './CoinGraphics';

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
    let friendly = 'Something went wrong while syncing with Coin Cash.';
    if (error?.message) {
      try {
        const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
        if (parsed?.error) {
          friendly = parsed.error.includes('Quota exceeded')
            ? 'Daily database quota reached. Please try again tomorrow.'
            : `Sync error (${parsed.operationType || 'data'}): ${parsed.error}`;
        }
      } catch {
        friendly = error.message;
      }
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Coin Cash ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen coincash-canvas flex items-center justify-center p-5">
          <div className="w-full max-w-md bg-white/95 rounded-3xl p-6 shadow-xl shadow-purple-900/10 border border-purple-100 text-center">
            <div className="flex justify-center mb-4">
              <GoldenEagleBadge className="w-16 h-16" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 mb-2">
              Oops — Coin Cash hit a snag
            </h1>
            <p className="text-sm text-slate-600 mb-6 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[48px] rounded-2xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 active:scale-[0.98] transition-all"
            >
              Reload Coin Cash
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
