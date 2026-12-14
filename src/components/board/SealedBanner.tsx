import { formatRemaining } from '@/lib/countdown'

type Props = {
  messageCount: number
  remainingMs: number
}

export function SealedBanner({ messageCount, remainingMs }: Props) {
  return (
    <div className="sealed">
      <p>
        {messageCount}개의 메시지가 공개를 기다리고 있어요 · {formatRemaining(remainingMs)} 남음
      </p>
    </div>
  )
}
