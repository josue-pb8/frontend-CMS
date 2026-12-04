import Image from "next/image";
import { skills, skillsSection } from "@/lib/content";
import { CardSlot } from "./CardSlot";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export function Skills() {
  return (
    <section id="lenguajes" aria-labelledby="lenguajes-title" className="section-y">
      <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-center lg:gap-16">
        <div>
        <SectionHeading id="lenguajes-title" {...skillsSection} />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:gap-4">
          {skills.map((s, i) => (
            <Reveal as="li" key={s.name} index={i % 4}>
              <div className="group flex h-full flex-col items-center justify-center gap-4 rounded-[var(--radius-card)] glass p-5 transition-all duration-[220ms] md:p-6">
                <div className="flex h-24 items-center justify-center md:h-28">
                  <Image
                    src={s.src}
                    alt=""
                    width={s.w}
                    height={s.h}
                    sizes="112px"
                    className="max-h-full w-auto max-w-[6rem] object-contain opacity-90 brightness-150 grayscale transition-all duration-300 ease-[var(--ease-out-expo)] group-hover:opacity-100 group-hover:grayscale-0"
                  />
                </div>
                <span className="font-mono text-sm text-text-secondary group-hover:text-white">{s.name}</span>
              </div>
            </Reveal>
          ))}
        </ul>
        </div>
        <CardSlot rot={-6} className="hidden justify-self-center lg:block">
          <div className="flex size-full items-center justify-center glass-solid p-[22%]">
            <Image src="/img/monograma.svg" alt="Logotipo de Josué Abimael Pérez Bustamante" width={64} height={64} className="h-auto w-full" />
          </div>
        </CardSlot>
      </div>
    </section>
  );
}
