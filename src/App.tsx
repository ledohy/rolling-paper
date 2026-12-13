import { useEffect, useState } from 'react'
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth'
import { auth } from '@/firebase'
import './App.css'

function App() {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => setUser(u))
  }, [])

  const loginWithGoogle = async () => {
    await signInWithPopup(auth, new GoogleAuthProvider())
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
          <button onClick={loginWithGoogle}>Google로 로그인</button>
        )}
      </header>
      <main>
        <p>준비 중입니다.</p>
      </main>
    </div>
  )
}

export default App
