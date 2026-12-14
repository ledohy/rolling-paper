import { describe, expect, it } from 'vitest'
import { BoardDraftBuilder } from './BoardDraftBuilder'

// 2026-12-14(월) 15:00 KST
const now = () => new Date(2026, 11, 14, 15, 0, 0)

describe('BoardDraftBuilder', () => {
  it('단계별로 채우고 build()로 완성한다', () => {
    const draft = new BoardDraftBuilder(now)
      .withRecipient(' 동현 ')
      .withTitle('')
      .withRevealPreset('tomorrow-evening')
      .withLayout('scatter')
      .build()
    expect(draft.layout).toBe('scatter')
    expect(draft.recipientName).toBe('동현')
    expect(draft.title).toBe('동현에게 보내는 롤링페이퍼')
    expect(draft.revealAt).toEqual(new Date(2026, 11, 15, 19, 0, 0))
  })

  it('프리셋은 n일 뒤 저녁 7시', () => {
    const builder = new BoardDraftBuilder(now)
    expect(builder.withRevealPreset('next-week').currentRevealAt()).toEqual(
      new Date(2026, 11, 21, 19, 0, 0),
    )
  })

  it('각 단계는 그 단계 입력만 검사한다', () => {
    const builder = new BoardDraftBuilder(now)
    expect(builder.problemAt(1)).toContain('받는 사람')
    builder.withRecipient('지우')
    expect(builder.problemAt(1)).toBeNull()
    expect(builder.problemAt(2)).toContain('공개 시각')
  })

  it('필요한 값이 없으면 build()가 실패한다', () => {
    expect(() => new BoardDraftBuilder(now).withRecipient('지우').build()).toThrow('공개 시각')
  })
})
