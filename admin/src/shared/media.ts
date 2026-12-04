/** Imágenes subidas al CMS. Se guardan como ruta relativa (/media/…) y el Builder las copia al sitio publicado. */
import { api, API_URL } from './api';

export interface Uploaded { url: string; width: number; height: number }

export const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif';

export const uploadImage = (file: File) => {
  const body = new FormData();
  body.append('file', file);
  return api<Uploaded>('/api/media', { method: 'POST', body });
};

/** Dirección para verla desde el panel (las subidas viven en el CMS). */
export const mediaUrl = (url: string) => (url.startsWith('/media/') ? API_URL + url : url);

export const withMediaUrls = (html: string) => html.replaceAll('src="/media/', `src="${API_URL}/media/`);
