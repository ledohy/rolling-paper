# 디자인 패턴 적용 (11종)

초안(`v0.1-draft`)은 `App.tsx` 한 파일에 화면·검사·계산·Firestore 요청이 모두 있었다.
문제를 Issue로 기록하고, 고치는 과정에서 아래 패턴을 적용했다. 모든 패턴에 단위 테스트가 있다.

## 적용 목록

| #   | 패턴                    | 적용 기능                      | 위치                                                                             | 적용 커밋        | 테스트                                     |
| --- | ----------------------- | ------------------------------ | -------------------------------------------------------------------------------- | ---------------- | ------------------------------------------ |
| 1   | Singleton               | Firebase 앱·인증 인스턴스      | `src/lib/firebase.ts` `getFirebase()`                                            | 7f269f4          | –                                          |
| 2   | Adapter                 | Firestore 문서 ↔ 도메인 모델   | `src/data/firestore/converters.ts`                                               | d2ee225          | `converters.test.ts`                       |
| 3   | Repository              | 보드·메시지 저장소             | `src/data/BoardRepository.ts`, `MessageRepository.ts`, `firestore/*`, `memory/*` | 74ad096, bd5aa3b | `InMemoryRepositories.test.ts`             |
| 4   | Facade                  | 처리 규칙 창구                 | `src/services/BoardService.ts`                                                   | 9b339c3, b27528b | `BoardService.test.ts`                     |
| 5   | State                   | 공개 전·공개·보관·시각 미정    | `src/domain/boardState.ts`                                                       | b1444be, c9b1861 | `boardState.test.ts`                       |
| 6   | Observer                | 공개 시각 자동 전환·카운트다운 | `src/lib/clock.ts`, `useNow.ts`                                                  | 53a42c7          | `clock.test.ts`                            |
| 7   | Chain of Responsibility | 입력 검사                      | `src/domain/validation/*`                                                        | 9edf8f2, 35e6480 | `validation.test.ts`                       |
| 8   | Builder                 | 만들기 3단계 마법사            | `src/domain/BoardDraftBuilder.ts`                                                | e832855, 11d3054 | `BoardDraftBuilder.test.ts`                |
| 9   | Strategy                | 카드 배치 (바둑판·벽돌·종이)   | `src/features/layout/layoutStrategies.ts`                                        | b9f1552, ce45642 | `layoutStrategies.test.ts`                 |
| 10  | Command                 | 꾸미기 되돌리기·다시 하기      | `src/features/editor/commands.ts`                                                | d2882d2, e0bbf35 | `commands.test.ts`, `MessageForm.test.tsx` |
| 11  | Decorator               | 저장 재시도·로그               | `src/data/decorators/*`                                                          | eecdff9          | `decorators.test.ts`                       |

---

## 1. Singleton — Firebase 인스턴스

- **문제**: 초안은 `firebase.ts`가 import될 때마다 `initializeApp`을 호출했다. 개발 중 HMR로 모듈이 다시 실행되면 `[DEFAULT] app already exists` 오류가 났고, 설정 값이 비어 있어도 조용히 초기화돼 로그인 시점에야 원인을 알 수 없는 오류가 났다.
- **선택 이유**: 앱 전체가 같은 인증 상태를 공유해야 하므로 인스턴스는 반드시 하나여야 한다.
- **구조**: `getFirebase()`가 모듈 변수 `instance`를 확인해 없을 때만 만든다. 이미 만들어진 앱이 있으면(`getApps()[0]`) 재사용. 필수 환경 변수가 없으면 어떤 키가 빠졌는지 알려주는 에러.
- **한계**: 테스트에서 다른 설정으로 바꿔 끼우기 어렵다. 그래서 처리 규칙 테스트는 Firebase 대신 InMemory 저장소를 쓴다(→ Repository).

## 2. Adapter — Firestore 문서 ↔ 도메인 모델

- **문제**: Firestore는 `Timestamp`를, 화면과 규칙 코드는 `Date`를 쓴다. 초안은 공개 시각을 문자열로 저장해서 `"내일 저녁"` 같은 값이 들어갔고, 필드가 빠진 예전 문서를 읽으면 화면이 깨졌다.
- **참여 요소**: Target = 도메인 `Board`/`Message` 타입 / Adaptee = Firestore `DocumentData` / Adapter = `boardConverter`·`messageConverter` (`FirestoreDataConverter` 구현).
- **전후**: 각 화면에서 `snap.data() as Board`로 형 변환 → 저장소가 `.withConverter()`로 읽어 항상 올바른 도메인 객체를 돌려줌. 해석 불가한 날짜는 `null`, 빠진 필드는 기본값.
- **검증**: Timestamp·문자열·잘못된 값 변환, 빠진 필드 기본값 (`converters.test.ts`).

