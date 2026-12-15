import type { MessagePatch, MessageRepository, NewMessage } from '@/data/MessageRepository'
import { MessageRepositoryDecorator } from './MessageRepositoryDecorator'

export type Logger = (line: string) => void

/** 쓰기 요청의 결과와 걸린 시간을 남긴다 (오류 재현·검증 기록용) */
export class LoggingMessageRepository extends MessageRepositoryDecorator {
  private readonly log: Logger

  constructor(inner: MessageRepository, log: Logger = (line) => console.info(line)) {
    super(inner)
    this.log = log
  }

  private async track<T>(name: string, task: () => Promise<T>): Promise<T> {
    const started = performance.now()
    try {
      const result = await task()
      this.log(`[messages] ${name} ok (${Math.round(performance.now() - started)}ms)`)
      return result
    } catch (error) {
      const code = (error as { code?: string }).code ?? 'unknown'
      this.log(`[messages] ${name} failed: ${code} (${Math.round(performance.now() - started)}ms)`)
      throw error
    }
  }

  override add(boardId: string, input: NewMessage) {
    return this.track('add', () => this.inner.add(boardId, input))
  }

  override update(boardId: string, messageId: string, patch: MessagePatch) {
    return this.track('update', () => this.inner.update(boardId, messageId, patch))
  }

  override remove(boardId: string, messageId: string) {
    return this.track('remove', () => this.inner.remove(boardId, messageId))
  }
}
