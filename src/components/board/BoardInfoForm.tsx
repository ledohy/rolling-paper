import { useState } from 'react'
import type { Board } from '@/domain/board'
import { fromLocalInputValue, toLocalInputValue } from '@/lib/date'

export type BoardInfoInput = { title: string; recipientName: string; revealAt: Date | null }

type Props = {
  board: Board
  /** 저장에 성공하면 true */
  onSave: (input: BoardInfoInput) => Promise<boolean>
}

/** 주최자용: 공개 전 롤링페이퍼 정보 고치기 */
export function BoardInfoForm({ board, onSave }: Props) {
  const [title, setTitle] = useState(board.title)
  const [recipientName, setRecipientName] = useState(board.recipientName)
  const [revealAt, setRevealAt] = useState(toLocalInputValue(board.revealAt))
  const [saving, setSaving] = useState(false)

  const changed =
    title !== board.title ||
    recipientName !== board.recipientName ||
    revealAt !== toLocalInputValue(board.revealAt)

  const save = async () => {
    setSaving(true)
    await onSave({ title, recipientName, revealAt: fromLocalInputValue(revealAt) })
    setSaving(false)
  }

  return (
    <div className="info-form">
      <label>
        제목
        <input value={title} maxLength={40} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label>
        받는 사람
        <input
          value={recipientName}
          maxLength={20}
          onChange={(e) => setRecipientName(e.target.value)}
        />
      </label>
      <label>
        공개 시각
        <input
          type="datetime-local"
          value={revealAt}
          onChange={(e) => setRevealAt(e.target.value)}
        />
      </label>
      <button onClick={save} disabled={!changed || saving}>
        {saving ? '저장 중...' : '정보 저장'}
      </button>
    </div>
  )
}
