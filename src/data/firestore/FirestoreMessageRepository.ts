import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Firestore,
} from 'firebase/firestore'
import type { Message } from '@/domain/message'
import type {
  MessagePatch,
  MessageRepository,
  NewMessage,
  Unsubscribe,
} from '@/data/MessageRepository'
import { messageConverter } from './converters'

export class FirestoreMessageRepository implements MessageRepository {
  private readonly db: Firestore

  constructor(db: Firestore) {
    this.db = db
  }

  private messages(boardId: string) {
    return collection(this.db, 'boards', boardId, 'messages')
  }

  async list(boardId: string): Promise<Message[]> {
    const snap = await getDocs(
      query(this.messages(boardId).withConverter(messageConverter), orderBy('createdAt')),
    )
    return snap.docs.map((d) => d.data())
  }

  subscribe(
    boardId: string,
    onChange: (messages: Message[]) => void,
    onError: (error: Error) => void,
  ): Unsubscribe {
    return onSnapshot(
      query(this.messages(boardId).withConverter(messageConverter), orderBy('createdAt')),
      (snap) => onChange(snap.docs.map((d) => d.data())),
      onError,
    )
  }

  async getMine(boardId: string, authorId: string): Promise<Message | null> {
    const snap = await getDoc(doc(this.messages(boardId), authorId).withConverter(messageConverter))
    return snap.exists() ? snap.data() : null
  }

  async add(boardId: string, input: NewMessage): Promise<string> {
    // 문서 id = 작성자 uid → 같은 사람이 두 번 쓰면 같은 문서를 가리킨다
    await setDoc(doc(this.messages(boardId), input.authorId), {
      ...input,
      createdAt: serverTimestamp(),
    })
    return input.authorId
  }

  async update(boardId: string, messageId: string, patch: MessagePatch): Promise<void> {
    await updateDoc(doc(this.messages(boardId), messageId), {
      ...patch,
      updatedAt: serverTimestamp(),
    })
  }

  async remove(boardId: string, messageId: string): Promise<void> {
    await deleteDoc(doc(this.messages(boardId), messageId))
  }
}
