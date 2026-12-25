export const routeLoaders = {
  '/dashboard': () => import('../features/dashboard/DashboardPage'),
  '/jobs': () => import('../features/jobs/JobFeedPage'),
  '/jobs/:id': () => import('../features/jobs/JobDetailsPage'),
  '/applications': () => import('../features/applications/KanbanBoardPage'),
  '/resume': () => import('../features/resume/ResumePage'),
  '/skill-gaps': () => import('../features/skillGaps/SkillGapsPage'),
  '/interview-prep': () => import('../features/interviewPrep/InterviewStudioPage'),
  '/profile': () => import('../features/profile/ProfilePage'),
  '/settings': () => import('../features/settings/SettingsPage'),
} as const;

let prefetchedAll = false;

export function prefetchRoute(path: string): void {
  const loader = routeLoaders[path as keyof typeof routeLoaders];
  if (loader) {
    void loader().catch(() => {});
  }
}

export function prefetchAllAppRoutes(): void {
  if (prefetchedAll) return;
  prefetchedAll = true;
  Object.values(routeLoaders).forEach((load) => {
    void load().catch(() => {});
  });
}
