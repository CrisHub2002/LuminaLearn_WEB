# Lumina Learn

MVP web educativo para registrar respuestas de práctica, consultar indicadores y demostrar un flujo completo entre Angular, Spring Boot y PostgreSQL.

- **Demo pública:** [lumina-learn-web.netlify.app](https://lumina-learn-web.netlify.app)
- **API:** [lumina-learn-api.onrender.com](https://lumina-learn-api.onrender.com)
- **Estado:** frontend en Netlify, backend y PostgreSQL en Render.

![Landing y panel de Lumina Learn](capturas/revision-landing-desktop.png)

## Alcance

Incluye:

- Landing responsive y demo interactiva.
- CRUD de `ExerciseResponse` (crear, listar, consultar, actualizar y eliminar).
- Persistencia en PostgreSQL con migraciones Flyway.
- Indicadores calculados en el frontend: total de respuestas, aciertos, tasa de éxito y tiempo promedio.
- Diagnóstico por tema con precisión, tiempo promedio, tendencia y error frecuente.
- Plan de siguiente paso con una recomendación determinista y una meta concreta.
- Filtro de la vista por alias para consultar el progreso individual.
- Práctica guiada con un banco de 12 ejercicios, temporizador y registro automático del intento.
- Carga de 12 prácticas de ejemplo desde la interfaz o la API; la instancia pública ya tiene los 12 registros de `demo_luna` cargados.
- Healthchecks de PostgreSQL, backend y frontend con Docker Compose.
- Documentación OpenAPI/Swagger.
- Configuración de OpenCode con 3 skills, 3 plugins y MCPs de desarrollo.

La lógica de diagnóstico y recomendación es simulada y determinista: se calcula en el frontend a partir de los campos que ya existen. No se modificó el contrato de la API.

Fuera de alcance: login, roles, pagos, analítica avanzada e IA real dentro de la aplicación.

## Capturas de la demo

- [Plan de hoy y progreso por tema](capturas/final-progreso-desktop.png)
- [Estado con datos manuales y botón de demo](capturas/final-progreso-limpio.png)
- [Práctica guiada en escritorio](capturas/final-practica-guiada-desktop.png)
- [Indicadores en móvil](capturas/final-progreso-movil.png)
- [Plan de hoy en móvil](capturas/final-plan-movil.png)
- [Práctica guiada en móvil](capturas/final-practica-card-movil.png)

## Stack

| Capa | Tecnología |
| --- | --- |
| Backend | Java 23, Spring Boot 3.5.6, Spring Data JPA, Bean Validation |
| Base de datos | PostgreSQL 16, Flyway |
| Frontend | Angular 20.3.32, TypeScript 5.9, Reactive Forms |
| Documentación API | Springdoc OpenAPI / Swagger UI |
| Contenedores | Docker Compose |
| Calidad | JUnit, MockMvc, Karma/Jasmine, plugin de calidad de OpenCode |

## Estructura

```text
Lumina_Learn/
├── backend/                 API Spring Boot, pruebas y migraciones Flyway
├── frontend/                Aplicación Angular
├── Docker/                  Compose para PostgreSQL y stack completo
├── docs/                    OpenAPI y evidencias de OpenCode
├── pruebas/                 Casos de ejemplo para el plugin de calidad
├── tools/                   Lanzador del MCP OpenAPI
├── capturas/                Capturas de revisión visual
├── .opencode/               Skills y plugins del proyecto
└── opencode.jsonc           Configuración base de MCPs
```

## Requisitos

- Java 23
- Maven 3.9+
- Node.js 24+ y npm
- Angular CLI 20.3.32 (se usa mediante `npx` o la instalación local)
- Docker Desktop con Docker Compose

## Puesta en marcha

### 1. Base de datos

```powershell
cd Docker
Copy-Item .env.example .env
# Edita .env y define una contraseña local para PostgreSQL.
docker compose up -d
```

PostgreSQL queda disponible en `localhost:5434` con la base `luminalearn` y el usuario `luminalearn`.

### 2. Backend

```powershell
cd backend
$env:SPRING_DATASOURCE_PASSWORD = "la-misma-contraseña-de-Docker/.env"
mvn spring-boot:run
```

La API queda en `http://localhost:8080`.

- Swagger UI: `http://localhost:8080/swagger-ui/index.html`
- Healthcheck: `http://localhost:8080/actuator/health`

### 3. Frontend

```powershell
cd frontend
npm ci
npm start
```

La aplicación queda en `http://localhost:4200` y consume la API en `http://localhost:8080/api`.

### Demo rápida

> La instancia pública ya tiene cargados los 12 registros de `demo_luna`; no necesitas pulsar nada.

1. Para una base local vacía, registra una práctica manual. Cuando aparezca **Plan de hoy**, pulsa **Cargar demo (12 prácticas)**; la vista se filtra al alias `demo_luna`.
2. Revisa el plan, el progreso por tema y cambia la **Vista** entre alias.
3. Baja a **Práctica guiada**, responde un ejercicio y guarda con el alias que aparece.
4. El intento se registra y los indicadores se actualizan sin recargar la página.

### 4. Stack completo con Docker

```powershell
cd Docker
Copy-Item .env.example .env
docker compose -f docker-compose.full.yml up --build
```

- Frontend: `http://localhost:8081`
- Backend: `http://localhost:8080`
- PostgreSQL: `localhost:5434`

## API

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/exercise-responses` | Lista las respuestas registradas |
| GET | `/api/exercise-responses/{id}` | Consulta una respuesta |
| POST | `/api/exercise-responses` | Crea una respuesta |
| PUT | `/api/exercise-responses/{id}` | Actualiza una respuesta |
| DELETE | `/api/exercise-responses/{id}` | Elimina una respuesta |

El contrato OpenAPI está en [`docs/openapi/luminalearn.json`](docs/openapi/luminalearn.json).

Los datos de práctica usan un alias, nunca nombres completos, correos ni datos de menores. El backend rechaza alias con espacios o `@`.

## Pruebas

Backend:

```powershell
cd backend
mvn test
```

Frontend:

```powershell
cd frontend
npx ng test --watch=false --browsers=ChromeHeadless
```

Resultados de referencia: 12 pruebas de backend y 21 pruebas de frontend. Las pruebas del frontend cubren CRUD, indicadores, diagnóstico, plan, filtro por alias, carga de demo y práctica guiada.

## OpenCode

El proyecto incluye:

- Skills: `luminalearn-backend`, `luminalearn-db`, `luminalearn-frontend`.
- Plugins: `luminalearn-evidence`, `luminalearn-guard`, `luminalearn-quality`.
- MCPs locales: `postgres`, `openapi` y `angular-cli`.

Para el MCP de PostgreSQL, define la URI antes de abrir OpenCode:

```powershell
$env:LUMINALEARN_DATABASE_URI = "postgresql://luminalearn:<contraseña>@host.docker.internal:5434/luminalearn"
```

La configuración base está en [`opencode.jsonc`](opencode.jsonc). El MCP OpenAPI usa el lanzador [`tools/openapi-mcp/start.mjs`](tools/openapi-mcp/start.mjs). `context7` y `playwright` son herramientas auxiliares y no forman parte de los tres MCPs evaluados del proyecto.

## Seguridad

- No se versionan `.env`, `env.ps1`, `Cod apis.txt`, `node_modules`, `target`, `dist`, `.angular/cache`, `.playwright-mcp` ni logs de ejecución.
- El repositorio no contiene claves reales de API.
- Las credenciales de proveedores se gestionan fuera del proyecto y las claves expuestas se eliminaron o rotaron.

## Documentación adicional

- [`frontend/README.md`](frontend/README.md): comandos de Angular.
- [`pruebas/README.md`](pruebas/README.md): casos de ejemplo del plugin de calidad.
- [`docs/opencode/evidencias/registro.jsonl`](docs/opencode/evidencias/registro.jsonl): registro de evidencias de OpenCode.
