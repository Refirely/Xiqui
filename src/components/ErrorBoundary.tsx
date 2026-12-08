import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected travel passport error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Passport ErrorBoundary caught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F5] text-[#231F20] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#C5A059]/40 rounded-2xl p-8 shadow-sm text-center">
            <p className="font-mono-stamp text-xs uppercase tracking-widest text-[#C5A059] mb-2">
              PASSPORT ARCHIVE NOTICE
            </p>
            <h1 className="font-serif-luxury text-2xl font-semibold text-[#231F20] mb-3">
              Temporary Passport Sync Interruption
            </h1>
            <p className="text-sm text-[#6E6764] mb-6 leading-relaxed break-words">
              {this.state.errorMessage}
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="px-6 py-3 rounded-xl bg-[#231F20] text-[#FAF8F5] text-sm font-medium hover:bg-[#3A3436] transition-colors"
            >
              Return to Your 25th Birthday Passport
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
