import { api } from '../../shared/api';
import type { Post } from '../../shared/types';
import { useAction } from '../../shared/useAction';
import { DeletePost } from './DeletePost';

type Transition = 'publish' | 'unpublish' | 'archive' | 'restore';
const MESSAGE: Record<Transition, string> = {
  publish: 'Publicado. El blog se está actualizando.',
  unpublish: 'Retirado del blog; vuelve a ser borrador.',
  archive: 'Archivado',
  restore: 'Restaurado como borrador',
};

/** Cambios de estado (solo administradores). */
export function PostActions({ post, dirty, onDeleted }: { post: Post; dirty: boolean; onDeleted: () => void }) {
  const change = useAction(
    (action: Transition) => api(`/api/posts/${post.id}/${action}`, { method: 'POST' }).then(() => action),
    { invalidate: ['posts', 'post'] },
  );
  const busy = change.isPending || dirty;
  const button = (action: Transition, label: string, primary = false) => (
    <button
      type="button"
      className={primary ? 'btn btn-primary' : 'btn'}
      disabled={busy}
      title={dirty ? 'Guarda los cambios primero' : undefined}
      onClick={() => change.mutate(action)}
    >
      {label}
    </button>
  );

  return (
    <>
      {change.data && <span className="muted" role="status">{MESSAGE[change.data]}</span>}
      {post.status === 'draft' && button('publish', 'Publicar', true)}
      {post.status === 'published' && button('unpublish', 'Retirar')}
      {post.status !== 'archived' && button('archive', 'Archivar')}
      {post.status === 'archived' && button('restore', 'Restaurar')}
      <DeletePost post={post} disabled={change.isPending} onDeleted={onDeleted} />
    </>
  );
}
