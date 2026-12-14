import { useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth'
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
  where,
} from 'firebase/firestore'
import { auth, db } from '@/lib/firebase'
import { formatRemaining } from '@/lib/countdown'
import './App.css'

type Board = {
  id: string
  ownerId: string
  title: string
  recipientName: string
  revealAt: string
}

type Message = {
  id: string
  authorId: string
  authorName: string
  content: string
  color?: string
}

const COLORS = ['#fff6d6', '#ffe1e1', '#dff3e4', '#dfeeff', '#efe4ff']

// 주소에 ?board=아이디 가 있으면 그 롤링페이퍼 화면을 보여준다
const boardIdFromUrl = new URLSearchParams(window.location.search).get('board')

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')

  // 롤링페이퍼 만들기 폼
  const [title, setTitle] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [revealAt, setRevealAt] = useState('') // 예: 2026-12-25 18:00
  const [createdBoardId, setCreatedBoardId] = useState<string | null>(null)
  const [myBoards, setMyBoards] = useState<Board[]>([])

  // 롤링페이퍼 보기
  const [board, setBoard] = useState<Board | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [content, setContent] = useState('')
  const [color, setColor] = useState(COLORS[0])

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => setUser(u))
  }, [])

  useEffect(() => {
    if (!boardIdFromUrl) return
    getDoc(doc(db, 'boards', boardIdFromUrl)).then((snap) => {
      if (snap.exists()) {
        setBoard({ id: snap.id, ...(snap.data() as Omit<Board, 'id'>) })
      }
    })
    loadMessages()
  }, [])

  const loadMessages = async () => {
    if (!boardIdFromUrl) return
    const snap = await getDocs(
      query(collection(db, 'boards', boardIdFromUrl, 'messages'), orderBy('createdAt')),
    )
    setMessages(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Message, 'id'>) })))
  }

  const editMessage = async (m: Message) => {
    if (!boardIdFromUrl) return
    const next = window.prompt('메시지 수정', m.content)
    if (next === null) return
    await updateDoc(doc(db, 'boards', boardIdFromUrl, 'messages', m.id), { content: next })
    await loadMessages()
  }

  const removeMessage = async (m: Message) => {
    if (!boardIdFromUrl) return
    if (!window.confirm('메시지를 삭제할까요?')) return
    await deleteDoc(doc(db, 'boards', boardIdFromUrl, 'messages', m.id))
    await loadMessages()
  }

  const revealTime = board ? new Date(board.revealAt).getTime() : 0
  const isRevealed = Date.now() >= revealTime

  const writeMessage = async () => {
    if (!user || !boardIdFromUrl) return
    if (!content) return
    await addDoc(collection(db, 'boards', boardIdFromUrl, 'messages'), {
      authorId: user.uid,
      authorName: user.displayName ?? user.email,
      content,
      color,
      createdAt: new Date(),
    })
    setContent('')
    await loadMessages()
  }

  const loginWithGoogle = async () => {
    await signInWithPopup(auth, new GoogleAuthProvider())
  }

  const loginWithEmail = async () => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  const signUpWithEmail = async () => {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(cred.user, { displayName: nickname || (email.split('@')[0] ?? '') })
    setUser({ ...cred.user })
  }

  useEffect(() => {
    if (!user) return
    getDocs(query(collection(db, 'boards'), where('ownerId', '==', user.uid))).then((snap) => {
      setMyBoards(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Board, 'id'>) })))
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

  return (
    <div className="app">
      <header className="header">
        <h1>롤링페이퍼</h1>
        {user ? (
          <div className="header-user">
            <span>{user.displayName ?? user.email}</span>
            <button onClick={() => signOut(auth)}>로그아웃</button>
          </div>
        ) : (
          <div className="header-login">
            <input placeholder="이메일" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input
              placeholder="비밀번호"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <input
              placeholder="닉네임 (회원가입 시)"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
            />
            <button onClick={loginWithEmail}>로그인</button>
            <button onClick={signUpWithEmail}>회원가입</button>
            <button onClick={loginWithGoogle}>Google로 로그인</button>
          </div>
        )}
      </header>
      <main>
        {boardIdFromUrl ? (
          board ? (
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
              <p>공개 시각: {board.revealAt}</p>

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
                    {COLORS.map((c) => (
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
          ) : (
            <p>불러오는 중...</p>
          )
        ) : user ? (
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
                <a href={`?board=${createdBoardId}`}>
                  {window.location.origin}/?board={createdBoardId}
                </a>
              </p>
            )}
          </section>
        ) : null}

        {!boardIdFromUrl && user && (
          <section className="card">
            <h2>내가 만든 롤링페이퍼</h2>
            <ul>
              {myBoards.map((b) => (
                <li key={b.id}>
                  <a href={`?board=${b.id}`}>{b.title}</a> · To. {b.recipientName} · {b.revealAt}
                </li>
              ))}
            </ul>
          </section>
        )}

        {!boardIdFromUrl && !user && <p>로그인하면 롤링페이퍼를 만들 수 있어요.</p>}
      </main>
    </div>
  )
}

export default App
