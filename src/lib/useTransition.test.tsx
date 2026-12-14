// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useTransition } from './useTransition'

describe('useTransition', () => {
  it('from → to 로 바뀌는 순간에만 한 번 호출', () => {
    const onTransition = vi.fn()
    const { rerender } = renderHook(
      ({ v }) => useTransition(v, 'sealed', 'revealed', onTransition),
      {
        initialProps: { v: 'sealed' },
      },
    )
    rerender({ v: 'sealed' })
    expect(onTransition).not.toHaveBeenCalled()
    rerender({ v: 'revealed' })
    rerender({ v: 'revealed' })
    expect(onTransition).toHaveBeenCalledTimes(1)
  })

  it('처음부터 to 상태로 들어오면 호출하지 않는다 (이미 공개된 롤링페이퍼)', () => {
    const onTransition = vi.fn()
    renderHook(() => useTransition('revealed', 'sealed', 'revealed', onTransition))
    expect(onTransition).not.toHaveBeenCalled()
  })
})
