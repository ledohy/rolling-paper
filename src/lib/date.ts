const formatter = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'short',
  hour: 'numeric',
  minute: '2-digit',
})

/** 예) 2026년 12월 25일 (금) 오후 6:00 */
export function formatDateTime(date: Date | null): string {
  if (!date) return '시각 미정'
  return formatter.format(date)
}
