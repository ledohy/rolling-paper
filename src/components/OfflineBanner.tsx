import { useOnline } from '@/lib/useOnline'

export function OfflineBanner() {
  const online = useOnline()
  if (online) return null
  return (
    <div className="offline" role="status">
      인터넷 연결이 끊겼어요. 연결되면 자동으로 다시 반영돼요.
    </div>
  )
}
