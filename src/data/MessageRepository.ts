import type { Message } from '@/domain/message'

export type NewMessage = {
  authorId: string
  authorName: string
  content: string
  color: string
}

export type MessagePatch = Partial<Pick<Message, 'content' | 'color'>>

export interface MessageRepository {
  list(boardId: string): Promise<Message[]>
  add(boardId: string, input: NewMessage): Promise<string>
  update(boardId: string, messageId: string, patch: MessagePatch): Promise<void>
  remove(boardId: string, messageId: string): Promise<void>
}
