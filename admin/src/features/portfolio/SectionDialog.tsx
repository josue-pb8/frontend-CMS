import { useState, type FormEvent } from 'react';
import { api } from '../../shared/api';
import { Editor } from '../../shared/editor';
import { ErrorNote, Field, Modal } from '../../shared/ui';
import { useAction } from '../../shared/useAction';
import { moved, type Item } from './resources';
import { toSectionForm, toSectionPayload, type SectionRow } from './sections';

const MAX_ITEMS = 30;

/** Crea o edita una sección propia junto con sus elementos. */
export function SectionDialog({ item, onClose }: { item?: Item; onClose: () => void }) {
  const [form, setForm] = useState(() => toSectionForm(item));
  const save = useAction(
    () => api(`/api/landing/sections${item ? `/${item.id}` : ''}`, { method: item ? 'PATCH' : 'POST', body: toSectionPayload(form) }),
    { invalidate: ['sections', 'landing-status'], success: 'Guardado', onSuccess: onClose },
  );
  const setRows = (items: SectionRow[]) => setForm((f) => ({ ...f, items }));
  const edit = (key: number, change: Partial<SectionRow>) =>
    setForm((f) => ({ ...f, items: f.items.map((r) => (r.key === key ? { ...r, ...change } : r)) }));
  const move = (index: number, step: -1 | 1) => {
    const keys = moved(form.items.map((r) => r.key), index, step);
    setRows(keys.map((key) => form.items.find((r) => r.key === key)!));
  };

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <Modal title={item ? 'Editar sección' : 'Nueva sección'} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <Field label="Título" hint="Por ejemplo: Experiencia, Educación o Servicios.">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required maxLength={120} />
        </Field>
        <Field label="Antetítulo" hint="Texto pequeño que va encima del título.">
          <input value={form.eyebrow} onChange={(e) => setForm({ ...form, eyebrow: e.target.value })} required maxLength={40} />
        </Field>
        <label className="check">
          <input type="checkbox" checked={form.show_in_menu} onChange={(e) => setForm({ ...form, show_in_menu: e.target.checked })} />
          Mostrar en el menú del portafolio
        </label>

        {form.items.map((row, index) => (
          <fieldset key={row.key} className="item-box stack">
            <legend>Elemento {index + 1}</legend>
            <Field label="Nombre">
              <input value={row.title} onChange={(e) => edit(row.key, { title: e.target.value })} required maxLength={160} />
            </Field>
            <Field label="Detalle corto (opcional)" hint="Lugar, fecha o puesto.">
              <input value={row.subtitle} onChange={(e) => edit(row.key, { subtitle: e.target.value })} maxLength={160} />
            </Field>
            <Editor label="Descripción (opcional)" value={row.description} onChange={(description) => edit(row.key, { description })} />
            <Field label="Enlace (opcional)" hint="https://…, mailto: o #ancla">
              <input value={row.link} onChange={(e) => edit(row.key, { link: e.target.value })} maxLength={500} />
            </Field>
            <div className="actions">
              <button type="button" className="btn" aria-label={`Subir elemento ${index + 1}`} disabled={index === 0} onClick={() => move(index, -1)}>↑</button>
              <button type="button" className="btn" aria-label={`Bajar elemento ${index + 1}`} disabled={index === form.items.length - 1} onClick={() => move(index, 1)}>↓</button>
              <button type="button" className="btn btn-danger" onClick={() => setRows(form.items.filter((r) => r.key !== row.key))}>Quitar elemento</button>
            </div>
          </fieldset>
        ))}
        <button
          type="button"
          className="btn start"
          disabled={form.items.length >= MAX_ITEMS}
          onClick={() => setRows([...form.items, { key: Math.max(0, ...form.items.map((r) => r.key)) + 1, title: '', subtitle: '', description: '', link: '' }])}
        >
          Añadir elemento
        </button>

        <ErrorNote error={save.error} />
        <div className="actions end">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={save.isPending}>Guardar sección</button>
        </div>
      </form>
    </Modal>
  );
}
