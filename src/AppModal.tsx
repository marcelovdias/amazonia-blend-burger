import React, { useEffect, useId, useRef } from 'react';

export type ConfirmRequest = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'default' | 'danger';
  onConfirm(): void;
};

let bodyLockCount = 0;
let previousBodyOverflow = '';

function useBodyScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    if (bodyLockCount === 0) {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    bodyLockCount += 1;
    return () => {
      bodyLockCount = Math.max(0, bodyLockCount - 1);
      if (bodyLockCount === 0) {
        document.body.style.overflow = previousBodyOverflow;
      }
    };
  }, [active]);
}

type AppModalProps = {
  title: string;
  subtitle?: string;
  icon?: string;
  tone?: 'accent' | 'danger' | 'neutral';
  maxWidth?: 'sm' | 'md' | 'lg';
  onClose(): void;
  onBack?: () => void;
  footer?: React.ReactNode;
  disabledEscape?: boolean;
  children: React.ReactNode;
};

export function AppModal({
  title,
  subtitle,
  icon,
  tone = 'accent',
  maxWidth = 'md',
  onClose,
  onBack,
  footer,
  disabledEscape = false,
  children,
}: AppModalProps) {
  const titleId = useId();
  const sheetRef = useRef<HTMLDivElement>(null);

  useBodyScrollLock(true);

  useEffect(() => {
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    sheetRef.current?.focus({ preventScroll: true });
    return () => {
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (disabledEscape) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disabledEscape, onClose]);

  return (
    <div
      className="wb-modal-backdrop no-print"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={sheetRef}
        className={`wb-modal-sheet wb-modal-sheet--${maxWidth}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="wb-modal-handle" aria-hidden="true" />
        <div className="wb-modal-head">
          {onBack && (
            <button
              type="button"
              className="wb-modal-back"
              onClick={onBack}
              aria-label="Voltar"
            >
              <i className="fas fa-arrow-left" aria-hidden="true" />
            </button>
          )}
          {icon && (
            <span className={`wb-modal-icon wb-modal-icon--${tone}`} aria-hidden="true">
              <i className={icon} />
            </span>
          )}
          <div className="wb-modal-title-group">
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button
            type="button"
            className="wb-modal-close"
            onClick={onClose}
            aria-label={`Fechar ${title}`}
          >
            <i className="fas fa-times" aria-hidden="true" />
          </button>
        </div>
        <div className={`wb-modal-body ${footer ? 'has-footer' : ''}`}>
          {children}
        </div>
        {footer && <div className="wb-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  request,
  onClose,
}: {
  request: ConfirmRequest | null;
  onClose(): void;
}) {
  const titleId = useId();
  const descId = useId();
  const cardRef = useRef<HTMLDivElement>(null);

  useBodyScrollLock(request !== null);

  useEffect(() => {
    if (!request) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    cardRef.current?.focus({ preventScroll: true });
    return () => {
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, [request]);

  useEffect(() => {
    if (!request) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [request, onClose]);

  if (!request) return null;

  const isDanger = request.tone === 'danger';

  return (
    <div
      className="wb-confirm-backdrop no-print"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={cardRef}
        className="wb-confirm-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
      >
        <h2 id={titleId}>{request.title}</h2>
        <p id={descId}>{request.message}</p>
        <div className="wb-confirm-actions">
          <button type="button" className="wb-secondary" onClick={onClose}>
            {request.cancelLabel ?? 'Cancelar'}
          </button>
          <button
            type="button"
            className={isDanger ? 'wb-danger' : 'wb-primary'}
            onClick={() => {
              onClose();
              request.onConfirm();
            }}
          >
            {request.confirmLabel ?? 'Confirmar'}
          </button>
        </div>
      </div>
    </div>
  );
}
