export type BoardStatus = 'active' | 'archived'

export type Board = {
  id: string
  ownerId: string
  title: string
  recipientName: string
  /** 공개 시각. 예전 데이터처럼 해석할 수 없는 값이면 null */
  revealAt: Date | null
  /** 남겨진 메시지 수. 공개 전에는 다른 사람의 메시지를 읽을 수 없으므로 개수를 따로 센다 */
  messageCount: number
  status: BoardStatus
  createdAt: Date | null
}
