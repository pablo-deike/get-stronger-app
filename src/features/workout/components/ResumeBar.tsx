import { Link, useLocation } from 'react-router';
import { useActiveWorkout } from '../hooks/useActiveWorkout';
import { ElapsedTime } from './ElapsedTime';

/** Persistent shortcut back to the workout in progress (WO-2). */
export function ResumeBar() {
  const workout = useActiveWorkout();
  const { pathname } = useLocation();
  if (!workout || pathname === '/workout/active') return null;
  return (
    <Link
      to="/workout/active"
      className="bg-accent text-on-accent flex min-h-12 items-center gap-3 px-4"
      aria-label="Resume workout"
    >
      <span className="min-w-0 flex-1 truncate font-semibold">{workout.name}</span>
      <ElapsedTime since={workout.startedAt} />
      <span className="font-semibold">Resume ›</span>
    </Link>
  );
}
