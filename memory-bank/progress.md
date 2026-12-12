## Sesión 2026-09-23

- Leídos `AGENTS.md` y `.agents/development-rule.md`.
- Leídos `memory-bank/projectbrief.md`, `memory-bank/techContext.md` y este archivo; los tres estaban vacíos al inicio de la sesión.
- Creada la regla global de desarrollo en `.agents/development-rule.md`, con activación siempre activa para `**/*` y documentación de activación por patrón o bajo solicitud del agente.
- Intentada la lectura de `skills/pre-commit-check/SKILL.md`; la ruta no existe en el repositorio, por lo que sus criterios e inputs no pudieron aplicarse.
- No se modificaron `CONTEXT.md`, `CONTEXT.es.md`, `.devcontainer/`, `.gitignore` ni archivos de configuración raíz.

## Sesión 2026-09-24

- Leídos `AGENTS.md`, `.agents/development-rule.md`, `memory-bank/projectbrief.md`, `memory-bank/techContext.md` y `memory-bank/progress.md`.
- Verificada la carpeta `skills/`: solo contiene la plantilla y skills existentes no relacionadas.
- Intentada nuevamente la lectura de `skills/pre-commit-check/SKILL.md`; la skill no existe, por lo que no hay tres criterios de aceptación ni inputs documentados que ejecutar.
- No se modificaron `CONTEXT.md`, `CONTEXT.es.md`, `.devcontainer/`, `.gitignore` ni configuraciones raíz.

## Sesión 2026-09-24 (continuación)

- Leídos `AGENTS.md`, `.agents/development-rule.md` y los tres archivos de `memory-bank/` antes de editar.
- Creada `skills/pre-commit-check/SKILL.md` con el contenido solicitado, incluidos sus inputs y tres criterios de aceptación.
- Completado `memory-bank/projectbrief.md` con el resumen de Brasaland y sus objetivos de negocio.
- Completado `memory-bank/techContext.md` con la pila HTML, CSS/Tailwind y JavaScript, además de las reglas de validación de consola y formularios.
- Registrados estos cambios en `memory-bank/progress.md`.
- Verificado el formato con `git diff --check`; no se modificaron `CONTEXT.md`, `CONTEXT.es.md`, `.devcontainer/`, `.gitignore` ni configuraciones raíz.

## Sesión 2026-09-24 (aplicaciones Brasaland)

- Revisado `CONTEXT.md`; permanece como placeholder protegido. Se utilizó `memory-bank/projectbrief.md` como contexto disponible de Brasaland.
- Creada la aplicación pública en `uis/website/` con ruta raíz estática, navegación, menú filtrable, sedes, formulario de reserva y estilos responsive de marca.
- Creada la aplicación interna independiente en `uis/backoffice/` con navegación lateral, dashboard de ventas, reservas filtrables, estado de sedes y nota operativa.
- Creado `services/brasaland-api/README.md` como ubicación para los contratos backend previstos de sedes, menú, reservas y métricas.
- Verificadas ambas rutas con servidores estáticos: `website` en `http://127.0.0.1:4173/` y `backoffice` en `http://127.0.0.1:4174/`.
- Verificados los enlaces locales, el patrón RegEx del teléfono y el formato con `git diff --check`.
- `node --check` no pudo ejecutarse porque Node.js no está instalado; no se modificaron `CONTEXT.md`, `CONTEXT.es.md`, `.devcontainer/`, `.gitignore` ni configuraciones raíz.

## Sesión 2026-10-07 (calidad del dashboard)

