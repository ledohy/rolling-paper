import type { Board } from '@/domain/board'
import { formatDateTime } from '@/lib/date'
import { useToast } from '@/features/toast/useToast'

export function BoardHeader({ board }: { board: Board }) {
  const toast = useToast()

  const share = async () => {
    const url = `${window.location.origin}/b/${board.id}`
    // 휴대폰에서는 공유 시트(카톡 등)를 바로 띄우고, 안 되면 링크 복사
    if (navigator.share) {
      try {
        await navigator.share({
          title: board.title,
          text: `${board.recipientName}에게 한마디 남겨주세요!`,
          url,
        })
        return
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      toast.show('링크를 복사했어요. 단톡방에 붙여넣어 주세요!', 'success')
    } catch {
      toast.show('복사하지 못했어요. 주소창의 링크를 직접 복사해주세요.', 'error')
    }
  }

  return (
    <div className="board-header">
      <div>
        <h2>{board.title}</h2>
        <p className="muted">
          To. {board.recipientName} · {formatDateTime(board.revealAt)} 공개
        </p>
      </div>
      <button onClick={share}>링크 공유</button>
    </div>
  )
}
