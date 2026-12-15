import { Link, useLocation } from 'react-router'
import { useAuth } from '@/features/auth/useAuth'

export function Header() {
  const { user, logout } = useAuth()
  const location = useLocation()

  return (
    <header className="header">
      <h1>
        <Link to="/">롤링페이퍼</Link>
      </h1>
      {user ? (
        <nav className="header-user">
          <Link to="/me">내 롤링페이퍼</Link>
          <span className="header-name">{user.displayName ?? user.email}</span>
          <button onClick={logout}>로그아웃</button>
        </nav>
      ) : (
        location.pathname !== '/login' && (
          <Link className="button" to="/login" state={{ from: location.pathname }}>
            로그인
          </Link>
        )
      )}
    </header>
  )
}
