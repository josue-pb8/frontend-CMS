import Image from "next/image";
import { hero } from "@/lib/content";
import { CardSlot } from "./CardSlot";
import { RichText } from "./RichText";

const delay = (i: number) => ({ "--i": i }) as React.CSSProperties;

/**
 * Hero: one compact block. Name, tagline, description and CTA are stacked and
 * left-aligned; the traveling card (see FloatingCard) rests right beside them.
 * All copy is visible on first paint; the entrance is a CSS animation with
 * `backwards` fill.
 */
export function Hero() {
  return (
    <section id="sobre-mi" aria-labelledby="hero-title" className="relative overflow-hidden">

      <div className="container-x relative flex min-h-svh items-center pb-14 pt-28 lg:pt-24">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
          <div className="order-1 flex flex-col">
            <p className="eyebrow hero-in" style={delay(0)}>
              {hero.greeting}
            </p>

            <h1 id="hero-title" className="display-hero mt-4 flex flex-col">
              {hero.titleLines.map((line, i) => (
                <span key={line} className="hero-in block" style={delay(1 + i)}>
                  {line}
                </span>
              ))}
            </h1>

            <p
              className="hero-in mt-6 font-mono text-sm uppercase tracking-[0.14em] text-text-secondary"
              style={delay(3)}
            >
              {hero.tagline}
            </p>

            <div className="hero-in mt-4 max-w-[36rem] text-base leading-relaxed text-text-secondary sm:text-lg" style={delay(4)}>
              <RichText value={hero.description} />
            </div>

            <a
              href={hero.cta.href}
              style={delay(5)}
              className="hero-in mt-7 inline-flex min-h-12 items-center gap-2 self-start rounded-full bg-accent px-6 font-medium text-on-accent transition-all duration-200 ease-[var(--ease-out-expo)] hover:bg-accent-strong"
            >
              {hero.cta.label}
              <span aria-hidden="true">↓</span>
            </a>
          </div>

          <div className="order-2 justify-self-center lg:justify-self-end">
            <CardSlot rot={5}>
              <div className="relative size-full border border-border-strong bg-surface-2">
                <Image src={hero.photoUrl} alt={hero.photoAlt} fill priority sizes="320px" className="object-cover object-top" />
              </div>
            </CardSlot>
          </div>
        </div>
      </div>
    </section>
  );
}