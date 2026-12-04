/** Describe las cuatro listas del portafolio; la pantalla se genera a partir de esto. */
export interface FieldSpec {
  name: string;
  label: string;
  type?: 'textarea' | 'number' | 'select' | 'list';
  options?: { value: string; label: string }[];
  hint?: string;
  initial?: string | number;
  maxLength?: number;
  optional?: boolean;
}

export interface ResourceSpec {
  key: 'technologies' | 'credentials' | 'events' | 'projects' | 'sections';
  title: string;
  singular: string;
  nameField: string;
  fields: FieldSpec[];
  /** Línea secundaria en la lista. */
  describe?: (item: Record<string, unknown>) => string;
}

const IMAGE_HINT = 'Sube una imagen, o escribe una ruta del portafolio (/img/foto.png) o una dirección https://…';

export const CAREER_KINDS = [
  { value: 'career', label: 'Carrera' },
  { value: 'course', label: 'Curso' },
  { value: 'certificate', label: 'Certificación' },
  { value: 'training', label: 'Preparación' },
];

/** Tiene su propio apartado en el menú («Carrera»). */
export const CAREER: ResourceSpec = {
  key: 'credentials', title: 'Mi carrera', singular: 'entrada', nameField: 'title',
  describe: (item) => [CAREER_KINDS.find((k) => k.value === item.kind)?.label, item.issuer, item.year].filter(Boolean).join(' · '),
  fields: [
    { name: 'kind', label: 'Tipo', type: 'select', initial: 'career', options: CAREER_KINDS },
    { name: 'title', label: 'Nombre', hint: 'Carrera, curso, certificación o preparación.', maxLength: 200 },
    { name: 'issuer', label: 'Institución', maxLength: 200 },
    { name: 'year', label: 'Periodo', hint: 'Por ejemplo: 2026 o Agosto 2022 - actualidad', maxLength: 40 },
    { name: 'description', label: 'Descripción (opcional)', type: 'textarea', optional: true },
    { name: 'link', label: 'Enlace (opcional)', hint: 'Constancia o sitio oficial: https://…', optional: true, maxLength: 500 },
  ],
};

export const RESOURCES: ResourceSpec[] = [
  {
    key: 'technologies', title: 'Tecnologías', singular: 'tecnología', nameField: 'name',
    fields: [
      { name: 'name', label: 'Nombre', maxLength: 60 },
      { name: 'image_url', label: 'Logo', hint: IMAGE_HINT },
      { name: 'image_width', label: 'Ancho (px)', type: 'number', initial: 360 },
      { name: 'image_height', label: 'Alto (px)', type: 'number', initial: 360 },
    ],
  },
  {
    key: 'events', title: 'Eventos', singular: 'evento', nameField: 'title',
    fields: [
      { name: 'tag', label: 'Etiqueta', maxLength: 60 },
      { name: 'title', label: 'Título', maxLength: 160 },
      { name: 'description', label: 'Descripción', type: 'textarea', maxLength: 800 },
      { name: 'image_url', label: 'Foto', hint: IMAGE_HINT },
      { name: 'image_alt', label: 'Descripción de la foto', hint: 'La leen los lectores de pantalla.', maxLength: 300 },
      { name: 'image_width', label: 'Ancho (px)', type: 'number', initial: 1600 },
      { name: 'image_height', label: 'Alto (px)', type: 'number', initial: 1200 },
    ],
  },
  {
    key: 'projects', title: 'Proyectos', singular: 'proyecto', nameField: 'title',
    fields: [
      { name: 'title', label: 'Título', maxLength: 120 },
      { name: 'description', label: 'Descripción', type: 'textarea', maxLength: 800 },
      { name: 'tech', label: 'Tecnologías', type: 'list', hint: 'Separadas por comas (máximo 12).' },
    ],
  },
];

RESOURCES.push({ key: 'sections', title: 'Secciones propias', singular: 'sección', nameField: 'title', fields: [] }); // tiene su propio editor

export type Item = { id: number; position: number } & Record<string, unknown>;

export const toForm = (spec: ResourceSpec, item?: Item): Record<string, string> =>
  Object.fromEntries(
    spec.fields.map((f) => {
      const value = item?.[f.name] ?? f.initial ?? '';
      return [f.name, Array.isArray(value) ? value.join(', ') : String(value)];
    }),
  );

export const fromForm = (spec: ResourceSpec, form: Record<string, string>) =>
  Object.fromEntries(
    spec.fields.map((f) => {
      const value = form[f.name] ?? '';
      if (f.type === 'number') return [f.name, Number(value)];
      if (f.type === 'list') return [f.name, value.split(',').map((v) => v.trim()).filter(Boolean)];
      if (f.name === 'link') return [f.name, value.trim() || null];
      return [f.name, value];
    }),
  );

/** Intercambia un elemento con su vecino y devuelve los ids en el orden nuevo. */
export function moved(ids: number[], index: number, step: -1 | 1): number[] {
  const next = [...ids];
  const current = next[index]!;
  next[index] = next[index + step]!;
  next[index + step] = current;
  return next;
}
