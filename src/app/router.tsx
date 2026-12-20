import { createHashRouter, Navigate } from 'react-router';
import { ExerciseDetailPage, ExerciseFormPage, ExercisesPage } from '@/features/exercises';
import { HistoryEditPage, HistoryPage, HistoryWorkoutPage } from '@/features/history';
import { SettingsPage } from '@/features/settings';
import { TemplateEditorPage, TemplatePage } from '@/features/templates';
import {
  ActiveWorkoutPage,
  StartWorkoutButton,
  WorkoutPage,
  WorkoutSummaryPage,
} from '@/features/workout';
import { AppLayout } from './AppLayout';

// Hash routing works unchanged inside the Capacitor WebView and on static
// hosting under a sub-path (GitHub Pages), with no server rewrites needed.
export const router = createHashRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/workout" replace /> },
      { path: 'workout', element: <WorkoutPage /> },
      { path: 'templates/new', element: <TemplateEditorPage /> },
      { path: 'workout/active', element: <ActiveWorkoutPage /> },
      { path: 'workout/summary/:id', element: <WorkoutSummaryPage /> },
      {
        path: 'templates/:id',
        element: (
          <TemplatePage
            renderStart={(id) => <StartWorkoutButton templateId={id} label="Start workout" />}
          />
        ),
      },
      { path: 'templates/:id/edit', element: <TemplateEditorPage /> },
      { path: 'history', element: <HistoryPage /> },
      { path: 'history/:id', element: <HistoryWorkoutPage /> },
      { path: 'history/:id/edit', element: <HistoryEditPage /> },
      { path: 'exercises', element: <ExercisesPage /> },
      { path: 'exercises/new', element: <ExerciseFormPage /> },
      { path: 'exercises/:id', element: <ExerciseDetailPage /> },
      { path: 'exercises/:id/edit', element: <ExerciseFormPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
]);
