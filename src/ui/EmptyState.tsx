import type { ReactNode } from 'react';

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="text-muted py-10 text-center">{children}</p>;
}
