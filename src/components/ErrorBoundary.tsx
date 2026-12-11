import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="app-layout">
          <main className="main-content padded">
            <section className="empty-state" role="alert">
              <h1>Something went wrong</h1>
              <p className="error-text">{this.state.message}</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => this.setState({ hasError: false, message: '' })}
              >
                Try Again
              </button>
            </section>
          </main>
        </div>
      );
    }

    return this.props.children;
  }
}
