import { useState, type KeyboardEvent } from 'react'
import { FONT_KINDS, STICKERS, type FontKind, type MessageStyle } from '@/domain/message'
import {
  CommandHistory,
  SetColorCommand,
  SetFontCommand,
  SetStickerCommand,
  type Decoration,
  type EditorCommand,
} from '@/features/editor/commands'
import { ColorPicker } from './ColorPicker'

const FONT_LABELS: Record<FontKind, string> = {
  default: '기본',
  handwriting: '손글씨',
  round: '둥근',
}

export type MessageInput = { content: string; color: string; style: MessageStyle }

type Props = {
  /** 저장에 성공하면 true. 실패하면 입력 내용을 유지한다. */
  onSubmit: (input: MessageInput) => Promise<boolean>
}

export function MessageForm({ onSubmit }: Props) {
  const [content, setContent] = useState('')
  // 편집 기록은 화면이 다시 그려져도 유지돼야 하므로 한 번만 만든다
  const [history] = useState(() => new CommandHistory())
  const [decoration, setDecoration] = useState<Decoration>(() => history.current)
  const [saving, setSaving] = useState(false)

  const run = (command: EditorCommand) => setDecoration(history.run(command))
  const undo = () => setDecoration(history.undo())
  const redo = () => setDecoration(history.redo())

  // 꾸미기 되돌리기 단축키: ⌘/Ctrl+Shift+Z (⌘/Ctrl+Z는 글자 입력 되돌리기라 그대로 둔다)
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const mod = e.metaKey || e.ctrlKey
    if (!mod || !e.shiftKey || e.key.toLowerCase() !== 'z') return
    if (e.target instanceof HTMLTextAreaElement) return
    e.preventDefault()
    if (e.altKey) redo()
    else undo()
  }

  const submit = async () => {
    setSaving(true)
    const { color, font, sticker } = decoration
    const ok = await onSubmit({ content, color, style: { font, sticker } })
    setSaving(false)
    if (ok) {
      setContent('')
      history.reset()
      setDecoration(history.current)
    }
  }

  return (
    <div className="write" onKeyDown={onKeyDown}>
      <div
        className={`message preview font-${decoration.font}`}
        style={{ background: decoration.color }}
      >
        {decoration.sticker && <span className="sticker">{decoration.sticker}</span>}
        <textarea
          placeholder="메시지를 남겨주세요"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={500}
        />
        <small className="counter">{content.trim().length} / 500</small>
      </div>

      <div className="editor-tools">
        <ColorPicker value={decoration.color} onChange={(c) => run(new SetColorCommand(c))} />
        <div className="chip-row" role="radiogroup" aria-label="글꼴">
          {FONT_KINDS.map((f) => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={decoration.font === f}
              className={decoration.font === f ? 'chip selected' : 'chip'}
              onClick={() => run(new SetFontCommand(f))}
            >
              {FONT_LABELS[f]}
            </button>
          ))}
        </div>
        <div className="chip-row" aria-label="스티커">
          {STICKERS.map((s) => (
            <button
              key={s}
              type="button"
              className={decoration.sticker === s ? 'chip selected' : 'chip'}
              onClick={() => run(new SetStickerCommand(decoration.sticker === s ? null : s))}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="chip-row">
          <button
            type="button"
            onClick={undo}
            disabled={!history.canUndo}
            title="꾸미기 되돌리기 (⌘/Ctrl+Shift+Z)"
          >
            ↶ 되돌리기
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!history.canRedo}
            title="꾸미기 다시 하기 (⌘/Ctrl+Shift+Alt+Z)"
          >
            ↷ 다시 하기
          </button>
        </div>
      </div>

      <button className="primary" onClick={submit} disabled={saving}>
        {saving ? '남기는 중...' : '남기기'}
      </button>
    </div>
  )
}
