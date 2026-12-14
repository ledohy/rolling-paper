import { Link } from 'react-router'
import { usePageTitle } from '@/lib/usePageTitle'

export function NotFoundPage() {
  usePageTitle('페이지를 찾을 수 없어요')
  return (
    <section className="card center">
      <h2>페이지를 찾을 수 없어요</h2>
      <p className="muted">주소가 바뀌었거나 잘못 입력된 것 같아요.</p>
      <Link className="button primary" to="/">
        홈으로
      </Link>
    </section>
  )
}
