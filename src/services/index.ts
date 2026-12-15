import { boardRepository, messageRepository } from '@/data'
import { BoardService } from './BoardService'

export const boardService = new BoardService(boardRepository, messageRepository)
export { ServiceError } from './ServiceError'
