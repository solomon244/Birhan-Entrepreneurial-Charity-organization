import { Component, ReactNode } from 'react';
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { console.error(e); }
  render() {
    return this.state.failed ? (
      <div className="mx-auto max-w-xl px-5 py-24 text-center"><h1 className="text-3xl font-extrabold text-navy">Something went wrong</h1><p className="mt-3">Please reload the page. If it keeps happening, contact BECO.</p><button onClick={() => location.reload()} className="mt-6 bg-amber text-navy font-bold px-6 py-3 rounded">Reload</button></div>
    ) : this.props.children;
  }
}
