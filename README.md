# Café de la Plaça · Landing

Landing page de una cafetería de barrio **ficticia** ("Café de la Plaça", Gandía), hecha como encargo de práctica. No hay cliente real ni datos de cliente.

- **Web publicada:** https://cafe-de-la-placa-guide.lovable.app
- **Stack:** React 19 + TypeScript, TanStack Start (router y funciones de servidor), Tailwind CSS 4, Vite, construido y publicado con [Lovable](https://lovable.dev) y Lovable Cloud (Supabase) como base de datos.

## Criterios de aceptación

| Criterio | Cómo se cumple | Cómo comprobarlo |
|---|---|---|
| 1. La landing se ve bien en móvil | Diseño mobile-first, una columna a 375 px, menú hamburguesa, botones de al menos 44 px, sin scroll horizontal. En el pedido, botones − y + en lugar de campos numéricos. | Abrir la web en el móvil o en DevTools a 375 px. |
| 2. El formulario de contacto envía | Validación con zod y errores en español. Cada envío se guarda en la tabla `contact_messages` de Lovable Cloud y la web muestra «¡Gracias! Te contestamos en menos de 24 h». | Enviar un mensaje desde la sección Contacto y comprobar la fila en Lovable Cloud → Database. |
| 3. Hay una URL de previsualización pública | Publicado con Lovable en `lovable.app`, visible para cualquiera que tenga el enlace. | Abrir la URL en una ventana de incógnito. |

## Secciones de la página

1. **Cabecera** con el logo textual y un menú hamburguesa en móvil (Carta, Pedir, Contacto).
2. **Portada** con titular, botones «Ver la carta» y «Pedir y recoger», foto de la barra y horario (todos los días, 08:00–14:00).
3. **La carta**: cafés, tostadas y desayunos con su precio.
4. **Pedir y recoger** (demostración sin cobro): eliges la cantidad de cada producto con − y +, eliges la hora de recogida y pulsas «Simular pago». La web genera un ticket con código QR en `/ticket/:id`, y desde la vista de barra (`/barra/:id`) se marca como recogido.
5. **Contacto**: formulario con nombre*, correo*, teléfono, motivo (Reserva / Evento o grupo / Otra consulta), mensaje* y aceptación de la privacidad*.

## Estructura del código

```
src/
  routes/
    index.tsx         Landing: portada, carta, pedido y contacto
    ticket.$id.tsx    Ticket del pedido con código QR
    barra.$id.tsx     Vista de barra para marcar el pedido como recogido
    __root.tsx        Layout raíz y metadatos
  components/
    contact-form.tsx  Formulario de contacto (validación + inserción en Lovable Cloud)
    order-view.tsx    Detalle de un pedido
    site-chrome.tsx   Cabecera, menú móvil y pie
  lib/
    menu.ts           Productos, precios y horas de recogida
    contact.ts        Esquema zod del formulario de contacto
    cafe.functions.ts Funciones de servidor de los pedidos
  integrations/supabase/  Cliente y tipos de Lovable Cloud (generados)
supabase/               Configuración y migraciones de la base de datos
```

Para cambiar la carta o los precios, edita `src/lib/menu.ts`. Los precios se guardan en céntimos.

## Desarrollo en local

Necesitas Node.js 20 o superior, o [Bun](https://bun.sh).

```sh
git clone https://github.com/gusanete7525/cafe-de-la-placa-guide.git
cd cafe-de-la-placa-guide
bun install        # o: npm install
bun run dev        # o: npm run dev  (abre la URL local que muestra la consola)
```

Otros comandos:

```sh
bun run lint       # ESLint + Oxlint (reglas estrictas en tools/oxlint)
bun run test       # Vitest
bun run build      # Build de producción
```

El archivo `.env` contiene la URL y la clave **publicable** de Lovable Cloud. Las dos son públicas por diseño. Las claves secretas se gestionan en Lovable y no están en el repositorio.

## Qué está simulado

- **El pago.** «Simular pago» no cobra nada ni se conecta a ninguna pasarela: solo guarda el pedido en la tabla `orders` y muestra el ticket.
- **La cafetería.** La marca, la dirección, el teléfono, el horario y los precios son de ejemplo.
- **La vista de barra.** `/barra/:id` no pide inicio de sesión: cualquiera con el enlace (o el QR) puede marcar el pedido como recogido. En un café real iría detrás de un acceso para el personal.
- **Los avisos por correo.** El formulario de contacto guarda el mensaje en la base de datos, pero no envía ningún correo (ver *Pendiente*).

Lo que sí es real: la validación de los formularios y los datos guardados en Lovable Cloud.

## Reiniciar los datos de ejemplo

La carta no está en la base de datos: sale de `src/lib/menu.ts`, así que se restaura con `git checkout src/lib/menu.ts`.

Los pedidos y los mensajes de contacto de prueba sí se guardan en Lovable Cloud. Para borrarlos todos y dejar la demo limpia:

1. En Lovable, abre el proyecto y ve a **Cloud → Database** (o al editor SQL).
2. Ejecuta:

   ```sql
   delete from public.orders;
   delete from public.contact_messages;
   ```

No hace falta reiniciar nada más: la web sigue funcionando y los nuevos pedidos se crean desde cero. Ten en cuenta que en desarrollo local la app usa la misma base de datos (la del `.env`), así que las pruebas en local también aparecen ahí.

## Sincronización con Lovable

Este repositorio está conectado al proyecto de Lovable: lo que cambias en Lovable se sube aquí como commits, y lo que subes a `main` vuelve a Lovable. Para que un cambio llegue a la web pública, hay que pulsar **Publicar → Actualizar** en Lovable. No reescribas el historial de `main` (force push, rebase de commits ya subidos).

## Pendiente

- Aviso por correo al café con cada consulta del formulario. Ahora mismo los mensajes solo se guardan en la base de datos. Para enviarlos por correo hace falta un dominio de envío verificado (por ejemplo, con Resend o con los correos de Lovable Cloud).
- Botón «Añadir» en cada plato de la carta para sumarlo directamente al pedido.

## Aviso

Proyecto de práctica con una marca ficticia. Los nombres, precios y datos de contacto son de ejemplo.
