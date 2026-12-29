import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, Utensils } from 'lucide-react';
import { Button } from './button';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled application error:', error, info);
  }

  private handleReload = () => {
    this.setState({ hasError: false });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F1E7] flex items-center justify-center p-6">
          <div className="w-full max-w-md rounded-3xl border border-[#DED5C2] bg-[#FFFDF8] p-8 text-center space-y-4 shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F0EC] text-[#1F4D3A]">
              <Utensils className="h-5 w-5" />
            </div>
            <h1 className="font-serif text-2xl font-semibold text-[#2B2A27]">Something went wrong</h1>
            <p className="text-sm text-[#6B675E]">
              We hit an unexpected issue while loading this screen. Please try again.
            </p>
            <Button onClick={this.handleReload} size="lg" className="w-full">
              <RefreshCw className="h-4 w-4" />
              Back to Discover
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
