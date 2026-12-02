import { useState } from "react";
import type { ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { REASONS, contactSchema } from "@/lib/contact";

type Field = "name" | "email" | "phone" | "reason" | "message" | "privacy";
const EMPTY = { name: "", email: "", phone: "", reason: "Reserva", message: "", privacy: false };
const input = "min-h-11 w-full rounded-sm border border-input bg-card px-3 py-2";
const btn =
  "inline-flex min-h-12 w-full items-center justify-center rounded-md border border-accent bg-accent px-4 py-2 font-bold text-accent-foreground hover:bg-accent/85 disabled:cursor-wait disabled:opacity-65 sm:w-auto";

export function ContactForm(): ReactNode {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");

  async function submit(): Promise<void> {
    setStatus("");
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      const next: Partial<Record<Field, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "name" || key === "email" || key === "phone" || key === "reason" || key === "message" || key === "privacy") {
          next[key] ??= issue.message;
        }
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setSending(true);
    const d = parsed.data;
    const { error } = await supabase.from("contact_messages").insert({
      name: d.name,
      email: d.email,
      phone: d.phone === "" ? null : d.phone,
      reason: d.reason,
      message: d.message,
      privacy_accepted: d.privacy,
    });
    setSending(false);
    if (error === null) {
      setForm(EMPTY);
      setStatus("¡Gracias! Te contestamos en menos de 24 h");
    } else {
      setStatus("No se ha podido enviar. Revisa tu conexión y vuelve a intentarlo.");
    }
  }

  function err(key: Field): ReactNode {
    const message = errors[key];
    return message === undefined ? null : (
      <p id={`${key}-error`} className="-mt-3 mb-3 text-sm font-semibold text-destructive">{message}</p>
    );
  }

  const text = (key: "name" | "email" | "phone" | "message") => ({
    id: key,
    value: form[key],
    disabled: sending,
    "aria-invalid": errors[key] !== undefined,
    "aria-describedby": errors[key] === undefined ? undefined : `${key}-error`,
    onChange: (e: { target: { value: string } }) => {
      setForm((f) => ({ ...f, [key]: e.target.value }));
    },
  });

  return (
    <form
      noValidate
      className="min-w-0"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <label htmlFor="name" className="mb-1 block font-semibold">Nombre *</label>
      <input {...text("name")} autoComplete="name" maxLength={100} className={`${input} mb-4`} />
      {err("name")}
      <label htmlFor="email" className="mb-1 block font-semibold">Correo electrónico *</label>
      <input {...text("email")} type="email" autoComplete="email" maxLength={254} className={`${input} mb-4`} />
      {err("email")}
      <label htmlFor="phone" className="mb-1 block font-semibold">Teléfono</label>
      <input {...text("phone")} type="tel" autoComplete="tel" maxLength={30} className={`${input} mb-4`} />
      {err("phone")}
      <label htmlFor="reason" className="mb-1 block font-semibold">Motivo</label>
      <select
        id="reason"
        value={form.reason}
        disabled={sending}
        onChange={(e) => {
          setForm((f) => ({ ...f, reason: e.target.value }));
        }}
        className={`${input} mb-4`}
      >
        {REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
      {err("reason")}
      <label htmlFor="message" className="mb-1 block font-semibold">Mensaje *</label>
      <textarea {...text("message")} rows={4} maxLength={3000} className={`${input} mb-4`} />
      {err("message")}
      <label htmlFor="privacy" className="mb-4 flex min-h-11 cursor-pointer items-start gap-3">
        <input
          id="privacy"
          type="checkbox"
          checked={form.privacy}
          disabled={sending}
          aria-invalid={errors.privacy !== undefined}
          onChange={(e) => {
            setForm((f) => ({ ...f, privacy: e.target.checked }));
          }}
          className="mt-0.5 size-6 shrink-0 accent-accent"
        />
        <span>He leído y acepto la política de privacidad *</span>
      </label>
      {err("privacy")}
      <button type="submit" className={btn} disabled={sending}>{sending ? "Enviando…" : "Enviar consulta"}</button>
      <p role="status" className="mt-3 font-semibold break-words">{status}</p>
    </form>
  );
}
