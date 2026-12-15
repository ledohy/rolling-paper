# 개발 과정과 자료 활용 기록

## 진행 방식

일부러 문제가 있는 **초안**을 먼저 만들고, 문제를 Issue로 기록한 뒤 단계별 브랜치·PR로 고쳤다.
보고서의 "적용 전·후 비교"를 실제 커밋 이력으로 남기기 위함이다.

| 단계           | 태그·브랜치                | 내용                                                                | 해결한 Issue       |
| -------------- | -------------------------- | ------------------------------------------------------------------- | ------------------ |
| 0. 세팅        | `main`                     | Vite·TS·린트·Vitest·Actions·Firebase 초기화                         | –                  |
| 1. 의도된 초안 | `v0.1-draft`               | `App.tsx` 한 파일에 모든 기능. 화면에서만 숨김, 테스트 모드 규칙    | (문제 기록 #1~#12) |
| 2. 구조 개선   | `refactor/architecture`    | 라우팅, Context, Adapter·Repository·Facade, 실시간 구독             | #3 #5 #6 #8        |
| 3. 보안 규칙   | `security/firestore-rules` | 규칙 5단계 잠금, 한 사람 한 메시지, 메시지 수, 규칙 테스트          | #1 #2 #9           |
| 4. 패턴 기능   | `feature/design-patterns`  | State·Observer·Chain·Builder·Strategy·Command·Decorator             | #4 #11 #12         |
| 5. 예외·UX     | `feature/ux-polish`        | 로그인 화면·오류 안내, 인라인 수정, 토스트, 보관, 404, 모바일, 문서 | #7 #10             |

초안 실행: `git worktree add ../rolling-paper-draft v0.1-draft` 후 그 폴더에서 `npm install && npm run dev`.

## 외부 라이브러리

| 라이브러리                                                 | 용도                  |
| ---------------------------------------------------------- | --------------------- |
| react, react-dom, react-router                             | 화면·라우팅           |
| firebase                                                   | 인증·Firestore        |
| vite, typescript, oxlint, prettier                         | 빌드·검사             |
| vitest, @testing-library/react, jsdom, @vitest/coverage-v8 | 테스트                |
| @firebase/rules-unit-testing, firebase-tools               | 보안 규칙 테스트·배포 |
| Pretendard, Google Fonts(Gaegu, Jua)                       | 글꼴 (CDN)            |

수업 템플릿 코드는 사용하지 않았다. 프로젝트 뼈대는 `npm create vite`(react-ts) 기본 템플릿에서 시작했다.

## AI 활용

| 구분       | 내용                                                                                                                                                                                               |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 사용 도구  | Claude (Anthropic)                                                                                                                                                                                 |
| AI가 한 일 | 주제 후보 제안, 커밋 단위 설계, 코드·테스트·보안 규칙·문서 초안 작성                                                                                                                               |
| 직접 한 일 | 주제·범위 결정(실사용 가치 기준으로 '롤링페이퍼' 선택), Firebase·GitHub·JCloud 계정 설정과 배포, 화면·권한 직접 검증과 캡처, 결과 검토                                                             |
| 검증 방법  | ① 단위·화면 테스트(`npm test`) ② 보안 규칙 테스트(에뮬레이터, CI) ③ 계정 A/B/비로그인으로 직접 확인(검증 V1~V12) ④ 콘솔 직접 요청으로 규칙 거절 확인(`docs/manual-attack.md`)                      |
| 주의한 점  | AI가 작성한 보안 규칙은 테스트 없이 믿지 않고, 허용·거절 양쪽 시나리오를 모두 테스트로 고정했다. 테스트로 발견해 고친 예: 아직 메시지를 안 쓴 사람의 '내 칸 확인' 요청이 거절되던 규칙 (`68a13ef`) |
