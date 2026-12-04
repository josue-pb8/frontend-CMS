/** Punto de entrada: el editor se descarga solo cuando una pantalla lo necesita. */
import { lazy, Suspense } from 'react';
import type { RichEditorProps } from './RichEditor';

const RichEditor = lazy(() => import('./RichEditor'));

export function Editor(props: RichEditorProps) {
  return (
    <Suspense fallback={<p className="muted" role="status">Cargando editor…</p>}>
      <RichEditor {...props} />
    </Suspense>
  );
}
