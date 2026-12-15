export type Board = {
  id: string
  ownerId: string
  title: string
  recipientName: string
  /** 공개 시각. 예전 데이터처럼 해석할 수 없는 값이면 null */
  revealAt: Date | null
  createdAt: Date | null
}
