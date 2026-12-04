import { useState, type FormEvent } from 'react';
import { api } from '../../shared/api';
import { Editor } from '../../shared/editor';
import { ImageInput } from '../../shared/ImageInput';
import { ErrorNote, Field, Modal } from '../../shared/ui';
import { useAction } from '../../shared/useAction';
import { fromForm, toForm, type FieldSpec, type Item, type ResourceSpec } from './resources';

export function ItemDialog({ spec, item, onClose }: { spec: ResourceSpec; item?: Item; onClose: () => void }) {
  const [form, setForm] = useState(() => toForm(spec, item));
  const url = `/api/landing/${spec.key}${item ? `/${item.id}` : ''}`;
  const save = useAction(() => api(url, { method: item ? 'PATCH' : 'POST', body: fromForm(spec, form) }), {
    invalidate: [spec.key, 'landing-status'], success: 'Guardado', onSuccess: onClose,
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <Modal title={`${item ? 'Editar' : 'Añadir'} ${spec.singular}`} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        {spec.fields.map((field) => {
          const value = form[field.name] ?? '';
          const set = (next: string) => setForm((f) => ({ ...f, [field.name]: next }));
          if (field.name === 'image_url') {
            return (
              <ImageInput
                key={field.name}
                label={field.label}
                hint={field.hint}
                required
                value={value}
                onChange={(url, uploaded) =>
                  // al subir, el ancho y el alto se rellenan solos
                  setForm((f) => ({ ...f, image_url: url, ...(uploaded && { image_width: String(uploaded.width), image_height: String(uploaded.height) }) }))
                }
              />
            );
          }
          return field.type === 'textarea' ? (
            <Editor key={field.name} label={field.label} value={value} onChange={set} />
          ) : (
            <Field key={field.name} label={field.label} hint={field.hint}>
              {control(field, value, set)}
            </Field>
          );
        })}
        <ErrorNote error={save.error} />
        <div className="actions end">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={save.isPending}>Guardar</button>
        </div>
      </form>
    </Modal>
  );
}

function control(field: FieldSpec, value: string, set: (value: string) => void) {
  const common = { value, required: field.type !== 'list' && !field.optional, onChange: (e: { target: { value: string } }) => set(e.target.value) };
  if (field.type === 'select') {
    return <select {...common}>{field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
  }
  if (field.type === 'number') return <input type="number" min={1} {...common} />;
  return <input type="text" maxLength={field.maxLength} {...common} />;
}
