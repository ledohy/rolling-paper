# rolling-paper

링크로 함께 쓰고, 정해진 시각에 열리는 롤링페이퍼 웹서비스.

> 2026-2 초급프로젝트 Term Project

## 기술 스택

- React 19 + TypeScript + Vite
- Firebase Authentication / Cloud Firestore
- Vitest
- GitHub Actions (서식 · 린트 · 테스트 · 빌드)
- 배포: JCloud

## 로컬 실행

Node.js 22 이상이 필요하다 (`.nvmrc` 참고).

```bash
npm install
cp .env.example .env.local   # Firebase 웹 앱 설정값 입력
npm run dev
```

## 스크립트

| 명령                   | 설명                 |
| ---------------------- | -------------------- |
| `npm run dev`          | 개발 서버            |
| `npm run build`        | 타입 검사 + 빌드     |
| `npm test`             | 단위 테스트          |
| `npm run lint`         | 린트 (oxlint)        |
| `npm run format:check` | 서식 검사 (Prettier) |
