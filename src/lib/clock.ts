export type ClockListener = (now: Date) => void

/**
 * Observer: 현재 시각을 구독자들에게 주기적으로 알려준다.
 * 카운트다운·상태 배지·메시지 공개 전환이 각자 setInterval을 만들지 않고
 * 하나의 Clock을 구독한다. 구독자가 없으면 타이머를 멈춘다.
 */
export class Clock {
  private readonly listeners = new Set<ClockListener>()
  private timer: ReturnType<typeof setInterval> | null = null
  private readonly intervalMs: number
  private readonly source: () => Date

  constructor(intervalMs = 1000, source: () => Date = () => new Date()) {
    this.intervalMs = intervalMs
    this.source = source
  }

  now(): Date {
    return this.source()
  }

  /** 구독을 시작하고, 해제 함수를 돌려준다 */
  subscribe(listener: ClockListener): () => void {
    this.listeners.add(listener)
    if (this.timer === null) {
      this.timer = setInterval(() => this.notify(), this.intervalMs)
    }
    return () => {
      this.listeners.delete(listener)
      if (this.listeners.size === 0 && this.timer !== null) {
        clearInterval(this.timer)
        this.timer = null
      }
    }
  }

  get observerCount(): number {
    return this.listeners.size
  }

  get running(): boolean {
    return this.timer !== null
  }

  private notify() {
    const now = this.now()
    for (const listener of this.listeners) listener(now)
  }
}

/** 앱 전체가 공유하는 1초 단위 시계 */
export const clock = new Clock()
