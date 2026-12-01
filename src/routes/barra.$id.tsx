import { createFileRoute } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { OrderView, orderQuery } from "@/components/order-view";

export const Route = createFileRoute("/barra/$id")({
  head: () => ({
    meta: [
      { title: "Vista de barra · Café de la Plaça" },
      { name: "description", content: "Pedido de prueba para recoger en Café de la Plaça." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Vista de barra · Café de la Plaça" },
      { property: "og:description", content: "Pedido de prueba para recoger en Café de la Plaça." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(orderQuery(params.id)),
  component: Page,
  errorComponent: ErrorView,
  notFoundComponent: () => <p className="p-8">Pedido no encontrado.</p>,
});

function Page() {
  const { id } = Route.useParams();
  return <OrderView id={id} bar={true} />;
}

function ErrorView({ error }: ErrorComponentProps) {
  return <p className="p-8">{error instanceof Error ? error.message : "No se ha podido cargar el pedido."}</p>;
}
