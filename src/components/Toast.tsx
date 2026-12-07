import { ReactNode, createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { buzz } from '../lib/motion';

interface ToastApi {
  toast: (message: string, undo?: () => void) => void;
  hide: () => void;
  /** Distance (px) from the bottom edge — lets screens keep the toast clear of their own bars. */
  setOffset: (px: number) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState('');
  const [show, setShow] = useState(false);
  const [undo, setUndo] = useState<(() => void) | undefined>();
  const [offset, setOffset] = useState(24);
  const timer = useRef<number>();

  const hide = useCallback(() => setShow(false), []);
  const toast = useCallback(
    (msg: string, undoFn?: () => void) => {
      setMessage(msg);
      setUndo(() => undoFn);
      setShow(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(hide, 3800);
    },
    [hide],
  );

  const api = useMemo<ToastApi>(() => ({ toast, hide, setOffset }), [toast, hide]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className={`toast ${show ? 'show' : ''}`}
        style={{ bottom: `calc(${offset}px + var(--safe-b))` }}
        role="status"
        aria-live="polite"
      >
        <span>{message}</span>
        {undo && (
          <button
            type="button"
            className="undo"
            onClick={() => {
              undo();
              hide();
              buzz(8);
            }}
          >
            Undo
          </button>
        )}
      </div>
    </ToastContext.Provider>
  );
}
