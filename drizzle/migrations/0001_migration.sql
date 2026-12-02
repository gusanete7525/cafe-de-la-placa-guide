ALTER TABLE public.contact_messages
  ADD COLUMN phone text,
  ADD COLUMN reason text NOT NULL DEFAULT 'Otra consulta',
  ADD COLUMN privacy_accepted boolean NOT NULL DEFAULT false,
  ALTER COLUMN token SET DEFAULT gen_random_uuid();
GRANT INSERT ON public.contact_messages TO anon, authenticated;
CREATE POLICY "Visitors can send contact messages"
ON public.contact_messages FOR INSERT TO anon, authenticated
WITH CHECK (
  privacy_accepted = true
  AND char_length(name) BETWEEN 1 AND 100
  AND char_length(email) BETWEEN 3 AND 254
  AND char_length(message) BETWEEN 1 AND 3000
  AND (phone IS NULL OR char_length(phone) <= 30)
  AND reason IN ('Reserva', 'Evento o grupo', 'Otra consulta')
);