import { describe, expect, it } from 'vitest'
import { fromLocalInputValue, toLocalInputValue } from './date'

describe('datetime-local 변환', () => {
  it('Date와 입력값을 서로 바꿀 수 있다', () => {
    const date = new Date(2026, 11, 25, 19, 5)
    expect(toLocalInputValue(date)).toBe('2026-12-25T19:05')
    expect(fromLocalInputValue('2026-12-25T19:05')).toEqual(date)
  })

  it('빈 값·잘못된 값은 null', () => {
    expect(fromLocalInputValue('')).toBeNull()
    expect(fromLocalInputValue('내일')).toBeNull()
    expect(toLocalInputValue(null)).toBe('')
  })
})
