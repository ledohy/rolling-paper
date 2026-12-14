import { chain } from './Validator'
import { BannedWords, MaxLength, MaxLineBreaks, NotBlank } from './textValidators'
import { InFuture, RequiredDate, WithinDays } from './dateValidators'

/** 서비스에서 쓰는 검사 줄 (보안 규칙의 길이 제한과 같은 값을 쓴다) */
const BANNED = ['시발', '씨발', '병신', '개새끼', 'fuck']

export const messageContentRules = () =>
  chain(
    new NotBlank('메시지를 입력해주세요.'),
    new MaxLength(500, '메시지'),
    new MaxLineBreaks(20),
    new BannedWords(BANNED),
  )

export const boardTitleRules = () =>
  chain(new NotBlank('제목을 입력해주세요.'), new MaxLength(40, '제목'), new BannedWords(BANNED))

export const recipientRules = () =>
  chain(new NotBlank('받는 사람 이름을 입력해주세요.'), new MaxLength(20, '받는 사람 이름'))

export const revealRules = () => chain(new RequiredDate(), new InFuture(), new WithinDays(365))
