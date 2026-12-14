import { db } from '@/lib/firebase'
import type { BoardRepository } from './BoardRepository'
import { FirestoreBoardRepository } from './firestore/FirestoreBoardRepository'

/** 앱에서 사용할 저장소 구현체를 한곳에서 정한다 */
export const boardRepository: BoardRepository = new FirestoreBoardRepository(db)
