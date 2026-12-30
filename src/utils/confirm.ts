import { toast } from 'sonner';

/** Asks in a toast before something that can't be undone. */
export function confirmAction(question: string, action: string, onConfirm: () => void) {
  toast.warning(question, {
    id: 'confirm',
    duration: 10_000,
    action: { label: action, onClick: onConfirm },
    cancel: { label: 'Cancel', onClick: () => {} },
  });
}
