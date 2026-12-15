import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { error: Error | null }

/**
 * 렌더링 중 예상하지 못한 오류가 나면 흰 화면 대신 안내를 보여준다.
 * (React의 오류 경계는 아직 클래스 컴포넌트로만 만들 수 있다)
 */
export class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  override render() {
    if (!this.state.error) return this.props.children
    return (
      <section className="card center" role="alert">
        <h2>문제가 생겼어요</h2>
        <p className="muted">잠시 후 다시 시도해주세요. 계속되면 새로고침해주세요.</p>
        {import.meta.env.DEV && <pre className="error-detail">{this.state.error.message}</pre>}
        <button className="primary" onClick={() => window.location.assign('/')}>
          홈으로
        </button>
      </section>
    )
  }
}
