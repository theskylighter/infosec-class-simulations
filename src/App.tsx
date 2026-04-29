import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/layout/Layout'

const HashAvalanche = lazy(() => import('./modules/HashAvalanche'))

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Suspense fallback={<div className="p-8 text-center">Loading module...</div>}>
          <Routes>
            <Route path="/" element={<Navigate to="/hash-avalanche" replace />} />
            <Route path="/hash-avalanche" element={<HashAvalanche />} />
          </Routes>
        </Suspense>
      </Layout>
    </BrowserRouter>
  )
}

export default App
