# JCloud 배포

**배포 주소: http://s.jedutools.io:20151**

프런트엔드 빌드 결과(`dist/`)를 JCloud 인스턴스의 nginx가 제공한다. 인증·데이터는 브라우저가 Firebase와 직접 통신한다.

## 1. 인스턴스 준비 (최초 1회)

```bash
sudo apt update && sudo apt install -y nginx rsync
sudo mkdir -p /var/www/rolling-paper && sudo chown $USER /var/www/rolling-paper
sudo cp deploy/nginx.conf /etc/nginx/sites-available/rolling-paper   # 저장소의 설정 파일을 서버로 복사해 둔 뒤
sudo ln -sf /etc/nginx/sites-available/rolling-paper /etc/nginx/sites-enabled/rolling-paper
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

`try_files ... /index.html` 이 없으면 `/b/아이디` 주소에서 새로고침했을 때 404가 난다.

## 2. 배포

```bash
DEPLOY_TARGET=ubuntu@<JCloud 주소> DEPLOY_PORT=<SSH 포트> scripts/deploy.sh
```

테스트 → 빌드 → `rsync`로 `dist/` 복사. Firebase 설정값은 빌드 시점에 `.env.local`에서 들어간다 (웹 앱 설정값은 공개돼도 되는 값이며, 보호는 보안 규칙이 담당).

## 3. Firebase 연결 설정

- Firebase 콘솔 → Authentication → 설정 → **승인된 도메인**에 JCloud 주소 추가 (Google 로그인용)
- IP 주소로만 접속하는 경우 Google 로그인이 막힐 수 있다 → **이메일 로그인**으로 시연·채점
- 보안 규칙이 배포됐는지 확인: `npx firebase deploy --only firestore:rules`

## 4. 배포 후 확인 (검증 V12)

- [ ] 외부 기기(휴대폰 LTE)에서 접속
- [ ] 로그인·로그아웃
- [ ] 보드 만들기 → `/b/아이디`에서 **새로고침** (404 아님)
- [ ] 메시지 작성·수정·삭제, 새로고침 후 유지
- [ ] 비로그인 시크릿 창에서 공개 전 메시지가 보이지 않음
