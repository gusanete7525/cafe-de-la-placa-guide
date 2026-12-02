import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import barra from "@/assets/barra.webp.asset.json";
import { SiteChrome } from "@/components/site-chrome";
import { createOrder } from "@/lib/cafe.functions";
import { ContactForm } from "@/components/contact-form";
import { PRODUCTS, SLOTS, euros } from "@/lib/menu";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Café de la Plaça · Gandía" },
      { name: "description", content: "Café, tostadas y desayunos en Gandía. Consulta la carta y prueba un pedido para recoger." },
      { property: "og:title", content: "Café de la Plaça · Gandía" },
      { property: "og:description", content: "Café recién molido, pan tostado y tiempo para desayunar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const GROUPS = [...new Set(PRODUCTS.map((p) => p.group))];
const btn =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-accent bg-accent px-4 py-2 font-bold text-accent-foreground hover:bg-accent/85 disabled:cursor-wait disabled:opacity-65";
const field = "mb-4 min-h-11 w-full rounded-sm border border-input bg-card px-3 py-2";

function errorText(error: Error | null): string {
  return error === null ? "" : error.message;
}


function Index() {
  return (
    <SiteChrome>
      <main>
        <section className="mx-auto grid max-w-[1120px] items-center gap-8 px-4 py-8 sm:px-6 md:grid-cols-[0.87fr_1.13fr] md:gap-16 md:py-20">
          <div>
            <p className="eyebrow"><span aria-hidden="true">✦ </span>Cafetería de barrio · Gandía</p>
            <h1 className="font-display text-[clamp(3.1rem,8.5vw,7.6rem)] leading-[1.05] font-medium tracking-[-0.075em]">
              Café de<br />la <em className="text-primary">Plaça.</em>
            </h1>
            <p className="mt-4 max-w-[27ch] text-lg text-muted-foreground">Café recién molido, pan tostado y tiempo para desayunar.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#carta" className="inline-flex min-h-12 items-center justify-center rounded-md border border-accent px-4 py-2 font-bold text-accent hover:bg-secondary">Ver la carta</a>
              <a href="#pedido" className={btn}>Pedir y recoger <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <figure>
            <img
              src={barra.url}
              alt="Barra de madera con una cafetera y tazas de cerámica, iluminada por el sol"
              fetchPriority="high"
              width={1240}
              height={1000}
              sizes="(min-width: 768px) 56vw, 100vw"
              className="aspect-[1.55] h-auto w-full rounded-t-[48%_22%] rounded-b-md object-cover md:aspect-[1.24]"
            />
          </figure>
        </section>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 bg-accent px-4 py-3 text-center text-accent-foreground">
          <span aria-hidden="true" className="text-xl">◷</span> <strong>Abierto todos los días</strong> <span>08:00–14:00</span>
        </div>
        <Carta />
        <Pedido />
        <Contacto />
      </main>
    </SiteChrome>
  );
}

function Carta() {
  return (
    <section id="carta" className="mx-auto max-w-[1120px] px-4 py-12 sm:px-6 md:py-20">
      <p className="eyebrow">Para desayunar</p>
      <h2 className="section-title">La carta</h2>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {GROUPS.map((group) => (
          <article key={group} className="border-t-2 border-primary pt-4">
            <h3 className="font-display text-2xl font-bold">{group}</h3>
            <ul className="mt-2">
              {PRODUCTS.filter((p) => p.group === group).map((p) => (
                <li key={p.id} className="border-b border-border py-3">
                  <div className="flex justify-between gap-3">
                    <strong>{p.name}</strong>
                    <span className="shrink-0">{euros(p.cents)}</span>
                  </div>
                  <small className="text-muted-foreground">{p.detail}</small>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

const MAX_QTY = 20;
const stepBtn =
  "flex size-11 items-center justify-center rounded-full border border-input bg-card text-2xl leading-none text-foreground transition-colors active:bg-secondary disabled:opacity-40 touch-manipulation";

function Pedido() {
  const navigate = useNavigate();
  const create = useServerFn(createOrder);
  const [quantities, setQuantities] = useState<Record<string, number>>(() =>
    Object.fromEntries(PRODUCTS.map((p) => [p.id, 0])),
  );
  const [slot, setSlot] = useState("");
  const mutation = useMutation({
    mutationFn: create,
    onSuccess: async (order) => {
      await navigate({ to: "/ticket/$id", params: { id: order.id } });
    },
  });
  const total = PRODUCTS.reduce((sum, p) => sum + (quantities[p.id] ?? 0) * p.cents, 0);
  const changeQty = (id: string, delta: number): void => {
    setQuantities((q) => ({ ...q, [id]: Math.min(MAX_QTY, Math.max(0, (q[id] ?? 0) + delta)) }));
  };


  return (
    <section id="pedido" className="bg-secondary">
      <div className="mx-auto grid max-w-[1120px] gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 md:gap-x-20 md:py-20">
        <div>
          <p className="eyebrow">Pedido de prueba</p>
          <h2 className="section-title">Pedir y recoger</h2>
          <p className="mt-3">Elige lo que te apetece y una hora de recogida. Es una demostración sin cobro.</p>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            mutation.mutate({ data: { slot, quantities } });
          }}
          className="min-w-0"
        >
          {PRODUCTS.map((p) => (
            <div key={p.id} className="flex min-h-14 items-center justify-between gap-3 border-b border-border py-2">
              <div className="min-w-0">
                <span id={`qty-${p.id}-label`} className="block">{p.name}</span>
                <small className="block text-muted-foreground">{euros(p.cents)}</small>
              </div>
              <div role="group" aria-labelledby={`qty-${p.id}-label`} className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label={`Quitar un ${p.name}`}
                  disabled={(quantities[p.id] ?? 0) === 0}
                  onClick={() => {
                    changeQty(p.id, -1);
                  }}
                  className={stepBtn}
                >
                  −
                </button>
                <output id={`qty-${p.id}`} aria-live="polite" className="w-8 text-center text-lg font-semibold tabular-nums">
                  {quantities[p.id] ?? 0}
                </output>
                <button
                  type="button"
                  aria-label={`Añadir un ${p.name}`}
                  disabled={(quantities[p.id] ?? 0) >= MAX_QTY}
                  onClick={() => {
                    changeQty(p.id, 1);
                  }}
                  className={stepBtn}
                >
                  +
                </button>
              </div>
            </div>
          ))}
          <p className="my-4 flex justify-between text-xl">Total <strong aria-live="polite">{euros(total)}</strong></p>
          <label htmlFor="slot" className="mb-1 block font-semibold">Hora de recogida</label>
          <select id="slot" required value={slot} onChange={(e) => {
            setSlot(e.target.value);
          }} className={field}>
            <option value="">Elige una hora</option>
            {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button type="submit" className={btn} disabled={mutation.isPending}>Simular pago</button>
          <p role="status" className="mt-2 break-words">
            {mutation.isPending ? "Creando el ticket…" : errorText(mutation.error)}
          </p>
        </form>
      </div>
    </section>
  );
}

function Contacto() {
  return (
    <section id="contacto" className="mx-auto grid max-w-[1120px] gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 md:gap-x-20 md:py-20">
      <div>
        <p className="eyebrow">Contacto</p>
        <h2 className="section-title">¿Hablamos?</h2>
        <p className="mt-3">Escríbenos para reservar, organizar un evento o lo que necesites.</p>
      </div>
      <ContactForm />
    </section>
  );
}
