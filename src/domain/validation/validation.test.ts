import { describe, expect, it } from 'vitest'
import { chain, Validator } from './Validator'
import { boardTitleRules, messageContentRules, revealRules } from './rules'

class Fail extends Validator<string> {
  private readonly reason: string
  constructor(reason: string) {
    super()
    this.reason = reason
  }
  protected check() {
    return this.reason
  }
}

class Pass extends Validator<string> {
  calls = 0
  protected check() {
    this.calls++
    return null
  }
}

describe('Validator 체인', () => {
  it('앞에서 실패하면 뒤 검사기는 실행하지 않는다', () => {
    const last = new Pass()
    expect(chain(new Pass(), new Fail('첫 실패'), last).validate('x')).toBe('첫 실패')
    expect(last.calls).toBe(0)
  })

  it('모두 통과하면 null', () => {
    expect(chain(new Pass(), new Pass()).validate('x')).toBeNull()
  })
})

describe('메시지 검사 규칙', () => {
  const rules = messageContentRules()
  it('빈 값 → 길이 → 줄 수 → 금칙어 순으로 검사한다', () => {
    expect(rules.validate('   ')).toBe('메시지를 입력해주세요.')
    expect(rules.validate('a'.repeat(501))).toContain('500자')
    expect(rules.validate('a\n'.repeat(25))).toContain('20줄')
    expect(rules.validate('씨 발')).toContain('어울리지 않는')
    expect(rules.validate('생일 축하해!')).toBeNull()
  })
})

describe('보드 검사 규칙', () => {
  it('제목 41자는 거절', () => {
    expect(boardTitleRules().validate('a'.repeat(41))).toContain('40자')
  })

  it('공개 시각: 없음 / 과거 / 1년 넘게 먼 미래 거절', () => {
    const now = new Date('2026-12-14T00:00:00Z')
    const rules = revealRules()
    expect(rules.validate({ revealAt: null, now })).toContain('선택')
    expect(rules.validate({ revealAt: new Date('2026-12-13T00:00:00Z'), now })).toContain('이후')
    expect(rules.validate({ revealAt: new Date('2028-01-01T00:00:00Z'), now })).toContain('365일')
    expect(rules.validate({ revealAt: new Date('2026-12-25T00:00:00Z'), now })).toBeNull()
  })
})
