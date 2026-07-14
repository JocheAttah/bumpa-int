import { Component, type ReactNode } from 'react';

import { ErrorState } from './ErrorState';
import { Screen } from './Screen';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Last line of defense: a render error anywhere below shows a friendly
 * recovery screen instead of a white screen. Class component by necessity —
 * React still has no hook for componentDidCatch.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error): void {
    // crash-reporting seam (Sentry et al. would hook in here)
    console.error('[ErrorBoundary]', error);
  }

  private readonly reset = () => {
    this.setState({ hasError: false });
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Screen>
          <ErrorState
            message="The app hit an unexpected error. Your cart is safe."
            onRetry={this.reset}
          />
        </Screen>
      );
    }
    return this.props.children;
  }
}
