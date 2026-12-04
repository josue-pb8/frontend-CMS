import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useBlocker, useNavigate } from 'react-router';
import { api } from '../../shared/api';
import { Editor } from '../../shared/editor';
import { ImageInput } from '../../shared/ImageInput';
import { useAuth } from '../../shared/auth';
import type { Post, Taxonomy } from '../../shared/types';
import { Field, Modal, PageHeader } from '../../shared/ui';
import { useAction } from '../../shared/useAction';
import { isSameDraft, toDraft, toPayload, type Draft } from './draft';
import { PostActions } from './PostActions';
import { PostStatsCard } from './PostStatsCard';
import { Preview } from './Preview';
import { StatusBadge } from './status';
import { TaxonomyPicker } from './TaxonomyPicker';

export function PostForm({ post, categories, tags }: { post?: Post; categories: Taxonomy[]; tags: Taxonomy[] }) {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(() => toDraft(post));
  const [saved, setSaved] = useState(draft);
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const leaving = useRef(false);
  const dirty = !isSameDraft(draft, saved);
  const readOnly = post?.status === 'published' && !isAdmin;
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const blocker = useBlocker(() => dirty && !leaving.current);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const save = useAction(
    () => api<Post>(post ? `/api/posts/${post.id}` : '/api/posts', { method: post ? 'PATCH' : 'POST', body: toPayload(draft) }),
    {
      invalidate: ['posts', 'post', 'preview'],
      success: post?.status === 'published' ? 'Guardado. El blog se está actualizando.' : 'Guardado',
      onSuccess: (result) => {
        if (post) {
          const next = toDraft(result); // la API puede haber ajustado el título o el slug
          setDraft(next);
          setSaved(next);
        } else {
          leaving.current = true;
          navigate(`/posts/${result.id}`, { replace: true });
        }
      },
    },
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <>
      <PageHeader eyebrow={post ? 'Editar publicación' : 'Nueva publicación'} title={saved.title || 'Sin título'}>
        <Link className="btn" to="/">Volver</Link>
        {post && <StatusBadge status={post.status} />}
        {post && isAdmin && <PostActions post={post} dirty={dirty} onDeleted={() => { leaving.current = true; navigate('/'); }} />}
      </PageHeader>

      {readOnly && <p className="note">Esta publicación ya está en el blog: solo un administrador puede editarla.</p>}
      {post?.status === 'draft' && !isAdmin && <p className="note">Cuando esté lista, pide a un administrador que la publique.</p>}

      <div className="chips" role="group" aria-label="Vista">
        <button type="button" className="chip" aria-pressed={tab === 'write'} onClick={() => setTab('write')}>Escribir</button>
        <button type="button" className="chip" aria-pressed={tab === 'preview'} disabled={!post || dirty} onClick={() => setTab('preview')}>Vista previa</button>
        {(!post || dirty) && <small className="muted">Guarda para ver la vista previa.</small>}
      </div>

      {tab === 'preview' && post ? (
        <Preview postId={post.id} />
      ) : (
        <form onSubmit={submit} className="editor">
          <fieldset disabled={readOnly} className="card stack">
            <Field label="Título">
              <input value={draft.title} onChange={(e) => set('title', e.target.value)} required maxLength={200} />
            </Field>
            <Editor label="Contenido" variant="full" value={draft.body_md} disabled={readOnly} onChange={(html) => set('body_md', html)} />
          </fieldset>
          <fieldset disabled={readOnly} className="card stack">
            <button type="submit" className="btn btn-primary" disabled={save.isPending || !draft.body_md || (!!post && !dirty)}>
              {save.isPending ? 'Guardando…' : post ? 'Guardar cambios' : 'Crear borrador'}
            </button>
            <Field label="Resumen" hint="Aparece en las tarjetas y en los buscadores.">
              <textarea rows={3} value={draft.excerpt} onChange={(e) => set('excerpt', e.target.value)} />
            </Field>
            <ImageInput label="Imagen de portada" hint="Opcional. Sube una imagen o escribe una dirección https://…" value={draft.cover_url} disabled={readOnly} onChange={(url) => set('cover_url', url)} />
            <Field label="Dirección (slug)" hint="Vacío = se genera desde el título. Cambiarlo rompe los enlaces anteriores.">
              <input value={draft.slug} onChange={(e) => set('slug', e.target.value)} pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={220} />
            </Field>
            <TaxonomyPicker legend="Categorías" items={categories} selected={draft.category_ids} onChange={(ids) => set('category_ids', ids)} />
            <TaxonomyPicker legend="Tags" items={tags} selected={draft.tag_ids} onChange={(ids) => set('tag_ids', ids)} />
          </fieldset>
        </form>
      )}

      {post?.published_at && <PostStatsCard postId={post.id} />}

      {blocker.state === 'blocked' && (
        <Modal title="Tienes cambios sin guardar" onClose={() => blocker.reset()}>
          <div className="actions end">
            <button type="button" className="btn" onClick={() => blocker.reset()}>Seguir editando</button>
            <button type="button" className="btn btn-danger" onClick={() => blocker.proceed()}>Salir sin guardar</button>
          </div>
        </Modal>
      )}
    </>
  );
}
