import { createContext } from 'react'
import type { User } from 'firebase/auth'

export type AuthContextValue = {
  /** 로그인한 사용자. 로그아웃 상태면 null */
  user: User | null
  /** Firebase가 저장된 로그인 상태를 확인하는 중인지 */
  initializing: boolean
  loginWithGoogle: () => Promise<void>
  loginWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (email: string, password: string, nickname: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
