import { useQuery } from '@tanstack/react-query';
import { api } from '../../shared/api';
import { formatDate } from '../../shared/format';
import type { PostStats } from '../../shared/types';
import { QueryState } from '../../shared/ui';

export function PostStatsCard({ postId }: { postId: number }) {
  const query = useQuery({ queryKey: ['stats', postId], queryFn: () => api<PostStats>(`/api/posts/${postId}/stats`) });
  return (
    <section className="card stack" aria-labelledby="stats-title">
      <h2 id="stats-title">Visitas</h2>
      <QueryState query={query}>
        {(stats) => (
          <>
            <dl className="kpis">
              <div><dt>Visitas</dt><dd>{stats.views}</dd></div>
              <div><dt>Sesiones únicas</dt><dd>{stats.unique_sessions}</dd></div>
              <div><dt>Última visita</dt><dd className="small">{formatDate(stats.last_view_at)}</dd></div>
            </dl>
            {stats.daily.length > 0 && <DailyBars daily={stats.daily} />}
          </>
        )}
      </QueryState>
    </section>
  );
}

function DailyBars({ daily }: { daily: PostStats['daily'] }) {
  const max = Math.max(...daily.map((d) => d.views));
  return (
    <ul className="bars" aria-label="Visitas por día">
      {daily.map((d) => (
        <li key={d.date}>
          <span className="muted">{d.date}</span>
          <span className="bar" aria-hidden="true"><span style={{ width: `${(d.views / max) * 100}%` }} /></span>
          <strong>{d.views}</strong>
        </li>
      ))}
    </ul>
  );
}
