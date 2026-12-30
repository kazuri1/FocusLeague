import { type ReactNode, useEffect, useEffectEvent, useRef } from 'react';

interface ModalProps {
  label: string;
  className: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Closes on Escape and on a click next to it. Not a native <dialog>, because that would cover the
 * toasts, and some of those ask for an answer.
 */
export function Modal({ label, className, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement;
    if (!ref.current?.contains(opener)) ref.current?.focus();
    return () => {
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  // On the document, because focus leaves the window when a focused button gets disabled.
  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape') onClose();
  });
  useEffect(() => {
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the backdrop only adds a mouse shortcut
    <div
      role="presentation"
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={className}
      >
        {children}
      </div>
    </div>
  );
}
