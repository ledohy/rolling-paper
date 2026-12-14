import { MESSAGE_COLORS } from '@/domain/message'

type Props = {
  value: string
  onChange: (color: string) => void
}

export function ColorPicker({ value, onChange }: Props) {
  return (
    <div className="color-picker" role="radiogroup" aria-label="카드 색상">
      {MESSAGE_COLORS.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={c === value}
          className={c === value ? 'color selected' : 'color'}
          style={{ background: c }}
          onClick={() => onChange(c)}
          aria-label={`색상 ${c}`}
        />
      ))}
    </div>
  )
}
