import { NavLink, useLocation } from 'react-router';

// `also` lists other route prefixes that belong to the tab.
const tabs = [
  { to: '/workout', label: 'Workout', also: ['/templates'] },
  { to: '/history', label: 'History', also: [] },
  { to: '/exercises', label: 'Exercises', also: [] },
  { to: '/settings', label: 'Settings', also: [] },
] as const;

export function TabBar() {
  const { pathname } = useLocation();
  return (
    <nav className="border-border bg-surface flex border-t pb-[env(safe-area-inset-bottom)]">
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) =>
            `flex min-h-14 flex-1 items-center justify-center text-sm font-medium ${
              isActive || tab.also.some((p) => pathname.startsWith(p))
                ? 'text-accent'
                : 'text-muted'
            }`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
