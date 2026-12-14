// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { AuthContext, type AuthContextValue } from '@/features/auth/authContext'
import { LoginPage } from './LoginPage'

afterEach(cleanup)

function renderWith(auth: Partial<AuthContextValue>) {
  const value: AuthContextValue = {
    user: null,
    initializing: false,
    loginWithGoogle: vi.fn(),
    loginWithEmail: vi.fn(),
    signUpWithEmail: vi.fn(),
    logout: vi.fn(),
    ...auth,
  }
  render(
    <AuthContext value={value}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </AuthContext>,
  )
  return value
}

describe('LoginPage', () => {
  it('비밀번호가 틀리면 안내 문구를 보여준다', async () => {
    const user = userEvent.setup()
    renderWith({
      loginWithEmail: vi.fn().mockRejectedValue({ code: 'auth/invalid-credential' }),
    })
    await user.type(screen.getByLabelText('이메일'), 'a@test.com')
    await user.type(screen.getByLabelText('비밀번호'), 'wrong-pass')
    await user.click(screen.getByRole('button', { name: '로그인' }))
    expect((await screen.findByRole('alert')).textContent).toBe(
      '이메일 또는 비밀번호가 맞지 않아요.',
    )
  })

  it('회원가입은 이름이 없으면 요청하지 않는다', async () => {
    const user = userEvent.setup()
    const auth = renderWith({})
    await user.click(screen.getByRole('tab', { name: '회원가입' }))
    await user.type(screen.getByLabelText('이메일'), 'new@test.com')
    await user.type(screen.getByLabelText('비밀번호'), '123456')
    await user.click(screen.getByRole('button', { name: '가입하기' }))
    expect(auth.signUpWithEmail).not.toHaveBeenCalled()
    expect(screen.getByRole('alert').textContent).toContain('이름')
  })
})
