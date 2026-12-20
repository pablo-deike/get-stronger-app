import type { ReactNode } from 'react';
import { ChevronIcon } from './ChevronIcon';
import { useGoBack } from './useGoBack';

type PageHeaderProps = {
  title: string;
  /** Show a back button that goes to the previous page (or `backTo` if there is none). */
  backTo?: string;
  /** Replaces the default back behaviour (e.g. to confirm discarding changes). */
  onBack?: () => void;
  actions?: ReactNode;
};

export function PageHeader({ title, backTo, onBack, actions }: PageHeaderProps) {
  const goBack = useGoBack(backTo);

  return (
    <header className="bg-bg sticky top-0 z-10 -mx-4 flex min-h-16 items-center gap-2 px-4">
      {backTo && (
        <button
          type="button"
          onClick={onBack ?? goBack}
          aria-label="Back"
          className="text-accent -ml-3 flex size-12 items-center justify-center rounded-xl"
        >
          <ChevronIcon direction="left" className="size-7" />
        </button>
      )}
      <h1 className="min-w-0 flex-1 truncate text-2xl font-bold">{title}</h1>
      {actions}
    </header>
  );
}
