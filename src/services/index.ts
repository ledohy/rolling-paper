import { boardRepository, messageRepository } from '@/data'
import { clock } from '@/lib/clock'
import { BoardService } from './BoardService'

export const boardService = new BoardService(boardRepository, messageRepository, () => clock.now())
export { ServiceError } from './ServiceError'
