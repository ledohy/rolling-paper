export const MESSAGE_COLORS = ['#fff6d6', '#ffe1e1', '#dff3e4', '#dfeeff', '#efe4ff'] as const

export const DEFAULT_MESSAGE_COLOR = MESSAGE_COLORS[0]

export type Message = {
  id: string
  boardId: string
  authorId: string
  authorName: string
  content: string
  color: string
  createdAt: Date | null
}
