/** La API entrega visitas por hora en UTC; aquí se agrupan en la zona horaria de quien mira. */
export interface HourViews { hour: string; views: number }
export interface Point { label: string; full: string; views: number }

const toDate = (hour: string) => new Date(`${hour}:00:00Z`);
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const WEEKDAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

/** Un punto por día del periodo, incluidos los días sin visitas. */
export function byDay(hourly: HourViews[], days: number, now = new Date()): Point[] {
  const totals = new Map<string, number>();
  for (const h of hourly) {
    const key = dayKey(toDate(h.hour));
    totals.set(key, (totals.get(key) ?? 0) + h.views);
  }
  const short = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' });
  const long = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  // El periodo es una ventana de days × 24 h, así que puede tocar un día de calendario más
  return Array.from({ length: days + 1 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - i));
    return { label: short.format(date), full: long.format(date), views: totals.get(dayKey(date)) ?? 0 };
  });
}

export function byHourOfDay(hourly: HourViews[]): Point[] {
  const totals = Array<number>(24).fill(0);
  for (const h of hourly) totals[toDate(h.hour).getHours()]! += h.views;
  return totals.map((views, hour) => ({ label: `${hour} h`, full: `De ${hour}:00 a ${hour}:59`, views }));
}

export function byWeekday(hourly: HourViews[]): Point[] {
  const totals = Array<number>(7).fill(0);
  for (const h of hourly) totals[(toDate(h.hour).getDay() + 6) % 7]! += h.views;
  return totals.map((views, i) => ({ label: WEEKDAYS[i]!.slice(0, 3), full: WEEKDAYS[i]!, views }));
}

/** Un post con varias categorías cuenta en cada una. */
export function byCategory(posts: { categories: string[]; views: number }[]): { name: string; views: number }[] {
  const totals = new Map<string, number>();
  for (const post of posts) {
    for (const name of post.categories.length > 0 ? post.categories : ['Sin categoría']) {
      totals.set(name, (totals.get(name) ?? 0) + post.views);
    }
  }
  return [...totals].map(([name, views]) => ({ name, views })).sort((a, b) => b.views - a.views);
}

/** Variación frente al periodo anterior; null si no hay con qué comparar. */
export const change = (current: number, previous: number) => (previous === 0 ? null : Math.round(((current - previous) / previous) * 100));

export const peak = (points: Point[]) => points.reduce<Point | null>((best, p) => (p.views > (best?.views ?? 0) ? p : best), null);

/** CSV para hojas de cálculo; las celdas que empiezan como fórmula se neutralizan. */
export function toCsv(rows: (string | number)[][]): string {
  const cell = (value: string | number) => {
    const text = String(value);
    const safe = typeof value === 'string' && /^[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safe.replaceAll('"', '""')}"`;
  };
  return rows.map((row) => row.map(cell).join(',')).join('\r\n');
}
