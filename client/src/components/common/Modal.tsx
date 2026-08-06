<<<<<<< HEAD
import { useEffect, type ReactNode } from 'react';
=======
import type { ReactNode } from 'react';
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
};

const Modal = ({ isOpen, onClose, title, children, footer }: ModalProps) => {
<<<<<<< HEAD
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.body.classList.add('overflow-hidden');
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.classList.remove('overflow-hidden');
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-soft" role="dialog" aria-modal="true" aria-label={title || 'Dialog'}>
        <div className="max-h-[85vh] overflow-y-auto p-6">
          {title && (
            <div className="mb-4 flex items-start justify-between gap-4">
              <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
              <button type="button" className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700" onClick={onClose} aria-label="Close dialog">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}
          <div className="text-sm text-slate-700">{children}</div>
          {footer && <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">{footer}</div>}
        </div>
=======
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft">
        {title && (
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          </div>
        )}
        <div className="text-sm text-slate-700">{children}</div>
        {footer && <div className="mt-6 flex items-center justify-end gap-3">{footer}</div>}
>>>>>>> 9342984efbf774c481b181bc5c445521acec9ac0
      </div>
    </div>
  );
};

export default Modal;
