import { NavLink } from 'react-router';

const tabs = [
  { to: '/workout', label: 'Workout' },
  { to: '/history', label: 'History' },
  { to: '/exercises', label: 'Exercises' },
  { to: '/settings', label: 'Settings' },
] as const;

export function TabBar() {
  return (
    <nav className="border-border bg-surface flex border-t pb-[env(safe-area-inset-bottom)]">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `flex min-h-14 flex-1 items-center justify-center text-sm font-medium ${
              isActive ? 'text-accent' : 'text-muted'
            }`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
