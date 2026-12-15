# 로그인과 데이터 접근 권한

인증(Firebase Authentication)은 **누구인지**를, 보안 규칙(`firestore.rules`)은 **무엇을 할 수 있는지**를 정한다.
화면에서 버튼을 숨기는 것은 편의일 뿐이고, 허용되지 않은 요청은 데이터 저장 단계에서 거절된다.

## 등장인물

| 이름     | 설명                                        |
| -------- | ------------------------------------------- |
| 주최자   | 롤링페이퍼를 만든 사람 (`ownerId`)          |
| 작성자   | 해당 메시지를 쓴 사람 (`authorId`, 문서 id) |
| 참여자   | 로그인했지만 위 둘이 아닌 사람              |
| 비로그인 | 링크만 받은 사람                            |

## 권한 표

### 롤링페이퍼 (`boards/{id}`)

| 동작                                      | 비로그인 | 참여자                                         | 주최자                  |
| ----------------------------------------- | -------- | ---------------------------------------------- | ----------------------- |
| 읽기 (제목·받는 사람·공개 시각·메시지 수) | ✅       | ✅                                             | ✅                      |
| 만들기                                    | ❌       | ✅ 본인을 주최자로만                           | –                       |
| 수정 (공개 전)                            | ❌       | ❌                                             | ✅ 공개 시각은 미래로만 |
| 수정 (공개 후)                            | ❌       | ❌                                             | 보관 상태·카드 배치만   |
| 메시지 수 ±1                              | ❌       | 내 메시지 작성·삭제와 **같은 일괄 쓰기**에서만 | 〃                      |
| 삭제                                      | ❌       | ❌                                             | ❌ (보관으로 대체)      |

### 메시지 (`boards/{id}/messages/{uid}`)

| 동작                     | 비로그인 | 참여자                  | 작성자 | 주최자 |
| ------------------------ | -------- | ----------------------- | ------ | ------ |
| 읽기 (공개 전)           | ❌       | ❌                      | ✅     | ✅     |
| 읽기 (공개 후)           | ✅       | ✅                      | ✅     | ✅     |
| 쓰기 (공개 전, 보관 전)  | ❌       | ✅ id = 내 uid, 1~500자 | –      | ✅     |
| 수정·삭제 (공개 전)      | ❌       | ❌                      | ✅     | ❌     |
| 쓰기·수정·삭제 (공개 후) | ❌       | ❌                      | ❌     | ❌     |

## 핵심 규칙

```js
// 공개 여부는 서버 시각으로 판단 → 기기 시계를 바꿔도 소용없다
function revealed(board) {
  return request.time >= board.revealAt;
}

match /boards/{boardId}/messages/{messageId} {
  // 공개 후: 누구나 / 공개 전: 작성자 본인과 주최자만
  allow read: if revealed(get(boardPath(boardId)).data)
    || (signedIn()
      && (messageId == uid()                         // 아직 안 쓴 내 칸 확인
        || resource.data.authorId == uid()           // where(authorId == 나) 목록
        || get(boardPath(boardId)).data.ownerId == uid()));

  // 한 사람 한 메시지, 공개 전·보관 전에만, 메시지 수 +1과 함께
  allow create: if signedIn()
    && messageId == uid()
    && validMessage(request.resource.data)
    && request.resource.data.authorId == uid()
    && !revealed(get(boardPath(boardId)).data)
    && get(boardPath(boardId)).data.status == 'active'
    && get(boardPath(boardId)).data.messageCount < 100
    && getAfter(boardPath(boardId)).data.messageCount
       == get(boardPath(boardId)).data.messageCount + 1;
}
```

전체 규칙: [`firestore.rules`](../firestore.rules)

## 앱이 규칙에 맞춰 요청하는 방식

보안 규칙은 **필터가 아니다.** "전체 목록"을 요청하면 그중 하나라도 읽을 수 없는 문서가 있으면 요청 전체가 거절된다.
그래서 앱(`BoardService.watchMessages`)이 상태(State)별로 요청 범위를 먼저 정한다.

| 상태    | 주최자 | 로그인 참여자               | 비로그인   |
| ------- | ------ | --------------------------- | ---------- |
| 공개 전 | 전체   | `where(authorId == 내 uid)` | 요청 안 함 |
| 공개 후 | 전체   | 전체                        | 전체       |

## 검증

`npm run test:rules` (Firestore 에뮬레이터, CI의 `security-rules` 잡)
→ [`tests/rules/firestore.rules.test.ts`](../tests/rules/firestore.rules.test.ts)

| 구분         | 시나리오                                                                                                         | 기대 |
| ------------ | ---------------------------------------------------------------------------------------------------------------- | ---- |
| 보드         | 비로그인 생성 / 남을 주최자로 생성 / 과거 공개 시각 / 41자 제목 / 메시지 수 부풀리기                             | 거절 |
| 보드         | 다른 사용자 수정 / 삭제 / 공개 후 제목 수정                                                                      | 거절 |
| 보드         | 주최자 공개 전 수정 / 공개 후 보관·배치 변경                                                                     | 허용 |
| 공개 전 읽기 | 비로그인·다른 참여자가 남의 메시지 읽기 / 전체 목록 요청                                                         | 거절 |
| 공개 전 읽기 | 작성자 본인·주최자 읽기 / 내 메시지만 요청 / 아직 없는 내 칸 확인                                                | 허용 |
| 공개 전 쓰기 | 메시지 + 메시지 수 +1 일괄 쓰기                                                                                  | 허용 |
| 공개 전 쓰기 | id≠uid / 카운트 누락 / 남의 authorId / 501자 / 남의 메시지 수정·삭제 / 작성자 변경 / 보관된 보드 / 100개 찬 보드 | 거절 |
| 공개 후      | 비로그인 전체 읽기                                                                                               | 허용 |
| 공개 후      | 새로 쓰기 / 수정                                                                                                 | 거절 |
