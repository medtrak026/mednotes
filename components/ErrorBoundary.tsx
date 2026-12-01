import { Component, type ReactNode } from 'react';

// Catches render errors so one bad piece can't take the whole app down.
// `fallback` receives the error so the message can be shown (handy for diagnosing a bad note).
export class ErrorBoundary extends Component<
  { fallback: (error: Error) => ReactNode; children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error) { console.warn('ErrorBoundary caught:', error?.message); }
  render() { return this.state.error ? this.props.fallback(this.state.error) : this.props.children; }
}
