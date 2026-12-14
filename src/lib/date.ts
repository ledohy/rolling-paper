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

const pad = (n: number) => String(n).padStart(2, '0')

/** Date → <input type="datetime-local">의 값 (현지 시각, 예: 2026-12-25T19:00) */
export function toLocalInputValue(date: Date | null): string {
  if (!date) return ''
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`
}

/** <input type="datetime-local">의 값 → Date (비었거나 잘못되면 null) */
export function fromLocalInputValue(value: string): Date | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}
