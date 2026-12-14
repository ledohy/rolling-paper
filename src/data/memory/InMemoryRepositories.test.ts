import { describe, expect, it } from 'vitest'
import { InMemoryBoardRepository } from './InMemoryBoardRepository'
import { InMemoryMessageRepository } from './InMemoryMessageRepository'

describe('InMemory 저장소', () => {
  it('만든 보드를 주인 기준으로 조회한다', async () => {
    const repo = new InMemoryBoardRepository()
    const revealAt = new Date('2030-01-01T00:00:00Z')
    const id = await repo.create({ ownerId: 'a', title: 't', recipientName: 'r', revealAt })
    await repo.create({ ownerId: 'b', title: 't2', recipientName: 'r2', revealAt })
    expect((await repo.get(id))?.title).toBe('t')
    expect(await repo.listByOwner('a')).toHaveLength(1)
  })

  it('메시지를 추가·수정·삭제한다', async () => {
    const repo = new InMemoryMessageRepository()
    const id = await repo.add('b1', {
      authorId: 'a',
      authorName: 'A',
      content: 'hi',
      color: '#fff',
    })
    await repo.update('b1', id, { content: 'hello' })
    expect((await repo.list('b1'))[0]?.content).toBe('hello')
    await repo.remove('b1', id)
    expect(await repo.list('b1')).toHaveLength(0)
  })
})
