import { Link } from 'react-router'
import { useAuth } from '@/features/auth/useAuth'
import { LoginPanel } from '@/features/auth/LoginPanel'

export function Header() {
  const { user, logout } = useAuth()

  return (
    <header className="header">
      <h1>
        <Link to="/">롤링페이퍼</Link>
      </h1>
      {user ? (
        <div className="header-user">
          <span>{user.displayName ?? user.email}</span>
          <button onClick={logout}>로그아웃</button>
        </div>
      ) : (
        <LoginPanel />
      )}
    </header>
  )
}
