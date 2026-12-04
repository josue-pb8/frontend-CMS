"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/content";
import { BLOG_URL } from "@/lib/blog";
import { visibleNav } from "@/lib/nav";

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape closes, Tab is trapped inside the open mobile menu.
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>("a[href]") ?? []).concat(btnRef.current ? [btnRef.current] : []);
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
      if (e.key === "Tab") {
        const f = focusables();
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-3 top-3 z-50 rounded-[28px] transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled || open
          ? "glass-bar"
          : "border border-transparent"
      }`}
    >
      <nav aria-label="Principal" className="container-x grid h-[72px] grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <a href="#" aria-label={`Inicio: ${site.name}`} className="col-start-1 inline-flex min-h-11 min-w-0 items-center gap-3 justify-self-start">
          <Image src="/img/monograma.svg" alt="" width={64} height={64} priority className="size-9 shrink-0 max-sm:hidden" />
          {/* entre md y xl el menú ocupa el centro y el nombre no cabe */}
          <span className="line-clamp-2 min-w-0 font-display text-xs font-medium leading-tight tracking-tight sm:text-sm md:hidden xl:block">{site.name}</span>
        </a>

        <ul className="col-start-2 hidden min-w-0 max-w-[52vw] items-center gap-1 overflow-x-auto whitespace-nowrap md:flex">
          {visibleNav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="inline-flex min-h-11 items-center rounded-full px-3 text-sm text-text-secondary transition-colors duration-200 hover:bg-white/5 hover:text-white"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="col-start-3 flex items-center gap-2 justify-self-end">
          {BLOG_URL && (
            <a href={BLOG_URL} className="glass-button inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium sm:px-4">
              Blog
            </a>
          )}
          <a
            href={site.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-full bg-accent px-3 text-sm font-medium text-on-accent sm:px-4 transition-all duration-200 ease-[var(--ease-out-expo)] hover:bg-accent-strong"
          >
            Contacto
          </a>
          <button
            ref={btnRef}
            type="button"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-border-strong md:hidden"
          >
            <span className="relative block h-3 w-5" aria-hidden="true">
              <span className={`absolute left-0 h-0.5 w-5 bg-text-primary transition-transform duration-300 ${open ? "top-[5px] rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 top-[10px] h-0.5 w-5 bg-text-primary transition-transform duration-300 ${open ? "top-[5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </nav>

      <div
        id="menu-movil"
        ref={panelRef}
        hidden={!open}
        className="border-t border-border md:hidden"
      >
        <ul className="container-x flex flex-col py-4">
          {visibleNav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center border-b border-border/60 font-display text-2xl tracking-tight"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
