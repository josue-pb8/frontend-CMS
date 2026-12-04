import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../app/App';
import { createQueryClient } from '../app/queryClient';
import { routes } from '../app/routes';
import { isPublishing } from '../features/portfolio/publishing';
import { CAREER, fromForm, moved, RESOURCES, toForm } from '../features/portfolio/resources';
import { toDraft, toPayload } from '../features/posts/draft';
import { toSectionForm, toSectionPayload } from '../features/portfolio/sections';
import { sanitize } from '../features/posts/sanitize';
import { isSafeUrl, toEditorHtml, toHexColor } from '../shared/editor/content';
import { tokenStore } from '../shared/api';
import { ImageInput } from '../shared/ImageInput';
import { withMediaUrls } from '../shared/media';
import { AuthProvider } from '../shared/auth';
import type { Role } from '../shared/types';
import { ToastProvider } from '../shared/ui';

const post = {
  id: 7, title: 'Hola', slug: 'hola', excerpt: '', body_md: 'x', cover_url: null, status: 'published',
  published_at: '2026-12-01T00:00:00Z', created_at: '2026-12-01T00:00:00Z', updated_at: '2026-12-01T00:00:00Z', categories: [], tags: [],
};

function fakeApi(role: Role) {
  const calls: string[] = [];
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const path = url.replace(/^https?:\/\/[^/]+/, '');
    calls.push(`${init?.method ?? 'GET'} ${path}`);
    if (path === '/auth/login') {
      return JSON.parse(String(init?.body)).password === 'buena'
        ? reply({ access_token: 't' })
        : reply({ error: { message: 'Correo o contraseña incorrectos' } }, 401);
    }
    if (path === '/api/users/me') return reply({ id: 1, email: 'yo@test.com', role });
    if (path.startsWith('/api/posts?')) return reply({ count: 1, page: 1, page_size: 20, results: [post] });
    if (path === '/api/posts/7') return reply(post);
    if (path === '/api/posts/7/stats') return reply({ error: { message: 'Sin métricas' } }, 503);
    return reply([]);
  }));
  return calls;
}

function open(path: string, strict = false) {
  tokenStore.set('t');
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const app = (
    <QueryClientProvider client={createQueryClient()}>
      <ToastProvider><AuthProvider><RouterProvider router={router} /></AuthProvider></ToastProvider>
    </QueryClientProvider>
  );
  render(strict ? <StrictMode>{app}</StrictMode> : app);
}

describe('sesión', () => {
  it('muestra el error de credenciales y entra con las correctas', async () => {
    fakeApi('admin');
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('Correo'), 'yo@test.com');
    await user.type(screen.getByLabelText('Contraseña'), 'mala');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect((await screen.findByRole('alert')).textContent).toContain('incorrectos');
    await user.clear(screen.getByLabelText('Contraseña'));
    await user.type(screen.getByLabelText('Contraseña'), 'buena');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('link', { name: 'Hola' })).toBeTruthy();
  });
});

describe('roles', () => {
  it('el editor no ve Usuarios ni puede editar un post publicado', async () => {
    fakeApi('editor');
    open('/posts/7');
    expect(await screen.findByText(/solo un administrador puede editarla/)).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Usuarios' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Retirar' })).toBeNull();
    expect(screen.getByLabelText('Título').matches(':disabled')).toBe(true);
  });

  it('el admin puede retirar un post publicado', async () => {
    const calls = fakeApi('admin');
    open('/posts/7');
    await userEvent.click(await screen.findByRole('button', { name: 'Retirar' }));
    await waitFor(() => expect(calls).toContain('POST /api/posts/7/unpublish'));
  });
});

describe('reglas', () => {
  it('sanea el HTML de la vista previa', () => {
    const clean = sanitize('<p onclick="x()">ok</p><script>x()</script><img src=x onerror="x()"><a href="javascript:x()">a</a>');
    expect(clean).toContain('<p>ok</p>');
    expect(clean).not.toMatch(/script|onerror|onclick|javascript:/);
  });

  it('envía slug y portada vacíos como null', () => {
    expect(toPayload(toDraft())).toMatchObject({ slug: null, cover_url: null });
  });

  it('convierte los formularios del portafolio', () => {
    const projects = RESOURCES.find((r) => r.key === 'projects')!;
    const form = toForm(projects, { id: 1, position: 1, title: 't', description: 'd', tech: ['Java', 'React'] });
    expect(form.tech).toBe('Java, React');
    expect(fromForm(projects, { ...form, tech: ' Java, ,Go ' }).tech).toEqual(['Java', 'Go']);
    expect(moved([1, 2, 3], 1, -1)).toEqual([2, 1, 3]);
  });

  it('sabe cuándo el Builder sigue publicando', () => {
    const base = { has_unpublished_changes: true, changed_at: '2026-01-01T10:00:00Z', published_at: null, publish_requested_at: '2026-01-01T10:00:05Z', publish_error: null };
    expect(isPublishing(base)).toBe(true);
    expect(isPublishing({ ...base, publish_error: 'falló' })).toBe(false);
    expect(isPublishing({ ...base, changed_at: '2026-01-01T11:00:00Z' })).toBe(false);
  });
});

