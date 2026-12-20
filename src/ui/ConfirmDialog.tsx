import { Button } from './Button';
import { Modal } from './Modal';

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  /** Omit for an informational dialog with a single button. */
  cancelLabel?: string | null;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog(props: ConfirmDialogProps) {
  const { open, title, message, confirmLabel, cancelLabel = 'Cancel', danger } = props;
  return (
    <Modal open={open} onClose={props.onCancel} label={title}>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="text-muted mt-2">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        {cancelLabel !== null && (
          <Button variant="secondary" onClick={props.onCancel}>
            {cancelLabel}
          </Button>
        )}
        <Button variant={danger ? 'danger' : 'primary'} onClick={props.onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
