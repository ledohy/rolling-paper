import type { Board } from './board'
import { boardStateOf } from './boardState'

/** 곧 열릴 것 → 열린 것(최근 순) → 보관한 것 순서 */
export function sortBoards(boards: Board[], now: Date): Board[] {
  const rank = (b: Board) => {
    const kind = boardStateOf(b, now).kind
    return kind === 'sealed' ? 0 : kind === 'revealed' ? 1 : 2
  }
  const time = (b: Board) => b.revealAt?.getTime() ?? 0
  return [...boards].sort((a, b) => {
    const r = rank(a) - rank(b)
    if (r !== 0) return r
    return rank(a) === 0 ? time(a) - time(b) : time(b) - time(a)
  })
}
