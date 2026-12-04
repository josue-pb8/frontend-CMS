import { useQuery } from '@tanstack/react-query';
import { api } from '../../shared/api';
import { useAuth } from '../../shared/auth';
import { formatDate } from '../../shared/format';
import type { LandingStatus } from '../../shared/types';
import { Badge, QueryState } from '../../shared/ui';
import { useAction } from '../../shared/useAction';
import { isPublishing } from './publishing';

function StatusBadge({ status }: { status: LandingStatus }) {
  if (status.publish_error) return <Badge tone="bad">La publicación falló</Badge>;
  if (isPublishing(status)) return <Badge tone="warn">Publicando… esperando al Builder</Badge>;
  if (status.has_unpublished_changes) return <Badge tone="warn">Hay cambios sin publicar</Badge>;
  return <Badge tone="ok">Todo publicado</Badge>;
}

export function PublishBar() {
  const { isAdmin } = useAuth();
  const query = useQuery({
    queryKey: ['landing-status'],
    queryFn: () => api<LandingStatus>('/api/landing/status'),
    refetchInterval: (q) => (q.state.data && isPublishing(q.state.data) ? 3000 : false),
  });
  const publish = useAction(() => api('/api/landing/publish', { method: 'POST' }), { invalidate: ['landing-status'], success: 'Publicación solicitada' });

  return (
    <QueryState query={query}>
      {(status) => (
        <div className="card split">
          <div role="status">
            <StatusBadge status={status} />
            <p className="muted">Última publicación: {formatDate(status.published_at)}</p>
            {status.publish_error && <pre className="log">{status.publish_error}</pre>}
          </div>
          {isAdmin && (
            <button type="button" className="btn btn-primary" disabled={publish.isPending} onClick={() => publish.mutate()}>
              Publicar portafolio
            </button>
          )}
        </div>
      )}
    </QueryState>
  );
}
