import type { Board } from '@/domain/board'
import type { BoardPatch, BoardRepository, NewBoard } from '@/data/BoardRepository'

/** 테스트용 저장소: Firestore 없이 메모리에 보관한다 */
export class InMemoryBoardRepository implements BoardRepository {
  readonly boards = new Map<string, Board>()
  private seq = 0

  async create(input: NewBoard): Promise<string> {
    const id = `board-${++this.seq}`
    this.boards.set(id, {
      id,
      ...input,
      messageCount: 0,
      status: 'active',
      layout: input.layout ?? 'grid',
      createdAt: new Date(),
    })
    return id
  }

  async get(boardId: string): Promise<Board | null> {
    return this.boards.get(boardId) ?? null
  }

  subscribe(boardId: string, onChange: (board: Board | null) => void) {
    void this.get(boardId).then(onChange)
    return () => {}
  }

  async listByOwner(ownerId: string): Promise<Board[]> {
    return [...this.boards.values()].filter((b) => b.ownerId === ownerId)
  }

  async update(boardId: string, patch: BoardPatch): Promise<void> {
    const found = this.boards.get(boardId)
    if (!found) throw new Error('not-found')
    this.boards.set(boardId, { ...found, ...patch })
  }

  /** 테스트에서 '지금'을 정할 수 있도록 시계를 주입받는다 */
  now: () => Date = () => new Date()

  async revealNow(boardId: string): Promise<void> {
    await this.update(boardId, { revealAt: this.now() })
  }
}
