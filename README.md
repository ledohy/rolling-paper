# 롤링페이퍼 (rolling-paper)

링크로 함께 쓰고, **정해진 시각에 한 번에 열리는** 롤링페이퍼 웹서비스.

> 2026-2 초급프로젝트 Term Project · 이동현
>
> **배포 주소: http://s.jedutools.io:20151** (JCloud)

## 왜 웹인가

생일·졸업·전역 롤링페이퍼는 주인공 몰래 단톡방에 링크를 돌려 여럿이 한 번씩 쓰고 끝난다.
받는 사람·쓰는 사람 모두 앱을 깔 이유가 없으므로, **링크 하나로 바로 열리는 웹**이 맞다.

## 주요 기능

- **공개 시각 잠금**: 공개 전에는 주인공을 포함해 누구도 남의 메시지를 볼 수 없다. 화면이 아니라 **Firestore 보안 규칙**이 막는다.
- 시각이 되면 **새로고침 없이 자동으로 열림**(꽃가루 🎉), 이후 수정 불가. 주최자는 '지금 바로 열기' 가능
- 한 사람 한 메시지(보드당 최대 100개), 공개 전까지 수정·삭제
- 메시지 꾸미기: 카드 색·글꼴·스티커, **되돌리기/다시 하기**
- 카드 배치 3종: 바둑판 · 벽돌 · 종이 롤링페이퍼
- 만들기 3단계 마법사(공개 시각 프리셋), 주최자 메뉴(정보 수정·배치·보관)
- 휴대폰 공유 시트, 인쇄·PDF로 간직하기, 오프라인 안내

## 기술 스택

React 19 · TypeScript · Vite · React Router · Firebase Authentication · Cloud Firestore · Vitest · Testing Library · GitHub Actions · JCloud(nginx)

## 문서

| 문서                                                       | 내용                                               |
| ---------------------------------------------------------- | -------------------------------------------------- |
| [docs/architecture.md](docs/architecture.md)               | 서비스 구성, 코드 계층, 화면 흐름, 데이터 구조     |
| [docs/security.md](docs/security.md)                       | 접근 권한 표, 보안 규칙 핵심, 규칙 테스트 시나리오 |
| [docs/design-patterns.md](docs/design-patterns.md)         | 디자인 패턴 11종 적용 목록과 패턴별 설명           |
| [docs/verification.md](docs/verification.md)               | 자동화 테스트 결과, 직접 확인 체크리스트           |
| [docs/manual-attack.md](docs/manual-attack.md)             | 콘솔 직접 요청으로 권한 확인하는 방법              |
| [docs/development-process.md](docs/development-process.md) | 초안 → 개선 과정, AI·외부 자료 활용 기록           |

## 로컬 실행

Node.js 22 이상 (`.nvmrc`).

```bash
npm install
cp .env.example .env.local   # Firebase 웹 앱 설정값 입력
npm run dev                   # http://localhost:5173
```

### Firebase 설정

1. Firebase 콘솔에서 프로젝트 생성 → 웹 앱 등록 → `firebaseConfig` 값을 `.env.local`에 입력
2. Authentication → 로그인 방법: **이메일/비밀번호**, **Google** 사용 설정
3. Firestore 데이터베이스 생성 (위치 `asia-northeast3`)
4. 보안 규칙 배포: `npx firebase login && npx firebase deploy --only firestore:rules`
5. Authentication → 설정 → 승인된 도메인에 배포 주소 추가

## 스크립트

| 명령                                    | 설명                                                       |
| --------------------------------------- | ---------------------------------------------------------- |
| `npm run dev`                           | 개발 서버                                                  |
| `npm run build`                         | 타입 검사 + 빌드 (`dist/`)                                 |
| `npm test`                              | 단위·화면 테스트                                           |
| `npm run coverage`                      | 테스트 커버리지                                            |
| `npm run test:rules`                    | 보안 규칙 테스트 (Firestore 에뮬레이터, **Java 21+** 필요) |
| `npm run lint` / `npm run format:check` | 린트 / 서식 검사                                           |

## 폴더 구조

```
src/
  pages/        화면 (라우트 단위)
  components/   화면 조각
  services/     처리 규칙 창구 (BoardService)
  domain/       상태·검사·생성 규칙 (React·Firebase 모름)
  features/     배치 전략, 편집 명령, 인증·토스트
  data/         저장소 인터페이스 / Firestore 구현 / 데코레이터 / 테스트용 구현
  lib/          시계, 날짜, Firebase 초기화
tests/rules/    보안 규칙 테스트
firestore.rules 보안 규칙
```

## 배포

[docs/deploy.md](docs/deploy.md) 참고.
