/** Único punto de contacto con la API CMS: URL base, token y formato de errores. */
export const API_URL: string = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000').replace(/\/$/, '');

const TOKEN_KEY = 'cms_token';
// sessionStorage: el token desaparece al cerrar la pestaña
export const tokenStore = {
  get: () => sessionStorage.getItem(TOKEN_KEY),
  set: (token: string) => sessionStorage.setItem(TOKEN_KEY, token),
  clear: () => sessionStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let onExpired: () => void = () => {};
export const setOnExpired = (handler: () => void) => { onExpired = handler; };

type Options = { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown };

export async function api<T>(path: string, { method = 'GET', body }: Options = {}): Promise<T> {
  const token = tokenStore.get();
  const isForm = body instanceof FormData; // archivos: el navegador pone el Content-Type
  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers: {
        ...(body !== undefined && !isForm && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el CMS. Comprueba que esté encendido.');
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && token) onExpired();
    throw new ApiError(response.status, errorMessage(data, response.status));
  }
  return data as T;
}

function errorMessage(data: unknown, status: number): string {
  const error = (data as { error?: { message?: string; details?: Record<string, string> } } | null)?.error;
  const details = Object.entries(error?.details ?? {}).map(([field, msg]) => `${field}: ${msg}`);
  return [error?.message ?? `Error ${status}`, ...details].join(' · ');
}
