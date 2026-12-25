import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './auth/AuthProvider';
import { ThemeProvider } from './lib/theme/ThemeProvider';
import { RequireAuth } from './auth/RequireAuth';
import { AppLayout } from './components/layout/AppLayout';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { SkeletonBlock } from './components/ui/MotionPrimitives';

import { LandingPage } from './features/landing/LandingPage';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';

const DashboardPage = lazy(() =>
  import('./features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const JobFeedPage = lazy(() =>
  import('./features/jobs/JobFeedPage').then((m) => ({ default: m.JobFeedPage }))
);
const JobDetailsPage = lazy(() =>
  import('./features/jobs/JobDetailsPage').then((m) => ({ default: m.JobDetailsPage }))
);
const KanbanBoardPage = lazy(() =>
  import('./features/applications/KanbanBoardPage').then((m) => ({ default: m.KanbanBoardPage }))
);
const ResumePage = lazy(() =>
  import('./features/resume/ResumePage').then((m) => ({ default: m.ResumePage }))
);
const InterviewStudioPage = lazy(() =>
  import('./features/interviewPrep/InterviewStudioPage').then((m) => ({
    default: m.InterviewStudioPage,
  }))
);
const SkillGapsPage = lazy(() =>
  import('./features/skillGaps/SkillGapsPage').then((m) => ({ default: m.SkillGapsPage }))
);
const ProfilePage = lazy(() =>
  import('./features/profile/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const SettingsPage = lazy(() =>
  import('./features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,
      retry: 1,
    },
  },
});

const RouteFallback: React.FC = () => (
  <div className="space-y-4">
    <SkeletonBlock className="h-16 w-2/3" />
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <SkeletonBlock className="h-32" />
      <SkeletonBlock className="h-32" />
      <SkeletonBlock className="h-32" />
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <AuthProvider>
            <BrowserRouter>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  {/* Public Landing & Auth Routes */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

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
              </Suspense>
            </BrowserRouter>
          </AuthProvider>
        </ThemeProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
};

export default App;
