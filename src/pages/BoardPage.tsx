import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useAuth } from '@/features/auth/useAuth'
import type { Board } from '@/domain/board'
import type { Message } from '@/domain/message'
import { boardService } from '@/services'
import { toErrorMessage } from '@/lib/errorMessage'
import { useToast } from '@/features/toast/useToast'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { useNow } from '@/lib/useNow'
import { usePageTitle } from '@/lib/usePageTitle'
import { boardStateOf } from '@/domain/boardState'
import { layoutOf } from '@/features/layout/layoutStrategies'
import { LayoutPicker } from '@/components/board/LayoutPicker'
import { Confetti } from '@/components/board/Confetti'
import { useTransition } from '@/lib/useTransition'
import { BoardInfoForm, type BoardInfoInput } from '@/components/board/BoardInfoForm'
import { MAX_MESSAGES, type LayoutKind } from '@/domain/board'
import { BoardHeader } from '@/components/board/BoardHeader'
import { SealedBanner } from '@/components/board/SealedBanner'
import { MessageCard } from '@/components/board/MessageCard'
import { MessageForm, type MessageInput } from '@/components/board/MessageForm'

export function BoardPage() {
  const { boardId } = useParams()
  const { user } = useAuth()
  const [board, setBoard] = useState<Board | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  // 어떤 구독 조건(보드·사용자·공개 여부)으로 받아온 목록인지 기록해 로딩 여부를 계산한다
  const [loadedFor, setLoadedFor] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Message | null>(null)
  const toast = useToast()

  useEffect(() => {
    if (!boardId) return
    return boardService.watchBoard(
      boardId,
      (found) => {
        setBoard(found)
        setNotFound(found === null)
      },
      (e) => setError(toErrorMessage(e)),
    )
  }, [boardId])

  // 시계를 구독해 공개 시각이 지나는 순간 상태가 바뀌고, 메시지 구독 범위도 다시 정해진다
  const now = useNow()
  usePageTitle(board ? `${board.recipientName}에게 · ${board.title}` : undefined)
  const state = board ? boardStateOf(board, now) : null
  const isRevealed = state?.kind === 'revealed'

  // 화면을 보고 있는 동안 공개 시각이 되면 축하 효과
  const [celebrating, setCelebrating] = useState(false)
  useTransition(state?.kind, 'sealed', 'revealed', () => {
    setCelebrating(true)
    toast.show(`${board?.recipientName}님의 롤링페이퍼가 열렸어요! 🎉`, 'success')
    setTimeout(() => setCelebrating(false), 4000)
  })

  const subscriptionKey = `${board?.id}:${user?.uid ?? '-'}:${isRevealed}`
  const messagesLoaded = loadedFor === subscriptionKey

  // 읽을 수 있는 범위의 메시지만 실시간 구독 (공개 전 참여자는 내 메시지만)
  useEffect(() => {
    if (!board) return
    return boardService.watchMessages(
      board,
      user,
      (list) => {
        setMessages(list)
        setLoadedFor(subscriptionKey)
      },
      (e) => setError(toErrorMessage(e)),
    )
    // board 객체는 메시지 수가 바뀔 때마다 새로 오므로 범위를 바꾸는 값만 의존한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board?.id, board?.ownerId, user, isRevealed])

  /** 실패하면 안내 문구를 보여주고 false, 성공하면 true */
  const run = async (action: () => Promise<unknown>) => {
    try {
      setError(null)
      await action()
      return true
    } catch (e) {
      setError(toErrorMessage(e))
      return false
    }
  }

  const saveMessage = async (m: Message, content: string) => {
    if (!board) return false
    const ok = await run(() => boardService.editMessage(user, board, m, { content }))
    if (ok) toast.show('메시지를 고쳤어요.', 'success')
    return ok
  }

  const confirmDelete = async () => {
    const target = deleting
    setDeleting(null)
    if (!board || !target) return
    const ok = await run(() => boardService.deleteMessage(user, board, target))
    if (ok) toast.show('메시지를 지웠어요.')
  }

  const layout = layoutOf(board?.layout)
  const revealTime = board?.revealAt?.getTime() ?? Number.POSITIVE_INFINITY

  const [confirmArchive, setConfirmArchive] = useState(false)
  const [confirmReveal, setConfirmReveal] = useState(false)

  const revealNow = async () => {
    setConfirmReveal(false)
    if (!board) return
    await run(() => boardService.revealNow(user, board))
  }

  const toggleArchive = async () => {
    setConfirmArchive(false)
    if (!board) return
    const archiving = board.status !== 'archived'
    const ok = await run(() => boardService.setArchived(user, board, archiving))
    if (ok) toast.show(archiving ? '보관했어요.' : '보관을 해제했어요.')
  }

  const saveInfo = async (input: BoardInfoInput) => {
    if (!board) return false
    const ok = await run(() => boardService.updateBoardInfo(user, board, input))
    if (ok) toast.show('롤링페이퍼 정보를 저장했어요.', 'success')
    return ok
  }

  const changeLayout = async (next: LayoutKind) => {
    if (!board) return
    await run(() => boardService.changeLayout(user, board, next))
  }

  const writeMessage = async (input: MessageInput) => {
    if (!board) return false
    return run(() => boardService.writeMessage(user, board, input))
  }

  if (notFound)
    return (
      <section className="card center">
        <h2>롤링페이퍼를 찾을 수 없어요</h2>
        <p className="muted">
          링크가 잘못됐거나 없어진 롤링페이퍼예요. 보낸 사람에게 링크를 다시 받아주세요.
        </p>
        <Link className="button" to="/">
          홈으로
        </Link>
      </section>
    )
  if (!board)
    return (
      <section className="card" aria-busy="true">
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-card" />
      </section>
    )

  const hasMine = !!user && messages.some((m) => m.authorId === user.uid)

  return (
    <section className="card">
      {celebrating && <Confetti />}
      {error && <p className="error">{error}</p>}
      <BoardHeader board={board} />

      <span className={`badge badge-${state?.kind}`}>{state?.label}</span>

      {state?.kind === 'sealed' && (
        <SealedBanner messageCount={board.messageCount} remainingMs={revealTime - now.getTime()} />
      )}

      {user?.uid === board.ownerId && (
        <details className="owner-tools">
          <summary>주최자 메뉴</summary>
          {state?.kind === 'sealed' && (
            <>
              <p className="muted">정보 고치기 (공개 전에만)</p>
              <BoardInfoForm key={board.revealAt?.getTime()} board={board} onSave={saveInfo} />
              <button onClick={() => setConfirmReveal(true)}>🎁 지금 바로 열기</button>
            </>
          )}
          <p className="muted">카드 배치</p>
          <LayoutPicker value={board.layout} onChange={changeLayout} />
          <p className="muted">
            보관하면 더 이상 메시지를 받지 않아요. 남겨진 메시지는 그대로 유지돼요.
          </p>
          <button
            onClick={() =>
              board.status === 'archived' ? toggleArchive() : setConfirmArchive(true)
            }
          >
            {board.status === 'archived' ? '보관 해제' : '보관하기'}
          </button>
        </details>
      )}

      {state?.kind === 'revealed' && messages.length > 0 && (
        <div className="keep-actions no-print">
          <span className="muted">{messages.length}명이 마음을 남겼어요</span>
          <button onClick={() => window.print()}>🖨️ 인쇄 · PDF로 간직하기</button>
        </div>
      )}

      {messagesLoaded && messages.length === 0 && (
        <p className="empty">
          {state?.kind === 'revealed'
            ? '아무도 메시지를 남기지 않았어요.'
            : '아직 내가 남긴 메시지가 없어요. 첫 마음을 남겨보세요!'}
        </p>
      )}

      <div className={`messages ${layout.containerClass}`}>
        {messages.map((m, i) => (
          <MessageCard
            key={m.id}
            style={layout.cardStyle(m, i)}
            message={m}
            editable={m.authorId === user?.uid && !!state?.canChangeMessage()}
            onSave={saveMessage}
            onDelete={setDeleting}
          />
        ))}
      </div>

      {!state?.canWrite() ? (
        <p className="center-muted">{state?.closedReason()}</p>
      ) : hasMine ? (
        <p className="center-muted">
          메시지를 남겼어요. 공개 전까지는 내 카드에서 고치거나 지울 수 있어요.
        </p>
      ) : board.messageCount >= MAX_MESSAGES ? (
        <p className="center-muted">메시지가 가득 찼어요 (최대 {MAX_MESSAGES}개).</p>
      ) : user ? (
        <MessageForm onSubmit={writeMessage} />
      ) : (
        <p className="center-muted">
          <Link to="/login" state={{ from: `/b/${board.id}` }}>
            로그인
          </Link>
          하면 메시지를 남길 수 있어요.
        </p>
      )}
      <ConfirmDialog
        open={confirmReveal}
        title="지금 바로 열까요?"
        description={`메시지 ${board.messageCount}개가 모두에게 공개되고, 이후에는 아무도 메시지를 남기거나 고칠 수 없어요.`}
        confirmLabel="지금 열기"
        onConfirm={revealNow}
        onCancel={() => setConfirmReveal(false)}
      />
      <ConfirmDialog
        open={confirmArchive}
        title="롤링페이퍼를 보관할까요?"
        description="보관하면 새 메시지를 받을 수 없어요. 언제든 보관을 해제할 수 있어요."
        confirmLabel="보관하기"
        onConfirm={toggleArchive}
        onCancel={() => setConfirmArchive(false)}
      />
      <ConfirmDialog
        open={deleting !== null}
        title="내 메시지를 지울까요?"
        description="지운 메시지는 되살릴 수 없어요. 공개 전이라면 다시 쓸 수 있어요."
        confirmLabel="지우기"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </section>
  )
}
