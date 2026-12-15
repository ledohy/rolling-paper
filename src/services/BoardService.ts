import { MAX_MESSAGES, type Board, type LayoutKind } from '@/domain/board'
import { boardStateOf, type BoardState } from '@/domain/boardState'
import { DEFAULT_MESSAGE_STYLE, type Message, type MessageStyle } from '@/domain/message'
import type { BoardRepository } from '@/data/BoardRepository'
import type { MessagePatch, MessageRepository } from '@/data/MessageRepository'
import { ServiceError } from './ServiceError'
import {
  boardTitleRules,
  messageContentRules,
  recipientRules,
  revealRules,
} from '@/domain/validation/rules'

export type CurrentUser = {
  uid: string
  displayName: string | null
  email: string | null
}

export type CreateBoardInput = {
  title: string
  recipientName: string
  revealAt: Date | null
  layout?: LayoutKind
}

export type WriteMessageInput = {
  content: string
  color: string
  style?: MessageStyle
}

/** 보안 규칙상 작성자명은 1~30자: 비어 있으면 이메일 앞부분, 그것도 없으면 '익명' */
export function displayNameOf(user: CurrentUser): string {
  const name = user.displayName?.trim() || user.email?.split('@')[0] || '익명'
  return name.slice(0, 30)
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

  stateOf(board: Board): BoardState {
    return boardStateOf(board, this.now())
  }

  isRevealed(board: Board): boolean {
    return this.stateOf(board).readableScope(board, null) === 'all'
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

  /**
   * 누가 어떤 메시지를 읽을 수 있는지 정해서 구독한다.
   * - 공개 후, 또는 주최자: 전체
   * - 공개 전 참여자: 내가 쓴 메시지만 (서버에도 그 범위만 요청)
   * - 공개 전 비로그인: 아무것도 받지 않는다
   */
  watchMessages(
    board: Board,
    user: CurrentUser | null,
    onChange: (messages: Message[]) => void,
    onError: (error: Error) => void,
  ): () => void {
    const scope = this.stateOf(board).readableScope(board, user)
    if (scope === 'all') return this.messages.subscribe(board.id, {}, onChange, onError)
    if (scope === 'mine' && user)
      return this.messages.subscribe(board.id, { authorId: user.uid }, onChange, onError)
    onChange([])
    return () => {}
  }

  async createBoard(user: CurrentUser | null, input: CreateBoardInput): Promise<string> {
    if (!user) throw new ServiceError('unauthenticated', '로그인이 필요해요.')

    const problem =
      boardTitleRules().validate(input.title) ??
      recipientRules().validate(input.recipientName) ??
      revealRules().validate({ revealAt: input.revealAt, now: this.now() })
    if (problem) throw new ServiceError('invalid', problem)

    const title = input.title.trim()
    const recipientName = input.recipientName.trim()
    const revealAt = input.revealAt as Date
    return this.boards.create({
      ownerId: user.uid,
      title,
      recipientName,
      revealAt,
      layout: input.layout ?? 'grid',
    })
  }

  /** 주최자가 공개 전에 제목·받는 사람·공개 시각을 고친다 (공개 시각 연기 등) */
  async updateBoardInfo(user: CurrentUser | null, board: Board, input: CreateBoardInput) {
    if (!user || user.uid !== board.ownerId)
      throw new ServiceError('forbidden', '주최자만 고칠 수 있어요.')
    if (this.stateOf(board).kind !== 'sealed')
      throw new ServiceError('closed', '공개 전인 롤링페이퍼만 고칠 수 있어요.')

    const problem =
      boardTitleRules().validate(input.title) ??
      recipientRules().validate(input.recipientName) ??
      revealRules().validate({ revealAt: input.revealAt, now: this.now() })
    if (problem) throw new ServiceError('invalid', problem)

    await this.boards.update(board.id, {
      title: input.title.trim(),
      recipientName: input.recipientName.trim(),
      revealAt: input.revealAt as Date,
    })
  }

  /** 주최자가 '모두 다 썼다' 싶을 때 공개 시각을 기다리지 않고 지금 연다 */
  async revealNow(user: CurrentUser | null, board: Board) {
    if (!user || user.uid !== board.ownerId)
      throw new ServiceError('forbidden', '주최자만 공개할 수 있어요.')
    if (this.stateOf(board).kind !== 'sealed')
      throw new ServiceError('closed', '공개 전인 롤링페이퍼만 바로 열 수 있어요.')
    await this.boards.revealNow(board.id)
  }

  /** 삭제 대신 보관: 참여자들의 메시지는 남기고 더 이상 쓰지 못하게 한다 */
  async setArchived(user: CurrentUser | null, board: Board, archived: boolean) {
    if (!user || user.uid !== board.ownerId)
      throw new ServiceError('forbidden', '주최자만 보관할 수 있어요.')
    await this.boards.update(board.id, { status: archived ? 'archived' : 'active' })
  }

  async changeLayout(user: CurrentUser | null, board: Board, layout: LayoutKind) {
    if (!user || user.uid !== board.ownerId)
      throw new ServiceError('forbidden', '주최자만 배치를 바꿀 수 있어요.')
    await this.boards.update(board.id, { layout })
  }

  async writeMessage(user: CurrentUser | null, board: Board, input: WriteMessageInput) {
    if (!user) throw new ServiceError('unauthenticated', '로그인하면 메시지를 남길 수 있어요.')
    const state = this.stateOf(board)
    if (!state.canWrite()) throw new ServiceError('closed', state.closedReason() ?? '')
    if (board.messageCount >= MAX_MESSAGES)
      throw new ServiceError('closed', `메시지가 가득 찼어요 (최대 ${MAX_MESSAGES}개).`)

    const problem = messageContentRules().validate(input.content)
    if (problem) throw new ServiceError('invalid', problem)
    const content = input.content.trim()

    // 롤링페이퍼는 한 사람이 한 칸: 이미 남겼다면 새로 쓰지 않고 수정하도록 안내
    if (await this.messages.getMine(board.id, user.uid))
      throw new ServiceError('invalid', '이미 메시지를 남겼어요. 내 메시지를 수정해주세요.')

    return this.messages.add(board.id, {
      authorId: user.uid,
      authorName: displayNameOf(user),
      content,
      color: input.color,
      style: input.style ?? DEFAULT_MESSAGE_STYLE,
    })
  }

  async editMessage(user: CurrentUser | null, board: Board, message: Message, patch: MessagePatch) {
    this.assertCanChange(user, board, message)
    if (patch.content !== undefined) {
      const problem = messageContentRules().validate(patch.content)
      if (problem) throw new ServiceError('invalid', problem)
      patch = { ...patch, content: patch.content.trim() }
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
    const state = this.stateOf(board)
    if (!state.canChangeMessage()) throw new ServiceError('closed', state.closedReason() ?? '')
  }
}
