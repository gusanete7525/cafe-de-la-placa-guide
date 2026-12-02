import { Link } from "@tanstack/react-router";
import { useState } from "react";
import type { ReactNode } from "react";

const LINKS = [
  { hash: "carta", label: "Carta" },
  { hash: "pedido", label: "Pedir" },
  { hash: "contacto", label: "Contacto" },
] as const;

export function SiteChrome({ children }: { children: ReactNode }): ReactNode {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto grid max-w-[1120px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2 sm:px-6 md:py-4">
          <Link to="/" className="flex min-h-11 items-center truncate font-display text-xl font-bold">
            Café de la Plaça<span className="text-primary">.</span>
          </Link>
          <nav aria-label="Principal" className="hidden gap-8 text-sm font-semibold md:flex">
            {LINKS.map((l) => (
              <Link key={l.hash} to="/" hash={l.hash} className="flex min-h-11 items-center hover:underline">{l.label}</Link>
            ))}
          </nav>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-md border border-border md:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => {
              setOpen((o) => !o);
            }}
          >
            <span aria-hidden="true" className="text-2xl leading-none">{open ? "✕" : "☰"}</span>
          </button>
        </div>
        {open ? (
          <nav id="menu-movil" aria-label="Menú móvil" className="border-t border-border px-4 pb-3 md:hidden">
            {LINKS.map((l) => (
              <Link
                key={l.hash}
                to="/"
                hash={l.hash}
                className="flex min-h-12 items-center border-b border-border font-semibold last:border-b-0"
                onClick={() => {
                  setOpen(false);
                }}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        ) : null}
      </header>
      {children}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-[1120px] flex-wrap justify-between gap-2 px-4 py-6 text-sm sm:px-6">
          <span>Café de la Plaça · Gandía</span>
          <span>Cafetería ficticia · Práctica para Codarbia</span>
        </div>
      </footer>
    </div>
  );
}
