---
name: Armario digital IA
overview: Plan de implementación por slices de una app móvil Expo de armario digital, local-first (SQLite + ficheros), con Uniwind, sistema UI DRY/compuesto en src/components/ui, paleta de marca y un BFF mínimo en Expo Router para las claves de IA.
todos:
  - id: slice-0-foundations
    content: "Slice 0: Uniwind, tema, MCP, sistema UI DRY/compuesto en src/components/ui y tabs"
    status: in_progress
  - id: slice-1-local-data
    content: "Slice 1: SQLite, FileSystem, migraciones y contratos de dominio"
    status: pending
  - id: slice-2-wardrobe
    content: "Slice 2: catálogo, filtros, alta manual, detalle y borrado"
    status: pending
  - id: slice-3-scanner
    content: "Slice 3: cámara/galería, BFF classify + remove-background, confirmación"
    status: pending
  - id: slice-4-garment-detail
    content: "Slice 4: edición de ficha, recambio de imagen y registro de uso"
    status: pending
  - id: slice-5-outfit-canvas
    content: "Slice 5: canvas con gestos, capas, undo/redo y persistencia de outfits"
    status: pending
  - id: slice-6-export-share
    content: "Slice 6: biblioteca de outfits, duplicar, exportar y compartir"
    status: pending
  - id: slice-7-ai-stylist
    content: "Slice 7: estilista IA e improve-outfit con prendas reales"
    status: pending
  - id: slice-8-image-enhance
    content: "Slice 8: mejora de imagen de catálogo con preview antes/después"
    status: pending
  - id: slice-9-virtual-try-on
    content: "Slice 9: foto de perfil y probador virtual FASHN"
    status: pending
  - id: slice-10-settings-resilience
    content: "Slice 10: ajustes, offline, borrado local, a11y y verificación"
    status: pending
isProject: false
---

# Plan: armario digital y outfits con IA

## Contexto actual

La app es un scaffold Expo SDK 58 + Expo Router en [`src/app/`](src/app/_layout.tsx), con EAS (`projectId` en [`app.json`](app.json)). No hay Uniwind, ni features, ni persistencia. El documento de producto está en [`docs/Armario_Digital_y_Outfits_con_IA.md`](docs/Armario_Digital_y_Outfits_con_IA.md). Las reglas de código están en [`docs/reusable-patterns.md`](docs/reusable-patterns.md) (features, sufijos, Model-Presenter, Zustand solo para UI, TanStack Query para HTTP, copy en español formal).

Decisiones confirmadas:

- Persistencia **local-first**: SQLite + sistema de ficheros en el dispositivo.
- **BFF mínimo** solo para IA (las claves no viven en el cliente).
- Alcance **producto completo**: escáner, armario, canvas, estilista, exportar/compartir y probador virtual.
- UI: **Uniwind** (Tailwind v4 para React Native).
- Sistema de componentes UI propio, **DRY** y con **composed components** al estilo shadcn, alojado en `src/components/ui/` (el usuario lo nombra `/components/ui`; en este repo todo el código vive bajo `src/`).
- Paleta: `#FFF7FC` fondo, `#8B93FF` secundario, `#5755FE` primario, `#FF71CD` acento.

El proyecto Supabase ya conectado en MCP pertenece a otro producto (fichajes). No se usará.

## Arquitectura

```mermaid
flowchart TD
  UI[Presenter Uniwind]
  Model[Model hook states/actions]
  Query[TanStack Query]
  LocalSvc[Service SQLite y FileSystem]
  AiSvc[Service BFF]
  Api["src/app/api/*+api.ts"]
  Vendors[OpenAI Photoroom FASHN]

  UI --> Model
  Model --> Query
  Query --> LocalSvc
  Query --> AiSvc
  AiSvc --> Api
  Api --> Vendors
```

- Lecturas y escrituras locales pasan por TanStack Query (`queryFn` / `mutationFn` delegan en el service). SQLite no se usa como caché de UI.
- Zustand solo para estado de UI: filtros del armario, selección del canvas, flags del escáner.
- Imágenes: original + PNG de catálogo en `documentDirectory`. En SQLite solo rutas y metadatos.
- Outfits: se guardan coordenadas, escala, rotación y z-index. No se genera una imagen nueva en cada edición.
- Segmentación: PNG transparente de la prenda real. Sin IA generativa que recree la prenda en el flujo de alta.

### Adaptación Expo de los patrones

