import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryBoardRepository } from '@/data/memory/InMemoryBoardRepository'
import { InMemoryMessageRepository } from '@/data/memory/InMemoryMessageRepository'
import type { Board } from '@/domain/board'
import { BoardService, displayNameOf, type CurrentUser } from './BoardService'

const NOW = new Date('2026-12-14T12:00:00+09:00')
const LATER = new Date('2026-12-25T18:00:00+09:00')
const alice: CurrentUser = { uid: 'alice', displayName: '앨리스', email: 'a@test.com' }
const bob: CurrentUser = { uid: 'bob', displayName: null, email: 'bob@test.com' }

let boards: InMemoryBoardRepository
let messages: InMemoryMessageRepository
let now: Date
let service: BoardService

beforeEach(() => {
  boards = new InMemoryBoardRepository()
  boards.now = () => now
  messages = new InMemoryMessageRepository()
  now = NOW
  service = new BoardService(boards, messages, () => now)
})

async function makeBoard(): Promise<Board> {
  const id = await service.createBoard(alice, {
    title: '생일 축하해',
    recipientName: '동현',
    revealAt: LATER,
  })
  return (await boards.get(id))!
}

describe('createBoard', () => {
  it('앞뒤 공백을 지우고 저장한다', async () => {
    const id = await service.createBoard(alice, {
      title: '  생일 축하해 ',
      recipientName: ' 동현',
      revealAt: LATER,
    })
    expect((await boards.get(id))?.title).toBe('생일 축하해')
  })

  it('로그인하지 않으면 거절한다', async () => {
    await expect(
      service.createBoard(null, { title: 't', recipientName: 'r', revealAt: LATER }),
    ).rejects.toMatchObject({ code: 'unauthenticated' })
  })

  it('공개 시각이 없거나 지금 이전이면 거절한다', async () => {
    await expect(
      service.createBoard(alice, { title: 't', recipientName: 'r', revealAt: null }),
    ).rejects.toMatchObject({ code: 'invalid' })
    await expect(
      service.createBoard(alice, {
        title: 't',
        recipientName: 'r',
        revealAt: new Date(NOW.getTime() - 1),
      }),
    ).rejects.toMatchObject({ code: 'invalid' })
  })

  it('제목이 비었거나 40자를 넘으면 거절한다', async () => {
    await expect(
      service.createBoard(alice, { title: '   ', recipientName: 'r', revealAt: LATER }),
    ).rejects.toMatchObject({ code: 'invalid' })
    await expect(
      service.createBoard(alice, { title: 'a'.repeat(41), recipientName: 'r', revealAt: LATER }),
    ).rejects.toMatchObject({ code: 'invalid' })
  })
})

describe('writeMessage', () => {
  it('공개 전에는 메시지를 남길 수 있고, 이름이 없으면 이메일 앞부분을 쓴다', async () => {
    const board = await makeBoard()
    await service.writeMessage(bob, board, { content: '축하해!', color: '#fff' })
    const [saved] = await messages.list(board.id)
    expect(saved?.authorName).toBe('bob')
  })

  it('공개된 뒤에는 남길 수 없다', async () => {
    const board = await makeBoard()
    now = LATER
    await expect(
      service.writeMessage(bob, board, { content: '늦었다', color: '#fff' }),
    ).rejects.toMatchObject({ code: 'closed' })
  })

  it('빈 메시지와 500자 초과는 거절한다', async () => {
    const board = await makeBoard()
    await expect(
      service.writeMessage(bob, board, { content: '  ', color: '#fff' }),
    ).rejects.toMatchObject({ code: 'invalid' })
    await expect(
      service.writeMessage(bob, board, { content: 'a'.repeat(501), color: '#fff' }),
    ).rejects.toMatchObject({ code: 'invalid' })
  })

  it('한 사람은 한 롤링페이퍼에 메시지를 하나만 남길 수 있다', async () => {
    const board = await makeBoard()
    await service.writeMessage(bob, board, { content: '첫 번째', color: '#fff' })
    await expect(
      service.writeMessage(bob, board, { content: '두 번째', color: '#fff' }),
    ).rejects.toMatchObject({ code: 'invalid' })
    expect(await messages.list(board.id)).toHaveLength(1)
  })
})

describe('editMessage / deleteMessage', () => {
  it('작성자가 아니면 수정·삭제할 수 없다', async () => {
    const board = await makeBoard()
    await service.writeMessage(bob, board, { content: '원본', color: '#fff' })
    const [message] = await messages.list(board.id)
    await expect(
      service.editMessage(alice, board, message!, { content: '바꿈' }),
    ).rejects.toMatchObject({ code: 'forbidden' })
    await expect(service.deleteMessage(alice, board, message!)).rejects.toMatchObject({
      code: 'forbidden',
    })
  })

  it('공개된 뒤에는 작성자도 바꿀 수 없다', async () => {
    const board = await makeBoard()
    await service.writeMessage(bob, board, { content: '원본', color: '#fff' })
    const [message] = await messages.list(board.id)
    now = LATER
    await expect(
      service.editMessage(bob, board, message!, { content: '바꿈' }),
    ).rejects.toMatchObject({ code: 'closed' })
  })
})

