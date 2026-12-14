import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { formatRemaining } from '@/lib/countdown'
import { useAuth } from '@/features/auth/useAuth'
import type { Board } from '@/domain/board'
import { MESSAGE_COLORS, type Message } from '@/domain/message'
import { boardConverter, messageConverter } from '@/data/firestore/converters'
import { formatDateTime } from '@/lib/date'

export function BoardPage() {
  const { boardId } = useParams()
  const { user } = useAuth()
  const [board, setBoard] = useState<Board | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [content, setContent] = useState('')
  const [color, setColor] = useState<string>(MESSAGE_COLORS[0])

  useEffect(() => {
    if (!boardId) return
    getDoc(doc(db, 'boards', boardId).withConverter(boardConverter)).then((snap) => {
      if (snap.exists()) {
        setBoard(snap.data())
      } else {
        setNotFound(true)
      }
    })
    loadMessages()
  }, [boardId])

  const loadMessages = async () => {
    if (!boardId) return
    const snap = await getDocs(
      query(
        collection(db, 'boards', boardId, 'messages').withConverter(messageConverter),
        orderBy('createdAt'),
      ),
    )
    setMessages(snap.docs.map((d) => d.data()))
  }

  const editMessage = async (m: Message) => {
    if (!boardId) return
    const next = window.prompt('메시지 수정', m.content)
    if (next === null) return
    await updateDoc(doc(db, 'boards', boardId, 'messages', m.id), { content: next })
    await loadMessages()
  }

  const removeMessage = async (m: Message) => {
    if (!boardId) return
    if (!window.confirm('메시지를 삭제할까요?')) return
    await deleteDoc(doc(db, 'boards', boardId, 'messages', m.id))
    await loadMessages()
  }

  // 공개 시각을 알 수 없는 예전 데이터는 열지 않는다
  const revealTime = board?.revealAt?.getTime() ?? Number.POSITIVE_INFINITY
  const isRevealed = Date.now() >= revealTime

  const writeMessage = async () => {
    if (!user || !boardId) return
    if (!content) return
    await addDoc(collection(db, 'boards', boardId, 'messages'), {
      authorId: user.uid,
      authorName: user.displayName ?? user.email,
      content,
      color,
      createdAt: serverTimestamp(),
    })
    setContent('')
    await loadMessages()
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
