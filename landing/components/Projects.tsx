import { projects, projectsSection } from "@/lib/content";
import { Reveal } from "./Reveal";
import { RichText } from "./RichText";
import { SectionHeading } from "./SectionHeading";

/**
 * Text-only project rows (no imagery, by design).
 * Columns are fixed so title, description and tech line up across every row.
 */
export function Projects() {
  if (projects.length === 0) return null; // sin contenido no se muestra la sección

  return (
    <section id="proyectos" aria-labelledby="proyectos-title" className="section-y">
      <div className="container-x">
        <SectionHeading id="proyectos-title" {...projectsSection} />
        <ol className="grid gap-4">
          {projects.map((p, i) => (
            <Reveal as="li" key={p.title} index={i} className="group glass rounded-[var(--radius-card)]">
              <article className="grid gap-x-8 gap-y-3 px-5 py-8 md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1.3fr)] md:items-start md:px-8 md:py-10 lg:grid-cols-[4rem_minmax(0,1fr)_minmax(0,1.5fr)_14rem] lg:gap-x-10">
                <span className="font-mono text-xs tabular-nums text-text-faint md:pt-3">{p.index}</span>
                <h3 className="font-display text-3xl font-semibold tracking-tight transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-2 md:text-4xl">
                  {p.title}
                </h3>
                <RichText value={p.description} className="max-w-[56ch] text-text-secondary md:pt-1.5" />
                <ul
                  className="mt-1 flex flex-wrap gap-2 md:col-start-3 lg:col-start-4 lg:row-start-1 lg:mt-0 lg:justify-end lg:pt-1.5"
                  aria-label="Tecnologías"
                >
                  {p.tech.map((t) => (
                    <li key={t} className="rounded-full border border-border-strong px-2 py-0.5 font-mono text-xs text-text-secondary">
                      {t}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
