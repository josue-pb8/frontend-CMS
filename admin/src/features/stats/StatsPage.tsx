import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { api } from '../../shared/api';
import type { Overview } from '../../shared/types';
import { PageHeader, QueryState } from '../../shared/ui';
import { byCategory, byDay, byHourOfDay, byWeekday, change } from './aggregate';
import { Columns, RankedBars } from './charts';
import { PostsTable } from './PostsTable';

const PERIODS = [7, 30, 90];
const decimal = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 1 });

export function StatsPage() {
  const [params, setParams] = useSearchParams();
  const days = PERIODS.includes(Number(params.get('dias'))) ? Number(params.get('dias')) : 30;
  const query = useQuery({
    queryKey: ['overview', days],
    queryFn: () => api<Overview>(`/api/stats/overview?days=${days}`),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageHeader eyebrow="Audiencia" title="Estadísticas">
        <button type="button" className="btn" onClick={() => query.refetch()}>Actualizar</button>
      </PageHeader>
      <div className="chips" role="group" aria-label="Periodo">
        {PERIODS.map((value) => (
          <button key={value} type="button" className="chip" aria-pressed={days === value} onClick={() => setParams({ dias: String(value) })}>
            Últimos {value} días
          </button>
        ))}
      </div>
      <QueryState query={query}>{(data) => <Dashboard data={data} />}</QueryState>
    </>
  );
}

function Tile({ label, value, note }: { label: string; value: ReactNode; note?: string }) {
  return (
    <div className="card tile">
      <dt>{label}</dt>
      <dd>{value}</dd>
      {note && <p className="muted">{note}</p>}
    </div>
  );
}

function Dashboard({ data }: { data: Overview }) {
  const delta = change(data.views, data.previous_views);
  const comparison = delta === null
    ? 'Sin datos del periodo anterior'
    : `${delta > 0 ? '▲' : delta < 0 ? '▼' : '='} ${Math.abs(delta)}% frente a los ${data.days} días anteriores (${data.previous_views})`;
  const daily = byDay(data.hourly, data.days);

  return (
    <>
      <dl className="tiles">
        <Tile label="Visitas" value={data.views} note={comparison} />
        <Tile label="Sesiones únicas" value={data.unique_sessions} note={data.unique_sessions ? `${decimal.format(data.views / data.unique_sessions)} visitas por sesión` : undefined} />
        <Tile label="Promedio diario" value={decimal.format(data.views / data.days)} note="visitas por día" />
        <Tile label="Publicaciones leídas" value={data.posts.length >= 100 ? '100+' : data.posts.length} note={`de ${data.content.published} publicadas hoy`} />
        <Tile label="Publicadas" value={data.content.published} note={`Borradores: ${data.content.draft} · Archivados: ${data.content.archived}`} />
      </dl>

      <Columns title="Visitas por día" points={daily} every={Math.ceil(daily.length / 4)} />
      <div className="columns">
        <Columns title="Hora del día" points={byHourOfDay(data.hourly)} every={4} />
        <Columns title="Día de la semana" points={byWeekday(data.hourly)} every={1} />
      </div>
      <div className="columns">
        <RankedBars title="Publicaciones más vistas" rows={data.posts.slice(0, 8).map((p) => ({ name: p.title ?? `#${p.post_id}`, views: p.views }))} />
        <RankedBars title="Visitas por categoría" rows={byCategory(data.posts).slice(0, 8)} />
      </div>
      <PostsTable posts={data.posts} days={data.days} total={data.views} />
    </>
  );
}