describe('caché', () => {
  it('el editor no arranca con la versión vieja guardada en memoria', async () => {
    fakeApi('admin');
    tokenStore.set('t');
    const client = createQueryClient();
    client.setQueryData(['post', '7'], { ...post, title: 'Título viejo' });
    const router = createMemoryRouter(routes, { initialEntries: ['/posts/7'] });
    render(
      <QueryClientProvider client={client}>
        <ToastProvider><AuthProvider><RouterProvider router={router} /></AuthProvider></ToastProvider>
      </QueryClientProvider>,
    );
    await waitFor(() => expect((screen.getByLabelText('Título') as HTMLInputElement).value).toBe('Hola'));
  });
});

describe('publicaciones y secciones', () => {
  it('el admin elimina una publicación desde la lista tras confirmar', async () => {
    const calls = fakeApi('admin');
    open('/');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Eliminar' }));
    expect(calls).not.toContain('DELETE /api/posts/7');
    await user.click(screen.getByRole('button', { name: 'Sí, eliminar' }));
    await waitFor(() => expect(calls).toContain('DELETE /api/posts/7'));
    expect(screen.getByRole('link', { name: 'Nueva publicación' })).toBeTruthy();
  });

  it('el editor no ve Eliminar y solo puede ver lo publicado', async () => {
    fakeApi('editor');
    open('/');
    expect(await screen.findByRole('link', { name: 'Ver Hola' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Eliminar' })).toBeNull();
  });

  it('una sección se convierte a formulario y de vuelta', () => {
    const form = toSectionForm({ id: 1, position: 1, title: 'T', eyebrow: 'E', show_in_menu: false, items: [{ title: 'a', link: null }] });
    expect(form.items[0]).toMatchObject({ key: 1, subtitle: '', link: '' });
    expect(toSectionPayload(form)).toEqual({ title: 'T', eyebrow: 'E', show_in_menu: false, items: [{ title: 'a', subtitle: '', description: '', link: null }] });
  });
});

describe('editor visual', () => {
  it('abre Markdown y texto plano antiguos sin perder nada', () => {
    expect(toEditorHtml('## Hola\n\n**fuerte**', 'full')).toContain('<strong>fuerte</strong>');
    expect(toEditorHtml('a <b> c\nd', 'simple')).toBe('<p>a &lt;b&gt; c<br>d</p>');
    expect(toEditorHtml('<p>ya es HTML</p>', 'full')).toBe('<p>ya es HTML</p>');
  });

  it('solo acepta direcciones seguras', () => {
    expect(isSafeUrl('https://x.com')).toBe(true);
    expect(isSafeUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeUrl('data:image/png;base64,AA', true)).toBe(false);
  });

  it('muestra la barra de formato al escribir una publicación', async () => {
    fakeApi('admin');
    open('/posts/nuevo', true); // como en main.tsx: StrictMode monta, destruye y vuelve a montar
    expect(await screen.findByRole('toolbar', { name: 'Formato del texto' }, { timeout: 10000 })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Negrita' })).toBeTruthy();
    expect(screen.getByRole('textbox', { name: 'Contenido' })).toBeTruthy();
  });
});

describe('imágenes', () => {
  it('sube el archivo sin forzar JSON y devuelve su ruta y tamaño', async () => {
    const sent: RequestInit[] = [];
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init: RequestInit) => {
      sent.push(init);
      return new Response(JSON.stringify({ url: '/media/abc.png', width: 4, height: 3 }), { status: 201 });
    }));
    const changed = vi.fn();
    render(<ImageInput label="Foto" value="" onChange={changed} />);
    await userEvent.upload(screen.getByLabelText('Subir Foto'), new File(['x'], 'a.png', { type: 'image/png' }));
    await waitFor(() => expect(changed).toHaveBeenCalledWith('/media/abc.png', { url: '/media/abc.png', width: 4, height: 3 }));
    expect(sent[0]!.body).toBeInstanceOf(FormData);
    expect(sent[0]!.headers).not.toHaveProperty('Content-Type');
  });

  it('muestra las imágenes subidas desde el CMS', () => {
    expect(withMediaUrls('<img src="/media/a.png"><img src="https://x/y.png">')).toBe('<img src="http://localhost:8000/media/a.png"><img src="https://x/y.png">');
  });
});

describe('carrera', () => {
  it('tiene su apartado y envía el enlace vacío como null', async () => {
    fakeApi('admin');
    open('/carrera');
    expect(await screen.findByRole('button', { name: 'Añadir entrada' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Carrera' })).toBeTruthy();
    expect(fromForm(CAREER, toForm(CAREER))).toMatchObject({ kind: 'career', link: null, description: '' });
    expect(CAREER.describe!({ kind: 'training', issuer: 'X', year: '2026' })).toBe('Preparación · X · 2026');
  });

  it('el color del editor se convierte a #rrggbb', () => {
    expect(toHexColor('rgb(124, 156, 255)')).toBe('#7c9cff');
    expect(toHexColor('red')).toBe('#f4f4f5');
  });
});
