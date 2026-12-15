import { describe, expect, it } from 'vitest'
import type { Board } from './board'
import { boardStateOf } from './boardState'

const NOW = new Date('2026-12-14T12:00:00Z')
const board = (extra: Partial<Board> = {}): Board => ({
  id: 'b',
  ownerId: 'owner',
  title: 't',
  recipientName: 'r',
  revealAt: new Date('2026-12-25T00:00:00Z'),
  messageCount: 0,
  status: 'active',
  layout: 'grid',
  createdAt: null,
  ...extra,
})

describe('boardStateOf', () => {
  it('공개 전: 쓰기 가능, 주최자는 전체·참여자는 본인·비로그인은 없음', () => {
    const b = board()
    const state = boardStateOf(b, NOW)
    expect(state.kind).toBe('sealed')
    expect(state.canWrite()).toBe(true)
    expect(state.readableScope(b, { uid: 'owner' })).toBe('all')
    expect(state.readableScope(b, { uid: 'guest' })).toBe('mine')
    expect(state.readableScope(b, null)).toBe('none')
  })

  it('공개 시각이 되는 순간부터 공개 상태', () => {
    const b = board({ revealAt: NOW })
    const state = boardStateOf(b, NOW)
    expect(state.kind).toBe('revealed')
    expect(state.canWrite()).toBe(false)
    expect(state.canChangeMessage()).toBe(false)
    expect(state.readableScope(b, null)).toBe('all')
  })

  it('보관되면 쓰기는 막히고 읽기 범위는 공개 여부를 따른다', () => {
    const sealedArchived = board({ status: 'archived' })
    const state = boardStateOf(sealedArchived, NOW)
    expect(state.kind).toBe('archived')
    expect(state.canWrite()).toBe(false)
    expect(state.readableScope(sealedArchived, null)).toBe('none')

    const openedArchived = board({ status: 'archived', revealAt: new Date(0) })
    expect(boardStateOf(openedArchived, NOW).readableScope(openedArchived, null)).toBe('all')
  })

  it('공개 시각이 없는 예전 데이터는 열지도 쓰지도 않는다', () => {
    const b = board({ revealAt: null })
    const state = boardStateOf(b, NOW)
    expect(state.kind).toBe('unscheduled')
    expect(state.canWrite()).toBe(false)
    expect(state.readableScope(b, { uid: 'guest' })).toBe('none')
  })
})
