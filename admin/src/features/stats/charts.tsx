/** Gráficas de una sola serie: un color, un eje, valor al pasar el cursor o con el teclado, y tabla equivalente. */
import { useState } from 'react';
import { peak, type Point } from './aggregate';

export function Columns({ title, points, every }: { title: string; points: Point[]; every: number }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...points.map((p) => p.views));
  const top = peak(points);
  const shown = active === null ? null : points[active];

  return (
    <figure className="card chart">
      <figcaption>
        <h2>{title}</h2>
        <p className="muted" aria-live="polite">
          {shown ? `${shown.full}: ${shown.views}` : top ? `Máximo: ${top.full} (${top.views})` : 'Sin visitas en este periodo'}
        </p>
      </figcaption>
      <div className="plot">
        <span className="axis-max">{max}</span>
        <ol className="columns-chart" onMouseLeave={() => setActive(null)}>
          {points.map((p, i) => (
            <li key={i}>
              <button
                type="button"
                aria-label={`${p.full}: ${p.views} ${p.views === 1 ? 'visita' : 'visitas'}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              >
                <span style={{ height: `${(p.views / max) * 100}%` }} />
              </button>
            </li>
          ))}
        </ol>
        <ol className="ticks" aria-hidden="true">
          {points.map((p, i) => <li key={i}>{i % every === 0 ? p.label : ''}</li>)}
        </ol>
      </div>
      <details>
        <summary>Ver como tabla</summary>
        <div className="table-wrap scroll">
          <table>
            <thead><tr><th scope="col">Periodo</th><th scope="col" className="num">Visitas</th></tr></thead>
            <tbody>
              {points.map((p, i) => <tr key={i}><td>{p.full}</td><td className="num">{p.views}</td></tr>)}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

export function RankedBars({ title, rows }: { title: string; rows: { name: string; views: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.views));
  return (
    <section className="card chart">
      <h2>{title}</h2>
      {rows.length === 0 ? <p className="muted">Sin visitas en este periodo</p> : (
        <ul className="ranked">
          {rows.map((row) => (
            <li key={row.name}>
              <span className="ranked-name">{row.name}</span>
              <strong>{row.views}</strong>
              <span className="bar" aria-hidden="true"><span style={{ width: `${(row.views / max) * 100}%` }} /></span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
