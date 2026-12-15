import type { Board, LayoutKind } from '@/domain/board'

export type NewBoard = {
  ownerId: string
  title: string
  recipientName: string
  revealAt: Date
  layout?: LayoutKind
}

export type BoardPatch = Partial<
  Pick<Board, 'layout' | 'status' | 'title' | 'recipientName'> & { revealAt: Date }
>

/**
 * Repository: 롤링페이퍼 데이터를 어디에 어떻게 저장하는지 감춘다.
 * 화면과 규칙 코드는 이 인터페이스에만 의존하고, Firestore 세부 사항은 구현체가 맡는다.
 */
export interface BoardRepository {
  create(input: NewBoard): Promise<string>
  get(boardId: string): Promise<Board | null>
  /** 보드가 바뀔 때마다(메시지 수 등) onChange 호출. 없는 보드면 null */
  subscribe(
    boardId: string,
    onChange: (board: Board | null) => void,
    onError: (error: Error) => void,
  ): () => void
  listByOwner(ownerId: string): Promise<Board[]>
  update(boardId: string, patch: BoardPatch): Promise<void>
  /** 공개 시각을 '지금(서버 시각)'으로 당긴다 */
  revealNow(boardId: string): Promise<void>
}
