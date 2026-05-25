import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './components/Toast'
import AuthGuard from './components/AuthGuard'
import LoadingSkeleton from './components/LoadingSkeleton'

const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const MenuEditor = lazy(() => import('./pages/MenuEditor'))
const OrderBoard = lazy(() => import('./pages/OrderBoard'))
const BookingCalendar = lazy(() => import('./pages/BookingCalendar'))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

function PageFallback() {
  return (
    <div className="min-h-screen bg-obsidian flex items-center justify-center">
      <LoadingSkeleton />
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/admin"
                  element={
                    <AuthGuard>
                      <Navigate to="/admin/dashboard" replace />
                    </AuthGuard>
                  }
                />
                <Route
                  path="/admin/dashboard"
                  element={
                    <AuthGuard>
                      <AdminDashboard />
                    </AuthGuard>
                  }
                />
                <Route
                  path="/admin/menu"
                  element={
                    <AuthGuard>
                      <MenuEditor />
                    </AuthGuard>
                  }
                />
                <Route
                  path="/admin/orders"
                  element={
                    <AuthGuard>
                      <OrderBoard />
                    </AuthGuard>
                  }
                />
                <Route
                  path="/admin/bookings"
                  element={
                    <AuthGuard>
                      <BookingCalendar />
                    </AuthGuard>
                  }
                />
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}
