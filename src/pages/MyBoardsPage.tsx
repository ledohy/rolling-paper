import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { useAuth } from '@/features/auth/useAuth'
import { usePageTitle } from '@/lib/usePageTitle'
import type { Board } from '@/domain/board'
import { boardStateOf } from '@/domain/boardState'
import { boardService } from '@/services'
import { formatDateTime } from '@/lib/date'
import { formatRemaining } from '@/lib/countdown'
import { toErrorMessage } from '@/lib/errorMessage'
import { useNow } from '@/lib/useNow'

/** 곧 열릴 것 → 열린 것(최근 순) → 보관한 것 순서 */
export function sortBoards(boards: Board[], now: Date): Board[] {
  const rank = (b: Board) => {
    const kind = boardStateOf(b, now).kind
    return kind === 'sealed' ? 0 : kind === 'revealed' ? 1 : 2
  }
  const time = (b: Board) => b.revealAt?.getTime() ?? 0
  return [...boards].sort((a, b) => {
    const r = rank(a) - rank(b)
    if (r !== 0) return r
    return rank(a) === 0 ? time(a) - time(b) : time(b) - time(a)
  })
}

export function MyBoardsPage() {
  usePageTitle('내 롤링페이퍼')
  const { user } = useAuth()
  const now = useNow()
  const [boards, setBoards] = useState<Board[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    boardService
      .listMyBoards(user)
      .then(setBoards)
      .catch((e) => setError(toErrorMessage(e)))
  }, [user])

  if (!user) return <Navigate to="/login" replace state={{ from: '/me' }} />

  return (
    <section className="card">
      <div className="board-header">
        <h2>내가 만든 롤링페이퍼</h2>
        <Link className="button primary" to="/new">
          + 새로 만들기
        </Link>
      </div>

      {error && <p className="error">{error}</p>}
      {boards === null && !error && <div className="skeleton skeleton-card" aria-busy="true" />}
      {boards?.length === 0 && (
        <p className="empty">아직 만든 롤링페이퍼가 없어요. 첫 롤링페이퍼를 만들어보세요!</p>
      )}

      <ul className="board-list">
        {sortBoards(boards ?? [], now).map((b) => {
          const state = boardStateOf(b, now)
          return (
            <li key={b.id}>
              <Link to={`/b/${b.id}`} className="board-item">
                <span className={`badge badge-${state.kind}`}>{state.label}</span>
                <strong>{b.title}</strong>
                <span className="muted">
                  To. {b.recipientName} · 메시지 {b.messageCount}개 ·{' '}
                  {state.kind === 'sealed' && b.revealAt
                    ? `${formatRemaining(b.revealAt.getTime() - now.getTime())} 뒤 공개`
                    : formatDateTime(b.revealAt)}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
