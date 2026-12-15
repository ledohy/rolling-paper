export type ServiceErrorCode = 'unauthenticated' | 'forbidden' | 'invalid' | 'not-found' | 'closed'

/** 처리 규칙 위반을 화면에 안내하기 위한 에러. message는 그대로 사용자에게 보여줄 수 있다. */
export class ServiceError extends Error {
  readonly code: ServiceErrorCode

  constructor(code: ServiceErrorCode, message: string) {
    super(message)
    this.name = 'ServiceError'
    this.code = code
  }
}
