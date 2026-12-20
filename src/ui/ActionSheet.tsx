import { cx } from '@/lib/cx';
import { Modal } from './Modal';

export type SheetAction = {
  label: string;
  onSelect: () => void;
  danger?: boolean;
  disabled?: boolean;
};

type ActionSheetProps = {
  open: boolean;
  title?: string;
  actions: SheetAction[];
  onClose: () => void;
};

export function ActionSheet({ open, title, actions, onClose }: ActionSheetProps) {
  return (
    <Modal open={open} onClose={onClose} sheet label={title}>
      {title && <p className="text-muted px-3 pt-2 pb-1 text-sm">{title}</p>}
      <ul>
        {actions.map((a) => (
          <li key={a.label}>
            <button
              type="button"
              disabled={a.disabled}
              onClick={() => {
                onClose();
                a.onSelect();
              }}
              className={cx(
                'active:bg-surface-raised min-h-12 w-full rounded-xl px-3 text-left text-base disabled:opacity-40',
                a.danger && 'text-danger',
              )}
            >
              {a.label}
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={onClose}
            className="text-muted active:bg-surface-raised min-h-12 w-full rounded-xl px-3 text-left"
          >
            Cancel
          </button>
        </li>
      </ul>
    </Modal>
  );
}
