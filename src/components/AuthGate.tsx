import type { ReactNode } from 'react'
import { useAuth } from '@/features/auth/useAuth'

/**
 * Firebase가 저장된 로그인 상태를 확인하기 전에는 화면을 그리지 않는다.
 * 확인 전에 '로그인하세요' 화면이 잠깐 보였다가 사라지는 깜빡임을 막는다.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const { initializing } = useAuth()
  if (initializing) return <p className="center-muted">로그인 상태를 확인하고 있어요...</p>
  return children
}
