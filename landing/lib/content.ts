/**
 * Contenido de la landing.
 *
 * Los DATOS viven en el CMS (API de Contenido → /api/landing/content). El Builder los descarga y los guarda en
 * `content.generated.json` antes de compilar; este archivo solo define los tipos y reexporta los datos con los
 * mismos nombres de siempre, así que los componentes no cambian.
 *
 * Para cambiar textos, tecnologías, cursos, certificados, eventos o proyectos: edítalos en el CMS y publica.
 * (`content.generated.json` se commitea con el contenido actual para que `npm run dev` funcione sin el CMS.)
 */
import data from "./content.generated.json";

export type NavItem = { label: string; href: string };
export type Skill = { name: string; src: string; w: number; h: number };
export type Project = { index: string; title: string; description: string; tech: string[] };
export type EventItem = {
  tag: string;
  title: string;
  description: string;
  image: { src: string; alt: string; w: number; h: number };
};
export type Certification = {
  title: string; issuer: string; year: string; kind: "career" | "course" | "certificate" | "training";
  description?: string; link?: string | null;
};

export const site: {
  name: string; title: string; description: string; whatsapp: string; github: string; footer: string;
} = data.site;

export const nav: NavItem[] = data.nav;

export const hero: {
  greeting: string; titleLines: string[]; tagline: string; description: string;
  cta: { label: string; href: string }; logoAlt: string; photoAlt: string; photoUrl: string;
} = data.hero;

export const skillsSection: { eyebrow: string; title: string } = data.skillsSection;
export const skills: Skill[] = data.skills;

export const projectsSection: { eyebrow: string; title: string } = data.projectsSection;
export const projects: Project[] = data.projects;

export const eventsSection: { eyebrow: string; title: string } = data.eventsSection;
export const events: EventItem[] = data.events;

export const certsSection: { eyebrow: string; title: string } = data.certsSection;
export const certifications: Certification[] = data.certifications as Certification[];

export type CustomSection = {
  id: number; eyebrow: string; title: string; showInMenu: boolean;
  items: { title: string; subtitle: string; description: string; link: string | null }[];
};
export const customSections: CustomSection[] = data.customSections;
