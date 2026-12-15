import { useState, type CSSProperties } from 'react'
import type { Message } from '@/domain/message'

type Props = {
  message: Message
  editable: boolean
  /** 수정 내용을 저장한다. 성공하면 true */
  onSave: (message: Message, content: string) => Promise<boolean>
  onDelete: (message: Message) => void
  /** 배치 전략이 정해주는 위치·회전 */
  style?: CSSProperties
}

export function MessageCard({ message, editable, onSave, onDelete, style }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(message.content)
  const [saving, setSaving] = useState(false)

  const startEdit = () => {
    setDraft(message.content)
    setEditing(true)
  }

  const save = async () => {
    setSaving(true)
    const ok = await onSave(message, draft)
    setSaving(false)
    if (ok) setEditing(false)
  }

  return (
    <article
      className={`message font-${message.style.font}`}
      style={{ ...style, background: message.color }}
    >
      {message.style.sticker && <span className="sticker">{message.style.sticker}</span>}
      {editing ? (
        <textarea
          className="inline-edit"
          value={draft}
          maxLength={500}
          onChange={(e) => setDraft(e.target.value)}
          autoFocus
        />
      ) : (
        <p>{message.content}</p>
      )}
      <small>From. {message.authorName}</small>
      {editable && (
        <div className="message-actions">
          {editing ? (
            <>
              <button onClick={() => setEditing(false)} disabled={saving}>
                취소
              </button>
              <button className="primary" onClick={save} disabled={saving}>
                {saving ? '저장 중...' : '저장'}
              </button>
            </>
          ) : (
            <>
              <button onClick={startEdit}>수정</button>
              <button onClick={() => onDelete(message)}>삭제</button>
            </>
          )}
        </div>
      )}
    </article>
  )
}
