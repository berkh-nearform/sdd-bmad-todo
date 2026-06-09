import { Component, type ErrorInfo, type ReactNode } from 'react'

type ErrorBoundaryProps = {
  children: ReactNode
}

type ErrorBoundaryState = {
  hasError: boolean
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ErrorBoundary] Caught render error:', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAFAFA] px-4 py-12">
          <main className="mx-auto w-full max-w-[480px]">
            <div
              role="alert"
              className="rounded-md bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
            >
              <p>Something went wrong. Please reload the page.</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-2 font-medium underline underline-offset-2 hover:no-underline"
              >
                Reload page
              </button>
            </div>
          </main>
        </div>
      )
    }

    return this.props.children
  }
}
