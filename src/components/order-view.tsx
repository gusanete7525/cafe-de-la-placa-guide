import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient, useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import QRCode from "qrcode";
import { SiteChrome } from "@/components/site-chrome";
import { collectOrder, getOrder } from "@/lib/cafe.functions";
import { euros } from "@/lib/menu";

function makeOrderQuery(id: string) {
  return queryOptions({ queryKey: ["order", id], queryFn: () => getOrder({ data: { id } }) });
}

export function orderQuery(id: string): ReturnType<typeof makeOrderQuery> {
  return makeOrderQuery(id);
}

const btn =
  "mt-4 inline-flex min-h-12 items-center justify-center rounded-md border border-accent bg-accent px-4 py-2 font-bold text-accent-foreground hover:bg-accent/85 disabled:opacity-65";

export function OrderView({ id, bar }: { id: string; bar: boolean }): ReactNode {
  const { data: order } = useSuspenseQuery(orderQuery(id));
  const queryClient = useQueryClient();
  const collect = useServerFn(collectOrder);
  const title = useRef<HTMLHeadingElement>(null);
  const [qr, setQr] = useState("");
  const mutation = useMutation({
    mutationFn: collect,
    onSuccess: (updated) => {
      queryClient.setQueryData(orderQuery(id).queryKey, updated);
      title.current?.focus();
    },
  });

  useEffect(() => {
    if (bar || order === null) {
      return;
    }
    void QRCode.toDataURL(`${window.location.origin}/barra/${order.id}`, { margin: 1, width: 440 }).then(setQr);
  }, [bar, order]);

  return (
    <SiteChrome>
      <main className="px-4 py-8">
        <div className="mx-auto max-w-lg rounded-lg border border-border bg-card p-5">
          {order === null ? (
            <h1 className="font-display text-4xl">Pedido no encontrado</h1>
          ) : (
            <>
              <p className="eyebrow">{bar ? "Vista de barra" : "Tu ticket"}</p>
              <h1 ref={title} tabIndex={-1} className="font-display text-[clamp(2.4rem,8vw,4rem)] leading-tight">
                {order.collected ? "Entregado" : bar ? "Pedido para preparar" : "Pedido confirmado"}
              </h1>
              <p className="mt-2">Hora de recogida · {order.slot}</p>
              <ul className="mt-2">
                {order.items.map((item) => (
                  <li key={item.name} className="flex justify-between gap-3 border-b border-border py-2">
                    <span>{item.quantity} × {item.name}</span>
                    <strong>{euros(item.cents * item.quantity)}</strong>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex justify-between text-xl">Total <strong>{euros(order.total)}</strong></p>
              {order.collected ? <p role="status" className="mt-3">Este pedido ya se ha entregado</p> : null}
              {bar && !order.collected ? (
                <button type="button" className={btn} disabled={mutation.isPending} onClick={() => { mutation.mutate({ data: { id: order.id } }); }}>
                  Marcar como recogido
                </button>
              ) : null}
              {bar ? null : (
                <div className="text-center">
                  {qr === "" ? null : (
                    <img src={qr} alt="Código QR para consultar el pedido en barra" width={220} height={220} className="mx-auto my-4 bg-white" />
                  )}
                  <Link to="/barra/$id" params={{ id: order.id }} className={btn}>Probar la vista de barra</Link>
                </div>
              )}
              {mutation.isError ? <p role="status" className="mt-2">No se ha podido marcar. Vuelve a intentarlo.</p> : null}
            </>
          )}
          <Link to="/" hash="pedido" className="mt-4 inline-flex min-h-11 items-center hover:underline">← Volver a pedir</Link>
        </div>
      </main>
    </SiteChrome>
  );
}
