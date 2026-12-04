import { certifications, customSections, events, nav, projects, skills } from "./content";

const SECTIONS: Record<string, unknown[]> = {
  "#lenguajes": skills,
  "#proyectos": projects,
  "#eventos": events,
  "#carrera": certifications,
  "#certificaciones": certifications, // enlaces guardados antes de llamarse «Carrera»
};

/** El menú sin los enlaces a secciones vacías, más las secciones propias marcadas para mostrarse. */
export const visibleNav = [
  ...nav.filter((item) => SECTIONS[item.href]?.length !== 0),
  ...customSections.filter((s) => s.showInMenu).map((s) => ({ label: s.title, href: `#seccion-${s.id}` })),
];
