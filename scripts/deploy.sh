#!/bin/bash
# 사용법: DEPLOY_TARGET=사용자@주소 [DEPLOY_PORT=22] [DEPLOY_PATH=/var/www/rolling-paper] scripts/deploy.sh
# 빌드 → 테스트 → dist/를 JCloud 인스턴스로 복사한다.
set -euo pipefail

: "${DEPLOY_TARGET:?DEPLOY_TARGET=사용자@주소 를 지정하세요}"
DEPLOY_PORT="${DEPLOY_PORT:-22}"
DEPLOY_PATH="${DEPLOY_PATH:-/var/www/rolling-paper}"

if [ ! -f .env.local ] && [ ! -f .env.production.local ]; then
  echo "Firebase 설정(.env.local)이 없습니다. 빌드에 설정값이 들어가지 않아요." >&2
  exit 1
fi

npm test
npm run build

rsync -avz --delete -e "ssh -p ${DEPLOY_PORT}" dist/ "${DEPLOY_TARGET}:${DEPLOY_PATH}/"
echo "✅ 배포 완료: ${DEPLOY_TARGET}:${DEPLOY_PATH}"
