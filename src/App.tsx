import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { Header } from '@/components/Header'
import { HomePage } from '@/pages/HomePage'
import { BoardPage } from '@/pages/BoardPage'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/b/:boardId" element={<BoardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
