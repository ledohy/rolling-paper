import type { Message } from '@/domain/message'

type Props = {
  message: Message
  editable: boolean
  onEdit: (message: Message) => void
  onDelete: (message: Message) => void
}

export function MessageCard({ message, editable, onEdit, onDelete }: Props) {
  return (
    <article className="message" style={{ background: message.color }}>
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
