import type { Board } from '@/domain/board'
import type { Message } from '@/domain/message'
import type { BoardRepository } from '@/data/BoardRepository'
import type { MessagePatch, MessageRepository } from '@/data/MessageRepository'
import { ServiceError } from './ServiceError'

export type CurrentUser = {
  uid: string
  displayName: string | null
  email: string | null
}

export type CreateBoardInput = {
  title: string
  recipientName: string
  revealAt: Date | null
}

export type WriteMessageInput = {
  content: string
  color: string
}

/**
 * Facade: 화면은 이 클래스의 메서드 하나만 호출하면 된다.
 * 로그인 확인, 입력 검사, 공개 여부·작성자 권한 확인, 저장소 호출 순서를 여기서 조율한다.
 */
export class BoardService {
  private readonly boards: BoardRepository
  private readonly messages: MessageRepository
  private readonly now: () => Date

  constructor(
    boards: BoardRepository,
    messages: MessageRepository,
    now: () => Date = () => new Date(),
  ) {
    this.boards = boards
    this.messages = messages
    this.now = now
  }

  isRevealed(board: Board): boolean {
    if (!board.revealAt) return false
    return this.now().getTime() >= board.revealAt.getTime()
  }

  getBoard(boardId: string) {
    return this.boards.get(boardId)
  }

  watchBoard(
    boardId: string,
    onChange: (board: Board | null) => void,
    onError: (error: Error) => void,
  ) {
    return this.boards.subscribe(boardId, onChange, onError)
  }

  listMyBoards(user: CurrentUser) {
    return this.boards.listByOwner(user.uid)
  }

  listMessages(boardId: string) {
    return this.messages.list(boardId)
  }

  watchMessages(
    boardId: string,
    onChange: (messages: Message[]) => void,
    onError: (error: Error) => void,
  ) {
    return this.messages.subscribe(boardId, onChange, onError)
  }

  async createBoard(user: CurrentUser | null, input: CreateBoardInput): Promise<string> {
    if (!user) throw new ServiceError('unauthenticated', '로그인이 필요해요.')

    const title = input.title.trim()
    const recipientName = input.recipientName.trim()
    if (title.length === 0) throw new ServiceError('invalid', '제목을 입력해주세요.')
    if (title.length > 40) throw new ServiceError('invalid', '제목은 40자까지 쓸 수 있어요.')
    if (recipientName.length === 0)
      throw new ServiceError('invalid', '받는 사람 이름을 입력해주세요.')
    if (recipientName.length > 20)
      throw new ServiceError('invalid', '받는 사람 이름은 20자까지 쓸 수 있어요.')
    if (!input.revealAt || Number.isNaN(input.revealAt.getTime()))
      throw new ServiceError('invalid', '공개 시각을 선택해주세요.')
    if (input.revealAt.getTime() <= this.now().getTime())
      throw new ServiceError('invalid', '공개 시각은 지금 이후여야 해요.')

    return this.boards.create({ ownerId: user.uid, title, recipientName, revealAt: input.revealAt })
  }

  async writeMessage(user: CurrentUser | null, board: Board, input: WriteMessageInput) {
    if (!user) throw new ServiceError('unauthenticated', '로그인하면 메시지를 남길 수 있어요.')
    if (this.isRevealed(board))
      throw new ServiceError('closed', '이미 공개된 롤링페이퍼에는 메시지를 남길 수 없어요.')
    if (board.status === 'archived')
      throw new ServiceError('closed', '보관된 롤링페이퍼에는 메시지를 남길 수 없어요.')

    const content = input.content.trim()
    if (content.length === 0) throw new ServiceError('invalid', '메시지를 입력해주세요.')
    if (content.length > 500) throw new ServiceError('invalid', '메시지는 500자까지 쓸 수 있어요.')

    // 롤링페이퍼는 한 사람이 한 칸: 이미 남겼다면 새로 쓰지 않고 수정하도록 안내
    if (await this.messages.getMine(board.id, user.uid))
      throw new ServiceError('invalid', '이미 메시지를 남겼어요. 내 메시지를 수정해주세요.')

    return this.messages.add(board.id, {
      authorId: user.uid,
      authorName: user.displayName ?? user.email?.split('@')[0] ?? '익명',
      content,
      color: input.color,
    })
  }

  async editMessage(user: CurrentUser | null, board: Board, message: Message, patch: MessagePatch) {
    this.assertCanChange(user, board, message)
    if (patch.content !== undefined) {
      const content = patch.content.trim()
      if (content.length === 0) throw new ServiceError('invalid', '메시지를 입력해주세요.')
      if (content.length > 500)
        throw new ServiceError('invalid', '메시지는 500자까지 쓸 수 있어요.')
      patch = { ...patch, content }
    }
    await this.messages.update(board.id, message.id, patch)
  }

  async deleteMessage(user: CurrentUser | null, board: Board, message: Message) {
    this.assertCanChange(user, board, message)
    await this.messages.remove(board.id, message.id)
  }

  private assertCanChange(user: CurrentUser | null, board: Board, message: Message) {
    if (!user) throw new ServiceError('unauthenticated', '로그인이 필요해요.')
    if (message.authorId !== user.uid)
      throw new ServiceError('forbidden', '내가 쓴 메시지만 바꿀 수 있어요.')
    if (this.isRevealed(board))
      throw new ServiceError('closed', '공개된 뒤에는 메시지를 바꿀 수 없어요.')
  }
}
