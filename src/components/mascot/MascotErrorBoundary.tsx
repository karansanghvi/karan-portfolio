import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  /** Called once when the scene fails, so the stage can hide the bubble too. */
  onError?: () => void
}

interface State {
  failed: boolean
}

/**
 * Renders the fallback (or nothing) if the 3D scene fails: the lazy chunk
 * doesn't load, WebGL context creation errors, or the frame loop throws
 * (useMascotAnimation re-throws those during render).
 */
class MascotErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onError?.()
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children
  }
}

export default MascotErrorBoundary
