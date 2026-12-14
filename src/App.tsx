import { BrowserRouter, Route, Routes } from 'react-router'
import { Header } from '@/components/Header'
import { AuthGate } from '@/components/AuthGate'
import { OfflineBanner } from '@/components/OfflineBanner'
import { LegacyBoardRedirect } from '@/components/LegacyBoardRedirect'
import { BoardPage } from '@/pages/BoardPage'
import { CreateBoardPage } from '@/pages/CreateBoardPage'
import { MyBoardsPage } from '@/pages/MyBoardsPage'
import { LoginPage } from '@/pages/LoginPage'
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
            <Routes>
              <Route path="/" element={<LegacyBoardRedirect />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/new" element={<CreateBoardPage />} />
              <Route path="/me" element={<MyBoardsPage />} />
              <Route path="/b/:boardId" element={<BoardPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </AuthGate>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