describe('isRevealed', () => {
  it('공개 시각을 알 수 없으면 열지 않는다', () => {
    expect(
      service.isRevealed({
        id: 'x',
        ownerId: 'a',
        title: 't',
        recipientName: 'r',
        revealAt: null,
        messageCount: 0,
        status: 'active',
        layout: 'grid',
        createdAt: null,
      }),
    ).toBe(false)
  })
})

describe('watchMessages', () => {
  async function collect(board: Board, user: CurrentUser | null) {
    return new Promise<string[]>((resolve) => {
      service.watchMessages(
        board,
        user,
        (list) => resolve(list.map((m) => m.authorId)),
        () => {},
      )
    })
  }

  it('공개 전: 참여자는 자기 메시지만, 비로그인은 아무것도 받지 않는다', async () => {
    const board = await makeBoard()
    await service.writeMessage(bob, board, { content: 'bob', color: '#fff' })
    await service.writeMessage(alice, board, { content: 'alice', color: '#fff' })
    const carol: CurrentUser = { uid: 'carol', displayName: 'C', email: null }
    expect(await collect(board, bob)).toEqual(['bob'])
    expect(await collect(board, carol)).toEqual([])
    expect(await collect(board, null)).toEqual([])
  })

  it('공개 전에도 주최자는 전체를, 공개 후에는 누구나 전체를 받는다', async () => {
    const board = await makeBoard()
    await service.writeMessage(bob, board, { content: 'bob', color: '#fff' })
    await service.writeMessage(alice, board, { content: 'alice', color: '#fff' })
    expect(await collect(board, alice)).toHaveLength(2)
    now = LATER
    expect(await collect(board, null)).toHaveLength(2)
  })
})

describe('displayNameOf', () => {
  it('이름이 빈 문자열이어도 이메일 앞부분을 쓰고, 30자로 자른다', () => {
    expect(displayNameOf({ uid: 'x', displayName: '  ', email: 'zoe@test.com' })).toBe('zoe')
    expect(displayNameOf({ uid: 'x', displayName: null, email: null })).toBe('익명')
    expect(displayNameOf({ uid: 'x', displayName: 'a'.repeat(40), email: null })).toHaveLength(30)
  })
})

describe('changeLayout', () => {
  it('주최자만 배치를 바꿀 수 있다', async () => {
    const board = await makeBoard()
    await expect(service.changeLayout(bob, board, 'scatter')).rejects.toMatchObject({
      code: 'forbidden',
    })
    await service.changeLayout(alice, board, 'scatter')
    expect((await boards.get(board.id))?.layout).toBe('scatter')
  })
})

describe('setArchived', () => {
  it('주최자만 보관할 수 있고, 보관하면 메시지를 남길 수 없다', async () => {
    const board = await makeBoard()
    await expect(service.setArchived(bob, board, true)).rejects.toMatchObject({
      code: 'forbidden',
    })
    await service.setArchived(alice, board, true)
    const archived = (await boards.get(board.id))!
    expect(archived.status).toBe('archived')
    await expect(
      service.writeMessage(bob, archived, { content: '안녕', color: '#fff' }),
    ).rejects.toMatchObject({ code: 'closed' })
  })
})

describe('updateBoardInfo', () => {
  it('주최자는 공개 전에 공개 시각을 미룰 수 있다', async () => {
    const board = await makeBoard()
    const postponed = new Date(LATER.getTime() + 24 * 60 * 60 * 1000)
    await service.updateBoardInfo(alice, board, {
      title: '생일 축하해',
      recipientName: '동현',
      revealAt: postponed,
    })
    expect((await boards.get(board.id))?.revealAt).toEqual(postponed)
  })

  it('주최자가 아니거나, 이미 공개됐거나, 과거로 당기면 거절', async () => {
    const board = await makeBoard()
    const input = { title: 't', recipientName: 'r', revealAt: LATER }
    await expect(service.updateBoardInfo(bob, board, input)).rejects.toMatchObject({
      code: 'forbidden',
    })
    await expect(
      service.updateBoardInfo(alice, board, { ...input, revealAt: new Date(NOW.getTime() - 1) }),
    ).rejects.toMatchObject({ code: 'invalid' })
    now = LATER
    await expect(service.updateBoardInfo(alice, board, input)).rejects.toMatchObject({
      code: 'closed',
    })
  })
})

describe('메시지 수 제한', () => {
  it('100개가 차면 더 남길 수 없다', async () => {
    const board = await makeBoard()
    await expect(
      service.writeMessage(
        bob,
        { ...board, messageCount: 100 },
        { content: '안녕', color: '#fff' },
      ),
    ).rejects.toMatchObject({ code: 'closed' })
  })
})

describe('revealNow', () => {
  it('주최자는 공개 전 롤링페이퍼를 지금 바로 열 수 있다', async () => {
    const board = await makeBoard()
    await expect(service.revealNow(bob, board)).rejects.toMatchObject({ code: 'forbidden' })
    await service.revealNow(alice, board)
    const opened = (await boards.get(board.id))!
    expect(service.stateOf(opened).kind).toBe('revealed')
    await expect(service.revealNow(alice, opened)).rejects.toMatchObject({ code: 'closed' })
  })
})
