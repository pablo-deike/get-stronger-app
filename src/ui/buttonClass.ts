import { cx } from '@/lib/cx';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent active:brightness-90',
  secondary: 'bg-surface-raised text-text active:brightness-125',
  danger: 'bg-danger/15 text-danger active:bg-danger/25',
  ghost: 'text-accent active:bg-surface-raised',
};

/** Button styling, also used for links that look like buttons. */
export const buttonClass = (variant: ButtonVariant = 'primary', className?: string) =>
  cx(
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 font-semibold',
    'disabled:opacity-40',
    variants[variant],
    className,
  );
