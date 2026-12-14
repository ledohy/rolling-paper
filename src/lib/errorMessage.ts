import { ServiceError } from '@/services/ServiceError'

/** 어떤 에러든 사용자에게 보여줄 한 줄 문구로 바꾼다 */
export function toErrorMessage(error: unknown): string {
  if (error instanceof ServiceError) return error.message
  if (error instanceof Error && 'code' in error) {
    const code = String((error as { code: unknown }).code)
    if (code === 'permission-denied') return '권한이 없어 처리하지 못했어요.'
    if (code === 'unavailable') return '네트워크 연결을 확인해주세요.'
  }
  return '처리하지 못했어요. 잠시 후 다시 시도해주세요.'
}
