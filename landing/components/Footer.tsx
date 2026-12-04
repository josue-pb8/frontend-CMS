import Image from "next/image";
import { BLOG_URL } from "@/lib/blog";
import { site } from "@/lib/content";

export function Footer() {
  return (
    <footer className="glass mx-3 mb-3 rounded-[var(--radius-card)] py-10">
      <div className="container-x flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
        <Image src="/img/monograma.svg" alt="" width={64} height={64} className="size-9" />
        <p className="font-mono text-xs text-text-faint">{site.footer}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {BLOG_URL && (
            <a href={BLOG_URL} className="glass-button inline-flex min-h-11 items-center rounded-full px-4 text-sm text-text-secondary transition-all duration-200 hover:text-white">
              ← Volver al blog
            </a>
          )}
          {site.github !== "#" && (
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center glass-button rounded-full px-4 text-sm text-text-secondary transition-all duration-200 hover:text-white"
          >
            GitHub ↗
          </a>
          )}
          <a
            href="#"
            className="inline-flex min-h-11 items-center glass-button rounded-full px-4 text-sm text-text-secondary transition-all duration-200 hover:text-white"
          >
            Volver arriba ↑
          </a>
        </div>
      </div>
    </footer>
  );
}