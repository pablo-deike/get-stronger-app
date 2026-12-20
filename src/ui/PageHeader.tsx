import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { ChevronIcon } from './ChevronIcon';

type PageHeaderProps = {
  title: string;
  /** Show a back button that goes to the previous page (or `backTo` if there is none). */
  backTo?: string;
  actions?: ReactNode;
};

export function PageHeader({ title, backTo, actions }: PageHeaderProps) {
  const navigate = useNavigate();
  const goBack = () => {
    // Opened via a deep link there is no in-app page to return to.
    const hasHistory = (window.history.state as { idx?: number } | null)?.idx;
    if (hasHistory) void navigate(-1);
    else if (backTo) void navigate(backTo, { replace: true });
  };

  return (
    <header className="bg-bg sticky top-0 z-10 -mx-4 flex min-h-16 items-center gap-2 px-4">
      {backTo && (
        <button
          type="button"
          onClick={goBack}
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
