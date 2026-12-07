import { useEffect, useRef, type ReactNode } from 'react';

interface Props {
  title: string;
  /** Called once the dialog has closed, however it closed. */
  onClose: () => void;
  /** A function receives `close`, which closes through the element so focus goes back to the opener. */
  children: ReactNode | ((close: () => void) => ReactNode);
}

/**
 * A modal on the native `<dialog>`: the browser traps focus, closes it on Escape,
 * marks the rest of the page inert and returns focus to the control that opened it.
 * Mounted only while open, so a closed dialog costs nothing.
 */
export function Dialog({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && typeof el.showModal === 'function' && !el.open) el.showModal();
  }, []);
  const close = () => {
    const el = ref.current;
    if (el && typeof el.close === 'function' && el.open) el.close();
    else onClose();
  };
  return (
    <dialog
      ref={ref}
      className="area-dialog"
      aria-labelledby="dialog-title"
      onClose={onClose}
      onClick={(e) => {
        // A click on the backdrop lands on the dialog element itself.
        if (e.target === e.currentTarget) close();
      }}
    >
      <h2 id="dialog-title" className="area-h2">
        {title}
      </h2>
      {/* `close` only touches the ref when it is called, from an event handler - never while rendering. */}
      {/* eslint-disable-next-line react-hooks/refs */}
      {typeof children === 'function' ? children(close) : children}
    </dialog>
  );
}
