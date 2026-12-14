export type Board = {
  id: string
  ownerId: string
  title: string
  recipientName: string
  revealAt: string
}

export type Message = {
  id: string
  authorId: string
  authorName: string
  content: string
  color?: string
}
