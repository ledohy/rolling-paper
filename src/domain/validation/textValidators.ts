import { Validator } from './Validator'

export class NotBlank extends Validator<string> {
  private readonly message: string
  constructor(message: string) {
    super()
    this.message = message
  }
  protected check(text: string) {
    return text.trim().length === 0 ? this.message : null
  }
}

export class MaxLength extends Validator<string> {
  private readonly max: number
  private readonly label: string
  constructor(max: number, label: string) {
    super()
    this.max = max
    this.label = label
  }
  protected check(text: string) {
    return text.trim().length > this.max
      ? `${this.label}은(는) ${this.max}자까지 쓸 수 있어요.`
      : null
  }
}

/** 줄바꿈을 지나치게 많이 넣어 카드 모양을 깨뜨리는 것을 막는다 */
export class MaxLineBreaks extends Validator<string> {
  private readonly max: number
  constructor(max: number) {
    super()
    this.max = max
  }
  protected check(text: string) {
    const lines = text.trim().split('\n').length
    return lines > this.max ? `줄바꿈은 ${this.max}줄까지만 쓸 수 있어요.` : null
  }
}

/** 축하 공간에 어울리지 않는 표현을 막는다 (공백·대소문자를 무시하고 비교) */
export class BannedWords extends Validator<string> {
  private readonly words: string[]
  constructor(words: string[]) {
    super()
    this.words = words.map((w) => w.toLowerCase())
  }
  protected check(text: string) {
    const normalized = text.toLowerCase().replace(/\s+/g, '')
    return this.words.some((w) => normalized.includes(w))
      ? '롤링페이퍼에 어울리지 않는 표현이 있어요.'
      : null
  }
}
