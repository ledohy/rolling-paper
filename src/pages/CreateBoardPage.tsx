import { useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useAuth } from '@/features/auth/useAuth'
import { usePageTitle } from '@/lib/usePageTitle'
import { boardService } from '@/services'
import { toErrorMessage } from '@/lib/errorMessage'
import { clock } from '@/lib/clock'
import { formatDateTime, fromLocalInputValue, toLocalInputValue } from '@/lib/date'
import { BoardDraftBuilder, REVEAL_PRESETS, type DraftStep } from '@/domain/BoardDraftBuilder'
import type { LayoutKind } from '@/domain/board'
import { LayoutPicker } from '@/components/board/LayoutPicker'

const STEP_TITLES: Record<DraftStep, string> = {
  1: '누구에게 보낼까요?',
  2: '언제 열어볼까요?',
  3: '이대로 만들까요?',
}

export function CreateBoardPage() {
  usePageTitle('새 롤링페이퍼')
  const { user } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState<DraftStep>(1)
  const [recipientName, setRecipientName] = useState('')
  const [title, setTitle] = useState('')
  const [revealAt, setRevealAt] = useState<Date | null>(null)
  const [layout, setLayout] = useState<LayoutKind>('grid')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // 입력값이 바뀔 때마다 Builder를 새로 조립해 단계 검사와 최종 값을 얻는다
  const builder = useMemo(
    () =>
      new BoardDraftBuilder(() => clock.now())
        .withRecipient(recipientName)
        .withTitle(title)
        .withRevealAt(revealAt)
        .withLayout(layout),
    [recipientName, title, revealAt, layout],
  )

  if (!user) return <Navigate to="/" replace />

  const goNext = () => {
    const problem = builder.problemAt(step)
    if (problem) {
      setError(problem)
      return
    }
    setError(null)
    setStep((s) => (s < 3 ? ((s + 1) as DraftStep) : s))
  }

  const goBack = () => {
    setError(null)
    setStep((s) => (s > 1 ? ((s - 1) as DraftStep) : s))
  }

  const create = async () => {
    try {
      setSaving(true)
      setError(null)
      const draft = builder.build()
      const id = await boardService.createBoard(user, draft)
      navigate(`/b/${id}`)
    } catch (e) {
      setError(e instanceof Error && !('code' in e) ? e.message : toErrorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="card wizard">
      <p className="wizard-step">{step} / 3</p>
      <h2>{STEP_TITLES[step]}</h2>

      {step === 1 && (
        <>
          <label>
            받는 사람
            <input
              placeholder="예: 동현"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              autoFocus
            />
          </label>
          <label>
            제목 (비워두면 자동으로 만들어요)
            <input
              placeholder={builder.effectiveTitle() || '예: 졸업 축하해!'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
        </>
      )}

      {step === 2 && (
        <>
          <div className="presets">
            {REVEAL_PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() =>
                  setRevealAt(
                    new BoardDraftBuilder(() => clock.now())
                      .withRevealPreset(p.key)
                      .currentRevealAt(),
                  )
                }
              >
                {p.label}
              </button>
            ))}
          </div>
          <label>
            직접 고르기
            <input
              type="datetime-local"
              value={toLocalInputValue(revealAt)}
              onChange={(e) => setRevealAt(fromLocalInputValue(e.target.value))}
            />
          </label>
          {revealAt && <p className="muted">{formatDateTime(revealAt)}에 열려요.</p>}
        </>
      )}

      {step === 3 && (
        <>
          <dl className="summary">
            <dt>받는 사람</dt>
            <dd>{recipientName.trim()}</dd>
            <dt>제목</dt>
            <dd>{builder.effectiveTitle()}</dd>
            <dt>공개 시각</dt>
            <dd>{formatDateTime(revealAt)}</dd>
          </dl>
          <p className="muted">카드 배치 (나중에 바꿀 수 있어요)</p>
          <LayoutPicker value={layout} onChange={setLayout} />
        </>
      )}

      {error && <p className="error">{error}</p>}

      <div className="wizard-actions">
        {step > 1 && (
          <button type="button" onClick={goBack}>
            이전
          </button>
        )}
        {step < 3 ? (
          <button type="button" className="primary" onClick={goNext}>
            다음
          </button>
        ) : (
          <button type="button" className="primary" onClick={create} disabled={saving}>
            {saving ? '만드는 중...' : '만들기'}
          </button>
        )}
      </div>
    </section>
  )
}
