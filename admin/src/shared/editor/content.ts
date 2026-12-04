/**
 * El editor guarda HTML. Lo escrito antes (Markdown en publicaciones, texto plano en el portafolio)
 * se convierte al abrirlo, sin tocar lo guardado hasta que alguien lo edite.
 */
import { marked } from 'marked';

export type Variant = 'full' | 'simple';

export const isHtml = (value: string) => /^\s*<[a-z]/i.test(value);

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function toEditorHtml(value: string, variant: Variant): string {
  if (!value.trim()) return '';
  if (isHtml(value)) return value;
  if (variant === 'full') return marked.parse(value, { async: false });
  return value.split(/\n{2,}/).map((block) => `<p>${escape(block).replace(/\n/g, '<br>')}</p>`).join('');
}

/** Solo direcciones seguras: nada de javascript: ni data: */
export const isSafeUrl = (url: string, image = false) =>
  image ? /^(https:\/\/|\/(?!\/))\S+$/i.test(url) : /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)\S*$/i.test(url);

/** «rgb(124, 156, 255)» → «#7c9cff». Lo que no se reconozca queda en el color de texto por defecto. */
export function toHexColor(color: string | undefined, fallback = '#f4f4f5'): string {
  if (!color) return fallback;
  if (/^#[0-9a-f]{6}$/i.test(color)) return color;
  const rgb = color.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  return rgb ? `#${rgb.slice(1, 4).map((n) => Number(n).toString(16).padStart(2, '0')).join('')}` : fallback;
}
