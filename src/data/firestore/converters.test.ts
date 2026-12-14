import { describe, expect, it } from 'vitest'
import { Timestamp } from 'firebase/firestore'
import { boardFromData, messageFromData, toDate } from './converters'

describe('toDate', () => {
  it('Firestore Timestamp를 Date로 바꾼다', () => {
    const date = new Date('2026-12-25T18:00:00+09:00')
    expect(toDate(Timestamp.fromDate(date))?.getTime()).toBe(date.getTime())
  })

  it('초안 시절 문자열 날짜도 해석한다', () => {
    expect(toDate('2026-12-25 18:00')).toBeInstanceOf(Date)
  })

  it('해석할 수 없는 값은 null', () => {
    expect(toDate('내일 저녁')).toBeNull()
    expect(toDate(undefined)).toBeNull()
    expect(toDate({})).toBeNull()
  })
})

describe('boardFromData', () => {
  it('빠진 필드는 기본값으로 채운다', () => {
    const board = boardFromData('b1', { ownerId: 'u1' })
    expect(board).toEqual({
      id: 'b1',
      ownerId: 'u1',
      title: '제목 없음',
      recipientName: '',
      revealAt: null,
      messageCount: 0,
      status: 'active',
      layout: 'grid',
      createdAt: null,
    })
  })
})

describe('messageFromData', () => {
  it('색이 없던 예전 메시지는 기본 색을 쓴다', () => {
    const message = messageFromData('m1', 'b1', { authorId: 'u1', content: '안녕' })
    expect(message.color).toBe('#fff6d6')
    expect(message.authorName).toBe('익명')
    expect(message.boardId).toBe('b1')
    expect(message.style).toEqual({ font: 'default', sticker: null })
  })
})
