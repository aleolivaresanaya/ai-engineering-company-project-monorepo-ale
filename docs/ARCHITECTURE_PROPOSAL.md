# Propuesta de Arquitectura Backend para Brasaland

## 1. Contexto de Brasaland

### 1.1 Empresa y Dominio

**Brasaland** es una cadena de restaurantes especializados en comidas a la brasa (carnes asadas) con presencia internacional y operaciones regionalizadas. La empresa gestiona múltiples sedes, un equipo de personas empleadas distribuido, procesos operativos complejos y una experiencia gastronómica premium.

### 1.2 Ubicaciones Operativas

- **Bogotá, Colombia** — Sede principal con operaciones centralizadas
- **Medellín, Colombia** — Operaciones regionales
- **Miami, Florida** — Expansión internacional
- **Fort Lauderdale, Florida** — Punto de distribución en Florida

### 1.3 Usuarios y Necesidades de Negocio

**Usuarios internos:**
- **People & Talent (Recursos Humanos):** Reclutamiento y gestión de candidatos con especialización en posiciones operativas (meseros, cocineros) y administrativas (gerentes, coordinadores).
- **Operadores de Sede:** Gestión diaria de reservas, menú, ocupación, promociones.
- **Analistas de Negocio:** Reporte de métricas, ventas, satisfacción, ocupación por sede.

**Usuarios externos:**
- **Clientes:** Consulta de menú, búsqueda de sedes, solicitud de reservas desde el website público.

### 1.4 Dominios de Negocio

La operación de Brasaland se organiza en torno a estos dominios:

1. **Sedes (Locations):** Gestión de ubicaciones, horarios, capacidad, estado operativo.
2. **Menú (Menu):** Platos, categorías, precios, disponibilidad, descripciones.
3. **Reservas (Reservations):** Solicitudes, confirmaciones, cancelaciones, gestión de mesas.
4. **Ventas y Métricas Operativas (Sales & Metrics):** Histórico de transacciones, ocupación, reportes de desempeño.
5. **People & Talent (People & Talent):** Gestión de candidatos, pipeline de selección, notas de entrevista.

### 1.5 Sistemas Existentes

- **Talent Pipeline Tracker (Actual):** Sistema independiente de gestión de candidatos consumiendo API externa (`https://playground.4geeks.com/tracker/api/v1`).
- **Website Público:** Interfaz de cliente final con navegación, menú y formulario de reserva.
- **Backoffice Interno:** Dashboard de operadores con métricas, reservas y estado de sedes.

---

## 2. Patrón Arquitectónico Propuesto

### 2.1 Decisión: Monolito Modular con Arquitectura en Capas

Se propone una arquitectura **monolítica modular organizada por dominios** (Domain-Driven Design — DDD ligero) con separación clara de responsabilidades en capas.

### 2.2 Justificación para Brasaland

#### ✓ Ventajas del monolito modular:
1. **Simplicidad operativa:** Una única aplicación, un deployment, un entorno de base de datos compartida. Brasaland cuenta con operaciones en Colombia y Florida. Se propone una infraestructura inicial sencilla.
2. **Consistencia transaccional:** Operaciones que involucran múltiples dominios (ej: crear reserva + actualizar ocupación + registrar métrica) se mantienen en una transacción ACID sin complejidad distribuida.
3. **Desarrollo ágil:** Cambios en un dominio sin necesidad de orquestar deployments de múltiples servicios.
4. **Reutilización de código:** Librerías compartidas, utilidades, configuración centralizada.
5. **Monitoreo y debugging unified:** Logs, trazas y métricas en un único lugar.

#### ✗ Limitaciones reconocidas:
- **Escalabilidad horizontal limitada:** Si un dominio requiere mucha capacidad, debe escalar toda la aplicación.
- **Independencia de equipo limitada:** Equipos grandes podrían tener fricciones al trabajar sobre el mismo repositorio.

**Mitigación:** La modularidad por dominios permite una eventual migración a microservicios en el futuro sin reescrituras masivas.

### 2.3 Comparación con Alternativas