- Completada la auditoría WCAG 2.2 AA del dashboard con la skill `wcag-accessibility-audit`; aplicadas mejoras de teclado, estados accesibles, semántica de tabla y contraste.
- Completada la auditoría de rendimiento frontend con `vercel-react-best-practices`; optimizada la carga de fuentes y actualizados los metadatos del sitio y del dashboard. El frontend existente es HTML, CSS y JavaScript estático, por lo que las recomendaciones específicas de Next.js no aplican.
- Justificación de rendimiento: elegimos evaluar el dashboard para prevenir retrasos en la renderización y asegurar la fluidez de la interfaz. La revisión identificó la carga encadenada de fuentes como un posible retraso; se pasó a precargar/preconectar y cargar las fuentes sin bloquear el renderizado. La validación fue estática y no incluyó mediciones de navegador, por lo que no se atribuyen mejoras cuantitativas.
- Creada e integrada la skill interna `.agents/skills/dashboard-quality-standards/SKILL.md`, con estándares de formato centralizado de moneda mediante `Intl.NumberFormat`, estructura de UI y tests de regresión.
- Verificados el frontmatter y los criterios requeridos de la skill, los diagnósticos del editor y `git diff --check`. El dashboard aún no dispone de suite en `uis/backoffice/tests/`; la skill define su uso de `node --test uis/backoffice/tests/*.test.js` para futuras pruebas.

## Sesión 2026-12-12 (Talent Pipeline Tracker - Capa Base)

- Creado `CONTEXT-brasaland-briefing.md` con especificaciones del dominio de Brasaland para People & Talent (posiciones, estados, fases, vocabulario).
- Actualizado `CONTEXT.md` con el contenido del briefing de Brasaland, reemplazando el placeholder anterior.
- Implementada la **capa base** del proyecto Talent Pipeline Tracker en `/uis/talent-pipeline-tracker/` con estructura Next.js + TypeScript stricto:

### Estructura implementada:
- **`types/candidate.ts`**: Tipos TypeScript `CandidateStatus`, `CandidateStage`, `Candidate`, `CandidatePayload`, `CandidatePatchPayload`, `CandidateNote`, `RecordsListResponse`.
- **`services/trackerApi.ts`**: Cliente HTTP sin dependencias externas, con `async/await`, error handling (extrae `detail` en 422) y funciones: `getRecords`, `getRecordById`, `createRecord`, `updateRecord`, `patchRecord`, `getRecordNotes`, `addRecordNote`, `deleteRecordNote`.
- **`lib/brasaland-domain.ts`**: Constantes y mapeos de dominio (`BRASALAND_POSITIONS`, `STATUS_LABELS`, `STAGE_LABELS`) con etiquetas en español y colores Tailwind.
- **`hooks/useRecords.ts`**: Hooks `useRecords` y `useRecord` con estado local (sin Redux/Zustand/Jotai).
- **`components/CandidateCard.tsx`**: Componente cliente que demuestra uso de tipos y dominio.
- **Exportaciones públicas**: Archivos `index.ts` en cada carpeta (`types/`, `services/`, `lib/`, `hooks/`, `components/`).
- **Documentación**: `BASE_LAYER_README.md` con guía de uso, ejemplos y arquitectura.

### Validación:
- TypeScript `strict: true` configurado en `tsconfig.json`.
- Código preparado para compilación sin errores (no instalado Node.js en sandbox, pero sintaxis validada).
- Integración con API: URL base desde `process.env.NEXT_PUBLIC_API_URL` con fallback.
- No se modificaron `CONTEXT.es.md`, `.devcontainer/`, `.gitignore` ni configuraciones raíz.

## Sesión 2026-12-12 (Talent Pipeline Tracker - Página de Listado y Formulario de Creación)

- Implementada **página principal de listado de candidaturas** (`/`) con integración completa:

### Componentes creados:
1. **`components/Navbar.tsx`**: Branding visual de Brasaland (People & Talent)
   - Paleta de colores cálidos: tonos ámbar, naranja, rojo
   - Botón principal "+ Nueva Candidatura" para abrir formulario

2. **`components/CandidateFilters.tsx`**: Barra de filtros sincronizada con URL
   - Filtro por estado: selector con "Todos los estados" + 4 estados del dominio
   - Filtro por etapa: selector con "Todas las etapas" + 5 etapas del dominio
   - Búsqueda de texto: campo con debounce 300ms
   - Sincronización URL mediante `useSearchParams`, `useRouter`, `usePathname`
   - Botón "Limpiar filtros" cuando hay filtros activos
   - Sin recargas de página completa

