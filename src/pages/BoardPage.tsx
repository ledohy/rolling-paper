import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useAuth } from '@/features/auth/useAuth'
import type { Board } from '@/domain/board'
import type { Message } from '@/domain/message'
import { boardService } from '@/services'
import { toErrorMessage } from '@/lib/errorMessage'
import { BoardHeader } from '@/components/board/BoardHeader'
import { SealedBanner } from '@/components/board/SealedBanner'
import { MessageCard } from '@/components/board/MessageCard'
import { MessageForm } from '@/components/board/MessageForm'

export function BoardPage() {
  const { boardId } = useParams()
  const { user } = useAuth()
  const [board, setBoard] = useState<Board | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!boardId) return
    return boardService.watchBoard(
      boardId,
      (found) => {
        setBoard(found)
        setNotFound(found === null)
      },
      (e) => setError(toErrorMessage(e)),
    )
  }, [boardId])

  // 다른 사람이 남긴 메시지도 새로고침 없이 바로 반영되도록 실시간 구독
  useEffect(() => {
    if (!boardId) return
    return boardService.watchMessages(boardId, setMessages, (e) => setError(toErrorMessage(e)))
  }, [boardId])

  /** 실패하면 안내 문구를 보여주고 false, 성공하면 true */
  const run = async (action: () => Promise<unknown>) => {
    try {
      setError(null)
      await action()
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

  const writeMessage = async (input: { content: string; color: string }) => {
    if (!board) return false
    return run(() => boardService.writeMessage(user, board, input))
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
      <BoardHeader board={board} />

      {!isRevealed && (
        <SealedBanner messageCount={board.messageCount} remainingMs={revealTime - Date.now()} />
      )}

      <div className="messages">
        {messages
          .filter((m) => isRevealed || m.authorId === user?.uid)
          .map((m) => (
            <MessageCard
              key={m.id}
              message={m}
              editable={m.authorId === user?.uid}
              onEdit={editMessage}
              onDelete={removeMessage}
            />
          ))}
      </div>

      {user ? <MessageForm onSubmit={writeMessage} /> : <p>로그인하면 메시지를 남길 수 있어요.</p>}
    </section>
  )
}
