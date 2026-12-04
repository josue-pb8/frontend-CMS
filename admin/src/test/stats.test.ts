import { describe, expect, it } from 'vitest';
import { byCategory, byDay, byHourOfDay, byWeekday, change, toCsv } from '../features/stats/aggregate';

const noon = new Date(2026, 11, 2, 12);
const hour = (d: Date) => d.toISOString().slice(0, 13);

describe('agregados de estadísticas', () => {
  const hourly = [{ hour: hour(noon), views: 3 }, { hour: hour(new Date(2026, 11, 1, 23)), views: 2 }];

  it('agrupa por día local y rellena los días vacíos', () => {
    const days = byDay(hourly, 7, noon);
    expect(days).toHaveLength(8);
    expect(days.slice(-3).map((d) => d.views)).toEqual([0, 2, 3]);
  });

  it('agrupa por hora del día y día de la semana', () => {
    expect(byHourOfDay(hourly)[12]!.views).toBe(3);
    expect(byHourOfDay(hourly)[23]!.views).toBe(2);
    expect(byWeekday(hourly)[2]).toMatchObject({ full: 'Miércoles', views: 3 });
  });

  it('suma por categoría y compara periodos', () => {
    expect(byCategory([{ categories: ['A', 'B'], views: 2 }, { categories: [], views: 5 }])[0]).toEqual({ name: 'Sin categoría', views: 5 });
    expect(change(15, 10)).toBe(50);
    expect(change(3, 0)).toBeNull();
  });

  it('el CSV escapa comillas y neutraliza fórmulas', () => {
    expect(toCsv([['=1+1', 'di "hola"', 4]])).toBe('"\'=1+1","di ""hola""","4"');
  });
});
