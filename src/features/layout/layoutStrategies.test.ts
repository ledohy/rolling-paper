import { describe, expect, it } from 'vitest'
import type { Message } from '@/domain/message'
import { LAYOUTS, layoutOf, stableRandom } from './layoutStrategies'

const message = (id: string): Message => ({
  id,
  boardId: 'b',
  authorId: id,
  authorName: id,
  content: 'hi',
  color: '#fff',
  style: { font: 'default', sticker: null },
  createdAt: null,
})

describe('레이아웃 전략', () => {
  it('stableRandom은 같은 입력에 항상 같은 0~1 값', () => {
    expect(stableRandom('abc')).toBe(stableRandom('abc'))
    expect(stableRandom('abc')).not.toBe(stableRandom('abd'))
    for (const s of ['a', 'bob', 'x'.repeat(100)]) {
      expect(stableRandom(s)).toBeGreaterThanOrEqual(0)
      expect(stableRandom(s)).toBeLessThanOrEqual(1)
    }
  })

  it('종이 롤링페이퍼 배치는 카드마다 -6~6도 사이로 기울인다', () => {
    const style = LAYOUTS.scatter.cardStyle(message('bob'), 0)
    const deg = Number(/rotate\((-?[\d.]+)deg\)/.exec(String(style.transform))?.[1])
    expect(deg).toBeGreaterThanOrEqual(-6)
    expect(deg).toBeLessThanOrEqual(6)
    expect(LAYOUTS.scatter.cardStyle(message('bob'), 0)).toEqual(style)
  })

  it('알 수 없는 값이면 바둑판 배치', () => {
    expect(layoutOf(undefined).kind).toBe('grid')
    expect(layoutOf('masonry').kind).toBe('masonry')
  })
})
