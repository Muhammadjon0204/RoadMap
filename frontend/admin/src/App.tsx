import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import LoginPage from './pages/auth/LoginPage'
import AdminLayout from './components/layout/AdminLayout'
import NodesPage from './pages/nodes/NodesPage'
import { useAuthStore } from './store/auth'

const qc = new QueryClient()

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore(s => s.token)
  if (!token) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/nodes" replace />} />
            <Route path="nodes" element={<NodesPage />} />
            <Route path="students" element={<div className="p-8 text-gray-500">Студенты — в разработке</div>} />
            <Route path="analytics" element={<div className="p-8 text-gray-500">Аналитика — в разработке</div>} />
            <Route path="settings" element={<div className="p-8 text-gray-500">Настройки — в разработке</div>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}