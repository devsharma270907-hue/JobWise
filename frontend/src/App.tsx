import React, { lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './auth/AuthProvider';
import { ThemeProvider } from './lib/theme/ThemeProvider';
import { RequireAuth } from './auth/RequireAuth';
import { AppLayout } from './components/layout/AppLayout';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { routeLoaders } from './lib/routePrefetch';

import { LandingPage } from './features/landing/LandingPage';
import { AuthShell } from './features/auth/AuthShell';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';

const DashboardPage = lazy(() =>
  routeLoaders['/dashboard']().then((m) => ({ default: m.DashboardPage }))
);
const JobFeedPage = lazy(() =>
  routeLoaders['/jobs']().then((m) => ({ default: m.JobFeedPage }))
);
const JobDetailsPage = lazy(() =>
  routeLoaders['/jobs/:id']().then((m) => ({ default: m.JobDetailsPage }))
);
const KanbanBoardPage = lazy(() =>
  routeLoaders['/applications']().then((m) => ({ default: m.KanbanBoardPage }))
);
const ResumePage = lazy(() =>
  routeLoaders['/resume']().then((m) => ({ default: m.ResumePage }))
);
const InterviewStudioPage = lazy(() =>
  routeLoaders['/interview-prep']().then((m) => ({ default: m.InterviewStudioPage }))
);
const SkillGapsPage = lazy(() =>
  routeLoaders['/skill-gaps']().then((m) => ({ default: m.SkillGapsPage }))
);
const ProfilePage = lazy(() =>
  routeLoaders['/profile']().then((m) => ({ default: m.ProfilePage }))
);
const SettingsPage = lazy(() =>
  routeLoaders['/settings']().then((m) => ({ default: m.SettingsPage }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 15,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Landing & Auth Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route element={<AuthShell />}>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                </Route>

                {/* Authenticated Application Shell */}
                <Route
                  element={
                    <RequireAuth>
                      <ErrorBoundary>
                        <AppLayout />
                      </ErrorBoundary>
                    </RequireAuth>
                  }
                >
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/jobs" element={<JobFeedPage />} />
                  <Route path="/jobs/:id" element={<JobDetailsPage />} />
                  <Route path="/applications" element={<KanbanBoardPage />} />
                  <Route path="/resume" element={<ResumePage />} />
                  <Route path="/skill-gaps" element={<SkillGapsPage />} />
                  <Route path="/interview-prep" element={<InterviewStudioPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                </Route>

                {/* Catch-all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </ThemeProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
};

export default App;
