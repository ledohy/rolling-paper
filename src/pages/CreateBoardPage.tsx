import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useAuth } from '@/features/auth/useAuth'
import { boardService } from '@/services'
import { toErrorMessage } from '@/lib/errorMessage'

export function CreateBoardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [revealAt, setRevealAt] = useState('') // datetime-local 값: 2026-12-25T18:00
  const [error, setError] = useState<string | null>(null)

  if (!user) return <Navigate to="/" replace />

  const createBoard = async () => {
    try {
      setError(null)
      const id = await boardService.createBoard(user, {
        title,
        recipientName,
        revealAt: revealAt ? new Date(revealAt) : null,
      })
      // 만든 뒤에는 바로 그 롤링페이퍼로 이동해 링크를 공유할 수 있게 한다
      navigate(`/b/${id}`)
    } catch (e) {
      setError(toErrorMessage(e))
    }
  }

  return (
    <section className="card">
      <h2>새 롤링페이퍼 만들기</h2>
      <input placeholder="제목" value={title} onChange={(e) => setTitle(e.target.value)} />
      <input
        placeholder="받는 사람 이름"
        value={recipientName}
        onChange={(e) => setRecipientName(e.target.value)}
      />
      <label>
        공개 시각
        <input
          type="datetime-local"
          value={revealAt}
          onChange={(e) => setRevealAt(e.target.value)}
        />
      </label>
      {error && <p className="error">{error}</p>}
      <button onClick={createBoard}>만들기</button>
    </section>
  )
}
