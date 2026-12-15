import type { Board } from './board'

export type Viewer = { uid: string } | null

/** 이 사람이 읽을 수 있는 메시지 범위 */
export type ReadableScope = 'all' | 'mine' | 'none'

/**
 * State: 롤링페이퍼가 지금 어떤 상태인지에 따라 허용되는 행동이 달라진다.
 * '공개됐나? 보관됐나? 공개 시각이 없나?'를 곳곳에서 if로 묻는 대신
 * 상태 객체 하나가 쓰기·수정·읽기 범위·안내 문구를 결정한다.
 */
export interface BoardState {
  readonly kind: 'sealed' | 'revealed' | 'archived' | 'unscheduled'
  /** 화면 표시용 짧은 이름 */
  readonly label: string
  canWrite(): boolean
  canChangeMessage(): boolean
  readableScope(board: Board, viewer: Viewer): ReadableScope
  /** 쓰기가 막혔을 때 사용자에게 보여줄 이유 */
  closedReason(): string | null
}

const isOwner = (board: Board, viewer: Viewer) => viewer !== null && viewer.uid === board.ownerId

/** 공개 전: 누구나 쓸 수 있고, 읽기는 본인 것만(주최자는 전체) */
class SealedState implements BoardState {
  readonly kind = 'sealed'
  readonly label = '공개 전'
  canWrite() {
    return true
  }
  canChangeMessage() {
    return true
  }
  readableScope(board: Board, viewer: Viewer): ReadableScope {
    if (isOwner(board, viewer)) return 'all'
    return viewer ? 'mine' : 'none'
  }
  closedReason() {
    return null
  }
}

/** 공개 후: 누구나 전부 읽을 수 있고, 더 이상 쓰거나 고칠 수 없다 */
class RevealedState implements BoardState {
  readonly kind = 'revealed'
  readonly label = '공개됨'
  canWrite() {
    return false
  }
  canChangeMessage() {
    return false
  }
  readableScope(): ReadableScope {
    return 'all'
  }
  closedReason() {
    return '이미 공개된 롤링페이퍼라 메시지를 남기거나 바꿀 수 없어요.'
  }
}

/** 보관됨: 쓰기는 막고, 읽기 범위는 공개 여부에 따른다 */
class ArchivedState implements BoardState {
  readonly kind = 'archived'
  readonly label = '보관됨'
  private readonly inner: BoardState

  constructor(inner: BoardState) {
    this.inner = inner
  }
  canWrite() {
    return false
  }
  canChangeMessage() {
    return false
  }
  readableScope(board: Board, viewer: Viewer): ReadableScope {
    return this.inner.readableScope(board, viewer)
  }
  closedReason() {
    return '보관된 롤링페이퍼라 메시지를 남기거나 바꿀 수 없어요.'
  }
}

/** 공개 시각을 해석할 수 없는 예전 데이터: 열지도, 쓰지도 않는다 */
class UnscheduledState implements BoardState {
  readonly kind = 'unscheduled'
  readonly label = '공개 시각 미정'
  canWrite() {
    return false
  }
  canChangeMessage() {
    return false
  }
  readableScope(board: Board, viewer: Viewer): ReadableScope {
    return isOwner(board, viewer) ? 'all' : 'none'
  }
  closedReason() {
    return '공개 시각이 정해지지 않은 롤링페이퍼예요. 주최자에게 문의해주세요.'
  }
}

const sealed = new SealedState()
const revealed = new RevealedState()
const unscheduled = new UnscheduledState()

export function boardStateOf(board: Board, now: Date): BoardState {
  const base: BoardState = !board.revealAt
    ? unscheduled
    : now.getTime() >= board.revealAt.getTime()
      ? revealed
      : sealed
  return board.status === 'archived' ? new ArchivedState(base) : base
}
