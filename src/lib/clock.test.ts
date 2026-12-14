import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Clock } from './clock'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('Clock (Observer)', () => {
  it('구독자 모두에게 같은 시각을 알린다', () => {
    const clock = new Clock(1000)
    const a = vi.fn()
    const b = vi.fn()
    clock.subscribe(a)
    clock.subscribe(b)
    vi.advanceTimersByTime(3000)
    expect(a).toHaveBeenCalledTimes(3)
    expect(b).toHaveBeenCalledTimes(3)
    expect(a.mock.calls[2]?.[0]).toEqual(b.mock.calls[2]?.[0])
  })

  it('해제한 구독자에게는 더 알리지 않고, 아무도 없으면 타이머를 멈춘다', () => {
    const clock = new Clock(1000)
    const a = vi.fn()
    const off = clock.subscribe(a)
    expect(clock.running).toBe(true)
    vi.advanceTimersByTime(1000)
    off()
    vi.advanceTimersByTime(5000)
    expect(a).toHaveBeenCalledTimes(1)
    expect(clock.running).toBe(false)
    expect(clock.observerCount).toBe(0)
  })
})
