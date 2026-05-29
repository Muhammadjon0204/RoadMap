import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AnimatePresence } from 'framer-motion'
import { useAuthStore } from './store/auth'
import { ToastProvider } from './components/ui/Toast'
import { PageTransition } from './components/ui/PageTransition'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import WelcomePage from './pages/WelcomePage'
import GalaxyPage from './pages/GalaxyPage'
import NodePage from './pages/NodePage'
import ProfilePage from './pages/ProfilePage'
import type { ReactNode } from 'react'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 30,
    },
  },
})

function ProtectedRoute({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.token)
  if (!token) return <Navigate to="/login" replace />
  return <>{children}</>
}

function GuestRoute({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.token)
  if (token) return <Navigate to="/galaxy" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <BrowserRouter>
          <AnimatePresence mode="wait">
            <Routes>
              {/* Guest-only */}
              <Route
                path="/login"
                element={
                  <GuestRoute>
                    <PageTransition><LoginPage /></PageTransition>
                  </GuestRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <GuestRoute>
                    <PageTransition><RegisterPage /></PageTransition>
                  </GuestRoute>
                }
              />

              {/* Root redirect */}
              <Route path="/" element={<Navigate to="/galaxy" replace />} />

              {/* Protected */}
              <Route
                path="/welcome"
                element={
                  <ProtectedRoute>
                    <PageTransition><WelcomePage /></PageTransition>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/galaxy"
                element={
                  <ProtectedRoute>
                    <PageTransition><GalaxyPage /></PageTransition>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/node/:id"
                element={
                  <ProtectedRoute>
                    <PageTransition><NodePage /></PageTransition>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <PageTransition><ProfilePage /></PageTransition>
                  </ProtectedRoute>
                }
              />

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/galaxy" replace />} />
            </Routes>
          </AnimatePresence>
        </BrowserRouter>
      </ToastProvider>
    </QueryClientProvider>
  )
}
