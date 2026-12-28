import { Component } from 'react';

// Stops a rendering bug from leaving the visitor with a blank page.
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="mx-auto max-w-xl px-6 py-24">
        <h1 className="text-3xl">Something broke on our side.</h1>
        <p className="mt-3">Reload the page to try again. Your cart is saved.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 border border-bark px-5 py-2 hover:bg-bark hover:text-oat"
        >
          Reload
        </button>
      </main>
    );
  }
}
