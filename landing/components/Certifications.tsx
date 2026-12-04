import { certifications, certsSection, type Certification } from "@/lib/content";
import { Reveal } from "./Reveal";
import { RichText } from "./RichText";
import { SectionHeading } from "./SectionHeading";

const GROUPS: [Certification["kind"], string][] = [
  ["career", "Carreras"],
  ["course", "Cursos"],
  ["certificate", "Certificaciones"],
  ["training", "Preparaciones"],
];

/** «Carrera»: el título se queda a la izquierda mientras se recorren los grupos. */
export function Certifications() {
  if (certifications.length === 0) return null; // sin contenido no se muestra la sección

  return (
    <section id="carrera" aria-labelledby="carrera-title" className="section-y">
      <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading id="carrera-title" className="mb-0" {...certsSection} />
        </div>
        <div className="grid gap-10">
          {GROUPS.map(([kind, title]) => {
            const items = certifications.filter((c) => c.kind === kind);
            if (items.length === 0) return null;
            return (
              <div key={kind}>
                <h3 className="eyebrow mb-3">{title}</h3>
                <ul className="grid gap-3">
                  {items.map((c, i) => (
                    <Reveal as="li" key={c.title} index={i % 3} className="glass rounded-[var(--radius-card)] px-5 py-6 md:px-7">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
                        <h4 className="font-display text-xl font-medium tracking-tight md:text-2xl">{c.title}</h4>
                        <span className="shrink-0 font-mono text-xs text-text-secondary">{c.year}</span>
                      </div>
                      <p className="mt-1 text-text-secondary">{c.issuer}</p>
                      {c.description && <RichText value={c.description} className="mt-3 text-text-secondary" />}
                      {c.link && (
                        <a href={c.link} target="_blank" rel="noopener noreferrer" className="glass-button mt-4 inline-flex min-h-11 items-center rounded-full px-4 text-sm">
                          Ver más<span className="sr-only">: {c.title}</span>
                        </a>
                      )}
                    </Reveal>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
