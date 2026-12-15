import type { NewMessage, MessagePatch, MessageRepository } from '@/data/MessageRepository'
import { MessageRepositoryDecorator } from './MessageRepositoryDecorator'

/** 잠깐의 네트워크 문제로 실패한 경우만 다시 시도한다 (권한 거절 등은 바로 실패) */
const TRANSIENT = new Set(['unavailable', 'deadline-exceeded', 'aborted', 'resource-exhausted'])

export function isTransient(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    TRANSIENT.has(String((error as { code: unknown }).code))
  )
}

export type RetryOptions = {
  attempts: number
  baseDelayMs: number
  sleep?: (ms: number) => Promise<void>
}

export class RetryingMessageRepository extends MessageRepositoryDecorator {
  private readonly options: Required<RetryOptions>

  constructor(inner: MessageRepository, options: RetryOptions = { attempts: 3, baseDelayMs: 400 }) {
    super(inner)
    this.options = {
      sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
      ...options,
    }
  }

  private async withRetry<T>(task: () => Promise<T>): Promise<T> {
    let lastError: unknown
    for (let attempt = 1; attempt <= this.options.attempts; attempt++) {
      try {
        return await task()
      } catch (error) {
        lastError = error
        if (!isTransient(error) || attempt === this.options.attempts) break
        // 400ms → 800ms → 1600ms 처럼 점점 길게 기다린다
        await this.options.sleep(this.options.baseDelayMs * 2 ** (attempt - 1))
      }
    }
    throw lastError
  }

  override add(boardId: string, input: NewMessage) {
    return this.withRetry(() => this.inner.add(boardId, input))
  }

  override update(boardId: string, messageId: string, patch: MessagePatch) {
    return this.withRetry(() => this.inner.update(boardId, messageId, patch))
  }

  override remove(boardId: string, messageId: string) {
    return this.withRetry(() => this.inner.remove(boardId, messageId))
  }
}
