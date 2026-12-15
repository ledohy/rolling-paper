import { LAYOUT_KINDS, type LayoutKind } from '@/domain/board'
import { LAYOUTS } from '@/features/layout/layoutStrategies'

type Props = {
  value: LayoutKind
  onChange: (layout: LayoutKind) => void
}

export function LayoutPicker({ value, onChange }: Props) {
  return (
    <div className="layout-picker" role="radiogroup" aria-label="카드 배치">
      {LAYOUT_KINDS.map((kind) => (
        <button
          key={kind}
          type="button"
          role="radio"
          aria-checked={kind === value}
          className={kind === value ? 'layout-option selected' : 'layout-option'}
          onClick={() => onChange(kind)}
        >
          <strong>{LAYOUTS[kind].label}</strong>
          <small>{LAYOUTS[kind].description}</small>
        </button>
      ))}
    </div>
  )
}
