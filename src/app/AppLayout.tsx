import { Outlet } from 'react-router';
import { WeightStepBar } from '@/features/settings';
import { RestTimerBar } from '@/features/timer';
import { ResumeBar } from '@/features/workout';
import { useStepTarget } from '@/ui/stepTarget';
import { TabBar } from './TabBar';
import { useNativeBack } from './useNativeBack';

export function AppLayout() {
  useNativeBack();
  // While typing a weight, the step bar takes the tab bar's place.
  const stepping = useStepTarget() !== null;
  return (
    <div className="flex h-full flex-col">
      <main className="flex-1 overflow-y-auto px-4 pt-[env(safe-area-inset-top)]">
        <Outlet />
      </main>
      <RestTimerBar />
      <ResumeBar />
      {!stepping && <TabBar />}
      <WeightStepBar />
    </div>
  );
}
