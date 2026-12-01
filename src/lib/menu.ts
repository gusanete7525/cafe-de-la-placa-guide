export interface Product {
  id: string;
  group: string;
  name: string;
  detail: string;
  cents: number;
}

export const PRODUCTS: ReadonlyArray<Product> = [
  { id: "espresso", group: "Cafés", name: "Espresso", detail: "Corto, intenso y recién molido.", cents: 150 },
  { id: "leche", group: "Cafés", name: "Café con leche", detail: "Espresso y leche cremosa.", cents: 190 },
  { id: "tomate", group: "Tostadas", name: "Tomate y aceite de oliva", detail: "Pan de masa madre y tomate rallado.", cents: 290 },
  { id: "aguacate", group: "Tostadas", name: "Aguacate y limón", detail: "Pan tostado, aguacate y un toque cítrico.", cents: 420 },
  { id: "clasico", group: "Desayunos", name: "El de siempre", detail: "Café con leche y tostada de tomate.", cents: 440 },
  { id: "plaza", group: "Desayunos", name: "Desayuno de la plaça", detail: "Café, tostada de tomate y zumo de naranja.", cents: 650 },
];

export const SLOTS: ReadonlyArray<string> = Array.from({ length: 24 }, (_, i) => {
  const hour = 8 + Math.floor(i / 4);
  const minute = (i % 4) * 15;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
});

export interface OrderItem {
  name: string;
  quantity: number;
  cents: number;
}

export function euros(cents: number): string {
  return (cents / 100).toLocaleString("es-ES", { style: "currency", currency: "EUR" });
}

// Builds order lines from quantities; throws when nothing valid is chosen.
export function buildItems(quantities: Record<string, number>): Array<OrderItem> {
  const items: Array<OrderItem> = [];
  for (const product of PRODUCTS) {
    const quantity = quantities[product.id] ?? 0;
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 20) {
      throw new Error("La cantidad debe estar entre 0 y 20.");
    }
    if (quantity > 0) {
      items.push({ name: product.name, quantity, cents: product.cents });
    }
  }
  if (items.length === 0) {
    throw new Error("Añade algún producto.");
  }
  return items;
}

export function orderTotal(items: ReadonlyArray<OrderItem>): number {
  return items.reduce((sum, item) => sum + item.cents * item.quantity, 0);
}
