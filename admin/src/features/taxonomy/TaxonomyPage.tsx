import { useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { api } from '../../shared/api';
import { useAuth } from '../../shared/auth';
import type { Taxonomy } from '../../shared/types';
import { ConfirmButton, PageHeader, QueryState } from '../../shared/ui';
import { useAction } from '../../shared/useAction';

type Kind = 'categories' | 'tags';

export function TaxonomyPage() {
  const { isAdmin } = useAuth();
  return (
    <>
      <PageHeader eyebrow="Contenido" title="Categorías y tags" />
      {!isAdmin && <p className="note">Puedes crear; renombrar y borrar es de administradores.</p>}
      <div className="columns">
        <Catalog kind="categories" title="Categorías" singular="categoría" />
        <Catalog kind="tags" title="Tags" singular="tag" />
      </div>
    </>
  );
}

function Catalog({ kind, title, singular }: { kind: Kind; title: string; singular: string }) {
  const query = useQuery({ queryKey: [kind], queryFn: () => api<Taxonomy[]>(`/api/${kind}`) });
  const [name, setName] = useState('');
  const create = useAction(() => api(`/api/${kind}`, { method: 'POST', body: { name } }), {
    invalidate: [kind], success: 'Creado', onSuccess: () => setName(''),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    create.mutate();
  }

  return (
    <section className="card stack" aria-label={title}>
      <h2>{title}</h2>
      <form className="inline" onSubmit={submit}>
        <input aria-label={`Nombre (${singular})`} placeholder={`Nombre de ${singular}`} value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
        <button type="submit" className="btn btn-primary" disabled={create.isPending}>Añadir</button>
      </form>
      <QueryState query={query}>
        {(items) =>
          items.length === 0 ? <p className="empty">Todavía no hay ninguna.</p> : (
            <ul className="list">{items.map((item) => <Item key={item.id} kind={kind} item={item} />)}</ul>
          )
        }
      </QueryState>
    </section>
  );
}

function Item({ kind, item }: { kind: Kind; item: Taxonomy }) {
  const { isAdmin } = useAuth();
  const [name, setName] = useState<string | null>(null); // null = no se está editando
  const rename = useAction(() => api(`/api/${kind}/${item.id}`, { method: 'PATCH', body: { name } }), {
    invalidate: [kind, 'posts', 'post'], success: 'Renombrado', onSuccess: () => setName(null),
  });
  const remove = useAction(() => api(`/api/${kind}/${item.id}`, { method: 'DELETE' }), {
    invalidate: [kind, 'posts', 'post'], success: 'Eliminado',
  });

  if (name !== null) {
    return (
      <li className="row">
        <form className="inline grow" onSubmit={(e) => { e.preventDefault(); rename.mutate(); }}>
          <input aria-label="Nuevo nombre" autoFocus value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
          <button type="submit" className="btn btn-primary" disabled={rename.isPending}>Guardar</button>
          <button type="button" className="btn" onClick={() => setName(null)}>Cancelar</button>
        </form>
      </li>
    );
  }
  return (
    <li className="row">
      <div className="grow">
        <span className="row-title">{item.name}</span>
        <p className="muted">/{item.slug}</p>
      </div>
      {isAdmin && (
        <div className="actions">
          <button type="button" className="btn" onClick={() => setName(item.name)}>Renombrar</button>
          <ConfirmButton label="Eliminar" question={`¿Eliminar «${item.name}»? Las publicaciones se conservan.`} onConfirm={() => remove.mutate()} />
        </div>
      )}
    </li>
  );
}
