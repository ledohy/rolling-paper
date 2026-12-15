import { describe, expect, it } from 'vitest'
import { formatDday, formatRemaining } from './countdown'

const SEC = 1000
const MIN = 60 * SEC
const HOUR = 60 * MIN
const DAY = 24 * HOUR

describe('formatRemaining', () => {
  it('가장 큰 두 단위만 보여준다', () => {
    expect(formatRemaining(2 * DAY + 3 * HOUR + 10 * MIN)).toBe('2일 3시간')
    expect(formatRemaining(5 * MIN + 12 * SEC)).toBe('5분 12초')
  })

  it('중간 단위가 0이면 0으로 표시한다', () => {
    expect(formatRemaining(1 * DAY + 30 * MIN)).toBe('1일 0시간')
  })

  it('1초 미만이거나 이미 지났으면 곧 열린다고 표시한다', () => {
    expect(formatRemaining(500)).toBe('곧 열려요')
    expect(formatRemaining(0)).toBe('곧 열려요')
    expect(formatRemaining(-10 * SEC)).toBe('곧 열려요')
  })

  it('숫자가 아니면 곧 열린다고 표시한다', () => {
    expect(formatRemaining(Number.NaN)).toBe('곧 열려요')
  })
})

describe('formatDday', () => {
  it('하루 이상 남으면 D-n, 하루 안이면 D-DAY, 지나면 OPEN', () => {
    expect(formatDday(3 * DAY + HOUR)).toBe('D-3')
    expect(formatDday(1 * DAY)).toBe('D-1')
    expect(formatDday(5 * HOUR)).toBe('D-DAY')
    expect(formatDday(0)).toBe('OPEN')
  })
})
