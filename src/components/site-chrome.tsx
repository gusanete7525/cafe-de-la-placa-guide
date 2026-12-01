import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function SiteChrome({ children }: { children: ReactNode }): ReactNode {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto grid max-w-[1120px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 sm:px-6">
          <Link to="/" className="truncate font-display text-xl font-bold">
            Café de la Plaça<span className="text-primary">.</span>
          </Link>
          <nav aria-label="Principal" className="flex gap-4 text-sm font-semibold sm:gap-8">
            <Link to="/" hash="carta" className="hover:underline">Carta</Link>
            <Link to="/" hash="contacto" className="hover:underline">Contacto</Link>
          </nav>
        </div>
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
