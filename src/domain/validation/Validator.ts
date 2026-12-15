/**
 * Chain of Responsibility: 검사기들을 줄 세워 두고 앞에서부터 차례로 검사한다.
 * 어떤 검사기가 문제를 찾으면 그 이유를 돌려주고 멈추며, 통과하면 다음 검사기로 넘긴다.
 * 새 규칙은 검사기 하나를 만들어 줄에 끼우면 되고, 기존 검사 코드는 건드리지 않는다.
 */
export abstract class Validator<T> {
  private next: Validator<T> | null = null

  /** 다음 검사기를 연결하고, 이어서 연결할 수 있게 그 검사기를 돌려준다 */
  setNext(next: Validator<T>): Validator<T> {
    this.next = next
    return next
  }

  /** 문제가 없으면 null, 있으면 사용자에게 보여줄 이유 */
  validate(input: T): string | null {
    const problem = this.check(input)
    if (problem !== null) return problem
    return this.next ? this.next.validate(input) : null
  }

  protected abstract check(input: T): string | null
}

/** 검사기들을 순서대로 연결해 첫 번째 검사기를 돌려준다 */
export function chain<T>(first: Validator<T>, ...rest: Validator<T>[]): Validator<T> {
  rest.reduce<Validator<T>>((prev, cur) => prev.setNext(cur), first)
  return first
}
