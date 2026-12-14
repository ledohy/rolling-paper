import { formatDday, formatRemaining } from '@/lib/countdown'

type Props = {
  messageCount: number
  remainingMs: number
}

export function SealedBanner({ messageCount, remainingMs }: Props) {
  return (
    <div className="sealed">
      <strong className="dday">{formatDday(remainingMs)}</strong>
      <p>
        {messageCount}개의 메시지가 공개를 기다리고 있어요 ·{' '}
        {/* 1초마다 바뀌는 숫자를 스크린리더가 계속 읽지 않도록 시각용으로만 표시 */}
        <span aria-hidden="true">{formatRemaining(remainingMs)} 남음</span>
      </p>
    </div>
  )
}
