import { describe, expect, it } from 'vitest'
import {
  CommandHistory,
  INITIAL_DECORATION,
  SetColorCommand,
  SetFontCommand,
  SetStickerCommand,
} from './commands'

describe('편집기 명령 (Command)', () => {
  it('명령을 실행하고 역순으로 되돌린다', () => {
    const history = new CommandHistory()
    history.run(new SetColorCommand('#ffe1e1'))
    history.run(new SetFontCommand('handwriting'))
    history.run(new SetStickerCommand('🎉'))
    expect(history.current).toEqual({ color: '#ffe1e1', font: 'handwriting', sticker: '🎉' })

    history.undo()
    expect(history.current.sticker).toBeNull()
    history.undo()
    expect(history.current.font).toBe('default')
    history.undo()
    expect(history.current).toEqual(INITIAL_DECORATION)
    expect(history.canUndo).toBe(false)
  })

  it('되돌린 것을 다시 할 수 있고, 새 동작을 하면 다시 하기 목록이 사라진다', () => {
    const history = new CommandHistory()
    history.run(new SetColorCommand('#dff3e4'))
    history.undo()
    expect(history.canRedo).toBe(true)
    history.redo()
    expect(history.current.color).toBe('#dff3e4')

    history.undo()
    history.run(new SetFontCommand('round'))
    expect(history.canRedo).toBe(false)
  })

  it('같은 필드를 여러 번 바꿔도 한 단계씩 정확히 되돌린다', () => {
    const history = new CommandHistory()
    history.run(new SetColorCommand('#111111'))
    history.run(new SetColorCommand('#222222'))
    history.undo()
    expect(history.current.color).toBe('#111111')
  })
})