| Patrón | Monolito Modular | MVC Tradicional | Microservicios | Serverless |
|--------|---|---|---|---|
| **Complejidad inicial** | Baja | Muy Baja | Alta | Media |
| **Escalabilidad** | Media | Baja | Alta | Alta |
| **Consistencia de datos** | Nativa (ACID) | Nativa (ACID) | Eventual | Eventual |
| **Independencia de equipos** | Media | Baja | Alta | Media |
| **Costo operativo** | Bajo | Bajo | Alto | Variable |
| **Ajuste a Brasaland** | ✓ RECOMENDADO | Alternativa válida | × (prematura complejidad) | × (costos y vendor lock-in) |

**Conclusión:** El monolito modular ofrece el mejor balance entre simplicity, consistency y scalability para las necesidades actuales y previsibles de Brasaland.

---

## 3. Estructura de Carpetas y Módulos

### 3.1 Árbol de Directorios Propuesto

```
services/brasaland-api/
├── app/
│   ├── __init__.py
│   ├── main.py                      # Aplicación principal, configuración de CORS, middleware
│   ├── dependencies.py               # Dependencias inyectadas (sesiones BD, configuración)
│   ├── config.py                     # Configuración de entorno (pydantic-settings)
│   │
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── locations.py              # Dominio: Sedes
│   │   ├── menu.py                   # Dominio: Menú
│   │   ├── reservations.py           # Dominio: Reservas
│   │   ├── sales.py                  # Dominio: Ventas y Métricas
│   │   └── people.py                 # Dominio: People & Talent
│   │
│   ├── services/
│   │   ├── __init__.py
│   │   ├── location_service.py       # Lógica de negocio: Sedes
│   │   ├── menu_service.py           # Lógica de negocio: Menú
│   │   ├── reservation_service.py    # Lógica de negocio: Reservas
│   │   ├── sales_service.py          # Lógica de negocio: Ventas/Métricas
│   │   └── people_service.py         # Lógica de negocio: People & Talent
│   │
│   ├── repositories/
│   │   ├── __init__.py
│   │   ├── base.py                   # Clase base con CRUD genérico
│   │   ├── location_repo.py          # Acceso a datos: Sedes
│   │   ├── menu_repo.py              # Acceso a datos: Menú
│   │   ├── reservation_repo.py       # Acceso a datos: Reservas
│   │   ├── sales_repo.py             # Acceso a datos: Ventas
│   │   └── tracker_client.py         # Integración con API externa de Talent
│   │
│   ├── models/
│   │   ├── __init__.py
│   │   ├── location.py               # Modelos ORM: Sedes
│   │   ├── menu.py                   # Modelos ORM: Menú
│   │   ├── reservation.py            # Modelos ORM: Reservas
│   │   ├── sales.py                  # Modelos ORM: Métricas

│   │
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── location.py               # Schemas Pydantic: Sedes
│   │   ├── menu.py                   # Schemas Pydantic: Menú
│   │   ├── reservation.py            # Schemas Pydantic: Reservas
│   │   ├── sales.py                  # Schemas Pydantic: Métricas
│   │   └── candidate.py              # Schemas Pydantic: Candidatos
│   │
│   ├── utils/
│   │   ├── __init__.py
│   │   ├── auth.py                   # Autenticación y autorización
│   │   ├── validators.py             # Validaciones de negocio
│   │   ├── security.py               # Hash de contraseñas, JWT
│   │   └── errors.py                 # Excepciones personalizadas
│   │
│   └── constants/
│       ├── __init__.py
│       ├── brasaland_domain.py       # Constantes: posiciones, estados, etapas (alineado con frontend)
│       └── http_status.py            # Códigos HTTP y mensajes estándar
│
├── tests/
│   ├── __init__.py
│   ├── conftest.py                   # Configuración de pytest (fixtures, DB test)
│   ├── test_locations.py
│   ├── test_menu.py
│   ├── test_reservations.py
│   ├── test_sales.py
│   └── test_people.py
│
├── requirements.txt                  # Dependencias de Python
├── pyproject.toml                    # Configuración del proyecto (poetry/setuptools)
├── .env.example                      # Plantilla de variables de entorno
├── Dockerfile                        # Containerización
├── docker-compose.yml                # Orquestación local
└── README.md                         # Documentación del servicio
```

