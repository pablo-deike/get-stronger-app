import { RouterProvider } from 'react-router';
import { SettingsProvider } from '@/features/settings';
import { router } from './router';

export function App() {
  return (
    <SettingsProvider>
      <RouterProvider router={router} />
    </SettingsProvider>
  );
}
