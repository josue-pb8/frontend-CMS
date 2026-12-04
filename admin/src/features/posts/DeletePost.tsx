import { api } from '../../shared/api';
import type { Post } from '../../shared/types';
import { ConfirmButton } from '../../shared/ui';
import { useAction } from '../../shared/useAction';

/** Borrado definitivo de una publicación (solo se muestra a administradores). */
export function DeletePost({ post, disabled, onDeleted }: { post: Post; disabled?: boolean; onDeleted?: () => void }) {
  const remove = useAction(() => api(`/api/posts/${post.id}`, { method: 'DELETE' }), {
    invalidate: ['posts', 'overview'],
    success: post.status === 'published' ? 'Eliminada. El blog se está actualizando.' : 'Eliminada',
    onSuccess: onDeleted,
  });
  const warning = post.status === 'published' ? ' Dejará de verse en el blog.' : '';
  return (
    <ConfirmButton
      label="Eliminar"
      question={`¿Eliminar «${post.title}» para siempre?${warning} No se puede deshacer.`}
      disabled={disabled || remove.isPending}
      onConfirm={() => remove.mutate()}
    />
  );
}