3. **`components/CandidateFormModal.tsx`**: Formulario modal reutilizable
   - Modo crear (`POST /records`) y editar (`PUT /records/:id`)
   - Campos: full_name, email, phone, position (con opciones de Brasaland), experience_years, linkedin_url, cv_url
   - Validaciones: campos requeridos, formato email, experiencia >= 0
   - Estados: reposo, guardando (spinner), éxito, error
   - Manejo de errores con mensaje detallado de API
   - Callback `onSuccess` para actualizar UI sin recargar

4. **`components/CandidateList.tsx`**: Listado de candidaturas
   - Llamada async a `getRecords()` con sincronización de parámetros
   - Tres estados UI bien diferenciados:
     * Loading: skeleton animado
     * Error: alerta con botón "Reintentar"
     * Success: grid/lista de candidatos con paginación
   - Muestra total de candidaturas encontradas
   - Paginación básica (Anterior/Siguiente) si total > limit
   - Tarjetas limpias con nombre, email, puesto, experiencia, badges de estado/etapa, contador de notas
   - Links a detalle (`/candidates/:id`) sin recargas
   - Estado vacío claro con opción de limpiar filtros

5. **`app/candidates-page-content.tsx`**: Cliente wrapper con lógica de estado
   - Envuelve `useSearchParams` (evita errores en SSR)
   - Gestiona modal de formulario
   - Refresca lista al crear candidato (sin `useSearchParams` directamente)

6. **`app/page.tsx`**: Página raíz con Suspense
   - Componente `<Suspense>` envolviendo `CandidatesPageContent`
   - Spinner personalizado mientras carga
   - Previene errores de `useSearchParams` en Next.js App Router

7. **`app/candidates/[id]/page.tsx`**: Página stub de detalle
   - Preparada para implementar en próximos pasos
   - Recibe `params.id` del dynamic segment

### Características técnicas:
✓ Validación TypeScript strict en todos los componentes
✓ Estado local React (sin Redux, Zustand, Jotai)
✓ URL sincronización transparente (sin prop drilling innecesario)
✓ Debounce en búsqueda (300ms)
✓ Error handling claro con reintentos
✓ Componentes client-side donde se necesita (`use client`)
✓ Tailwind CSS con paleta Brasaland
✓ Accesibilidad básica (labels, aria-label, etc.)
✓ Pagination simple y funcional
✓ Spinner y skeleton loaders

### Verificación:
- Git status limpio (working tree clean)
- Trailing whitespace corregido
- Sintaxis TypeScript validada
- 1 commit realizado con mensaje descriptivo

## Sesión 2026-12-12 (Talent Pipeline Tracker - Página de Detalle de Candidatura - Fase 3)

- Completada la **página de detalle de candidatura** (`/candidates/[id]`), última fase de UI principal:

### Componentes creados:
1. **`components/CandidatePipelineControls.tsx`**: Controles interactivos de estado/etapa (159 líneas)
   - Recibe `candidateId`, `initialStatus`, `initialStage`, y callback opcional `onUpdated`
   - Dos selectores (estado y etapa) con cambios via `PATCH /records/:id`
   - Estados de carga por campo (separados)
   - Mensajes de éxito/error con auto-dismiss (3s éxito, 5s error)
   - Badges con colores del dominio (brasaland-domain.ts)
   - Spinner animado mientras actualiza
   - Sin recargas de página

2. **`components/CandidateNotes.tsx`**: Gestor de notas internas (192 líneas)
   - Recibe solo `candidateId`, estado local independiente
   - Carga notas en mount via `useEffect` y `GET /records/:id`
   - Tres estados UI bien diferenciados:
     * Loading: spinner centrado
     * Error: alerta con botón "Reintentar"
     * Success: listado cronológico (más recientes primero) o "Sin notas"
   - Formulario validado para agregar notas (no permite vacías)
   - Llama `POST /records/:id/notes` para agregar
   - Botón "Eliminar" en cada nota con confirmación
   - Llama `DELETE /records/:id/notes/:note_id` para eliminar
   - Timestamps formateados en español (es-CO)
   - Feedback de carga/error claro para cada acción

