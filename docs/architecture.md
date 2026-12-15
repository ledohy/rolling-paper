# 구조

## 서비스 구성

```mermaid
flowchart LR
  B[사용자 브라우저<br/>React 앱] -- 화면 파일 요청 --> J[JCloud<br/>nginx: dist/ 제공]
  B -- 로그인 --> A[Firebase Authentication]
  B -- 읽기·쓰기 + 실시간 구독 --> F[(Cloud Firestore)]
  F -. 모든 요청 검사 .- R[Security Rules]
```

- 별도 백엔드 서버는 없다. 화면은 JCloud가 정적 파일로 제공하고, 인증·데이터는 브라우저가 Firebase와 직접 주고받는다.
- 그래서 **권한은 화면이 아니라 Security Rules가 최종 판단**한다. 화면의 버튼 숨김·서비스 검사는 사용성을 위한 1차 방어다.

## 코드 계층

```mermaid
flowchart TB
  subgraph 화면
    P[pages/*] --> C[components/*]
  end
  subgraph 처리규칙
    S[services/BoardService<br/>Facade]
    D[domain/*<br/>State · Builder · Validator 체인]
  end
  subgraph 데이터접근
    RI[data/*Repository 인터페이스]
    RD[data/decorators<br/>Retry · Logging]
    RF[data/firestore/*<br/>Firestore 구현 + converter]
    RM[data/memory/*<br/>테스트용 구현]
  end
  P --> S
  S --> D
  S --> RI
  RD -. 구현 .-> RI
  RD --> RF
  RM -. 구현 .-> RI
```

| 폴더                    | 역할                                              | Firebase SDK 사용      |
| ----------------------- | ------------------------------------------------- | ---------------------- |
| `pages/`, `components/` | 입력 받기, 결과·안내 표시                         | ✗ (인증 Context 제외)  |
| `services/`             | 처리 순서 조율, 규칙 위반을 `ServiceError`로 알림 | ✗                      |
| `domain/`               | 상태 규칙, 입력 검사, 생성 단계                   | ✗                      |
| `features/`             | 배치 전략, 편집 명령, 인증·토스트 Context         | 인증만                 |
| `data/`                 | 저장소 인터페이스와 구현                          | ✓ (`data/firestore`만) |
| `lib/`                  | 시계, 날짜 포맷, Firebase 초기화                  | 초기화만               |

## 화면 흐름

```mermaid
flowchart LR
  H[/ 홈/] --> L[/login/]
  H --> N[/new 만들기 3단계/]
  N --> BP[/b/:id 롤링페이퍼/]
  H --> M[/me 내 목록/]
  M --> BP
  K[카톡 공유 링크] --> BP
  BP -- 비로그인 작성 시도 --> L
  L -- 로그인 후 원래 화면 --> BP
```

## 데이터 구조 (Firestore)

```
boards/{boardId}
  ownerId        string     주최자 uid
  title          string     1~40자
  recipientName  string     1~20자
  revealAt       timestamp  공개 시각
  messageCount   int        남겨진 메시지 수 (공개 전에도 보여주기 위해 따로 셈)
  status         'active' | 'archived'
  layout         'grid' | 'masonry' | 'scatter'
  createdAt      timestamp  (서버 시각)

  messages/{uid}            ← 문서 id = 작성자 uid (한 사람 한 메시지)
    authorId     string
    authorName   string     1~30자
    content      string     1~500자
    color        string
    style        { font, sticker }
    createdAt    timestamp  (서버 시각)
    updatedAt    timestamp
```
