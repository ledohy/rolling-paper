import { DEFAULT_MESSAGE_COLOR, type FontKind, type MessageStyle } from '@/domain/message'

/** 편집기에서 꾸미는 값: 카드 색 + 글꼴 + 스티커 */
export type Decoration = { color: string } & MessageStyle

export const INITIAL_DECORATION: Decoration = {
  color: DEFAULT_MESSAGE_COLOR,
  font: 'default',
  sticker: null,
}

/**
 * Command: 꾸미기 동작 하나하나를 객체로 만든다.
 * 실행 전 값을 기억해 두므로 되돌리기(undo)·다시 하기(redo)가 가능하다.
 */
export interface EditorCommand {
  readonly label: string
  execute(current: Decoration): Decoration
  undo(current: Decoration): Decoration
}

abstract class SetFieldCommand<K extends keyof Decoration> implements EditorCommand {
  abstract readonly label: string
  private readonly field: K
  private readonly next: Decoration[K]
  private previous: Decoration[K] | undefined

  protected constructor(field: K, next: Decoration[K]) {
    this.field = field
    this.next = next
  }

  execute(current: Decoration): Decoration {
    this.previous = current[this.field]
    return { ...current, [this.field]: this.next }
  }

  undo(current: Decoration): Decoration {
    if (this.previous === undefined) return current
    return { ...current, [this.field]: this.previous }
  }
}

export class SetColorCommand extends SetFieldCommand<'color'> {
  readonly label = '색 바꾸기'
  constructor(color: string) {
    super('color', color)
  }
}

export class SetFontCommand extends SetFieldCommand<'font'> {
  readonly label = '글꼴 바꾸기'
  constructor(font: FontKind) {
    super('font', font)
  }
}

export class SetStickerCommand extends SetFieldCommand<'sticker'> {
  readonly label = '스티커 붙이기'
  constructor(sticker: string | null) {
    super('sticker', sticker)
  }
}

/** 실행한 명령을 쌓아 두고 되돌리기·다시 하기를 처리한다 (Invoker) */
export class CommandHistory {
  private done: EditorCommand[] = []
  private undone: EditorCommand[] = []
  private state: Decoration

  constructor(initial: Decoration = INITIAL_DECORATION) {
    this.state = initial
  }

  get current(): Decoration {
    return this.state
  }

  get canUndo(): boolean {
    return this.done.length > 0
  }

  get canRedo(): boolean {
    return this.undone.length > 0
  }

  run(command: EditorCommand): Decoration {
    this.state = command.execute(this.state)
    this.done.push(command)
    this.undone = [] // 새 동작을 하면 '다시 하기' 목록은 사라진다
    return this.state
  }

  undo(): Decoration {
    const command = this.done.pop()
    if (!command) return this.state
    this.state = command.undo(this.state)
    this.undone.push(command)
    return this.state
  }

  redo(): Decoration {
    const command = this.undone.pop()
    if (!command) return this.state
    this.state = command.execute(this.state)
    this.done.push(command)
    return this.state
  }

  reset(initial: Decoration = INITIAL_DECORATION) {
    this.state = initial
    this.done = []
    this.undone = []
  }
}
