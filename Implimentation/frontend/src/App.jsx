import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { ProtectedRoute } from './components/common/ProtectedRoute.jsx';
import { DashboardLayout } from './layouts/DashboardLayout.jsx';
import { AdminLayout } from './layouts/AdminLayout.jsx';

import { LandingPage } from './pages/LandingPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { AdminLoginPage } from './pages/AdminLoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { FarmerDashboard } from './pages/FarmerDashboard.jsx';
import { WeatherPage } from './pages/WeatherPage.jsx';
import { CropAdvisoryPage } from './pages/CropAdvisoryPage.jsx';
import { AdvisoryHistoryPage } from './pages/AdvisoryHistoryPage.jsx';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage.jsx';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage.jsx';
import { AdminFarmersPage } from './pages/admin/AdminFarmersPage.jsx';
import { AdminCropsPage } from './pages/admin/AdminCropsPage.jsx';
import { AdminRulesPage } from './pages/admin/AdminRulesPage.jsx';
import { AdminHistoryPage } from './pages/admin/AdminHistoryPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Farmer protected routes */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['farmer', 'admin']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<FarmerDashboard />} />
              <Route path="/weather" element={<WeatherPage />} />
              <Route path="/advisory" element={<CropAdvisoryPage />} />
              <Route path="/history" element={<AdvisoryHistoryPage />} />
              <Route path="/settings" element={<ProfileSettingsPage />} />
            </Route>

            {/* Admin protected routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminOverviewPage />} />
              <Route path="farmers" element={<AdminFarmersPage />} />
              <Route path="crops" element={<AdminCropsPage />} />
              <Route path="rules" element={<AdminRulesPage />} />
              <Route path="history" element={<AdminHistoryPage />} />
            </Route>

            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
