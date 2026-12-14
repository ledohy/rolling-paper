import { useEffect, useState } from 'react'
import { clock } from './clock'

/** 1초마다 바뀌는 현재 시각. 컴포넌트가 사라지면 구독을 해제한다. */
export function useNow(): Date {
  const [now, setNow] = useState(() => clock.now())
  useEffect(() => clock.subscribe(setNow), [])
  return now
}
