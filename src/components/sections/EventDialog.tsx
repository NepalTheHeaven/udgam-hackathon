'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

// Keep #register and #notify links shareable. Closing and reopening a dialog
// preserves the in-progress form, including the server's registration receipt.
export function EventDialog({ target, children }: {
  target: 'register' | 'notify';
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const sync = () => {
      const requested = window.location.hash === '#' + target;
      if (requested && !dialog.open) dialog.showModal();
      if (!requested && dialog.open) dialog.close();
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [target]);

  function dismiss() {
    ref.current?.close();
    if (location.hash === '#' + target) {
      window.history.replaceState(window.history.state, '', location.pathname + location.search);
    }
  }

  return (
    <dialog ref={ref} className={'event-dialog event-' + target} aria-labelledby={target + '-heading'}
      onCancel={e => { e.preventDefault(); dismiss(); }}
      onClick={e => { if (e.target === e.currentTarget) dismiss(); }}>
      <div className="event-panel">
        <button className="close-panel" aria-label="Close" type="button" onClick={dismiss}><X aria-hidden /></button>
        {children}
      </div>
    </dialog>
  );
}
