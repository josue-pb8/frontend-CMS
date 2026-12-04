import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { api } from '../../shared/api';
import { formatDate } from '../../shared/format';
import type { Build, BuildList, BuildStatus } from '../../shared/types';
import { Badge, PageHeader, QueryState } from '../../shared/ui';

const PAGE_SIZE = 10;
const STATUS: Record<BuildStatus, { label: string; tone: 'ok' | 'warn' | 'bad' }> = {
  queued: { label: 'En cola', tone: 'warn' },
  building: { label: 'Construyendo', tone: 'warn' },
  deploying: { label: 'Desplegando', tone: 'warn' },
  succeeded: { label: 'Correcto', tone: 'ok' },
  failed: { label: 'Falló', tone: 'bad' },
};
const TARGETS = [['', 'Todo'], ['blog', 'Blog'], ['landing', 'Portafolio']] as const;
const running = (build: Build) => STATUS[build.status].tone === 'warn';

export function BuildsPage() {
  const [params, setParams] = useSearchParams();
  const target = params.get('sitio') ?? '';
  const page = Math.max(1, Number(params.get('pagina')) || 1);
  const query = useQuery({
    queryKey: ['builds', target, page],
    queryFn: () => api<BuildList>(`/api/builds?limit=${PAGE_SIZE}&offset=${(page - 1) * PAGE_SIZE}${target && `&target=${target}`}`),
    placeholderData: keepPreviousData,
    refetchInterval: (q) => (q.state.data?.results.some(running) ? 3000 : false),
  });
  const go = (sitio: string, pagina = 1) => setParams({ ...(sitio && { sitio }), ...(pagina > 1 && { pagina: String(pagina) }) });

  return (
    <>
      <PageHeader eyebrow="Historial automático" title="Despliegues">
        <button type="button" className="btn" onClick={() => query.refetch()}>Actualizar</button>
      </PageHeader>
      <div className="chips" role="group" aria-label="Filtrar por sitio">
        {TARGETS.map(([value, label]) => (
          <button key={value} type="button" className="chip" aria-pressed={target === value} onClick={() => go(value)}>{label}</button>
        ))}
      </div>
      <QueryState query={query}>
        {(data) =>
          data.results.length === 0 ? <p className="empty">Aún no se ha desplegado nada.</p> : (
            <>
              <ul className="list">
                {data.results.map((build) => (
                  <li key={build.build_id} className="row">
                    <div className="grow">
                      <span className="row-title">{build.target === 'blog' ? `Blog · ${build.posts_rendered} publicaciones` : 'Portafolio'}</span>
                      <p className="muted">{formatDate(build.created_at)} · {build.build_id}</p>
                      {build.deployment_url && <a href={build.deployment_url} target="_blank" rel="noopener noreferrer">Ver el sitio</a>}
                      {build.error && <details><summary>Ver el error</summary><pre className="log">{build.error}</pre></details>}
                    </div>
                    <Badge tone={STATUS[build.status].tone}>{STATUS[build.status].label}</Badge>
                  </li>
                ))}
              </ul>
              <nav className="pager" aria-label="Páginas">
                <button type="button" className="btn" disabled={page <= 1} onClick={() => go(target, page - 1)}>Anterior</button>
                <span>Página {page} de {Math.max(1, Math.ceil(data.count / PAGE_SIZE))}</span>
                <button type="button" className="btn" disabled={page * PAGE_SIZE >= data.count} onClick={() => go(target, page + 1)}>Siguiente</button>
              </nav>
            </>
          )
        }
      </QueryState>
    </>
  );
}
