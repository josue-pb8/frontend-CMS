import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import { api } from '../../shared/api';
import { useAuth } from '../../shared/auth';
import { formatDate } from '../../shared/format';
import type { PostList, PostStatus } from '../../shared/types';
import { PageHeader, QueryState } from '../../shared/ui';
import { DeletePost } from './DeletePost';
import { StatusBadge, STATUS_LABEL } from './status';

const PAGE_SIZE = 20;
const FILTERS = ['', ...(Object.keys(STATUS_LABEL) as PostStatus[])] as const;

export function PostsPage() {
  const { isAdmin } = useAuth();
  const canEdit = (state: PostStatus) => isAdmin || state !== 'published';
  const [params, setParams] = useSearchParams();
  const status = params.get('estado') ?? '';
  const page = Math.max(1, Number(params.get('pagina')) || 1);
  const query = useQuery({
    queryKey: ['posts', status, page],
    queryFn: () => api<PostList>(`/api/posts?page=${page}&page_size=${PAGE_SIZE}${status && `&status=${status}`}`),
    placeholderData: keepPreviousData,
  });
  const go = (estado: string, pagina = 1) => setParams({ ...(estado && { estado }), ...(pagina > 1 && { pagina: String(pagina) }) });

  return (
    <>
      <PageHeader eyebrow="Contenido" title="Publicaciones">
        <Link className="btn btn-primary" to="/posts/nuevo">Nueva publicación</Link>
      </PageHeader>
      <div className="chips" role="group" aria-label="Filtrar por estado">
        {FILTERS.map((value) => (
          <button key={value} type="button" className="chip" aria-pressed={status === value} onClick={() => go(value)}>
            {value ? STATUS_LABEL[value] : 'Todos'}
          </button>
        ))}
      </div>
      <QueryState query={query}>
        {(data) =>
          data.results.length === 0 ? (
            <p className="empty">No hay publicaciones aquí todavía. Usa «Nueva publicación» para crear una.</p>
          ) : (
            <>
              <ul className="list">
                {data.results.map((post) => (
                  <li key={post.id} className="row">
                    <div className="grow">
                      <Link to={`/posts/${post.id}`} className="row-title">{post.title}</Link>
                      <p className="muted">
                        Actualizado {formatDate(post.updated_at)}
                        {post.categories.length > 0 && ` · ${post.categories.map((c) => c.name).join(', ')}`}
                      </p>
                    </div>
                    <StatusBadge status={post.status} />
                    <div className="actions">
                      <Link className="btn" to={`/posts/${post.id}`} aria-label={`${canEdit(post.status) ? 'Editar' : 'Ver'} ${post.title}`}>
                        {canEdit(post.status) ? 'Editar' : 'Ver'}
                      </Link>
                      {isAdmin && <DeletePost post={post} />}
                    </div>
                  </li>
                ))}
              </ul>
              <nav className="pager" aria-label="Páginas">
                <button type="button" className="btn" disabled={page <= 1} onClick={() => go(status, page - 1)}>Anterior</button>
                <span>Página {page} de {Math.max(1, Math.ceil(data.count / PAGE_SIZE))} · {data.count} en total</span>
                <button type="button" className="btn" disabled={page * PAGE_SIZE >= data.count} onClick={() => go(status, page + 1)}>Siguiente</button>
              </nav>
            </>
          )
        }
      </QueryState>
    </>
  );
}
