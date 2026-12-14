import { db } from '@/lib/firebase'
import type { BoardRepository } from './BoardRepository'
import type { MessageRepository } from './MessageRepository'
import { FirestoreBoardRepository } from './firestore/FirestoreBoardRepository'
import { FirestoreMessageRepository } from './firestore/FirestoreMessageRepository'

/** 앱에서 사용할 저장소 구현체를 한곳에서 정한다 */
export const boardRepository: BoardRepository = new FirestoreBoardRepository(db)
export const messageRepository: MessageRepository = new FirestoreMessageRepository(db)
