/** Piezas de interfaz sin lógica de negocio. */
import {
  cloneElement, createContext, useCallback, useContext, useEffect, useId, useRef, useState,
  type ReactElement, type ReactNode,
} from 'react';

export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <header className="page-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
      </div>
      {children && <div className="actions">{children}</div>}
    </header>
  );
}

type Control = ReactElement<{ id?: string; 'aria-describedby'?: string }>;

/** Etiqueta visible + control + ayuda, enlazados para lectores de pantalla. */
export function Field({ label, hint, children }: { label: string; hint?: string; children: Control }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {cloneElement(children, { id, 'aria-describedby': hint ? `${id}-hint` : undefined })}
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}

export function ErrorNote({ error }: { error: Error | null | undefined }) {
  return error ? <p className="note note-error" role="alert">⚠ {error.message}</p> : null;
}

/** Cubre los tres estados de una lectura: cargando, error (con reintento) y datos. */
export function QueryState<T>({ query, children }: {
  query: { data: T | undefined; error: Error | null; refetch: () => unknown };
  children: (data: T) => ReactNode;
}) {
  if (query.data !== undefined) return <>{children(query.data)}</>;
  if (query.error) {
    return (
      <div className="empty">
        <ErrorNote error={query.error} />
        <button type="button" className="btn" onClick={() => query.refetch()}>Reintentar</button>
      </div>
    );
  }
  return <p className="empty" role="status">Cargando…</p>;
}

export function Badge({ tone, children }: { tone: 'ok' | 'warn' | 'bad' | 'neutral'; children: ReactNode }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog?.open) dialog?.showModal(); // el <dialog> nativo atrapa el foco
    return () => dialog?.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <h2 id={titleId}>{title}</h2>
      {children}
    </dialog>
  );
}

/** Botón que pide confirmación antes de una acción que no se puede deshacer. */
export function ConfirmButton({ label, question, onConfirm, disabled }: {
  label: string; question: string; onConfirm: () => void; disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn-danger" disabled={disabled} onClick={() => setOpen(true)}>{label}</button>
      {open && (
        <Modal title={question} onClose={() => setOpen(false)}>
          <div className="actions end">
            <button type="button" className="btn" onClick={() => setOpen(false)}>Cancelar</button>
            <button type="button" className="btn btn-danger" onClick={() => { setOpen(false); onConfirm(); }}>Sí, {label.toLowerCase()}</button>
          </div>
        </Modal>
      )}
    </>
  );
}

type Toast = { text: string; tone: 'ok' | 'bad' };
const ToastContext = createContext<(text: string, tone?: Toast['tone']) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const show = useCallback((text: string, tone: Toast['tone'] = 'ok') => setToast({ text, tone }), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-region" aria-live="polite">
        {toast && <p className={`toast toast-${toast.tone}`}>{toast.tone === 'ok' ? '✓' : '⚠'} {toast.text}</p>}
      </div>
    </ToastContext.Provider>
  );
}
