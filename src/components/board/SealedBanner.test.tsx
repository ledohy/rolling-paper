// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { SealedBanner } from './SealedBanner'

afterEach(cleanup)

describe('SealedBanner', () => {
  it('공개를 기다리는 메시지 수와 남은 시간을 보여준다', () => {
    render(<SealedBanner messageCount={7} remainingMs={(2 * 24 + 3) * 60 * 60 * 1000} />)
    expect(screen.getByText(/7개의 메시지가 공개를 기다리고 있어요/)).toBeTruthy()
    expect(screen.getByText(/2일 3시간 남음/)).toBeTruthy()
    expect(screen.getByText('D-2')).toBeTruthy()
  })
})
