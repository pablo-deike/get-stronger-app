import { Outlet } from 'react-router';
import { RestTimerBar } from '@/features/timer';
import { ResumeBar } from '@/features/workout';
import { TabBar } from './TabBar';
import { useNativeBack } from './useNativeBack';

export function AppLayout() {
  useNativeBack();
  return (
    <div className="flex h-full flex-col">
      <main className="flex-1 overflow-y-auto px-4 pt-[env(safe-area-inset-top)]">
        <Outlet />
      </main>
      <RestTimerBar />
      <ResumeBar />
      <TabBar />
    </div>
  );
}
