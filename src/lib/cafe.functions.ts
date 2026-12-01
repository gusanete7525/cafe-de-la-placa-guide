import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { SLOTS, buildItems, orderTotal } from "./menu";
import type { OrderItem } from "./menu";

export interface Order {
  id: string;
  slot: string;
  items: Array<OrderItem>;
  total: number;
  collected: boolean;
}

const itemSchema = z.array(z.object({ name: z.string(), quantity: z.number(), cents: z.number() }));
const idSchema = z.object({ id: z.string().regex(/^[\w-]{24}$/u) });

function toOrder(row: { id: string; slot: string; items: unknown; total: number; collected: boolean }): Order {
  return { id: row.id, slot: row.slot, items: itemSchema.parse(row.items), total: row.total, collected: row.collected };
}

function newOrderId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return btoa(String.fromCodePoint(...bytes)).replaceAll("+", "-").replaceAll("/", "_");
}

export const createOrder = createServerFn({ method: "POST" })
  .validator(
    z.object({
      slot: z.string().refine((s) => SLOTS.includes(s), "Elige una hora de recogida."),
      quantities: z.record(z.string(), z.number()),
    }),
  )
  .handler(async ({ data }): Promise<Order> => {
    const items = buildItems(data.quantities);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const order = { id: newOrderId(), slot: data.slot, items, total: orderTotal(items), collected: false };
    const rowItems = items.map((i) => ({ name: i.name, quantity: i.quantity, cents: i.cents }));
    const { error } = await supabaseAdmin.from("orders").insert({ ...order, items: rowItems });
    if (error !== null) {
      throw new Error("No se ha podido crear el pedido.");
    }
    return order;
  });

export const getOrder = createServerFn({ method: "GET" })
  .validator(idSchema)
  .handler(async ({ data }): Promise<Order | null> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin
      .from("orders")
      .select("id, slot, items, total, collected")
      .eq("id", data.id)
      .maybeSingle();
    return row === null ? null : toOrder(row);
  });

export const collectOrder = createServerFn({ method: "POST" })
  .validator(idSchema)
  .handler(async ({ data }): Promise<Order> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin
      .from("orders")
      .update({ collected: true })
      .eq("id", data.id)
      .select("id, slot, items, total, collected")
      .maybeSingle();
    if (row === null) {
      throw new Error("Pedido no encontrado.");
    }
    return toOrder(row);
  });

export const sendContact = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().trim().min(1).max(100),
      email: z.email().max(254),
      message: z.string().trim().min(1).max(3000),
      token: z.uuid(),
    }),
  )
  .handler(async ({ data }): Promise<{ message: string }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("contact_messages")
      .upsert(data, { onConflict: "token", ignoreDuplicates: true });
    if (error !== null) {
      throw new Error("No se ha podido enviar. Tu mensaje sigue aquí y puedes reintentarlo.");
    }
    return { message: "Consulta enviada. Te responderemos por correo." };
  });