[`docs/reusable-patterns.md`](docs/reusable-patterns.md) está escrito para Next.js. En esta app:

- Rutas Expo Router en `src/app/` (inglés). Cada pantalla es un Presenter fino que monta un componente de feature.
- Formularios: React Hook Form + Zod. Los primitivos `Field` / `Input` viven en `src/components/ui/` con Uniwind, misma anatomía `Controller` + `Field`.
- Toda la UI reutilizable sale de `@/components/ui`. Las features **componen** esos primitivos; no duplican botones, campos, cards, diálogos ni chips.
- Copy de producto: español, usted.
- Código, rutas, ramas y commits: inglés.
- Colores: solo tokens en CSS. Prohibido hex en componentes.
- HTTP al BFF: TanStack Query vía `@/lib/query/hooks`.

### Tema Uniwind

Tokens en `src/app/globals.css` (el documento de patrones cita `globals.css`; Uniwind exige un CSS de entrada importado desde el layout raíz):

- `--color-background`: `#FFF7FC`
- `--color-secondary`: `#8B93FF`
- `--color-primary`: `#5755FE`
- `--color-accent`: `#FF71CD`
- Neutros de texto, borde y card derivados para contraste sobre `#FFF7FC`

Uso: `bg-background`, `bg-primary`, `text-accent`, `border-secondary`. Splash y adaptive icon se alinean a estos tokens.

### Sistema de componentes UI (`src/components/ui`)

