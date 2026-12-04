import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../../shared/api';
import { useAuth } from '../../shared/auth';
import { ConfirmButton, QueryState } from '../../shared/ui';
import { useAction } from '../../shared/useAction';
import { ItemDialog } from './ItemDialog';
import { moved, type Item, type ResourceSpec } from './resources';
import { SectionDialog } from './SectionDialog';

export function ResourceList({ spec }: { spec: ResourceSpec }) {
  const { isAdmin } = useAuth();
  const url = `/api/landing/${spec.key}`;
  const invalidate = [spec.key, 'landing-status'];
  const query = useQuery({ queryKey: [spec.key], queryFn: () => api<Item[]>(url) });
  const [editing, setEditing] = useState<Item | 'new' | null>(null);
  const reorder = useAction((ids: number[]) => api(`${url}/order`, { method: 'PUT', body: { ids } }), { invalidate });
  const remove = useAction((id: number) => api(`${url}/${id}`, { method: 'DELETE' }), { invalidate, success: 'Eliminado' });

  return (
    <section className="card stack" aria-label={spec.title}>
      <div className="split">
        <h2>{spec.title}</h2>
        {isAdmin && <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>Añadir {spec.singular}</button>}
      </div>
      <QueryState query={query}>
        {(items) => {
          if (items.length === 0) return <p className="empty">La lista está vacía.</p>;
          const ids = items.map((i) => i.id);
          return (
            <ul className="list">
              {items.map((item, index) => {
                const name = String(item[spec.nameField]);
                return (
                  <li key={item.id} className="row">
                    <span className="grow">
                      <span className="row-title">{name}</span>
                      {spec.describe && <span className="muted row-sub">{spec.describe(item)}</span>}
                    </span>
                    {isAdmin && (
                      <div className="actions">
                        <button type="button" className="btn" aria-label={`Subir ${name}`} disabled={index === 0 || reorder.isPending} onClick={() => reorder.mutate(moved(ids, index, -1))}>↑</button>
                        <button type="button" className="btn" aria-label={`Bajar ${name}`} disabled={index === items.length - 1 || reorder.isPending} onClick={() => reorder.mutate(moved(ids, index, 1))}>↓</button>
                        <button type="button" className="btn" onClick={() => setEditing(item)}>Editar</button>
                        <ConfirmButton label="Eliminar" question={`¿Eliminar «${name}»?`} onConfirm={() => remove.mutate(item.id)} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          );
        }}
      </QueryState>
      {editing && (spec.key === 'sections'
        ? <SectionDialog item={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
        : <ItemDialog spec={spec} item={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />)}
    </section>
  );
}
