import type { Message } from '@/domain/message'

export type NewMessage = {
  authorId: string
  authorName: string
  content: string
  color: string
}

export type MessagePatch = Partial<Pick<Message, 'content' | 'color'>>

export type Unsubscribe = () => void

export interface MessageRepository {
  list(boardId: string): Promise<Message[]>
  /** 메시지 목록이 바뀔 때마다 onChange를 호출한다. 반환값을 호출하면 구독을 끝낸다. */
  subscribe(
    boardId: string,
    onChange: (messages: Message[]) => void,
    onError: (error: Error) => void,
  ): Unsubscribe
  add(boardId: string, input: NewMessage): Promise<string>
  update(boardId: string, messageId: string, patch: MessagePatch): Promise<void>
  remove(boardId: string, messageId: string): Promise<void>
}
