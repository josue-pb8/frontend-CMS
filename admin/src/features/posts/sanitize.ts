import DOMPurify from 'dompurify';

/**
 * El HTML sale del Markdown que escribió otra persona (puede ser un editor): se sanea siempre,
 * para que nadie ejecute código en la sesión de un administrador.
 */
export const sanitize = (html: string) => DOMPurify.sanitize(html, { USE_PROFILES: { html: true }, FORBID_TAGS: ['style', 'form'] });
