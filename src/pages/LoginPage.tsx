import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '@/features/auth/useAuth'
import { usePageTitle } from '@/lib/usePageTitle'
import { authErrorMessage } from '@/features/auth/authErrors'

type Mode = 'login' | 'signup'

export function LoginPage() {
  usePageTitle('로그인')
  const { user, loginWithEmail, signUpWithEmail, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // 로그인 후 원래 보던 화면(예: 공유받은 롤링페이퍼)으로 돌아간다
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  if (user) return <Navigate to={from} replace />

  const attempt = async (task: () => Promise<void>) => {
    setPending(true)
    setError(null)
    try {
      await task()
      navigate(from, { replace: true })
    } catch (e) {
      setError(authErrorMessage(e))
    } finally {
      setPending(false)
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (mode === 'signup' && nickname.trim().length === 0) {
      setError('다른 사람에게 보일 이름을 입력해주세요.')
      return
    }
    void attempt(() =>
      mode === 'login'
        ? loginWithEmail(email.trim(), password)
        : signUpWithEmail(email.trim(), password, nickname.trim()),
    )
  }

  return (
    <section className="card auth-card">
      <div className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={mode === 'login'}
          className={mode === 'login' ? 'tab selected' : 'tab'}
          onClick={() => setMode('login')}
        >
          로그인
        </button>
        <button
          role="tab"
          aria-selected={mode === 'signup'}
          className={mode === 'signup' ? 'tab selected' : 'tab'}
          onClick={() => setMode('signup')}
        >
          회원가입
        </button>
      </div>

      <form onSubmit={submit} className="auth-form">
        <label>
          이메일
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          비밀번호
          <input
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {mode === 'signup' && (
          <label>
            이름 (메시지에 표시돼요)
            <input value={nickname} maxLength={30} onChange={(e) => setNickname(e.target.value)} />
          </label>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="primary" type="submit" disabled={pending}>
          {pending ? '잠시만요...' : mode === 'login' ? '로그인' : '가입하기'}
        </button>
      </form>

      <div className="divider">또는</div>
      <button type="button" onClick={() => attempt(loginWithGoogle)} disabled={pending}>
        Google로 계속하기
      </button>
    </section>
  )
}
