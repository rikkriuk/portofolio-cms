import { App as AntdApp, ConfigProvider, Spin } from 'antd';
import idID from 'antd/locale/id_ID';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CmsLayout } from './layouts/CmsLayout';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { CertificatesPage } from './pages/CertificatesPage';
import { ContactsPage } from './pages/ContactsPage';
import { DashboardPage } from './pages/DashboardPage';
import { EducationsPage } from './pages/EducationsPage';
import { ExperiencesPage } from './pages/ExperiencesPage';
import { LettersPage } from './pages/LettersPage';
import { LoginPage } from './pages/LoginPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { RolesPage } from './pages/RolesPage';
import { SkillsPage } from './pages/SkillsPage';
import { UsersPage } from './pages/UsersPage';

const RequireAuth = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col gap-3 items-center justify-center bg-[#F8FAFC]">
        <Spin size="large" />
        <span className="text-sm text-slate-500 font-medium">Memuat sesi admin...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <CmsLayout>
      <Outlet />
    </CmsLayout>
  );
};

export function App() {
  return (
    <ConfigProvider
      locale={idID}
      theme={{
        token: {
          colorPrimary: '#4F46E5',
          colorInfo: '#4F46E5',
          colorSuccess: '#16A34A',
          colorWarning: '#D97706',
          colorError: '#DC2626',
          colorBgLayout: '#F8FAFC',
          colorText: '#0F172A',
          colorTextSecondary: '#64748B',
          colorBorderSecondary: '#E2E8F0',
          borderRadius: 10,
          fontFamily:
            '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        },
        components: {
          Button: {
            borderRadius: 9,
            controlHeight: 38,
            fontWeight: 600,
          },
          Input: {
            borderRadius: 9,
            controlHeight: 38,
          },
          Select: {
            borderRadius: 9,
            controlHeight: 38,
          },
          Drawer: {
            paddingLG: 24,
          },
          Tag: {
            borderRadiusSM: 6,
          },
        },
      }}
    >
      <AntdApp>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route element={<RequireAuth />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/contacts" element={<ContactsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/skills" element={<SkillsPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/experiences" element={<ExperiencesPage />} />
                <Route path="/educations" element={<EducationsPage />} />
                <Route path="/certificates" element={<CertificatesPage />} />
                <Route path="/letters" element={<LettersPage />} />
                <Route path="/users" element={<UsersPage />} />
                <Route path="/roles" element={<RolesPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </AntdApp>
    </ConfigProvider>
  );
}

export default App;
