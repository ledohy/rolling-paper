import type { CSSProperties } from 'react'
import type { Message } from '@/domain/message'

type Props = {
  message: Message
  editable: boolean
  onEdit: (message: Message) => void
  onDelete: (message: Message) => void
  /** 배치 전략이 정해주는 위치·회전 */
  style?: CSSProperties
}

export function MessageCard({ message, editable, onEdit, onDelete, style }: Props) {
  return (
    <article className="message" style={{ ...style, background: message.color }}>
      <p>{message.content}</p>
      <small>From. {message.authorName}</small>
      {editable && (
        <div className="message-actions">
          <button onClick={() => onEdit(message)}>수정</button>
          <button onClick={() => onDelete(message)}>삭제</button>
        </div>
      )}
    </article>
  )
}