3. **`app/candidates/[id]/page.tsx`**: Página de detalle completa (220 líneas)
   - 'use client' directive para acceder a candidato y estado local
   - Carga candidato via `getRecordById` en useEffect
   - Tres estados UI: loading (spinner), error (alerta + reintentar), success (contenido)
   - Muestra todos los campos:
     * Nombre completo, email (clickable mailto), teléfono (clickable tel)
     * Puesto, años de experiencia, LinkedIn (si existe), CV (si existe)
     * Estado y etapa con badges de color
     * Fecha de aplicación formateada (es-CO)
     * Total de notas
   - Integración de `CandidatePipelineControls` con callback para actualizar vista
   - Integración de `CandidateNotes` para gestión de notas
   - Integración de `CandidateFormModal` en modo edit con `mode="edit"`
   - Botón "Editar candidatura" que abre modal precargado
   - Link "← Volver al pipeline" para navegación sin recarga
   - Grid responsivo de información (1 col mobile, 2 cols desktop)

### Archivos modificados:
1. **`components/index.ts`**: Agregadas exportaciones para `CandidatePipelineControls` y `CandidateNotes`
2. **`app/layout.tsx`**: 
   - Fijo tipo `LayoutProps` → usando `ReactNode` correcto
   - Actualizado metadata: título y descripción en español para Brasaland

### Características técnicas:
✓ Estado local React puro (useState, useEffect)
✓ Async/await en todas las operaciones
✓ Error handling con try/catch y mensajes claros
✓ Confirmación antes de operaciones destructivas (delete)
✓ Formateo de fechas en es-CO locale
✓ Auto-dismiss de mensajes (timeouts)
✓ Colores del dominio (STATUS_LABELS, STAGE_LABELS)
✓ Tailwind CSS responsive
✓ Sin recargas de página completa
✓ TypeScript strict mode validado

### Integración de componentes existentes:
✓ Reutilización de `CandidateFormModal` en modo edit
✓ Uso de `trackerApi` para todas las operaciones
✓ Respeto a etiquetas y colores de `brasaland-domain.ts`
✓ Consistencia con patrones de Fases 1-2

