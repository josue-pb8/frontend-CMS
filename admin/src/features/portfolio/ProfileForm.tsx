import { useState, type FormEvent } from 'react';
import { api } from '../../shared/api';
import { useAuth } from '../../shared/auth';
import { Editor } from '../../shared/editor';
import { ImageInput } from '../../shared/ImageInput';
import type { Profile } from '../../shared/types';
import { ErrorNote, Field } from '../../shared/ui';
import { useAction } from '../../shared/useAction';

type Group = 'site' | 'hero';
const TEXTS: Record<Group, [key: string, label: string, long?: boolean][]> = {
  site: [
    ['name', 'Nombre'], ['title', 'Título de la pestaña'], ['description', 'Descripción para buscadores', true],
    ['whatsapp', 'Enlace de WhatsApp'], ['github', 'Enlace de GitHub'], ['footer', 'Pie de página'],
  ],
  hero: [
    ['greeting', 'Saludo'], ['tagline', 'Lema'], ['cta_label', 'Texto del botón'],
    ['cta_href', 'Destino del botón'], ['logo_alt', 'Descripción del logo'], ['photo_alt', 'Descripción de tu foto'],
  ],
};
const SECTIONS = { skills: 'Tecnologías', projects: 'Proyectos', events: 'Eventos', credentials: 'Carrera' } as const;

export function ProfileForm({ initial }: { initial: Profile }) {
  const { isAdmin } = useAuth();
  const [profile, setProfile] = useState(initial);
  const [titleLines, setTitleLines] = useState(initial.hero.title_lines.join('\n'));
  const save = useAction(
    () => api('/api/landing/profile', {
      method: 'PUT',
      body: { ...profile, hero: { ...profile.hero, title_lines: titleLines.split('\n').map((l) => l.trim()).filter(Boolean) } },
    }),
    { invalidate: ['profile', 'landing-status'], success: 'Textos guardados' },
  );
  const setNav = (nav: Profile['nav']) => setProfile((p) => ({ ...p, nav }));

  const texts = (group: Group) =>
    TEXTS[group].map(([key, label, long]) => {
      const props = {
        value: (profile[group] as unknown as Record<string, string>)[key] ?? '',
        required: true,
        onChange: (e: { target: { value: string } }) => setProfile((p) => ({ ...p, [group]: { ...p[group], [key]: e.target.value } })),
      };
      return <Field key={key} label={label}>{long ? <textarea rows={3} {...props} /> : <input {...props} />}</Field>;
    });

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={!isAdmin} className="stack">
        <section className="card stack"><h2>Datos del sitio</h2>{texts('site')}</section>
        <section className="card stack">
          <h2>Portada</h2>
          <ImageInput
            label="Tu foto"
            hint="Se ve en la portada del portafolio. Mejor vertical."
            required
            value={profile.hero.photo_url}
            disabled={!isAdmin}
            onChange={(photo_url) => setProfile((p) => ({ ...p, hero: { ...p.hero, photo_url } }))}
          />
          <Field label="Título grande" hint="Una línea por renglón (máximo 4).">
            <textarea rows={3} value={titleLines} onChange={(e) => setTitleLines(e.target.value)} required />
          </Field>
          {texts('hero')}
          <Editor
            label="Presentación"
            value={profile.hero.description}
            disabled={!isAdmin}
            onChange={(description) => setProfile((p) => ({ ...p, hero: { ...p.hero, description } }))}
          />
        </section>
        <section className="card stack">
          <h2>Menú</h2>
          {profile.nav.map((item, i) => (
            // los enlaces no tienen id propio y solo se editan en su posición
            <div key={i} className="inline">
              <input aria-label={`Texto del enlace ${i + 1}`} value={item.label} required onChange={(e) => setNav(profile.nav.map((n, j) => (j === i ? { ...n, label: e.target.value } : n)))} />
              <input aria-label={`Destino del enlace ${i + 1}`} value={item.href} required onChange={(e) => setNav(profile.nav.map((n, j) => (j === i ? { ...n, href: e.target.value } : n)))} />
              <button type="button" className="btn" onClick={() => setNav(profile.nav.filter((_, j) => j !== i))}>Quitar</button>
            </div>
          ))}
          <button type="button" className="btn start" disabled={profile.nav.length >= 8} onClick={() => setNav([...profile.nav, { label: '', href: '#' }])}>Añadir enlace</button>
        </section>
        <section className="card stack">
          <h2>Títulos de las secciones</h2>
          {(Object.keys(SECTIONS) as (keyof typeof SECTIONS)[]).map((key) => (
            <div key={key} className="columns">
              {(['eyebrow', 'title'] as const).map((part) => (
                <Field key={part} label={`${SECTIONS[key]}: ${part === 'eyebrow' ? 'antetítulo' : 'título'}`}>
                  <input
                    value={profile.sections[key][part]}
                    required
                    onChange={(e) => setProfile((p) => ({ ...p, sections: { ...p.sections, [key]: { ...p.sections[key], [part]: e.target.value } } }))}
                  />
                </Field>
              ))}
            </div>
          ))}
        </section>
        <ErrorNote error={save.error} />
        {isAdmin && <button type="submit" className="btn btn-primary start" disabled={save.isPending}>Guardar textos</button>}
      </fieldset>
    </form>
  );
}
