import { describe, expect, it } from 'vitest'
import { ServiceError } from '@/services/ServiceError'
import { toErrorMessage } from './errorMessage'

describe('toErrorMessage', () => {
  it('규칙 위반(ServiceError)은 그 안내 문구를 그대로', () => {
    expect(toErrorMessage(new ServiceError('closed', '이미 공개됐어요.'))).toBe('이미 공개됐어요.')
  })

  it('보안 규칙 거절·네트워크 오류는 이해할 수 있는 문구로', () => {
    const denied = Object.assign(new Error('x'), { code: 'permission-denied' })
    const offline = Object.assign(new Error('x'), { code: 'unavailable' })
    expect(toErrorMessage(denied)).toBe('권한이 없어 처리하지 못했어요.')
    expect(toErrorMessage(offline)).toBe('네트워크 연결을 확인해주세요.')
  })

  it('그 밖의 오류는 일반 문구 (내부 메시지를 그대로 노출하지 않음)', () => {
    expect(toErrorMessage(new Error('Missing or insufficient permissions'))).toContain('잠시 후')
    expect(toErrorMessage('문자열')).toContain('잠시 후')
  })
})
