import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { formatRemaining } from '@/lib/countdown'
import { useAuth } from '@/features/auth/useAuth'
import type { Board } from '@/domain/board'
import { MESSAGE_COLORS, type Message } from '@/domain/message'
import { boardService } from '@/services'
import { toErrorMessage } from '@/lib/errorMessage'
import { formatDateTime } from '@/lib/date'

export function BoardPage() {
  const { boardId } = useParams()
  const { user } = useAuth()
  const [board, setBoard] = useState<Board | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [content, setContent] = useState('')
  const [color, setColor] = useState<string>(MESSAGE_COLORS[0])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!boardId) return
    boardService.getBoard(boardId).then((found) => {
      if (found) setBoard(found)
      else setNotFound(true)
    })
    loadMessages()
  }, [boardId])

  const loadMessages = async () => {
    if (!boardId) return
    setMessages(await boardService.listMessages(boardId))
  }

  /** 실패하면 안내 문구를 보여주고 false, 성공하면 true */
  const run = async (action: () => Promise<unknown>) => {
    try {
      setError(null)
      await action()
      await loadMessages()
      return true
    } catch (e) {
      setError(toErrorMessage(e))
      return false
    }
  }

  const editMessage = async (m: Message) => {
    if (!board) return
    const next = window.prompt('메시지 수정', m.content)
    if (next === null) return
    await run(() => boardService.editMessage(user, board, m, { content: next }))
  }

  const removeMessage = async (m: Message) => {
    if (!board) return
    if (!window.confirm('메시지를 삭제할까요?')) return
    await run(() => boardService.deleteMessage(user, board, m))
  }

  const isRevealed = board ? boardService.isRevealed(board) : false
  const revealTime = board?.revealAt?.getTime() ?? Number.POSITIVE_INFINITY

  const writeMessage = async () => {
    if (!board) return
    const ok = await run(() => boardService.writeMessage(user, board, { content, color }))
    // 저장에 성공했을 때만 입력창을 비운다 (실패했는데 글이 사라지면 안 됨)
    if (ok) setContent('')
  }

  if (notFound)
    return (
      <section className="card">
        <h2>롤링페이퍼를 찾을 수 없어요</h2>
        <p>링크가 잘못됐거나 삭제된 롤링페이퍼예요.</p>
        <Link to="/">홈으로</Link>
      </section>
    )
  if (!board) return <p>불러오는 중...</p>

  return (
    <section className="card">
      {error && <p className="error">{error}</p>}
      <h2>{board.title}</h2>
      <p>To. {board.recipientName}</p>
      <button
        onClick={() => {
          navigator.clipboard.writeText(window.location.href)
          alert('링크를 복사했어요!')
        }}
      >
        공유 링크 복사
      </button>
      <p>공개 시각: {formatDateTime(board.revealAt)}</p>

      {!isRevealed && (
        <div className="sealed">
          <p>
            {messages.length}개의 메시지가 공개를 기다리고 있어요 ·{' '}
            {formatRemaining(revealTime - Date.now())} 남음
          </p>
        </div>
      )}

      <div className="messages">
        {messages
          .filter((m) => isRevealed || m.authorId === user?.uid)
          .map((m) => (
            <article key={m.id} className="message" style={{ background: m.color }}>
              <p>{m.content}</p>
              <small>From. {m.authorName}</small>
              {m.authorId === user?.uid && (
                <div className="message-actions">
                  <button onClick={() => editMessage(m)}>수정</button>
                  <button onClick={() => removeMessage(m)}>삭제</button>
                </div>
              )}
            </article>
          ))}
      </div>

      {user ? (
        <div className="write">
          <textarea
            placeholder="메시지를 남겨주세요"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="color-picker">
            {MESSAGE_COLORS.map((c) => (
              <button
                key={c}
                className={c === color ? 'color selected' : 'color'}
                style={{ background: c }}
                onClick={() => setColor(c)}
                aria-label={`색상 ${c}`}
              />
            ))}
          </div>
          <button onClick={writeMessage}>남기기</button>
        </div>
      ) : (
        <p>로그인하면 메시지를 남길 수 있어요.</p>
      )}
    </section>
  )
}
