import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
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

  async add(boardId: string, input: NewMessage): Promise<string> {
    const ref = await addDoc(this.messages(boardId), {
      ...input,
      createdAt: serverTimestamp(),
    })
    return ref.id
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
