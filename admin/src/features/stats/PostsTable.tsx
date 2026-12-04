import { useState } from 'react';
import { Link } from 'react-router';
import { formatDate } from '../../shared/format';
import type { OverviewPost } from '../../shared/types';
import { toCsv } from './aggregate';

type Key = 'views' | 'unique_sessions' | 'last_view_at';
const COLUMNS: [Key, string][] = [['views', 'Visitas'], ['unique_sessions', 'Únicas'], ['last_view_at', 'Última visita']];
const name = (post: OverviewPost) => post.title ?? `Post eliminado (#${post.post_id})`;

function download(posts: OverviewPost[], days: number, total: number) {
  const csv = toCsv([
    ['Post', 'Categorías', 'Visitas', 'Sesiones únicas', '% del total', 'Última visita'],
    ...posts.map((p) => [name(p), p.categories.join(', '), p.views, p.unique_sessions, total ? Math.round((p.views / total) * 100) : 0, p.last_view_at ?? '']),
  ]);
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: `visitas-${days}-dias.csv` });
  link.click();
  URL.revokeObjectURL(url);
}

export function PostsTable({ posts, days, total }: { posts: OverviewPost[]; days: number; total: number }) {
  const [sort, setSort] = useState<Key>('views');
  const [filter, setFilter] = useState('');
  const rows = posts
    .filter((p) => name(p).toLowerCase().includes(filter.trim().toLowerCase()))
    .sort((a, b) => (sort === 'last_view_at' ? (b[sort] ?? '').localeCompare(a[sort] ?? '') : b[sort] - a[sort]));

  return (
    <section className="card stack" aria-labelledby="tabla-posts">
      <div className="split">
        <h2 id="tabla-posts">Detalle por publicación</h2>
        <button type="button" className="btn" disabled={rows.length === 0} onClick={() => download(rows, days, total)}>Descargar CSV</button>
      </div>
      <input type="search" aria-label="Filtrar por título" placeholder="Filtrar por título" value={filter} onChange={(e) => setFilter(e.target.value)} />
      {rows.length === 0 ? <p className="empty">No hay publicaciones que mostrar.</p> : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Publicación</th>
                {COLUMNS.map(([key, label]) => (
                  <th key={key} scope="col" className={key === 'last_view_at' ? undefined : 'num'} aria-sort={sort === key ? 'descending' : undefined}>
                    <button type="button" className="sort" onClick={() => setSort(key)}>{label}{sort === key ? ' ↓' : ''}</button>
                  </th>
                ))}
                <th scope="col" className="num">% del total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((post) => (
                <tr key={post.post_id}>
                  <td>
                    {post.title ? <Link to={`/posts/${post.post_id}`}>{post.title}</Link> : <span className="muted">{name(post)}</span>}
                    {post.categories.length > 0 && <div className="muted">{post.categories.join(', ')}</div>}
                  </td>
                  <td className="num">{post.views}</td>
                  <td className="num">{post.unique_sessions}</td>
                  <td>{formatDate(post.last_view_at)}</td>
                  <td className="num">{total ? Math.round((post.views / total) * 100) : 0}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
