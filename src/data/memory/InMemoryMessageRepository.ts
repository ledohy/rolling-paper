import { DEFAULT_MESSAGE_STYLE, type Message } from '@/domain/message'
import type {
  MessageScope,
  MessagePatch,
  MessageRepository,
  NewMessage,
  Unsubscribe,
} from '@/data/MessageRepository'

/** 테스트용 저장소: Firestore 없이 메모리에 보관한다 */
export class InMemoryMessageRepository implements MessageRepository {
  readonly messages = new Map<string, Message>()

  private key(boardId: string, messageId: string) {
    return `${boardId}/${messageId}`
  }

  async list(boardId: string): Promise<Message[]> {
    return [...this.messages.values()].filter((m) => m.boardId === boardId)
  }

  subscribe(
    boardId: string,
    scope: MessageScope,
    onChange: (messages: Message[]) => void,
  ): Unsubscribe {
    void this.list(boardId).then((all) =>
      onChange(scope.authorId ? all.filter((m) => m.authorId === scope.authorId) : all),
    )
    return () => {}
  }

  async getMine(boardId: string, authorId: string): Promise<Message | null> {
    return this.messages.get(this.key(boardId, authorId)) ?? null
  }

  async add(boardId: string, input: NewMessage): Promise<string> {
    const id = input.authorId
    this.messages.set(this.key(boardId, id), {
      id,
      boardId,
      ...input,
      style: input.style ?? DEFAULT_MESSAGE_STYLE,
      createdAt: new Date(),
    })
    return id
  }

  async update(boardId: string, messageId: string, patch: MessagePatch): Promise<void> {
    const found = this.messages.get(this.key(boardId, messageId))
    if (!found) throw new Error('not-found')
    this.messages.set(this.key(boardId, messageId), { ...found, ...patch })
  }

  async remove(boardId: string, messageId: string): Promise<void> {
    this.messages.delete(this.key(boardId, messageId))
  }
}
