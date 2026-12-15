import { stableRandom } from '@/features/layout/layoutStrategies'

const COLORS = ['#e8735a', '#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#c77dff']
const PIECES = Array.from({ length: 40 }, (_, i) => {
  const r = (k: string) => stableRandom(`${i}:${k}`)
  return {
    left: `${Math.round(r('x') * 100)}%`,
    delay: `${(r('d') * 0.8).toFixed(2)}s`,
    duration: `${(2 + r('t') * 1.5).toFixed(2)}s`,
    color: COLORS[i % COLORS.length],
    rotate: `${Math.round(r('r') * 360)}deg`,
  }
})

/** 공개되는 순간 잠깐 쏟아지는 꽃가루 (움직임 줄이기 설정이면 표시 안 함, CSS) */
export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {PIECES.map((p, i) => (
        <span
          key={i}
          style={{
            left: p.left,
            background: p.color,
            animationDelay: p.delay,
            animationDuration: p.duration,
            transform: `rotate(${p.rotate})`,
          }}
        />
      ))}
    </div>
  )
}
