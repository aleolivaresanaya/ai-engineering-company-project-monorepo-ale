# Brasaland Backoffice

Panel interno independiente del website publico. Presenta reservas, ventas, satisfaccion y ocupacion de las sedes Brasaland.

Para probarlo: `python3 -m http.server 4174` desde esta carpeta y abrir `http://localhost:4174`.

## Directorio de proveedores

Módulo de gestión de proveedores de Brasaland conectado a una API REST desarrollada con FastAPI, Pydantic y TinyDB.

### Funcionalidades

- Listado de proveedores.
- Filtros por país y categoría sin recargar la página.
- Registro de nuevos proveedores.
- Validación de campos obligatorios.
- Actualización de tarifas.
- Activación y suspensión de proveedores.
- Diferenciación visual de estados.
- Manejo de errores de la API.
- Persistencia de datos con TinyDB.

### Datos iniciales

El seeder incluye los 15 proveedores del briefing de Brasaland:

- 9 proveedores de Colombia.
- 6 proveedores de USA.
- 13 activos.
- 2 suspendidos.

### Endpoints

- POST /suppliers
- GET /suppliers
- GET /suppliers/{id}
- PATCH /suppliers/{id}/rate
- PATCH /suppliers/{id}/status
- DELETE /suppliers/{id}

### Cargar datos iniciales

Desde services/api, ejecutar:

    uv run seed

El seeder evita la duplicación de proveedores.

### Acceso al directorio

Con la API en ejecución, abrir:

http://localhost:8000/backoffice/suppliers.html

Documentación interactiva de la API:

http://localhost:8000/docs
