import React, { useEffect, useCallback } from 'react';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ModalProps {
  open:          boolean;
  onClose:       () => void;
  title?:        React.ReactNode;
  children?:     React.ReactNode;
  footer?:       React.ReactNode;
  size?:         ModalSize;
  scrollBody?:   boolean;
  closeOnOverlay?: boolean;
  className?:    string;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  scrollBody = false,
  closeOnOverlay = true,
  className = '',
}) => {
  // Close on Escape
  const handleKey = useCallback(
    (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); },
    [onClose]
  );

  useEffect(() => {
    if (!open) return;
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, handleKey]);

  if (!open) return null;

  const modalCls = [
    'ds-modal',
    size !== 'md' ? `ds-modal--${size}` : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const bodyCls = ['ds-modal__body', scrollBody ? 'ds-modal__body--scroll' : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className="ds-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={typeof title === 'string' ? title : undefined}
      onClick={closeOnOverlay ? (e) => { if (e.target === e.currentTarget) onClose(); } : undefined}
    >
      <div className={modalCls}>
        {title !== undefined && (
          <div className="ds-modal__header">
            <h2 className="ds-modal__title">{title}</h2>
            <button
              className="ds-modal__close"
              onClick={onClose}
              aria-label="Fechar"
            >
              <CloseIcon />
            </button>
          </div>
        )}

        <div className={bodyCls}>{children}</div>

        {footer && <div className="ds-modal__footer">{footer}</div>}
      </div>
    </div>
  );
};

/* Minimal close icon — no external dependency needed */
const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M3 3l10 10M13 3L3 13"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);
