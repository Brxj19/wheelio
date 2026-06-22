import React from 'react'

export class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-white p-8">
          <div className="text-error text-5xl mb-4">⚠</div>
          <h1 className="text-2xl font-bold text-primary mb-2">Something went wrong</h1>
          <p className="max-w-md text-center mb-6 text-body-muted">
            {this.state.error?.message || 'An unexpected error occurred'}
          </p>
          <button
            onClick={() => window.location.href = '/'}
            className="rounded-full bg-primary px-6 py-2 text-white transition hover:bg-primary/90"
          >
            Go to Home
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