## 3. Repository — 저장소

```mermaid
classDiagram
  class MessageRepository {
    <<interface>>
    list() getMine() subscribe()
    add() update() remove()
  }
  MessageRepository <|.. FirestoreMessageRepository
  MessageRepository <|.. InMemoryMessageRepository
  MessageRepository <|.. MessageRepositoryDecorator
  BoardService --> MessageRepository
```

- **문제**: 초안 화면에 `addDoc`, `getDocs`, `query`, 컬렉션 경로 문자열이 흩어져 있었다. 경로·필드가 바뀌면 화면 여러 곳을 고쳐야 했고, 규칙을 테스트하려면 실제 DB가 필요했다.
- **선택 이유 / 다른 방법과 차이**: 단순히 함수 파일로 빼는 것과 달리 **인터페이스**를 두어, 같은 규칙 코드를 Firestore 구현과 메모리 구현 양쪽에 연결할 수 있다.
- **전후**: `BoardPage`의 Firestore import 9개 → 0개. `BoardService` 테스트가 DB 없이 수 ms에 돈다.
- **한계**: Firestore 고유 기능(일괄 쓰기, 실시간 구독)을 인터페이스에 드러내야 해서 메서드가 늘었다.

## 4. Facade — BoardService

- **문제**: 화면이 "로그인 확인 → 입력 검사 → 공개 여부 확인 → 이미 썼는지 확인 → 저장"을 직접 조율했다.
- **구조**: 화면은 `boardService.writeMessage(user, board, input)` 하나만 호출. 내부에서 State·Validator 체인·Repository를 순서대로 사용하고, 규칙 위반은 `ServiceError(code, 안내 문구)`로 던진다.
- **검증**: 로그인·길이·공개 후·한 사람 한 메시지·작성자 권한 등 (`BoardService.test.ts`). 현재 시각을 주입받아 공개 전/후를 자유롭게 재현.

## 5. State — 롤링페이퍼 상태

```mermaid
stateDiagram-v2
  [*] --> Sealed: 생성
  Sealed --> Revealed: 공개 시각 도달
  Sealed --> Archived: 주최자 보관
  Revealed --> Archived: 주최자 보관
  Archived --> Sealed: 보관 해제(공개 전)
  Archived --> Revealed: 보관 해제(공개 후)
  [*] --> Unscheduled: 공개 시각 해석 불가(예전 데이터)
```

