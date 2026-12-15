import { useEffect } from 'react'

const APP_NAME = '롤링페이퍼'

/** 브라우저 탭 제목을 화면에 맞게 바꾼다 (탭 여러 개를 열었을 때 구분되도록) */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME
  }, [title])
}
