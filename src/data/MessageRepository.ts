import type { Message, MessageStyle } from '@/domain/message'

export type NewMessage = {
  authorId: string
  authorName: string
  content: string
  color: string
  style?: MessageStyle
}

export type MessagePatch = Partial<Pick<Message, 'content' | 'color' | 'style'>>

export type Unsubscribe = () => void

/** 구독 범위: authorId를 주면 그 사람이 쓴 메시지만 구독한다 */
export type MessageScope = { authorId?: string }

export interface MessageRepository {
  list(boardId: string): Promise<Message[]>
  /** 한 사람당 한 메시지이므로 메시지 id는 작성자 uid와 같다 */
  getMine(boardId: string, authorId: string): Promise<Message | null>
  /** 메시지 목록이 바뀔 때마다 onChange를 호출한다. 반환값을 호출하면 구독을 끝낸다. */
  subscribe(
    boardId: string,
    scope: MessageScope,
    onChange: (messages: Message[]) => void,
    onError: (error: Error) => void,
  ): Unsubscribe
  add(boardId: string, input: NewMessage): Promise<string>
  update(boardId: string, messageId: string, patch: MessagePatch): Promise<void>
  remove(boardId: string, messageId: string): Promise<void>
}