- **문제**: "공개됐나?"를 서비스·화면 여러 곳에서 각자 계산했다. 그 결과 공개 후에도 작성 폼이 보이는 화면이 생겼다(#11). 보관·시각 미정 상태가 추가되면서 if 조합이 늘었다.
- **참여 요소**: State 인터페이스 `BoardState` (`canWrite`, `canChangeMessage`, `readableScope`, `closedReason`) / ConcreteState `SealedState`·`RevealedState`·`ArchivedState`·`UnscheduledState` / Context 역할 `boardStateOf(board, now)`.
- **다른 방법과 차이**: `status` 문자열 + switch 문도 가능하지만, 상태가 늘 때마다 모든 switch를 찾아 고쳐야 한다. State는 상태 클래스 하나만 추가.
- **특이점**: `ArchivedState`는 내부 상태를 감싸 읽기 범위를 위임한다 (보관돼도 공개 후라면 누구나 읽기).
- **검증**: 상태별 쓰기·읽기 범위 (`boardState.test.ts`).

## 6. Observer — 시계 구독

- **문제**: 초안은 화면을 그린 순간의 `Date.now()`로만 계산해 카운트다운이 멈춰 있었고, 공개 시각이 지나도 새로고침해야 열렸다(#4).
- **참여 요소**: Subject = `Clock` (`subscribe`/구독 해제, 1초마다 `notify`) / Observer = `useNow` 훅을 쓰는 화면(롤링페이퍼, 내 목록).
- **전후**: 시각이 바뀔 때마다 상태가 다시 계산되어 공개 순간 `sealed → revealed`가 되고, 메시지 구독 범위가 "내 것"에서 "전체"로 자동 전환되며 축하 효과가 뜬다.
- **선택 이유**: 컴포넌트마다 `setInterval`을 만들면 타이머가 여러 개 돌고 해제를 잊기 쉽다. 하나의 시계를 공유하고 구독자가 없으면 타이머를 멈춘다.
- **검증**: 가짜 타이머로 알림 횟수·구독 해제·타이머 정지 (`clock.test.ts`).

## 7. Chain of Responsibility — 입력 검사

- **문제**: 서비스 메서드마다 `if (빈 값) … if (길이) …`가 반복됐다. 줄바꿈 제한·금칙어 같은 규칙을 추가하려면 여러 메서드를 고쳐야 했다.
- **참여 요소**: Handler = `Validator<T>` (`setNext`, `validate`, 추상 `check`) / ConcreteHandler = `NotBlank`, `MaxLength`, `MaxLineBreaks`, `BannedWords`, `RequiredDate`, `InFuture`, `WithinDays` / 조립 = `rules.ts`.
- **전후**: `messageContentRules().validate(text)` 한 줄. 앞 검사기가 실패하면 뒤는 실행하지 않고 첫 문제만 안내.
- **검증**: 실행 순서(앞 실패 시 뒤 미실행), 규칙별 결과 (`validation.test.ts`).
- **한계**: 모든 문제를 한꺼번에 보여주지는 않는다(첫 문제만). 입력이 짧아 충분하다고 판단.

## 8. Builder — 만들기 마법사

- **문제**: 한 화면에 모든 입력과 검사가 있어, 무엇이 잘못됐는지 한꺼번에 나왔고 공개 시각 입력이 번거로웠다.
- **구조**: `BoardDraftBuilder`의 `withRecipient` / `withTitle` / `withRevealPreset` / `withLayout`으로 단계별로 값을 채우고, `problemAt(step)`으로 그 단계만 검사, `build()`로 완성. 제목이 비면 "○○에게 보내는 롤링페이퍼"로 자동 생성.
- **검증**: 단계별 검사, 프리셋(내일·3일 뒤·1주 뒤 저녁 7시), 미완성 시 build 실패 (`BoardDraftBuilder.test.ts`).

## 9. Strategy — 카드 배치

- **문제**: 3열 그리드가 CSS에 고정(#12). 휴대폰에서도 3열이라 카드가 좁았고, 배치를 바꾸려면 화면 코드를 고쳐야 했다.
- **참여 요소**: Strategy = `LayoutStrategy` (`containerClass`, `cardStyle(message)`) / ConcreteStrategy = `GridLayout`, `MasonryLayout`, `ScatterLayout` / Context = `BoardPage`(`layoutOf(board.layout)`만 호출).
- **특이점**: 종이 배치의 기울기는 메시지 id 해시(`stableRandom`)로 정해 새로고침해도 같은 모양. 선택 화면(`LayoutPicker`)은 등록된 전략 목록을 그대로 보여주므로 전략을 추가하면 선택지도 자동으로 생긴다.
- **검증**: 해시 범위·결정성, 기울기 범위, 기본값 (`layoutStrategies.test.ts`).

## 10. Command — 꾸미기 되돌리기

- **문제**: 색·글꼴·스티커를 바꾸다 실수하면 원래대로 돌릴 방법이 없었다.
- **참여 요소**: Command = `EditorCommand` (`execute`/`undo`) / ConcreteCommand = `SetColorCommand`, `SetFontCommand`, `SetStickerCommand` (실행 직전 값을 기억) / Invoker = `CommandHistory` (실행·되돌리기·다시 하기 스택) / Client = `MessageForm`.
- **검증**: 역순 되돌리기, 새 동작 시 다시 하기 목록 초기화 (`commands.test.ts`), 화면에서 버튼 활성·미리보기 반영 (`MessageForm.test.tsx`).

## 11. Decorator — 재시도·로그

- **문제**: 와이파이가 잠깐 끊기면 저장이 바로 실패했다. 재시도 로직을 Firestore 구현에 넣으면 데이터 접근과 무관한 코드가 섞인다.
- **참여 요소**: Component = `MessageRepository` / ConcreteComponent = `FirestoreMessageRepository` / Decorator = `MessageRepositoryDecorator` / ConcreteDecorator = `RetryingMessageRepository`(일시적 오류만 최대 3회, 400→800ms), `LoggingMessageRepository`(결과·소요 시간, 개발 모드).
- **조립**: `data/index.ts`에서 `Logging(Retrying(Firestore))`. 서비스·화면은 감싸졌는지 모른다.
- **검증**: 재시도 후 성공, 권한 거절은 즉시 실패, 횟수 초과, 로그, 위임 (`decorators.test.ts`).
- **한계**: 첫 요청이 서버에 반영됐는데 응답만 끊긴 경우 재시도는 보안 규칙에 거절된다(이미 존재). 이때는 실시간 구독으로 실제 저장 여부가 화면에 반영된다.
