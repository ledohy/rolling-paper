const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/**
 * 남은 시간(ms)을 사람이 읽기 쉬운 한국어 문자열로 바꾼다.
 * 가장 큰 단위 두 개까지만 보여준다. 예) "2일 3시간", "5분 12초"
 */
export function formatRemaining(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '곧 열려요'

  const units: Array<[number, string]> = [
    [DAY, '일'],
    [HOUR, '시간'],
    [MINUTE, '분'],
    [SECOND, '초'],
  ]

  const parts: string[] = []
  let rest = ms
  for (const [size, label] of units) {
    const value = Math.floor(rest / size)
    rest -= value * size
    if (value > 0 || parts.length > 0) parts.push(`${value}${label}`)
    if (parts.length === 2) break
  }

  return parts.length > 0 ? parts.join(' ') : '곧 열려요'
}

/** 남은 날짜 표시: 하루 이상이면 D-n, 하루 안이면 D-DAY */
export function formatDday(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return 'OPEN'
  const days = Math.floor(ms / DAY)
  return days >= 1 ? `D-${days}` : 'D-DAY'
}
