import { Outlet } from 'react-router';
import { TabBar } from './TabBar';

export function AppLayout() {
  return (
    <div className="flex h-full flex-col">
      <main className="flex-1 overflow-y-auto px-4 pt-[env(safe-area-inset-top)]">
        <Outlet />
      </main>
      <TabBar />
    </div>
  );
}
