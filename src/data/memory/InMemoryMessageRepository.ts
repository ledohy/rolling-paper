import type { Message } from '@/domain/message'
import type {
  MessagePatch,
  MessageRepository,
  NewMessage,
  Unsubscribe,
} from '@/data/MessageRepository'

/** 테스트용 저장소: Firestore 없이 메모리에 보관한다 */
export class InMemoryMessageRepository implements MessageRepository {
  readonly messages = new Map<string, Message>()
  private seq = 0

  async list(boardId: string): Promise<Message[]> {
    return [...this.messages.values()].filter((m) => m.boardId === boardId)
  }

  subscribe(boardId: string, onChange: (messages: Message[]) => void): Unsubscribe {
    void this.list(boardId).then(onChange)
    return () => {}
  }

  async add(boardId: string, input: NewMessage): Promise<string> {
    const id = `message-${++this.seq}`
    this.messages.set(id, { id, boardId, ...input, createdAt: new Date() })
    return id
  }

  async update(_boardId: string, messageId: string, patch: MessagePatch): Promise<void> {
    const found = this.messages.get(messageId)
    if (!found) throw new Error('not-found')
    this.messages.set(messageId, { ...found, ...patch })
  }

  async remove(_boardId: string, messageId: string): Promise<void> {
    this.messages.delete(messageId)
  }
}
