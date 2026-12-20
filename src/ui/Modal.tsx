import { useEffect, useRef, type ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { useBackHandler } from './backHandlers';

type ModalProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Anchor to the bottom of the screen (action sheets) instead of centered. */
  sheet?: boolean;
  label?: string;
};

/** Native <dialog> kept in sync with React state; closes on Escape/back and backdrop tap. */
export function Modal({ open, onClose, children, sheet, label }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useBackHandler(open, onClose);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault(); // React state stays the single source of truth
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose(); // backdrop tap
      }}
      className={cx(
        'bg-surface text-text w-[min(24rem,calc(100%-2rem))] max-w-none rounded-2xl p-0 backdrop:bg-black/60',
        sheet ? 'mx-auto mt-auto mb-4' : 'm-auto',
      )}
    >
      {/* Padding lives here so taps on it don't count as backdrop taps. */}
      <div className={sheet ? 'p-2' : 'p-5'}>{children}</div>
    </dialog>
  );
}
