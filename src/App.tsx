import { Route, Routes } from 'react-router-dom';

import { SiteLayout } from './components/layout/SiteLayout';
import DashboardLayout from './components/layout/DashboardLayout';

import ProtectedRoute from './routes/ProtectedRoute';
import { AuthProvider } from './contex/AuthContex';
import { routes } from './config/site';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import NotFoundPage from './pages/NotFoundPage';
import AccountSettingsPage from './pages/AccountSettingsPage';
import UsersPage from './pages/UsersPage';
import AcceptInvitationPage from './pages/AcceptInvitationPage';
import VerifyEmailChangePage from './pages/VerifyEmailChangePage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import PlansPage from "./pages/PlansPage";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public website pages */}
        <Route element={<SiteLayout />}>
          <Route path={routes.home} element={<HomePage />} />
          <Route path={routes.login} element={<LoginPage />} />
          <Route path={routes.register} element={<RegisterPage />} />
        </Route>

        {/* Public token-based pages: users must reach these without logging in */}
        <Route
          path="/accept-invitation"
          element={<AcceptInvitationPage />}
        />
        <Route
          path="/verify-email-change"
          element={<VerifyEmailChangePage />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/reset-password"
          element={<ResetPasswordPage />}
        />

        {/* Protected dashboard */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardPage />} />

            {/* User and plan management: SUPER_ADMIN and ADMIN */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']} />
              }
            >
              <Route path="users" element={<UsersPage />} />
              <Route
                path="plans"
                element={<PlansPage />}
              />
            </Route>

            <Route path="settings" element={<AccountSettingsPage />} />
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  );
}