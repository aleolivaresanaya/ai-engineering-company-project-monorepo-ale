# Talent Pipeline Tracker - Talent de Brasaland

Sistema de gestión de pipeline de candidatos para el equipo de People & Talent de Brasaland, integrado con la API centralizada de Tracker.

## Estructura del Proyecto

```
talent-pipeline-tracker/
├── types/
│   ├── candidate.ts       # Tipos TypeScript del dominio de candidatos
│   └── index.ts           # Exportaciones públicas
├── services/
│   ├── trackerApi.ts      # Cliente HTTP para API Tracker
│   └── index.ts           # Exportaciones públicas
├── lib/
│   ├── brasaland-domain.ts    # Constantes y mapeos de dominio Brasaland
│   └── index.ts               # Exportaciones públicas
├── components/
│   ├── CandidateCard.tsx  # Componente para mostrar candidato
│   └── index.ts           # Exportaciones públicas
├── hooks/
│   ├── useRecords.ts      # Hooks para gestión de candidatos
│   └── index.ts           # Exportaciones públicas
└── app/
    └── ...                # Rutas de Next.js App Router
```

## Tipos Principales

### Candidate
Representa un candidato en el pipeline:
- `id`: ID único
- `full_name`: Nombre completo
- `email`: Correo electrónico
- `phone`: Teléfono
- `position`: Puesto al que postula
- `status`: Estado (`received | in_progress | selected | discarded`)
- `stage`: Fase del pipeline (`pending | review | personal_interview | technical_interview | offer_presented`)
- `experience_years`: Años de experiencia
- `linkedin_url`: URL del perfil LinkedIn (opcional)
- `cv_url`: URL del CV (opcional)
- `applied_at`: Fecha de postulación
- `updated_at`: Fecha de última actualización
- `notes_count`: Cantidad de notas
- `notes`: Array de notas (opcional)

### CandidatePayload
Payload para crear o actualizar candidatos (POST/PUT):
- `full_name`: string
- `email`: string
- `phone`: string
- `position`: string
- `linkedin_url?`: string | null
- `cv_url?`: string | null
- `experience_years`: number

### CandidatePatchPayload
Payload parcial para actualizar estado/fase (PATCH):
- `status?`: CandidateStatus
- `stage?`: CandidateStage

## Cliente HTTP

### trackerApi
Cliente HTTP para acceso a la API de Tracker sin dependencias externas.

```typescript
import { trackerApi } from '@/services';

// Listar candidatos
const records = await trackerApi.getRecords({ page: 1, limit: 10 });

// Obtener candidato por ID
const candidate = await trackerApi.getRecordById('id-123');

// Crear candidato
const newCandidate = await trackerApi.createRecord({
  full_name: 'Juan Pérez',
  email: 'juan@example.com',
  phone: '+57 300 123 4567',
  position: 'Cocinero Senior',
  experience_years: 5,
});

// Actualizar candidato
const updated = await trackerApi.updateRecord('id-123', {
  full_name: 'Juan Pérez',
  // ... resto de campos
});

// Actualizar estado/fase
const patched = await trackerApi.patchRecord('id-123', {
  status: 'in_progress',
  stage: 'personal_interview',
});

// Gestionar notas
const notes = await trackerApi.getRecordNotes('id-123');
const newNote = await trackerApi.addRecordNote('id-123', 'Excelente desempeño en entrevista');
await trackerApi.deleteRecordNote('id-123', 'note-id');
```

## Hooks

### useRecords
Hook para gestionar lista de candidatos:

```typescript
const { data, loading, error, fetchRecords } = useRecords();

// Cargar candidatos
await fetchRecords({ page: 1, limit: 10, status: 'in_progress' });
```

### useRecord
Hook para gestionar un candidato individual:

```typescript
const { data, loading, error, fetchRecord, createRecord, updateRecord, patchRecord } = useRecord();

// Cargar candidato
await fetchRecord('id-123');

// Crear candidato
await createRecord({ full_name: 'Juan', email: '...', ... });

// Actualizar candidato
await updateRecord('id-123', { full_name: 'Juan', ... });

// Actualizar estado/fase
await patchRecord('id-123', { status: 'selected' });
```

## Dominio Brasaland

El módulo `brasaland-domain` proporciona:

### Posiciones disponibles
```typescript
import { BRASALAND_POSITIONS } from '@/lib';

// Jefe de Cocina, Cocinero Senior, Cocinero Junior, Mesero Senior, Mesero Junior, ...
```

### Mapeos de etiquetas

Estados y fases están mapeados a etiquetas en español con colores Tailwind:

```typescript
import { getStatusLabel, getStageLabel, getStatusColor, getStageColor } from '@/lib';

getStatusLabel('received');     // "Recibido"
getStageLabel('personal_interview'); // "Entrevista Personal"
getStatusColor('selected');     // "bg-green-100 text-green-800"
getStageColor('offer_presented'); // "bg-green-100 text-green-800"
```

## Configuración

### Variables de entorno

Crear archivo `.env.local`:

```env
NEXT_PUBLIC_API_URL=https://playground.4geeks.com/tracker/api/v1
```

(Por defecto usa el playground de 4Geeks)

## Compilación y desarrollo

```bash
# Instalar dependencias
npm install

# Desarrollo (hot reload)
npm run dev

# Compilación
npm run build

# Producción
npm start

# Lint
npm run lint

# Type check (en ambiente con Node.js)
npx tsc --noEmit
```

## Notas de Arquitectura

- **Sin estado global**: Se utiliza React hooks + props drilling. Para estado compartido complejo, considerar React Context o librerías futuras.
- **TypeScript strict**: Configuración `strict: true` para máxima seguridad de tipos.
- **Próximo Router**: Componentes preparados para Next.js App Router.
- **Error handling**: API client extrae `detail` de respuestas HTTP 422 para errores validados.
