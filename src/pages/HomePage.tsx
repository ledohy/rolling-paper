import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { addDoc, collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { useAuth } from '@/features/auth/useAuth'
import type { Board } from '@/domain/board'
import { boardConverter } from '@/data/firestore/converters'
import { formatDateTime } from '@/lib/date'

export function HomePage() {
  const { user } = useAuth()

  const [title, setTitle] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [revealAt, setRevealAt] = useState('') // 예: 2026-12-25 18:00
  const [createdBoardId, setCreatedBoardId] = useState<string | null>(null)
  const [myBoards, setMyBoards] = useState<Board[]>([])

  useEffect(() => {
    if (!user) return
    getDocs(
      query(
        collection(db, 'boards').withConverter(boardConverter),
        where('ownerId', '==', user.uid),
      ),
    ).then((snap) => {
      setMyBoards(snap.docs.map((d) => d.data()))
    })
  }, [user, createdBoardId])

  const createBoard = async () => {
    if (!user) return
    const ref = await addDoc(collection(db, 'boards'), {
      ownerId: user.uid,
      title,
      recipientName,
      revealAt,
      createdAt: new Date(),
    })
    setCreatedBoardId(ref.id)
    setTitle('')
    setRecipientName('')
    setRevealAt('')
  }

  if (!user) return <p>로그인하면 롤링페이퍼를 만들 수 있어요.</p>

  return (
    <>
      <section className="card">
        <h2>새 롤링페이퍼 만들기</h2>
        <input placeholder="제목" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input
          placeholder="받는 사람 이름"
          value={recipientName}
          onChange={(e) => setRecipientName(e.target.value)}
        />
        <input
          placeholder="공개 시각 (예: 2026-12-25 18:00)"
          value={revealAt}
          onChange={(e) => setRevealAt(e.target.value)}
        />
        <button onClick={createBoard}>만들기</button>
        {createdBoardId && (
          <p>
            만들었어요! 이 링크를 공유하세요:{' '}
            <Link to={`/b/${createdBoardId}`}>
              {window.location.origin}/b/{createdBoardId}
            </Link>
          </p>
        )}
      </section>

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
    </>
  )
}
