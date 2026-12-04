import { useAuth } from '../../shared/auth';
import { PageHeader } from '../../shared/ui';
import { PublishBar } from '../portfolio/PublishBar';
import { ResourceList } from '../portfolio/ResourceList';
import { CAREER } from '../portfolio/resources';

/** Carreras, cursos, certificaciones y preparaciones. Salen en el portafolio y en la página «Carrera» del blog. */
export function CareerPage() {
  const { isAdmin } = useAuth();
  return (
    <>
      <PageHeader eyebrow="Trayectoria" title="Carrera" />
      <p className="note">
        {isAdmin ? 'Guardar no cambia los sitios públicos: hazlo con «Publicar portafolio», que actualiza el portafolio y el blog.' : 'Solo lectura: editar la carrera es de administradores.'}
      </p>
      <PublishBar />
      <ResourceList spec={CAREER} />
    </>
  );
}
