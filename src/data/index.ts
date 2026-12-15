import { getFirestore } from 'firebase/firestore'
import { getFirebase } from '@/lib/firebase'
import type { BoardRepository } from './BoardRepository'
import type { MessageRepository } from './MessageRepository'
import { FirestoreBoardRepository } from './firestore/FirestoreBoardRepository'
import { FirestoreMessageRepository } from './firestore/FirestoreMessageRepository'
import { RetryingMessageRepository } from './decorators/RetryingMessageRepository'
import { LoggingMessageRepository } from './decorators/LoggingMessageRepository'

const db = getFirestore(getFirebase().app)

if (import.meta.env.DEV) {
  void import('./devAttackTools').then((m) => m.installDevAttackTools(db))
}

/** 앱에서 사용할 저장소 구현체를 한곳에서 정한다 */
export const boardRepository: BoardRepository = new FirestoreBoardRepository(db)
// Firestore 구현을 재시도 → 로그 순으로 감싼다. 화면·서비스는 감싸졌는지 알 필요가 없다.
const firestoreMessages = new FirestoreMessageRepository(db)
const retrying = new RetryingMessageRepository(firestoreMessages)
export const messageRepository: MessageRepository = import.meta.env.DEV
  ? new LoggingMessageRepository(retrying)
  : retrying
