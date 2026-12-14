import type { LayoutKind } from './board'
import { boardTitleRules, recipientRules, revealRules } from './validation/rules'

export type RevealPreset = 'tomorrow-evening' | 'in-3-days' | 'next-week'

export const REVEAL_PRESETS: Array<{ key: RevealPreset; label: string }> = [
  { key: 'tomorrow-evening', label: '내일 저녁 7시' },
  { key: 'in-3-days', label: '3일 뒤 저녁 7시' },
  { key: 'next-week', label: '1주 뒤 저녁 7시' },
]

export type BoardDraft = {
  title: string
  recipientName: string
  revealAt: Date
  layout: LayoutKind
}

export type DraftStep = 1 | 2 | 3

/**
 * Builder: 롤링페이퍼 만들기를 여러 단계로 나눠, 단계마다 값을 채우고 그 단계만 검사한다.
 * 마지막에 build()로 완성된 입력값을 만든다.
 * 큰 폼 하나에 모든 입력과 검사를 몰아넣던 구조를 대신한다.
 */
export class BoardDraftBuilder {
  private recipientName = ''
  private title = ''
  private revealAt: Date | null = null
  private layout: LayoutKind = 'grid'
  private readonly now: () => Date

  constructor(now: () => Date = () => new Date()) {
    this.now = now
  }

  withRecipient(name: string): this {
    this.recipientName = name
    return this
  }

  withTitle(title: string): this {
    this.title = title
    return this
  }

  withRevealAt(date: Date | null): this {
    this.revealAt = date
    return this
  }

  withLayout(layout: LayoutKind): this {
    this.layout = layout
    return this
  }

  /** 자주 쓰는 공개 시각을 한 번에 고른다 (모두 저녁 7시) */
  withRevealPreset(preset: RevealPreset): this {
    const days = preset === 'tomorrow-evening' ? 1 : preset === 'in-3-days' ? 3 : 7
    const date = new Date(this.now())
    date.setDate(date.getDate() + days)
    date.setHours(19, 0, 0, 0)
    this.revealAt = date
    return this
  }

  /** 제목을 비워 두면 받는 사람 이름으로 만든다 */
  effectiveTitle(): string {
    const title = this.title.trim()
    if (title) return title
    const name = this.recipientName.trim()
    return name ? `${name}에게 보내는 롤링페이퍼` : ''
  }

  currentRevealAt(): Date | null {
    return this.revealAt
  }

  /** 해당 단계의 입력만 검사한다 */
  problemAt(step: DraftStep): string | null {
    if (step === 1) {
      return (
        recipientRules().validate(this.recipientName) ??
        boardTitleRules().validate(this.effectiveTitle())
      )
    }
    if (step === 2) {
      return revealRules().validate({ revealAt: this.revealAt, now: this.now() })
    }
    return this.problemAt(1) ?? this.problemAt(2)
  }

  build(): BoardDraft {
    const problem = this.problemAt(3)
    if (problem) throw new Error(problem)
    return {
      title: this.effectiveTitle(),
      recipientName: this.recipientName.trim(),
      revealAt: this.revealAt as Date,
      layout: this.layout,
    }
  }
}