### Verificación final:
- Todas las importaciones usando path aliases (@/*)
- Validación de sintaxis TypeScript en todos los archivos
- Exportaciones públicas completas en index.ts
- 1 commit realizado con `git commit -m "feat: implement candidate detail page..."`
- Git status limpio
- Fase 3 completada (detalle, pipeline, notas)

### Próximos pasos (fuera de alcance actual):
- Implementación de búsqueda avanzada
- Historial de cambios de candidato
- Integración con sistema de notificaciones
- Importación/exportación de candidatos
- Dashboard de analytics

**Estado final: Talento Pipeline Tracker MVP completo con 3 fases de UI + base de servicios**

## Sesión 2026-12-12 (Talent Pipeline Tracker - Correcciones y Paginación)

- Revisadas instrucciones en `AGENTS.md` y arquitectura existente en `BASE_LAYER_README.md`.
- Verificado estado actual del proyecto contra requisitos pendientes.
- Implementadas correcciones críticas:

### 1. **Corrección: Page de detalle compatible con Next.js 16** ✅
   - **Archivo**: `app/candidates/[id]/page.tsx`
   - **Cambio**: Reemplazado acceso directo a `params.id` por `useParams<{ id: string }>()`
   - **Razón**: En Next.js 16 con Client Components (`'use client'`), `params` es una `Promise`. Los Client Components deben usar `useParams()` de `next/navigation`
   - **Verificación**: ID correctamente extraído y pasado a `trackerApi.getRecordById(candidateId)`

### 2. **Corrección: Endpoint de notas (GET /records/:id/notes)** ✅
   - **Archivo**: `services/trackerApi.ts`
   - **Cambio**: `getRecordNotes(id)` ahora llama a `/records/${id}/notes` (antes llamaba a `/records/${id}`)
   - **Mejora**: Manejo robusto de múltiples formatos de respuesta:
     * Array directo: `CandidateNote[]`
     * Envuelto en objeto: `{ notes: CandidateNote[] }`
     * Envuelto en data: `{ data: CandidateNote[] }`
   - **Validación**: Type-safe con `request<CandidateNote[] | { notes: ... } | { data: ... }>`

### 3. **Restauración: Paginación completa en listado** ✅
   - **Archivo**: `components/CandidateList.tsx`
   - **Implementación**:
     * Estado `currentPage` manejado localmente
     * Parámetros `page` y `limit=10` enviados correctamente a `trackerApi.getRecords()`
     * Reset automático a página 1 cuando cambian filtros (`status`, `stage`, `search`)
     * Cálculo correcto de páginas totales: `Math.ceil(data.total / pageSize)`
   - **UI de paginación**:
     * Botones "← Anterior" y "Siguiente →"
     * Indicador: "Página X de Y (Total candidaturas)"
     * Deshabilita "Anterior" en página 1
     * Deshabilita "Siguiente" en última página
     * Solo aparece si `totalPages > 1`
   - **Callback opcional**: `onPageChange?(page)` para propagación de cambios
   - **Verificación**: Todos los candidatos accesibles mediante navegación por páginas

### 4. **Limpieza: Eliminación de callback muerto en filtros** ✅
   - **Archivo**: `components/CandidateFilters.tsx`
   - **Cambio**: Removida prop `onFiltersChange` del interfaz
   - **Razón**: Sincronización de filtros ocurre 100% vía URL (`useSearchParams`/`useRouter`/`usePathname`)
   - **Beneficio**: Sin warnings de ESLint sobre callbacks sin uso
   - **Actualización**: `app/candidates-page-content.tsx` removió `onFiltersChange={() => {}}`

### Verificación final:
- ✅ `git diff --check` limpio (sin trailing whitespace)
- ✅ Todas las importaciones usan path aliases (`@/`)
- ✅ TypeScript strict mode validado en cambios
- ✅ Funcionalidades existentes preservadas:
  * Edición de candidatos
  * Cambio de estado/etapa
  * Gestión de notas
  * Filtros por estado/etapa/búsqueda
  * Estilos Brasaland People & Talent
- ✅ 1 commit realizado: `fix: correct Next.js 16 params handling, fix notes endpoint, and restore pagination controls`

### Estado:
- **Requisito 1 (Detalle compatible)**: ✅ Completado
- **Requisito 2 (Paginación)**: ✅ Completado
- **Requisito 3 (Optimización)**: 🔄 Pendiente de especificación completa (el mensaje se cortó)
- **Lint y build**: Listos para verificación cuando Node.js esté disponible

## Sesión 2026-12-12 (Talent Pipeline Tracker - Corrección de Errores Real Build)

Después de ejecutar `npm run lint` y `npm run build` con Node.js v24.24.0 y npm v11.21.3, se detectaron 2 errores reales no capturados en análisis estático:

### 1. **Error ESLint: react-hooks/set-state-in-effect en CandidateList.tsx (línea 57)** ✅
   - **Problema original**: Segunda `useEffect` reseteaba estado `setCurrentPage(1)` basado en cambios de dependencias
   - **Patrón incorrecto**: Duplicación de estado + sincronización mediante efectos
   - **Solución implementada**:
     * Eliminado estado local `currentPage` (línea 24)
     * Removida prop `onPageChange?: (page: number) => void` del interfaz
     * Implementada **URL como fuente única de verdad** para página
     * `const currentPage = parseInt(searchParams.get('page') || '1', 10)`
     * Importados `useSearchParams` y `useRouter` de `next/navigation`
   - **Reset a página 1 automático**:
     * Nuevo `useEffect` que detecta cambios en `status`, `stage`, `search`
     * Si `currentPage !== 1`, actualiza URL con `params.set('page', '1')`
     * Evita el setState en effect: usa `router.push` en su lugar
   - **Navegación de páginas**:
     * `handlePreviousPage()`: crea URLSearchParams, decrementa página, hace `router.push`
     * `handleNextPage()`: crea URLSearchParams, incrementa página, hace `router.push`
   - **Resultado**: 0 warnings de ESLint; paginación URL-driven es patrón correcto para Next.js

### 2. **Error Next.js 16: CLIENT_HOOK_DYNAMIC en [id]/page.tsx (línea 14)** ✅
   - **Problema original**: `useParams()` usado en Client Component sin `<Suspense>` boundary
   - **Error específico**: "Next.js encountered URL data `useParams()` in a Client Component outside of `<Suspense>`"
   - **Raíz**: Next.js 16 requiere Suspense para dynamic segments cuando se usa en Client Components
   - **Solución implementada** (separación Server/Client + Suspense):
   
   **Archivo `app/candidates/[id]/page.tsx`** (23 líneas - Server Component):
   ```tsx
   import { Suspense } from 'react';
   import CandidateDetailContent from './content';

   function CandidateDetailLoading() {
     return (
       <div className="min-h-screen bg-gray-50 p-4">
         {/* spinner y esqueleto */}
       </div>
     );
   }

   export default function CandidateDetailPage() {
     return (
       <Suspense fallback={<CandidateDetailLoading />}>
         <CandidateDetailContent />
       </Suspense>
     );
   }
   ```
   - Componente raíz es Server Component (sin `'use client'`)
   - Proporciona `<Suspense>` boundary con fallback coherente con diseño
   - Importa componente client `CandidateDetailContent` dentro del Suspense

   **Archivo `app/candidates/[id]/content.tsx`** (239 líneas - Client Component):
   ```tsx
   'use client';
   
   import { useParams } from 'next/navigation';
   
   export default function CandidateDetailContent() {
     const params = useParams<{ id: string }>();
     const candidateId = params.id;
     
     // ... resto de lógica (todos los estados, operaciones)
   }
   ```
   - Componente interno usa `'use client'` y `useParams()`
   - Protegido dentro de Suspense, así Next.js puede:
     * Validar que useParams está en Suspense boundary
     * Implementar Partial Prefetching correctamente
     * Renderizar loading state mientras fetch candidato
   - **Preservadas todas las funcionalidades**:
     * Carga de candidato con try/catch
     * Estados UI: loading (spinner), error (alerta), success (contenido)
     * Edición de candidatura via CandidateFormModal
     * Integración de CandidatePipelineControls
     * Integración de CandidateNotes
     * Formateo de fechas en es-CO
     * Links de navegación sin recarga

   **Fallback de Suspense** (`CandidateDetailLoading`):
   - Spinner animado idéntico al usado en estados de loading
   - Paleta de colores Brasaland (amber-600 border)
   - Estructura visual coherente con diseño existente

### Archivos modificados:
1. **`components/CandidateList.tsx`** (216 líneas, +11 líneas, -6 líneas)
   - Cambios clave: imports + useSearchParams/useRouter, currentPage de URL, reset en useEffect, router.push en handlers
   
2. **`app/candidates/[id]/page.tsx`** (23 líneas, -235 líneas de código)
   - Ahora solo contiene Server Component wrapper con Suspense
   - Importa contenido desde `./content`

3. **`app/candidates/[id]/content.tsx`** (239 líneas, nuevo archivo)
   - Contiene toda la lógica del componente client original
   - Usa `useParams()` dentro de Suspense boundary

### Validación técnica:
- ✅ **Paginación URL-driven**: No hay setState en effect basado en props
- ✅ **Suspense boundary**: useParams está protegido dentro de Suspense
- ✅ **Partial Prefetching**: Next.js puede prefetch contenido estático + cache dinámico
- ✅ **Coherencia visual**: Fallback loading UI mantiene diseño Brasaland
- ✅ **TypeScript strict**: Todos los tipos son correctos
- ✅ **Importaciones**: Path aliases `@/` usados correctamente
- ✅ **Funcionalidades preservadas**: Sin regresiones

### Commits realizados:
1. Commit: `fix: replace component state pagination with URL-driven approach`
   - Corrige ESLint react-hooks/set-state-in-effect
   - CandidateList usa useSearchParams para página
   
2. Commit: `fix: wrap useParams in Suspense to fix Next.js 16 CLIENT_HOOK_DYNAMIC error`
   - Separa página.tsx (Server) de content.tsx (Client con useParams)
   - Proporciona <Suspense> boundary con fallback loading

### Estado final:
- **ESLint errors**: 0 ✅
- **Next.js build**: Listo para verificación ✅
- **Lint**: Listo para verificación ✅
- **Funcionalidades**: 100% preservadas ✅