### 3.2 Responsabilidad de Cada Carpeta

| Carpeta | Responsabilidad |
|---------|---|
| **routers/** | Definición de rutas HTTP (GET, POST, PUT, PATCH, DELETE) usando `APIRouter` de FastAPI. Reciben requests, validan con schemas Pydantic, delegan a servicios, retornan responses. |
| **services/** | Lógica de negocio pura: validaciones, cálculos, orquestación de operaciones complejas. No contiene lógica HTTP. |
| **repositories/** | Acceso exclusivo a base de datos: queries, inserts, updates, deletes. Abstracción de la BD (pueden cambiarse de SQL a NoSQL sin afectar servicios). |
| **models/** | Modelos ORM (ej: SQLAlchemy) que representan tablas y relaciones en la BD. |
| **schemas/** | Schemas Pydantic para validación y serialización de requests/responses. Garantizan tipos y formatos. |
| **utils/** | Funciones reutilizables: autenticación, encriptación, validaciones comunes, manejo de errores. |
| **constants/** | Vocabulario y constantes de dominio: posiciones de Brasaland, estados, etapas, mapeos a colores/etiquetas. |
| **tests/** | Suite de pruebas: unitarias, integración, fixtures comunes. |

---

## 4. Organización de Endpoints y Routers

### 4.1 Tabla de Endpoints Propuestos

| Dominio | Método | Ruta | Responsabilidad |
|---------|--------|------|---|
| **Sedes** | GET | `/api/v1/locations` | Listar todas las sedes activas con horarios y capacidad. |
| | GET | `/api/v1/locations/{id}` | Obtener detalles de una sede específica. |
| | POST | `/api/v1/locations` | Crear nueva sede (solo admin). |
| | PUT | `/api/v1/locations/{id}` | Actualizar datos de una sede. |
| | PATCH | `/api/v1/locations/{id}` | Actualizar estado operativo (abierto/cerrado). |
| **Menú** | GET | `/api/v1/menu` | Listar platos, filtrable por categoría, disponibilidad. |
| | GET | `/api/v1/menu/{id}` | Obtener detalles de un plato. |
| | POST | `/api/v1/menu` | Crear nuevo plato (solo admin). |
| | PUT | `/api/v1/menu/{id}` | Actualizar datos de un plato. |
| | PATCH | `/api/v1/menu/{id}/availability` | Cambiar disponibilidad de un plato. |
| **Reservas** | GET | `/api/v1/reservations` | Listar reservas con filtros: sede, fecha, estado. |
| | GET | `/api/v1/reservations/{id}` | Obtener detalles de una reserva. |
| | POST | `/api/v1/reservations` | Crear reserva desde website (validar disponibilidad). |
| | PUT | `/api/v1/reservations/{id}` | Actualizar datos de una reserva. |
| | PATCH | `/api/v1/reservations/{id}/status` | Cambiar estado: confirmada, cancelada, cumplida. |
| **Ventas & Métricas** | GET | `/api/v1/metrics` | Dashboard: ocupación, ventas totales, satisfacción. |
| | GET | `/api/v1/sales/by-location/{id}` | Métricas por sede: ocupación, ingresos, transacciones. |
| | GET | `/api/v1/sales/by-date` | Histórico de ventas por rango de fechas. |
| | POST | `/api/v1/sales/transactions` | Registrar transacción de venta. |
| **People & Talent** | GET | `/api/v1/people/candidates` | Listar candidatos con filtros: estado, etapa. |
| | GET | `/api/v1/people/candidates/{id}` | Obtener detalles de un candidato. |
| | POST | `/api/v1/people/candidates` | Crear nuevo candidato. |
| | PUT | `/api/v1/people/candidates/{id}` | Actualizar datos de un candidato. |
| | PATCH | `/api/v1/people/candidates/{id}/stage` | Cambiar etapa del pipeline. |
| | GET | `/api/v1/people/candidates/{id}/notes` | Listar notas de entrevista de un candidato. |
| | POST | `/api/v1/people/candidates/{id}/notes` | Agregar nota de entrevista. |

### 4.2 Convenciones de Rutas

- **Prefijo global:** `/api/v1` — Versionado explícito para facilitar evolución futura.
- **Nomenclatura:** Sustantivos en plural, minúsculas: `/locations`, `/menu`, `/reservations`.
- **Parámetros de ruta:** Identificadores: `/locations/{id}`, `/reservations/{id}`.
- **Acciones sub-recursos:** Rutas anidadas para acciones específicas: `/candidates/{id}/notes`, `/reservations/{id}/status`.

### 4.3 Uso de APIRouter y include_router

Según la [documentación oficial de FastAPI](https://fastapi.tiangolo.com/tutorial/bigger-applications/), `APIRouter` es el mecanismo recomendado para organizar aplicaciones multiarchivo:

**En `app/routers/locations.py`:**
```python
from fastapi import APIRouter

router = APIRouter(prefix="/api/v1/locations", tags=["locations"])

@router.get("/")
async def list_locations():
    # Lógica de listado
    pass

@router.get("/{id}")
async def get_location(id: int):
    # Lógica de obtención
    pass
```

**En `app/main.py`:**
```python
from fastapi import FastAPI
from app.routers import locations, menu, reservations, sales, people

app = FastAPI(title="Brasaland API", version="1.0.0")

# Incluir routers
app.include_router(locations.router)
app.include_router(menu.router)
app.include_router(reservations.router)
app.include_router(sales.router)
app.include_router(people.router)
```

Ventajas:
- Modularidad: cada dominio en su propio archivo.
- Reutilización: tags automáticos en Swagger UI.
- Prefijos únicos: evitan duplicación de rutas.

### 4.4 Consideraciones sobre People & Talent

**Situación actual:** Talent Pipeline Tracker consume una API externa (`https://playground.4geeks.com/tracker/api/v1`), que es punto de verdad para candidatos y notas.

**Decisión:** No duplicar ni reemplazar la API externa en la fase inicial. En su lugar:
1. **Backend de Brasaland** proporciona endpoints `/api/v1/people/candidates` que actúan como **proxy + caché** (opcional) hacia la API externa.
2. **Talent Pipeline Tracker (frontend)** continúa consumiendo la API externa directamente, manteniendo independencia.
3. **Backoffice de Brasaland** puede consumir endpoints de People & Talent si requiere visualización de candidatos.

Ventajas:
- Evita duplicación de datos y problemas de sincronización.
- Permite que People & Talent evolucione de forma independiente.
- Backend de Brasaland actúa como orquestador si requiere cruzar datos (ej: candidatos con sedes).


---

## 5. Investigación sobre FastAPI

### 5.1 Referencia: Bigger Applications - Multiple Files

Según la [documentación oficial](https://fastapi.tiangolo.com/tutorial/bigger-applications/), FastAPI proporciona `APIRouter` como herramienta central para organizar aplicaciones multiarchivo:

> "If you are building an application or a web API, it's rarely the case that you can put everything in a single file. FastAPI provides a convenience tool to structure your application while keeping all the flexibility."

Recomendaciones clave:
- Usar directorios con `__init__.py` para crear paquetes Python.
- Separar routers en módulos independientes.
- Importar y registrar routers en la aplicación principal con `include_router()`.
- Usar `prefix` y `tags` en APIRouter para agrupar endpoints en Swagger UI.

**Aplicabilidad a Brasaland:** Nuestra propuesta de estructura sigue exactamente estas convenciones, permitiendo que cada dominio (Sedes, Menú, Reservas, etc.) tenga su propio router.

### 5.2 Referencia: CORS (Cross-Origin Resource Sharing)

La [documentación de CORS](https://fastapi.tiangolo.com/tutorial/cors/) explica cómo configurar comunicación segura entre frontend y backend:

> "CORS or 'Cross-Origin Resource Sharing' refers to the situations when a frontend running in a browser has JavaScript code that communicates with a backend, and the backend is in a different 'origin' than the frontend."

Configuración recomendada:
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",    # Website dev
        "http://localhost:8080",    # Backoffice dev
        "https://www.brasaland.com", # Website prod
        "https://backoffice.brasaland.com", # Backoffice prod
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)
```

Parámetros clave:
- `allow_origins`: Lista explícita de orígenes permitidos (no usar `"*"` si se necesitan cookies/auth).
- `allow_credentials`: Permitir cookies y headers de autenticación.
- `allow_methods`: Métodos HTTP permitidos (GET, POST, PUT, etc.).
- `allow_headers`: Headers permitidos (Authorization, Content-Type, etc.).

**Aplicabilidad a Brasaland:** El backend debe permitir que tanto Website como Backoffice consuman sus endpoints, configurando CORS explícitamente para ambos orígenes.

### 5.3 Referencia: Settings and Environment Variables

La [documentación de settings](https://fastapi.tiangolo.com/advanced/settings/) recomienda usar `pydantic-settings` para manejar configuración:

> "In many cases your application could need some external settings or configurations, for example secret keys, database credentials, credentials for email services, etc. Most of these settings are variable (can change), like database URLs. And many could be sensitive, like secrets."

Patrón recomendado:
```python
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    app_name: str = "Brasaland API"
    database_url: str
    secret_key: str
    debug: bool = False

    class Config:
        env_file = ".env"

settings = Settings()
```

Beneficios:
- Validación automática de tipos (env vars se convierten a int, bool, etc.).
- Separación entre código y configuración.
- Fácil gestión de secretos.

**Aplicabilidad a Brasaland:** Backend usará `.env` para DATABASE_URL, SECRET_KEY, ALLOWED_ORIGINS, etc., sin hardcodear valores.

---

## 6. Separación entre Frontend y Backend

### 6.1 ¿Por Qué Conservar el Monorepo?

**Ventajas del monorepo actual:**
1. **Trazabilidad unificada:** Todos los cambios en un único historial git.
2. **Consistencia de versiones:** Frontend y backend evolucionan juntos.
3. **Desarrollo sincronizado:** Cambios en contratos API reflejan cambios en ambos lados.
4. **Facilidad de deployments:** CI/CD puede orquestar cambios conjuntos.

**Estructura propuesta:**
```
monorepo-ale/
├── uis/
│   ├── website/          # Website público (Next.js/HTML estático)
│   ├── backoffice/       # Dashboard interno (Next.js/HTML estático)
│   └── talent-pipeline-tracker/  # Gestión de candidatos (Next.js, API externa)
├── services/
│   └── brasaland-api/    # Servicio existente, implementación futura
├── docs/
├── memory-bank/
└── ...
```

Mantener monorepo es **la decisión correcta** porque:
- Backend y frontends son componentes interdependientes del mismo producto.
- El equipo es pequeño/mediano y se beneficia de visibilidad total.

### 6.2 Independencia entre Frontend y Backend

**Contrato API (interface de comunicación):**
- Versión explícita: `/api/v1`
- Schemas JSON publicados (Swagger/OpenAPI).
- Cambios backwards-compatible cuando sea posible.
- Deprecación planificada para cambios breaking.

**Desarrollo paralelo:**
- Backend puede desarrollarse independientemente si contrato está definido.
- Frontend puede usar mocks/stubs mientras backend se implementa.
- Tests de integración validan contrato en CI/CD.

### 6.3 Comunicación mediante API REST y JSON

**Protocolo:** HTTP/HTTPS con JSON como formato de intercambio.

**Requests:**
```json
{
  "name": "Juan Pérez",
  "email": "juan@brasaland.com",
  "phone": "+57 310 1234567",
  "position": "Cocinero Senior",
  "experience_years": 5
}
```

**Responses:**
```json
{
  "id": 123,
  "name": "Juan Pérez",
  "email": "juan@brasaland.com",
  "created_at": "2024-01-15T10:30:00Z",
  "status": "En revisión"
}
```

**Errores:**
```json
{
  "detail": "Email ya existe en base de datos",
  "status_code": 409,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### 6.4 Variables de Entorno

**Gestión centralizada con archivos `.env` por entorno:**

| Variable | Propósito | Ejemplo |
|----------|-----------|---------|
| `DATABASE_URL` | Conexión a base de datos | `postgresql://user:pass@localhost:5432/brasaland` |
| `SECRET_KEY` | Firma de tokens JWT | (cadena aleatoria de 32+ caracteres) |
| `DEBUG` | Modo de desarrollo | `True` / `False` |
| `ALLOWED_ORIGINS` | CORS | `http://localhost:3000,http://localhost:8080` |
| `TRACKER_API_URL` | URL API externa de Talent | `https://playground.4geeks.com/tracker/api/v1` |
| `TRACKER_API_KEY` | Clave de acceso a API externa | (si es requerida) |
| `ENVIRONMENT` | Entorno actual | `development`, `staging`, `production` |

**Archivo `.env.example` (versionado en git, sin secretos):**
```
DATABASE_URL=postgresql://user:password@localhost:5432/brasaland
SECRET_KEY=your-secret-key-here
DEBUG=False
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8080
TRACKER_API_URL=https://playground.4geeks.com/tracker/api/v1
ENVIRONMENT=development
```

**Archivo `.env` (NO versionado, en `.gitignore`):**
Contiene valores reales, solo en máquina local/servidor.

### 6.5 Configuración de CORS

**Propósito:** Permitir que frontends (website, backoffice, talent) realicen requests a backend.

**Configuración por entorno:**

**Desarrollo (`.env`):**
```
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:8080
```

**Producción (variables de entorno en servidor):**
```
ALLOWED_ORIGINS=https://www.brasaland.com,https://backoffice.brasaland.com
```

**Implementación en FastAPI:**
```python
from app.config import settings
from fastapi.middleware.cors import CORSMiddleware

allowed_origins = settings.allowed_origins.split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)
```

### 6.6 Autenticación y Autorización

**Estrategia recomendada: JWT (JSON Web Tokens)**

**Flujo de autenticación:**
1. Usuario ingresa credenciales (email + contraseña).
2. Backend valida contra base de datos.
3. Backend genera token JWT con datos del usuario e información de rol.
4. Cliente almacena token (localStorage o cookie segura).
5. Cliente incluye token en header `Authorization: Bearer <token>` en requests posteriores.
6. Backend valida token en cada request protegido.

**Roles sugeridos:**
- `admin`: Acceso total a sedes, menú, usuarios, reportes.
- `manager`: Acceso a reservas y métricas de su sede.
- `talent`: Acceso a gestión de candidatos.
- `customer`: Acceso anónimo (consulta de sedes, menú, creación de reservas).

**Implementación en FastAPI (ejemplo):**
```python
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthCredentials
import jwt

security = HTTPBearer()

async def get_current_user(credentials: HTTPAuthCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, settings.secret_key, algorithms=["HS256"])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return user_id
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

@app.get("/api/v1/protected")
async def protected_endpoint(user_id: int = Depends(get_current_user)):
    return {"message": f"Hello, user {user_id}"}
```

### 6.7 Protección de Datos Personales y Credenciales

**Principios de seguridad:**

1. **Nunca almacenar contraseñas en texto plano:**
   - Usar bcrypt, Argon2 u otro hash seguro.
   - Verificar contraseña comparando hashes.

2. **Datos personales en tránsito:**
   - HTTPS obligatorio en producción (TLS 1.2+).
   - Encriptación de datos sensibles en la BD (ej: teléfono, email).

3. **Datos personales en reposo:**
   - Base de datos en servidor seguro con backups encriptados.
   - Acceso limitado (usuarios, roles, audit logs).

4. **Secretos (API keys, database credentials):**
   - Nunca en código fuente.
   - Solo en variables de entorno.
   - Rotación periódica.

5. **Logging seguro:**
   - No loguear contraseñas, tokens, datos personales sensibles.
   - Loguear acciones (quién, cuándo, qué) para auditoría.

**Ejemplo de hash seguro en FastAPI:**
```python
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)
```

---

## 7. Decisiones Técnicas Fundamentadas

Las tecnologías de persistencia, autenticación, caché e infraestructura son alternativas propuestas para una futura implementación. Este hito no requiere instalarlas ni implementarlas.

| Decisión | Justificación | Riesgos Mitigados |
|----------|---|---|
| **Monolito modular, no microservicios** | Se propone reducir la complejidad operativa inicial. Monolito simplifica deployment, transacciones, debugging. Modularidad permite evolucionar a microservicios en futuro. | Evitar complejidad distributida prematura. |
| **FastAPI, no Django/Flask** | FastAPI ofrece async nativo, validación automática con Pydantic, OpenAPI/Swagger gratis, mejor rendimiento. Excelente para APIs REST. | Elegir framework adecuado para caso de uso. |
| **SQLAlchemy ORM, no SQL crudo** | Abstracción de BD, queries type-safe, integración con herramientas de migración y consultas parametrizadas. | Evitar vulnerabilidades SQL. |
| **Pydantic para schemas, no dataclasses** | Validación automática, coerción de tipos, documentación JSON Schema en Swagger. | Garantizar datos consistentes en requests/responses. |
| **Pydantic-settings para configuración** | Variables de entorno sin hardcoding, validación de tipos, fácil manejo de secrets. | Evitar exposición de secretos. |
| **JWT para autenticación** | Sin estado, escalable horizontalmente, estándar de industria. | Autenticación segura y stateless. |
| **Pytest para testing** | Framework de testing estándar, fixtures reutilizables, reportes detallados. | Cobertura de código y regresiones. |
| **API externa de Talent (no duplicar)** | Evitar sincronización de datos entre dos fuentes. Backend actúa como proxy si es necesario. | Evitar divergencia de datos. |
| **Versión explícita `/api/v1`** | Facilita evolución backwards-compatible. Cambios breaking en `/api/v2`. | Permitir evolución sin romper clientes. |
| **CORS explícito, no wildcard** | Seguridad: solo orígenes permitidos pueden consumir API. | Restringir el acceso desde orígenes no autorizados en navegadores. |

---

## 8. Riesgos y Puntos de Atención

### 8.1 Riesgo 1: Consistencia de Base de Datos entre Talent y Brasaland

**Descripción:** Si Talent Pipeline Tracker y backend de Brasaland ambos gestionan candidatos, existe riesgo de desincronización.

**Probabilidad:** Alta (dos fuentes de verdad).

**Impacto:** Reporte inconsistente, estado obsoleto de candidatos.

**Medidas de Prevención:**
1. Backend de Brasaland no almacena candidatos; actúa como **proxy** hacia API de Talent.
2. Website y Backoffice solo consultan API de Talent a través de proxy de Brasaland (caching opcional).
3. Si Brasaland requiere candidatos en transacciones complejas, implementar **sincronización unidireccional** (Talent → Brasaland).
4. Evaluar webhooks únicamente si la API externa los admite.

### 8.2 Riesgo 2: Saturación de Base de Datos

**Descripción:** Múltiples dominios compartiendo base de datos pueden competir por recursos.

**Probabilidad:** Media (crecimiento previsto).

**Impacto:** Degradación de rendimiento, timeouts.

**Medidas de Prevención:**
1. Índices optimizados en columnas frecuentes (sede, estado, fecha).
2. Particionamiento de tablas grandes (ej: transacciones por año).
3. Caché en memoria (Redis) para datos de consulta frecuente (menú, sedes).
4. Monitoreo de queries lentas (logs de duración > 1s).
5. Plan de scaling vertical/horizontal documentado.

### 8.3 Riesgo 3: Exposición de Secretos en Control de Versiones

**Descripción:** `.env` con credenciales reales puede ser commiteado accidentalmente.

**Probabilidad:** Alta (error humano).

**Impacto:** Crítico (acceso no autorizado a BD, APIs externas).

**Medidas de Prevención:**
1. `.env` incluido en `.gitignore` (ya configurado).
2. `.env.example` versionado con valores de ejemplo.
3. Pre-commit hook que rechaza archivos `.env`.
4. Educación del equipo: **nunca committear credenciales**.
5. Auditoría de git history si sospecha exposición (usar `git-secrets`).

### 8.4 Riesgo 4: Autenticación Débil o Tokens sin Expiración

**Descripción:** Tokens JWT sin expiración o contraseñas débiles permiten acceso prolongado no autorizado.

**Probabilidad:** Media.

**Impacto:** Acceso no autorizado, manipulación de datos.

**Medidas de Prevención:**
1. Tokens JWT con TTL (time-to-live) corto: 15 minutos para access, 7 días para refresh.
2. Refresh token rotation: cada uso genera nuevo refresh token.
3. Política de contraseña: mínimo 12 caracteres, complejidad requerida.
4. Rate limiting en endpoint de login (máx 5 intentos / 15 minutos).
5. 2FA (autenticación de dos factores) para usuarios admin.
6. Audit log de accesos fallidos.

### 8.5 Riesgo 5: CORS Mal Configurado

**Descripción:** Una configuración CORS demasiado permisiva puede permitir que orígenes no autorizados lean respuestas de la API. CORS no sustituye la protección contra CSRF.

**Probabilidad:** Media.

**Impacto:** Ataques de sitios cruzados, robo de datos.

**Medidas de Prevención:**
1. Lista explícita de orígenes permitidos (nunca usar `"*"` con credenciales).
2. Validación de header `Origin` en cada request.
3. CSRF token en formularios si es necesario.
4. SameSite cookie policy (si se usan cookies).
5. Revisión periódica de configuración CORS en deploy.

---

## 9. Conclusiones y Referencias

### 9.1 Resumen de la Propuesta

Esta propuesta de arquitectura backend para Brasaland establece:

1. **Patrón elegido:** Monolito modular con arquitectura en capas, organizado por dominios de negocio (Sedes, Menú, Reservas, Ventas, People & Talent).

2. **Stack tecnológico:** Python 3.11+, FastAPI, SQLAlchemy, Pydantic, Pydantic-settings, PostgreSQL.

3. **Estructura de código:** Separación clara entre routers (HTTP), servicios (lógica), repositorios (datos), modelos (ORM), schemas (validación).

4. **Endpoints:** Versionados en `/api/v1`, organizados por dominio, siguiendo convenciones REST.

5. **Seguridad:** CORS explícito, JWT para autenticación, bcrypt para passwords, variables de entorno para secretos.

6. **Independencia:** Monorepo mantiene trazabilidad. Frontend y backend se comunican vía API REST/JSON. Configuración separada por entorno.

7. **Escalabilidad:** Modularidad permite migrar a microservicios en futuro. Caching y índices mitigan saturación de BD.

8. **Riesgos mitigados:** Sincronización de datos, saturación BD, exposición de secretos, autenticación débil, CORS inseguro.

### 9.2 Próximos Pasos (Fuera de Scope de Esta Propuesta)

1. Especificación detallada de modelos de datos (ER diagram).
2. Especificación de endpoints extensos (OpenAPI spec).
3. Plan de testing (unitarias, integración, e2e).
4. Plan de CI/CD (GitHub Actions, Docker).
5. Plan de observabilidad (logs, métricas, tracing).
6. Implementación inicial de módulo base (ej: Sedes).

### 9.3 Referencias de Consulta

| Referencia | URL | Tipo |
|---|---|---|
| Bigger Applications - FastAPI | https://fastapi.tiangolo.com/tutorial/bigger-applications/ | Referencia |
| CORS - FastAPI | https://fastapi.tiangolo.com/tutorial/cors/ | Referencia |
| Settings and Environment Variables - FastAPI | https://fastapi.tiangolo.com/advanced/settings/ | Referencia |
| CONTEXT.md - Brasaland | (repositorio local) | Referencia |
| CONTEXT-brasaland-briefing.md | (repositorio local) | Referencia |
| Talent Pipeline Tracker - Implementación | uis/talent-pipeline-tracker/ | Referencia |
| services/brasaland-api/README.md | (repositorio local) | Referencia |

### 9.4 Consideraciones Finales

Esta propuesta equilibra **simplicidad, escalabilidad y consistencia** con las necesidades reales de Brasaland. La arquitectura propuesta es:

- **Flexible:** Modularidad permite adaptaciones sin reescrituras masivas.
- **Segura:** Aplicación de buenas prácticas en autenticación, CORS, gestión de secretos.
- **Observable:** Estructura clara facilita debugging, monitoreo y auditoría.
- **Evolutiva:** Fundación sólida para crecer de monolito a microservicios si es necesario.

---

**Documento finalizado:** 2026-12-24

**Preparado por:** Alejandra Olivares, con asistencia de inteligencia artificial.

**Estado:** Propuesta académica de arquitectura backend.
