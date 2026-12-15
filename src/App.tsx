import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Header } from '@/components/Header'
import { AuthGate } from '@/components/AuthGate'
import { OfflineBanner } from '@/components/OfflineBanner'
import { LegacyBoardRedirect } from '@/components/LegacyBoardRedirect'

// 첫 화면(홈)에 필요 없는 페이지는 들어갈 때 내려받는다.
// 특히 Firestore SDK는 롤링페이퍼 관련 페이지에서만 필요하다.
const BoardPage = lazy(() => import('@/pages/BoardPage').then((m) => ({ default: m.BoardPage })))
const CreateBoardPage = lazy(() =>
  import('@/pages/CreateBoardPage').then((m) => ({ default: m.CreateBoardPage })),
)
const MyBoardsPage = lazy(() =>
  import('@/pages/MyBoardsPage').then((m) => ({ default: m.MyBoardsPage })),
)
const LoginPage = lazy(() => import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })))
import { NotFoundPage } from '@/pages/NotFoundPage'
import '@/styles/base.css'
import '@/styles/board.css'
import '@/styles/forms.css'

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <OfflineBanner />
        <Header />
        <main>
          <AuthGate>
            <Suspense fallback={<p className="center-muted">불러오는 중...</p>}>
              <Routes>
                <Route path="/" element={<LegacyBoardRedirect />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/new" element={<CreateBoardPage />} />
                <Route path="/me" element={<MyBoardsPage />} />
                <Route path="/b/:boardId" element={<BoardPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </AuthGate>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
