import { useEffect, useRef } from 'react'

/**
 * 값이 from → to 로 바뀌는 순간 한 번 onTransition을 호출한다.
 * (처음 화면에 들어왔을 때 이미 to인 경우는 해당 없음)
 */
export function useTransition<T>(value: T, from: T, to: T, onTransition: () => void) {
  const previous = useRef(value)
  const callback = useRef(onTransition)

  useEffect(() => {
    callback.current = onTransition
  })

  useEffect(() => {
    if (previous.current === from && value === to) callback.current()
    previous.current = value
  }, [value, from, to])
}
