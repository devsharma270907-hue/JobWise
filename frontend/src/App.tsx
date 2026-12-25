import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './auth/AuthProvider';
import { ThemeProvider } from './lib/theme/ThemeProvider';
import { RequireAuth } from './auth/RequireAuth';
import { AppLayout } from './components/layout/AppLayout';
import { ErrorBoundary } from './components/common/ErrorBoundary';

import { LandingPage } from './features/landing/LandingPage';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { JobFeedPage } from './features/jobs/JobFeedPage';
import { JobDetailsPage } from './features/jobs/JobDetailsPage';
import { KanbanBoardPage } from './features/applications/KanbanBoardPage';
import { ResumePage } from './features/resume/ResumePage';
import { InterviewStudioPage } from './features/interviewPrep/InterviewStudioPage';
import { SkillGapsPage } from './features/skillGaps/SkillGapsPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { SettingsPage } from './features/settings/SettingsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,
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
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
};

export default App;
