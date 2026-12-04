import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../../shared/api';
import { useAuth } from '../../shared/auth';
import type { Profile } from '../../shared/types';
import { PageHeader, QueryState } from '../../shared/ui';
import { ProfileForm } from './ProfileForm';
import { PublishBar } from './PublishBar';
import { ResourceList } from './ResourceList';
import { RESOURCES } from './resources';

const TABS = [{ key: 'texts', title: 'Textos' }, ...RESOURCES];

export function PortfolioPage() {
  const { isAdmin } = useAuth();
  const [tab, setTab] = useState('texts');
  const profile = useQuery({ queryKey: ['profile'], queryFn: () => api<Profile>('/api/landing/profile'), refetchOnMount: 'always' });
  const resource = RESOURCES.find((r) => r.key === tab);

  return (
    <>
      <PageHeader eyebrow="Sitio personal" title="Portafolio" />
      <p className="note">{isAdmin ? 'Guardar no cambia el sitio público: hazlo con «Publicar portafolio».' : 'Solo lectura: editar el portafolio es de administradores.'}</p>
      <PublishBar />
      <div className="chips" role="group" aria-label="Sección">
        {TABS.map((s) => (
          <button key={s.key} type="button" className="chip" aria-pressed={tab === s.key} onClick={() => setTab(s.key)}>{s.title}</button>
        ))}
      </div>
      {resource ? <ResourceList key={resource.key} spec={resource} /> : <QueryState query={{ ...profile, data: profile.isFetchedAfterMount ? profile.data : undefined }}>{(data) => <ProfileForm initial={data} />}</QueryState>}
    </>
  );
}
