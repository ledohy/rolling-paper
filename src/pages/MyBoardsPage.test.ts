import { describe, expect, it } from 'vitest'
import type { Board } from '@/domain/board'
import { sortBoards } from './MyBoardsPage'

const NOW = new Date('2026-12-14T00:00:00Z')
const board = (id: string, revealAt: string, status: Board['status'] = 'active'): Board => ({
  id,
  ownerId: 'a',
  title: id,
  recipientName: 'r',
  revealAt: new Date(revealAt),
  messageCount: 0,
  status,
  layout: 'grid',
  createdAt: null,
})

describe('sortBoards', () => {
  it('곧 열릴 것(가까운 순) → 열린 것(최근 순) → 보관한 것', () => {
    const sorted = sortBoards(
      [
        board('opened-old', '2026-12-01T00:00:00Z'),
        board('archived', '2026-12-20T00:00:00Z', 'archived'),
        board('sealed-far', '2026-12-31T00:00:00Z'),
        board('opened-new', '2026-12-10T00:00:00Z'),
        board('sealed-soon', '2026-12-15T00:00:00Z'),
      ],
      NOW,
    )
    expect(sorted.map((b) => b.id)).toEqual([
      'sealed-soon',
      'sealed-far',
      'opened-new',
      'opened-old',
      'archived',
    ])
  })
})
