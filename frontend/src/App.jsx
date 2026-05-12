import { Routes, Route, Navigate } from 'react-router-dom'
import { LandingPage } from './shared/components/LandingPage'
import { LoginPage } from './domains/auth/LoginPage'
import { RegisterPage } from './domains/auth/RegisterPage'
import { AuthGuard } from './domains/auth/AuthGuard'
import { DashboardPage } from './domains/dashboard/DashboardPage'
import { CanvasPage } from './domains/canvas/CanvasPage'
import { SettingsPage } from './domains/settings/SettingsPage'
import { PricingPage } from './domains/billing/PricingPage'
import { ToastProvider } from './shared/components/Toast'
import { Navbar } from './shared/components/Navbar'

export default function App() {
  return (
    <ToastProvider>
      <div className="min-h-screen bg-gray-900">
        <Navbar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route
            path="/dashboard"
            element={
              <AuthGuard>
                <DashboardPage />
              </AuthGuard>
            }
          />
          <Route
            path="/canvas/:orgId"
            element={
              <AuthGuard>
                <CanvasPage />
              </AuthGuard>
            }
          />
          <Route
            path="/settings"
            element={
              <AuthGuard>
                <SettingsPage />
              </AuthGuard>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </ToastProvider>
  )
}
