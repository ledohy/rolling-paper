import { describe, expect, it, vi } from 'vitest'
import { InMemoryMessageRepository } from '@/data/memory/InMemoryMessageRepository'
import type { NewMessage } from '@/data/MessageRepository'
import { RetryingMessageRepository } from './RetryingMessageRepository'
import { LoggingMessageRepository } from './LoggingMessageRepository'

const input: NewMessage = { authorId: 'bob', authorName: 'bob', content: 'hi', color: '#fff' }
const fail = (code: string) => Object.assign(new Error(code), { code })
const noSleep = { attempts: 3, baseDelayMs: 100, sleep: vi.fn(async () => {}) }

describe('RetryingMessageRepository', () => {
  it('일시적 오류는 다시 시도해 성공시킨다', async () => {
    const inner = new InMemoryMessageRepository()
    const add = vi.spyOn(inner, 'add')
    add.mockRejectedValueOnce(fail('unavailable')).mockRejectedValueOnce(fail('unavailable'))
    const repo = new RetryingMessageRepository(inner, noSleep)
    await expect(repo.add('b', input)).resolves.toBe('bob')
    expect(add).toHaveBeenCalledTimes(3)
    expect(noSleep.sleep).toHaveBeenNthCalledWith(1, 100)
    expect(noSleep.sleep).toHaveBeenNthCalledWith(2, 200)
  })

  it('권한 거절은 다시 시도하지 않는다', async () => {
    const inner = new InMemoryMessageRepository()
    const add = vi.spyOn(inner, 'add').mockRejectedValue(fail('permission-denied'))
    const repo = new RetryingMessageRepository(inner, noSleep)
    await expect(repo.add('b', input)).rejects.toMatchObject({ code: 'permission-denied' })
    expect(add).toHaveBeenCalledTimes(1)
  })

  it('정해진 횟수를 넘기면 마지막 오류를 그대로 던진다', async () => {
    const inner = new InMemoryMessageRepository()
    vi.spyOn(inner, 'add').mockRejectedValue(fail('unavailable'))
    const repo = new RetryingMessageRepository(inner, noSleep)
    await expect(repo.add('b', input)).rejects.toMatchObject({ code: 'unavailable' })
  })
})

describe('LoggingMessageRepository', () => {
  it('성공·실패를 기록하고 결과는 그대로 돌려준다', async () => {
    const lines: string[] = []
    const inner = new InMemoryMessageRepository()
    const repo = new LoggingMessageRepository(inner, (l) => lines.push(l))
    await repo.add('b', input)
    vi.spyOn(inner, 'remove').mockRejectedValueOnce(fail('permission-denied'))
    await expect(repo.remove('b', 'bob')).rejects.toBeTruthy()
    expect(lines[0]).toMatch(/add ok/)
    expect(lines[1]).toMatch(/remove failed: permission-denied/)
  })

  it('꾸미개를 겹쳐도 읽기 메서드는 안쪽 저장소로 그대로 전달된다', async () => {
    const inner = new InMemoryMessageRepository()
    const repo = new LoggingMessageRepository(
      new RetryingMessageRepository(inner, noSleep),
      () => {},
    )
    await repo.add('b', input)
    expect(await repo.getMine('b', 'bob')).toMatchObject({ content: 'hi' })
  })
})
