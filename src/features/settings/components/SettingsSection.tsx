import type { ReactNode } from 'react';

export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className="text-muted mb-2 text-sm font-semibold uppercase">{title}</h2>
      <div className="bg-surface divide-border divide-y rounded-2xl">{children}</div>
    </section>
  );
}
