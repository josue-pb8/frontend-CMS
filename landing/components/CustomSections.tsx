import { customSections } from "@/lib/content";
import { Reveal } from "./Reveal";
import { RichText } from "./RichText";
import { SectionHeading } from "./SectionHeading";

const external = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {});

/** Secciones creadas desde el panel: título y tarjetas. */
export function CustomSections() {
  return customSections.map((section) => (
    <section key={section.id} id={`seccion-${section.id}`} aria-labelledby={`seccion-${section.id}-title`} className="section-y">
      <div className="container-x">
        <SectionHeading id={`seccion-${section.id}-title`} eyebrow={section.eyebrow} title={section.title} />
        <ul className="grid gap-4 md:grid-cols-2">
          {section.items.map((item, i) => (
            <Reveal as="li" key={`${i}-${item.title}`} index={i % 2} className="glass rounded-[var(--radius-card)] px-6 py-6">
              <h3 className="font-display text-2xl font-semibold tracking-tight">{item.title}</h3>
              {item.subtitle && <p className="mt-1 font-mono text-xs text-text-secondary">{item.subtitle}</p>}
              {item.description && <RichText value={item.description} className="mt-3 text-text-secondary" />}
              {item.link && (
                <a href={item.link} {...external(item.link)} className="glass-button mt-4 inline-flex min-h-11 items-center rounded-full px-4 text-sm">
                  Ver más<span className="sr-only">: {item.title}</span>
                </a>
              )}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  ));
}
