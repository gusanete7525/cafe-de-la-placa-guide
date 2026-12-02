import { z } from "zod";

export const REASONS = ["Reserva", "Evento o grupo", "Otra consulta"] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Escribe tu nombre.").max(100, "El nombre no puede superar 100 caracteres."),
  email: z.string().trim().min(1, "Escribe tu correo.").max(254, "El correo es demasiado largo.").pipe(z.email("Escribe un correo válido.")),
  phone: z
    .string()
    .trim()
    .max(30, "El teléfono es demasiado largo.")
    .regex(/^[\d\s+()-]*$/u, "Escribe un teléfono válido."),
  reason: z.enum(REASONS, "Elige un motivo."),
  message: z.string().trim().min(1, "Escribe tu mensaje.").max(3000, "El mensaje no puede superar 3000 caracteres."),
  privacy: z.literal(true, "Debes aceptar la política de privacidad."),
});

export type ContactInput = z.infer<typeof contactSchema>;
