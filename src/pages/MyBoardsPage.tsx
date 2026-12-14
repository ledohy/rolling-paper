import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { useAuth } from '@/features/auth/useAuth'
import type { Board } from '@/domain/board'
import { boardService } from '@/services'
import { formatDateTime } from '@/lib/date'

export function MyBoardsPage() {
  const { user } = useAuth()
  const [myBoards, setMyBoards] = useState<Board[]>([])

  useEffect(() => {
    if (!user) return
    boardService.listMyBoards(user).then(setMyBoards)
  }, [user])

  if (!user) return <Navigate to="/" replace />

  return (
    <section className="card">
      <h2>내가 만든 롤링페이퍼</h2>
      <ul>
        {myBoards.map((b) => (
          <li key={b.id}>
            <Link to={`/b/${b.id}`}>{b.title}</Link> · To. {b.recipientName} ·{' '}
            {formatDateTime(b.revealAt)}
          </li>
        ))}
      </ul>
    </section>
  )
}
