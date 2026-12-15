import { Navigate, useSearchParams } from 'react-router'
import { HomePage } from '@/pages/HomePage'

/**
 * 초안 시절 공유된 '/?board=아이디' 링크를 '/b/아이디'로 옮겨준다.
 * 이미 단톡방에 뿌려진 링크가 깨지지 않게 하기 위함.
 */
export function LegacyBoardRedirect() {
  const [params] = useSearchParams()
  const legacyId = params.get('board')
  if (legacyId) return <Navigate to={`/b/${legacyId}`} replace />
  return <HomePage />
}
