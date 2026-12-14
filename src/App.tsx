import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { Header } from '@/components/Header'
import { AuthGate } from '@/components/AuthGate'
import { LegacyBoardRedirect } from '@/components/LegacyBoardRedirect'
import { BoardPage } from '@/pages/BoardPage'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Header />
        <main>
          <AuthGate>
            <Routes>
              <Route path="/" element={<LegacyBoardRedirect />} />
              <Route path="/b/:boardId" element={<BoardPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuthGate>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
