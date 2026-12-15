import { describe, expect, it } from 'vitest'
import { authErrorMessage } from './authErrors'

describe('authErrorMessage', () => {
  it('비밀번호가 틀리면 계정 존재 여부를 드러내지 않는 문구', () => {
    expect(authErrorMessage({ code: 'auth/user-not-found' })).toBe(
      authErrorMessage({ code: 'auth/wrong-password' }),
    )
  })

  it('알 수 없는 오류는 일반 문구', () => {
    expect(authErrorMessage(new Error('x'))).toContain('잠시 후')
  })
})