Hay que crear un sistema de componentes de aplicación, no pantallas con estilos sueltos. Referencia de API: [shadcn/ui](https://ui.shadcn.com/) (composed / compound components). Estilos: Uniwind + tokens del tema.

**Ubicación (obligatoria)**

- Directorio: [`src/components/ui/`](src/components/ui/) — equivalente de `/components/ui`.
- Import: `@/components/ui/...` (p. ej. `@/components/ui/button`, `@/components/ui/field`).
- Un fichero por familia de componente, kebab-case + sufijo de patrones: `button.component.tsx`, `field.component.tsx`, `dialog.component.tsx`.
- Utilidad compartida de clases: `src/components/ui/cn.utils.ts` (o el helper DRY que una `className` sin repetir concatenaciones).
- Variantes (variant, size, invalid) centralizadas en el propio primitive; las features no reescriben esas clases.

**DRY**

- Un solo `Button`, un solo `Input`, un solo `Dialog`, etc. Prohibido copiar el mismo bloque visual en una feature.
- Color, radio, spacing y tipografía salen de tokens / variantes del primitive. Prohibido hex y clases arbitrarias de color en features.
- Si dos pantallas necesitan el mismo control, se extrae o se reutiliza el de `ui/`. No se clona.
- Los Presenters de feature solo componen: `<Card><CardHeader>…`. No reimplementan padding, borde ni tipografía del primitive.

**Patrón composed components (como shadcn)**

Cada familia expone piezas pequeñas que se combinan, no un mega-componente con 20 props de layout:

```tsx
<Card>
  <CardHeader>
    <CardTitle>Mi armario</CardTitle>
    <CardDescription>128 prendas</CardDescription>
  </CardHeader>
  <CardContent>{/* grid */}</CardContent>
</Card>

<Field data-invalid={fieldState.invalid}>
  <FieldLabel htmlFor={field.name} required>Nombre</FieldLabel>
  <Input {...field} id={field.name} aria-invalid={fieldState.invalid} />
  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
</Field>

<Dialog>
  <DialogTrigger asChild>
    <Button variant="outline">Eliminar</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>¿Desea eliminar esta prenda?</DialogTitle>
    </DialogHeader>
    <DialogFooter>
      <DialogClose asChild>
        <Button variant="outline">Cancelar</Button>
      </DialogClose>
      <Button variant="destructive" onPress={onConfirm}>Eliminar</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

Reglas del compound:

- El root (`Card`, `Dialog`, `Field`, `Select`, `Tabs`) aporta contexto; los hijos (`CardHeader`, `DialogTitle`, `FieldLabel`) solo renderizan su parte.
- API abierta: `children`, `className` y props nativas. Sin wrappers que oculten la anatomía (`FormFieldInput` prohibido; ver patrones de formularios).
- Confirmaciones: `Dialog` de `@/components/ui/dialog`, no un modal ad hoc.
- Los primitives de `ui/` pueden tener un hook interno de composición (excepción de patrones para compose). La lógica de dominio **no** vive aquí: va a `src/features/<dominio>/`.

**Catálogo mínimo a crear en Slice 0 y ampliar cuando un slice lo necesite**

- Layout: `Screen`, `Text`, `Separator`
- Acciones: `Button` (variant: default, secondary, outline, ghost, destructive; size)
- Formularios: `Field`, `FieldLabel`, `FieldError`, `FieldGroup`, `Input`, `Textarea`, `Select` (+ trigger/content/item), `Checkbox`, `Switch`
- Superficie: `Card` (+ header/title/description/content/footer), `Badge`, `Chip` / filtro
- Overlay: `Dialog` (+ trigger/content/header/title/description/footer/close)
- Feedback: `EmptyState`, `Spinner`, `Skeleton`
- Navegación visual: `Tabs` si no bastan las tabs nativas de Expo Router

Los slices posteriores **consumen** este catálogo. Si falta un primitive, se añade en `src/components/ui/` en ese slice, no dentro de la feature.

### Navegación prevista

Tabs: `wardrobe`, `outfits`, `stylist`, `settings`.

Stacks / modales: `scan`, `garments/[garmentId]`, `garments/new`, `outfits/new`, `outfits/[outfitId]`, `outfits/[outfitId]/edit`, `try-on/[outfitId]`.

Rutas centralizadas en `src/shared/routes/client.routes.ts`.

### Features

- `src/features/wardrobe/`
- `src/features/garments/`
- `src/features/scan/`
- `src/features/outfits/`
- `src/features/stylist/`
- `src/features/try-on/`
- `src/features/settings/`

### BFF (Expo Router API routes)

[`app.json`](app.json) ya tiene `web.output: "server"`. Handlers `+api.ts` (secretos solo en servidor):

- `POST /api/ai/classify` — visión + Structured Outputs (OpenAI)
- `POST /api/ai/remove-background` — Photoroom, PNG transparente
- `POST /api/ai/enhance` — Photoroom / mejora de catálogo
- `POST /api/ai/stylist` — outfits a partir del inventario real
- `POST /api/ai/improve-outfit` — sugerencias sobre un canvas existente
- `POST /api/ai/try-on` — FASHN AI

Protección mínima: cabecera de app key + límite de tamaño de imagen. Variables: `OPENAI_API_KEY`, `PHOTOROOM_API_KEY`, `FASHN_API_KEY`, `AI_APP_KEY`. En nativo, `origin` de Expo Router apunta al servidor desplegado (EAS Hosting).

### Paquetes a instalar

Siempre con `npx @expo/agent-cli install` (nunca `pnpm add`):

- Uniwind: `uniwind`, `tailwindcss`
- Datos: `@tanstack/react-query`, `zustand`, `expo-sqlite`, `expo-file-system`
- Captura: `expo-camera`, `expo-image-picker`
- Canvas: `@shopify/react-native-skia` (Gesture Handler y Reanimated ya están)
- Exportar: `expo-sharing`, `expo-media-library`, `react-native-view-shot`
- Forms: `react-hook-form`, `zod`, `@hookform/resolvers`

Tras añadir nativos: `npx @expo/agent-cli status`. Cámara, SQLite y Skia suelen exigir development build.

---

## Slice 0 — Cimientos, Uniwind, MCP, sistema UI y shell

**Objetivo:** app arrancable con tema, sistema de componentes UI compuesto y navegación.

**Requisitos funcionales**

- RF-0.1 Configurar Uniwind según [Quickstart](https://docs.uniwind.dev/quickstart): `src/app/globals.css` con `@import 'tailwindcss'` y `@import 'uniwind'`; `metro.config.js` con `withUniwindConfig` como wrapper externo; `cssEntryFile: './src/app/globals.css'`; `dtsFile: './src/uniwind-types.d.ts'`.
- RF-0.2 Importar `globals.css` en [`src/app/_layout.tsx`](src/app/_layout.tsx).
- RF-0.3 Declarar la paleta como tokens de tema (claro y oscuro). Ningún hex en componentes.
- RF-0.4 Añadir MCP local de Uniwind en `.cursor/mcp.json`: `{ "mcpServers": { "uniwind": { "url": "https://docs.uniwind.dev/mcp" } } }`. No tocar el MCP de usuario ni pegar secretos.
- RF-0.5 Instalar la skill Uniwind (`npx skills add uni-stack/uniwind`) y configurar IntelliSense Tailwind en `.vscode/settings.json` según la doc de Uniwind.
- RF-0.6 Crear el sistema de componentes UI en `src/components/ui/` aplicando DRY y composed components al estilo shadcn (ver sección anterior). Incluir al menos: `Screen`, `Text`, `Button`, `Input`, `Textarea`, `Field` / `FieldLabel` / `FieldError` / `FieldGroup`, `Card` compuesto, `Dialog` compuesto, `Badge`, `EmptyState`, `Spinner`.
- RF-0.7 Cada primitive acepta `className`, reenvía props nativas y concentra variantes en un solo sitio. Las features no duplican esos estilos.
- RF-0.8 Formularios de slices posteriores usarán la anatomía `Controller` + `Field` + `FieldLabel` + control + `FieldError` importando desde `@/components/ui`.
- RF-0.9 Crear el shell: tabs Armario / Outfits / Estilista / Ajustes, copy en español formal, placeholders vacíos montados con `Screen` / `Text` / `EmptyState`.
- RF-0.10 Montar `QueryClientProvider`.
- RF-0.11 Alinear splash / iconos al fondo `#FFF7FC` y primario `#5755FE`.

**Hecho cuando:** Metro genera `uniwind-types.d.ts`, las tabs se ven con la paleta, el catálogo UI está en `src/components/ui/`, typecheck y lint pasan.

---

## Slice 1 — Persistencia local y contratos de dominio

**Objetivo:** modelo de datos en el dispositivo, sin UI de negocio todavía.

**Requisitos funcionales**

- RF-1.1 Abrir SQLite al arrancar y aplicar migraciones versionadas.
- RF-1.2 Tablas: `garments`, `garment_images`, `outfits`, `outfit_items`, `wear_events`, `schema_migrations`.
- RF-1.3 `garments`: id, name, category, subcategory, colors JSON, pattern, material, brand, styles JSON, seasons JSON, occasions JSON, fit, formality, favorite, wearCount, notes, createdAt, updatedAt.
- RF-1.4 Categorías jerárquicas del documento: tops, bottoms, outerwear, one-pieces, shoes, accessories, sportswear, con subcategorías.
- RF-1.5 Guardar original y PNG de catálogo en disco; SQLite solo URIs.
- RF-1.6 Services por feature + adapters DTO ↔ dominio. Types y schemas Zod (un fichero por tipo y feature).
- RF-1.7 Semilla de desarrollo opcional (solo `__DEV__`) para listar el armario sin IA.

**Hecho cuando:** se puede insertar y leer una prenda de prueba tras reiniciar la app.

---

## Slice 2 — Armario digital (catálogo)

**Objetivo:** escaparate principal usable con alta manual.

**Requisitos funcionales**

- RF-2.1 Listar prendas en grid, con nombre e imagen de catálogo (o original si aún no hay PNG).
- RF-2.2 Mostrar recuento: “Mi armario” y número de prendas.
- RF-2.3 Filtrar por categoría (Todas / Superior / Inferior / Calzado y el resto de la jerarquía).
- RF-2.4 Filtrar por color, marca, temporada, estilo, favoritos y frecuencia de uso.
- RF-2.5 Buscar por nombre.
- RF-2.6 Abrir detalle de prenda; marcar/desmarcar favorito; eliminar con confirmación.
- RF-2.7 Alta manual: formulario RHF+Zod (nombre, categoría, subcategoría, colores, temporada, estilo, marca) compuesto con `@/components/ui` (`Field`, `Input`, `Select`, `Button`). Foto desde galería o cámara, sin pipeline IA.
- RF-2.8 Estados vacíos, carga y error con `EmptyState` / `Spinner`. Copy: “Añada su primera prenda”, etc.
- RF-2.10 Grid, filtros y detalle componen `Card`, `Chip`/`Badge` y `Dialog` de `src/components/ui/`. Prohibido recrear esos controles en la feature.
- RF-2.9 Filtros en Zustand (`wardrobe-filters.store.ts`); el listado se lee con `useQuery`.

**Hecho cuando:** el usuario puede crear, filtrar, ver y borrar prendas en local.

---

## Slice 3 — Escáner inteligente de prendas

**Objetivo:** alta con cámara/galería, clasificación y PNG de catálogo.

**Requisitos funcionales**

- RF-3.1 Capturar foto con cámara o elegir de galería. Pedir permisos y explicar el uso.
- RF-3.2 Enviar la imagen al BFF: clasificar y quitar fondo en paralelo.
- RF-3.3 `POST /api/ai/classify` devuelve JSON alineado al ejemplo del documento (name, category, subcategory, colors, pattern, material, styles, seasons, occasions, fit, formality), validado con Zod.
- RF-3.4 `POST /api/ai/remove-background` devuelve PNG transparente. Conservar la prenda real; no regenerarla.
- RF-3.5 Pantalla de confirmación: preview del recorte, atributos detectados editables con el mismo formulario compuesto de `@/components/ui`, material/marca pendientes si la IA no puede afirmarlos.
- RF-3.6 Guardar solo tras confirmación explícita (“Guardar en mi armario”).
- RF-3.7 Si falla la IA: permitir reintento o continuar con alta manual y la foto original.
- RF-3.8 No exponer claves en el cliente. El service de scan llama al BFF vía TanStack Mutation.
- RF-3.9 Indicador de progreso del pipeline (captura → análisis → confirmación).

**Hecho cuando:** una foto real termina como prenda de catálogo revisada por el usuario.

---

## Slice 4 — Ficha de prenda y metadatos de uso

**Objetivo:** editar y enriquecer lo que el escáner no cierra.

**Requisitos funcionales**

- RF-4.1 Editar todos los atributos de la prenda.
- RF-4.2 Sustituir imagen (nueva captura o galería) y, si hay red, relanzar recorte.
- RF-4.3 Registrar un uso (“La he usado hoy”) e incrementar frecuencia.
- RF-4.4 Ver historial breve de usos.
- RF-4.5 Los filtros de Slice 2 usan estos metadatos (favorito, frecuencia, temporada, estilo).

**Hecho cuando:** una prenda escaneada se puede corregir y su uso alimenta los filtros.

---

## Slice 5 — Constructor de outfits (canvas)

**Objetivo:** componer conjuntos con las prendas reales.

**Requisitos funcionales**

- RF-5.1 Lienzo con fondo de tema; bandeja inferior con el armario filtrable.
- RF-5.2 Añadir prenda al canvas (tap o drag).
- RF-5.3 Mover, escalar y rotar con gestos (Gesture Handler + Reanimated; Skia o vistas transformadas).
- RF-5.4 Gestionar capas: subir, bajar, traer al frente.
- RF-5.5 Sustituir una prenda del canvas por otra de la misma categoría.
- RF-5.6 Deshacer y rehacer.
- RF-5.7 Guardar outfit: nombre, preview local y `outfit_items` (garmentId, x, y, scale, rotation, zIndex).
- RF-5.8 Reabrir un outfit y restaurar exactamente la composición.
- RF-5.9 El estado transitorio del editor vive en Zustand; la persistencia pasa por mutation + SQLite.

**Hecho cuando:** se crea, edita, guarda y reabre un outfit con transformaciones intactas.

---

## Slice 6 — Biblioteca de outfits, exportar y compartir

**Objetivo:** gestionar conjuntos y sacarlos de la app.

**Requisitos funcionales**

- RF-6.1 Listar outfits guardados con preview, nombre y fecha.
- RF-6.2 Duplicar un outfit.
- RF-6.3 Eliminar con confirmación usando `Dialog` compuesto de `@/components/ui/dialog`.
- RF-6.4 Exportar el canvas a imagen (PNG/JPEG).
- RF-6.5 Guardar en la galería del dispositivo (con permiso).
- RF-6.6 Compartir con el share sheet nativo (redes / mensajería).
- RF-6.7 Incrementar frecuencia de uso de las prendas que componen el outfit al marcarlo como usado.

**Hecho cuando:** un outfit se exporta y se comparte fuera de la app.

---

## Slice 7 — Estilista con IA

**Objetivo:** generar y mejorar conjuntos usando solo prendas del armario.

**Requisitos funcionales**

- RF-7.1 Pedir contexto: ocasión, temporada, estilo, prenda ancla opcional.
- RF-7.2 `POST /api/ai/stylist` recibe el inventario (ids + atributos, sin reenviar todas las fotos si no hace falta) y devuelve combinaciones de `garmentId` existentes.
- RF-7.3 Rechazar en cliente cualquier id que no esté en el armario local.
- RF-7.4 Previsualizar cada propuesta sobre el canvas (layout automático inicial).
- RF-7.5 Aceptar una propuesta: abrirla en el editor para ajustar y guardar.
- RF-7.6 Desde un outfit abierto, “Solicitar mejoras”: `POST /api/ai/improve-outfit` sugiere cambios (sustituir, añadir, quitar) aplicables con un tap.
- RF-7.7 Si el armario es insuficiente, mensaje claro (“Añada al menos una parte superior y una inferior”).
- RF-7.8 Sin red: el estilista informa que necesita conexión; el resto de la app sigue en local.

**Hecho cuando:** la IA propone un outfit compuesto solo por prendas reales y el usuario puede guardarlo.

---

## Slice 8 — Mejora visual de catálogo

**Objetivo:** subir la calidad de las imágenes ya recortadas.

**Requisitos funcionales**

- RF-8.1 Desde la ficha, “Mejorar imagen de catálogo”.
- RF-8.2 `POST /api/ai/enhance` (Photoroom): recorte, luz, fondo de catálogo. No alterar color, textura, logo ni forma de la prenda.
- RF-8.3 Comparar antes/después y aceptar o descartar.
- RF-8.4 Guardar la nueva URI; conservar el original.
- RF-8.5 Coste visible de forma genérica (“Esta acción usa un servicio de pago”) sin bloquear el flujo local.

**Hecho cuando:** el usuario puede aceptar una imagen mejorada y el armario la muestra.

---

## Slice 9 — Probador virtual

**Objetivo:** ver un outfit sobre una foto de la persona.

**Requisitos funcionales**

- RF-9.1 En Ajustes, capturar o elegir una foto de cuerpo entero y guardarla en local.
- RF-9.2 Desde un outfit, “Probar conjunto”.
- RF-9.3 `POST /api/ai/try-on` envía foto de persona + prendas del outfit a FASHN AI.
- RF-9.4 Mostrar resultado, permitir guardar en galería y compartir.
- RF-9.5 Tratar la foto corporal como dato sensible: no sale del dispositivo salvo esta acción explícita; no se registra en logs.
- RF-9.6 Errores de proveedor, timeout y falta de foto de perfil con mensajes accionables.
- RF-9.7 El try-on no sustituye el canvas: el outfit editable sigue siendo la composición local.

**Hecho cuando:** con foto de perfil y un outfit, se obtiene y se puede guardar una prueba virtual.

---

## Slice 10 — Ajustes, permisos y resiliencia

**Objetivo:** cerrar el producto para uso diario.

**Requisitos funcionales**

- RF-10.1 Ajustes: tema claro/oscuro/sistema, foto de try-on, permisos de cámara/galería.
- RF-10.2 Vaciar armario / borrar datos locales con doble confirmación (`Dialog` de `@/components/ui`).
- RF-10.3 La app funciona sin red para armario, canvas, exportar y compartir.
- RF-10.4 Las acciones IA muestran estado offline y no corrompen datos locales.
- RF-10.5 Accesibilidad básica: labels, contraste sobre `#FFF7FC`, áreas táctiles.
- RF-10.6 Verificar typecheck, lint y smoke en dispositivo/emulador.

**Hecho cuando:** un usuario puede completar el ciclo escanear → armario → outfit → IA → exportar/probar.

---

## Orden y dependencias

```mermaid
flowchart LR
  S0[Slice0_Cimientos]
  S1[Slice1_Datos]
  S2[Slice2_Armario]
  S3[Slice3_Escaner]
  S4[Slice4_Ficha]
  S5[Slice5_Canvas]
  S6[Slice6_Exportar]
  S7[Slice7_Estilista]
  S8[Slice8_Mejora]
  S9[Slice9_TryOn]
  S10[Slice10_Ajustes]

  S0 --> S1 --> S2 --> S3 --> S4
  S2 --> S5 --> S6
  S3 --> S7
  S5 --> S7
  S3 --> S8
  S5 --> S9
  S6 --> S10
  S7 --> S10
  S8 --> S10
  S9 --> S10
```

Cada slice se implementa en su rama `feature/...`. No se mezclan slices en el mismo MR.

Regla transversal de UI: cualquier control visual reutilizable se añade o se reutiliza en `src/components/ui/` (DRY + composed components). Las features no crean un segundo sistema de botones, campos o diálogos.

## Fuera de alcance de este plan

- Cuentas de usuario, sync en la nube y el proyecto Supabase existente.
- Tienda / e-commerce (el nombre del repo es `outfits-store`; el documento describe un armario personal).
- Entrenar modelos propios de segmentación.

## Prerrequisitos para slices de IA

Cuando se implementen los slices 3, 7, 8 y 9 harán falta claves de OpenAI (o Gemini), Photoroom y FASHN, más el despliegue del servidor Expo (EAS Hosting) para builds nativos.
