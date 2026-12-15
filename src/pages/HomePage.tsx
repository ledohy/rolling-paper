import { Link } from 'react-router'
import { useAuth } from '@/features/auth/useAuth'
import { usePageTitle } from '@/lib/usePageTitle'

export function HomePage() {
  usePageTitle()
  const { user } = useAuth()

  return (
    <section className="hero">
      <h2>링크로 함께 쓰고, 그날 한 번에 열리는 롤링페이퍼</h2>
      <p>
        롤링페이퍼를 만들고 링크를 단톡방에 공유하세요. 공개 시각 전까지는 누구도 다른 사람의
        메시지를 볼 수 없어요.
      </p>
      {user ? (
        <div className="hero-actions">
          <Link className="button primary" to="/new">
            새 롤링페이퍼 만들기
          </Link>
          <Link className="button" to="/me">
            내 롤링페이퍼
          </Link>
        </div>
      ) : (
        <div className="hero-actions">
          <Link className="button primary" to="/login" state={{ from: '/new' }}>
            로그인하고 시작하기
          </Link>
        </div>
      )}
    </section>
  )
}
