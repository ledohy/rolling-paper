import { useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth'
import { auth } from '@/firebase'
import './App.css'

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => setUser(u))
  }, [])

  const loginWithGoogle = async () => {
    await signInWithPopup(auth, new GoogleAuthProvider())
  }

  const loginWithEmail = async () => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  const signUpWithEmail = async () => {
    await createUserWithEmailAndPassword(auth, email, password)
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
            <button onClick={loginWithEmail}>로그인</button>
            <button onClick={signUpWithEmail}>회원가입</button>
            <button onClick={loginWithGoogle}>Google로 로그인</button>
          </div>
        )}
      </header>
      <main>
        <p>준비 중입니다.</p>
      </main>
    </div>
  )
}

export default App
