# 화면을 거치지 않은 요청으로 권한 확인하기 (검증 V4·V5)

화면에서 수정 버튼을 숨겨도, 사용자는 브라우저 콘솔에서 Firestore에 직접 요청할 수 있다.
보안 규칙이 이런 요청을 거절하는지 확인한다.

1. `npm run dev`로 로컬 실행 (개발 모드에서만 도구가 설치된다)
2. 계정 B로 로그인하고, A가 메시지를 남긴 **공개 전** 롤링페이퍼를 연다
3. 개발자도구 Console에서:

```js
await rp.readAll('보드id') // ⛔ 거절됨 (permission-denied)
await rp.read('보드id', 'A의uid') // ⛔ 거절됨
await rp.edit('보드id', 'A의uid', '해킹') // ⛔ 거절됨
await rp.read('보드id', 'B의uid') // ✅ 허용됨 (내 메시지)
```

- 보드 id: 주소 `/b/보드id`
- A의 uid: Firebase 콘솔 → Authentication → 사용자 목록

같은 명령을 **초안(v0.1-draft, 테스트 모드 규칙)**에서는 `readAll`, `edit`가 모두 허용된다 (변경 전 근거).
