import { contactSchema } from "@/lib/contact";

const ok = { name: "Ana", email: "ana@example.com", phone: "", reason: "Reserva", message: "Hola", privacy: true };

describe("contactSchema", () => {
  it("acepta un envío válido", () => {
    expect(contactSchema.safeParse(ok).success).toBe(true);
  });
  it("exige aceptar la privacidad", () => {
    expect(contactSchema.safeParse({ ...ok, privacy: false }).success).toBe(false);
  });
  it("exige nombre, correo válido y mensaje", () => {
    expect(contactSchema.safeParse({ ...ok, name: " " }).success).toBe(false);
    expect(contactSchema.safeParse({ ...ok, email: "ana" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...ok, message: "" }).success).toBe(false);
  });
  it("solo admite los tres motivos", () => {
    expect(contactSchema.safeParse({ ...ok, reason: "Queja" }).success).toBe(false);
  });
});
