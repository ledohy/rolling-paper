import type { CSSProperties } from 'react'
import type { LayoutKind } from '@/domain/board'
import type { Message } from '@/domain/message'

/**
 * Strategy: 메시지 카드를 배치하는 방법을 갈아끼울 수 있게 한다.
 * BoardPage는 어떤 배치인지 모른 채 strategy.containerClass와 cardStyle()만 쓴다.
 * 새 배치는 LayoutStrategy를 구현해 LAYOUTS에 등록하면 된다.
 */
export interface LayoutStrategy {
  readonly kind: LayoutKind
  readonly label: string
  readonly description: string
  readonly containerClass: string
  cardStyle(message: Message, index: number): CSSProperties
}

/** 문자열에서 항상 같은 0 ~ 1 사이 값을 만든다 (새로고침해도 카드 위치가 같게) */
export function stableRandom(seed: string): number {
  let hash = 2166136261
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0) / 4294967295
}

class GridLayout implements LayoutStrategy {
  readonly kind = 'grid'
  readonly label = '바둑판'
  readonly description = '같은 크기 카드를 가지런히'
  readonly containerClass = 'layout-grid'
  cardStyle(): CSSProperties {
    return {}
  }
}

class MasonryLayout implements LayoutStrategy {
  readonly kind = 'masonry'
  readonly label = '벽돌'
  readonly description = '글 길이에 맞춰 빈틈없이'
  readonly containerClass = 'layout-masonry'
  cardStyle(): CSSProperties {
    return { breakInside: 'avoid' }
  }
}

class ScatterLayout implements LayoutStrategy {
  readonly kind = 'scatter'
  readonly label = '종이 롤링페이퍼'
  readonly description = '살짝 비뚤게 붙인 손글씨 느낌'
  readonly containerClass = 'layout-scatter'
  cardStyle(message: Message): CSSProperties {
    const r1 = stableRandom(message.id)
    const r2 = stableRandom(`${message.id}:y`)
    const rotate = (r1 * 12 - 6).toFixed(1) // -6° ~ 6°
    const shiftY = Math.round(r2 * 16 - 8) // -8px ~ 8px
    return { transform: `translateY(${shiftY}px) rotate(${rotate}deg)` }
  }
}

export const LAYOUTS: Record<LayoutKind, LayoutStrategy> = {
  grid: new GridLayout(),
  masonry: new MasonryLayout(),
  scatter: new ScatterLayout(),
}

export function layoutOf(kind: LayoutKind | undefined): LayoutStrategy {
  return LAYOUTS[kind ?? 'grid'] ?? LAYOUTS.grid
}
