import type { Item } from './resources';

export interface SectionRow { key: number; title: string; subtitle: string; description: string; link: string }
export interface SectionForm { title: string; eyebrow: string; show_in_menu: boolean; items: SectionRow[] }

type Stored = { title: string; subtitle?: string; description?: string; link?: string | null };

export const toSectionForm = (item?: Item): SectionForm => ({
  title: String(item?.title ?? ''),
  eyebrow: String(item?.eyebrow ?? ''),
  show_in_menu: item ? Boolean(item.show_in_menu) : true,
  items: ((item?.items ?? []) as Stored[]).map((row, i) => ({
    key: i + 1, title: row.title, subtitle: row.subtitle ?? '', description: row.description ?? '', link: row.link ?? '',
  })),
});

/** La clave de fila es solo del formulario; un enlace vacío significa «sin enlace». */
export const toSectionPayload = (form: SectionForm) => ({
  ...form,
  items: form.items.map(({ key: _key, link, ...row }) => ({ ...row, link: link.trim() || null })),
});
