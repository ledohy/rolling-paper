import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  type Firestore,
} from 'firebase/firestore'
import type { Board } from '@/domain/board'
import type { BoardPatch, BoardRepository, NewBoard } from '@/data/BoardRepository'
import { boardConverter } from './converters'

export class FirestoreBoardRepository implements BoardRepository {
  private readonly db: Firestore

  constructor(db: Firestore) {
    this.db = db
  }

  private boards() {
    return collection(this.db, 'boards').withConverter(boardConverter)
  }

  async create(input: NewBoard): Promise<string> {
    const ref = await addDoc(collection(this.db, 'boards'), {
      ownerId: input.ownerId,
      title: input.title,
      recipientName: input.recipientName,
      revealAt: Timestamp.fromDate(input.revealAt),
      messageCount: 0,
      status: 'active',
      layout: input.layout ?? 'grid',
      createdAt: serverTimestamp(),
    })
    return ref.id
  }

  async get(boardId: string): Promise<Board | null> {
    const snap = await getDoc(doc(this.boards(), boardId))
    return snap.exists() ? snap.data() : null
  }

  subscribe(
    boardId: string,
    onChange: (board: Board | null) => void,
    onError: (error: Error) => void,
  ) {
    return onSnapshot(
      doc(this.boards(), boardId),
      (snap) => onChange(snap.exists() ? snap.data() : null),
      onError,
    )
  }

  async listByOwner(ownerId: string): Promise<Board[]> {
    const snap = await getDocs(query(this.boards(), where('ownerId', '==', ownerId)))
    return snap.docs.map((d) => d.data())
  }

  async update(boardId: string, patch: BoardPatch): Promise<void> {
    const { revealAt, ...rest } = patch
    await updateDoc(doc(this.db, 'boards', boardId), {
      ...rest,
      ...(revealAt ? { revealAt: Timestamp.fromDate(revealAt) } : {}),
    })
  }

  async revealNow(boardId: string): Promise<void> {
    // 기기 시계가 아니라 서버 시각으로 정해야 보안 규칙(request.time)과 어긋나지 않는다
    await updateDoc(doc(this.db, 'boards', boardId), { revealAt: serverTimestamp() })
  }
}
