# Ticket Frontend — Panel de tickets (React + Next.js)

Frontend consumidor del backend **Ticket-processor** (https://github.com/zorroedward0/Ticket-processor.git). Permite procesar tickets individuales o por lote (JSON/Excel), ver el mensaje original de cada ticket, corregir los que quedaron en revisión y consultar todo lo procesado con búsqueda y filtros.

Stack: Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4. Sin librerías de UI externas.

## 1. Pasos para ejecutar

```bash
npm install
cp .env.example .env.local   # ajusta BACKEND_URL si el backend corre en otro puerto
npm run dev                   # si el backend usa el 3000: npm run dev -- -p 3001
```

Abre http://localhost:3000 (o el puerto que muestre la consola).

Variable de entorno:

- `BACKEND_URL`: URL del backend (por defecto `http://localhost:3000`).

El navegador nunca llama directo al backend: las peticiones van con rutas relativas (`/api/tickets`, `/health`) y `next.config.ts` las reenvía al backend como proxy inverso. Así no hay problemas de CORS (el backend no habilita `cors()`), y la app funciona igual en local y en hosting.

## 2. Endpoints del API que consume

- `GET /health` — badge de estado del backend en el encabezado (verificado al entrar).
- `POST /api/tickets` — panel grande con los campos `id` y `text` (ticket individual).
- `POST /api/tickets/many` — botón lateral para añadir el archivo JSON o Excel del lote (multipart, campo `file`).
- `GET /api/tickets` — lista todos (carga inicial y botón "Todos").
- `GET /api/tickets/review/true` / `false` — filtros "En revisión" / "Procesados".
- `GET /api/tickets/search/:query` — búsqueda por texto, id original o razón.
- `PUT /api/tickets/:id` — edición humana de un ticket en revisión (categoría, prioridad, razón y bandera de revisión).

## 3. Comportamiento

- **Panel grande centrado**: al entrar está el formulario con `id` y `text` para el ticket individual; a su lado, el botón para añadir el JSON o Excel del lote. Ambos muestran spinner y quedan deshabilitados mientras se procesa.
- **Cards horizontales**: cada ticket procesado aparece como tarjeta con su id original, id interno, categoría, prioridad, estado de revisión y razón. La animación de entrada distingue a los recién procesados.
- **Ver**: abre un modal con el mensaje original del ticket y su detalle completo.
- **Editar**: solo habilitado en tickets con `review=true` (regla del backend). Guarda con `PUT /api/tickets/:id` usando los valores crudos del enum (`ACCESO`, `FACTURACION`, `FALLA_TECNICA`, `OTRO` / `ALTA`, `NORMAL`), aunque las tarjetas muestren las etiquetas en español que devuelve el GET. Al marcar "Marcar como revisado" la bandera pasa a `review=false` y el ticket deja de ser editable.
- **Consultas**: la sección inferior tiene la barra de búsqueda y los filtros; los resultados usan las mismas tarjetas con Ver y Editar (mismo criterio de revisión) y muestran esqueletos de carga mientras responde el API.
- **Errores**: los mensajes del backend (por ejemplo "No se puede modificar un ticket procesado automáticamente.") se muestran en el panel o modal donde ocurrieron.

## 4. Estructura

- `src/app/page.tsx` — página principal, orquesta estado y secciones.
- `src/components/` — `ProcessPanel` (form + archivo), `TicketCard`/`TicketList` (cards y esqueletos), `QueryBar` (búsqueda y filtros), `ViewModal`, `EditModal`, `Modal`, `Spinner`.
- `src/lib/api.ts` — cliente del API (una función por endpoint, con manejo de errores del backend).
- `src/lib/types.ts` y `src/lib/constants.ts` — tipos y mapeos español ↔ enum crudo.
- `next.config.ts` — proxy inverso al backend (`rewrites`).
