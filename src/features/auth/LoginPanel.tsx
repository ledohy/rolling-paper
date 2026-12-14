import { useState } from 'react'
import { useAuth } from './useAuth'

export function LoginPanel() {
  const { loginWithGoogle, loginWithEmail, signUpWithEmail } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')

  return (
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
      <button onClick={() => loginWithEmail(email, password)}>로그인</button>
      <button onClick={() => signUpWithEmail(email, password, nickname)}>회원가입</button>
      <button onClick={loginWithGoogle}>Google로 로그인</button>
    </div>
  )
}
