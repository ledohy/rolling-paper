import { Validator } from './Validator'

export type RevealInput = { revealAt: Date | null; now: Date }

export class RequiredDate extends Validator<RevealInput> {
  protected check({ revealAt }: RevealInput) {
    return !revealAt || Number.isNaN(revealAt.getTime()) ? '공개 시각을 선택해주세요.' : null
  }
}

export class InFuture extends Validator<RevealInput> {
  protected check({ revealAt, now }: RevealInput) {
    return revealAt && revealAt.getTime() <= now.getTime()
      ? '공개 시각은 지금 이후여야 해요.'
      : null
  }
}

export class WithinDays extends Validator<RevealInput> {
  private readonly days: number
  constructor(days: number) {
    super()
    this.days = days
  }
  protected check({ revealAt, now }: RevealInput) {
    const limit = now.getTime() + this.days * 24 * 60 * 60 * 1000
    return revealAt && revealAt.getTime() > limit
      ? `공개 시각은 ${this.days}일 이내로 정해주세요.`
      : null
  }
}
