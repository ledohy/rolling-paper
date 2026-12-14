import type { Message } from '@/domain/message'
import type {
  MessagePatch,
  MessageRepository,
  MessageScope,
  NewMessage,
  Unsubscribe,
} from '@/data/MessageRepository'

/**
 * Decorator: MessageRepository를 감싸 같은 인터페이스를 유지한 채 기능을 덧붙인다.
 * 기본 구현은 모든 호출을 안쪽 저장소에 그대로 넘기고, 하위 클래스가 필요한 메서드만 바꾼다.
 * 재시도·로그처럼 데이터 접근과 무관한 관심사를 Firestore 구현에 섞지 않기 위함.
 */
export abstract class MessageRepositoryDecorator implements MessageRepository {
  protected readonly inner: MessageRepository

  constructor(inner: MessageRepository) {
    this.inner = inner
  }

  list(boardId: string): Promise<Message[]> {
    return this.inner.list(boardId)
  }

  getMine(boardId: string, authorId: string): Promise<Message | null> {
    return this.inner.getMine(boardId, authorId)
  }

  subscribe(
    boardId: string,
    scope: MessageScope,
    onChange: (messages: Message[]) => void,
    onError: (error: Error) => void,
  ): Unsubscribe {
    return this.inner.subscribe(boardId, scope, onChange, onError)
  }

  add(boardId: string, input: NewMessage): Promise<string> {
    return this.inner.add(boardId, input)
  }

  update(boardId: string, messageId: string, patch: MessagePatch): Promise<void> {
    return this.inner.update(boardId, messageId, patch)
  }

  remove(boardId: string, messageId: string): Promise<void> {
    return this.inner.remove(boardId, messageId)
  }
}
