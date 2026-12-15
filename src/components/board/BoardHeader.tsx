import type { Board } from '@/domain/board'
import { formatDateTime } from '@/lib/date'

export function BoardHeader({ board }: { board: Board }) {
  return (
    <>
      <h2>{board.title}</h2>
      <p>To. {board.recipientName}</p>
      <button
        onClick={() => {
          navigator.clipboard.writeText(window.location.href)
          alert('링크를 복사했어요!')
        }}
      >
        공유 링크 복사
      </button>
      <p>공개 시각: {formatDateTime(board.revealAt)}</p>
    </>
  )
}
