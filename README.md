# Lumina Learn

MVP web educativo para registrar respuestas de práctica, consultar indicadores y demostrar un flujo completo entre Angular, Spring Boot y PostgreSQL.

> **Rama `v2.0` — Lumina Learn 2.0:** añade sesión adaptativa, cola de repaso priorizada, ruta de cursos, coach simulado y workspace de negocio con cinco agentes. La documentación y las evidencias están en [`docs/2.0/README.md`](docs/2.0/README.md). La v2.0 está publicada en la misma URL de la v1 desde el 16 de diciembre de 2026.

- **Demo pública (v2.0):** [lumina-learn-web.netlify.app](https://lumina-learn-web.netlify.app)
- **API (v2.0):** [lumina-learn-api.onrender.com](https://lumina-learn-api.onrender.com)
- **Estado:** frontend en Netlify, backend y PostgreSQL en Render, desplegados desde la rama `deploy`.

![Landing y panel de Lumina Learn](capturas/revision-landing-desktop.png)

## Alcance

Incluye:

- Landing responsive y demo interactiva.
- CRUD de `ExerciseResponse` (crear, listar, consultar, actualizar y eliminar).
- Persistencia en PostgreSQL con migraciones Flyway.
- Indicadores calculados en el frontend: total de respuestas, aciertos, tasa de éxito y tiempo promedio.
- Diagnóstico por tema con precisión, tiempo promedio, tendencia y error frecuente.
- Plan de siguiente paso con una recomendación determinista y una meta concreta.
- Resumen semanal con actividad de los últimos siete días, racha, meta de práctica y comparación con la semana anterior.
- Filtro de la vista por alias para consultar el progreso individual.
- Historial con búsqueda, filtro por tema, filtro de respuestas por repasar, orden y exportación a CSV.
- Práctica guiada con un banco de 12 ejercicios, temporizador y registro automático del intento.
- Banco de ejercicios filtrable por tema y nivel; el ejercicio elegido se carga en la práctica guiada.
- Carga de 21 prácticas de ejemplo desde la interfaz o la API; los datos incluyen tres perfiles: `luna_42`, `mateo_07` y `sofia_19`.
- Healthchecks de PostgreSQL, backend y frontend con Docker Compose.
- Documentación OpenAPI/Swagger.
- Configuración de OpenCode con 5 skills de proyecto, 3 plugins y MCPs de desarrollo.

La lógica de diagnóstico y recomendación es simulada y determinista: se calcula en el frontend a partir de los campos registrados. La v2 añadió `sessionId` al contrato de la API y mantiene la ausencia de IA real en runtime.

Fuera de alcance: login, roles, pagos, analítica avanzada e IA real dentro de la aplicación.

## Fase 2.0

La rama `v2.0` incorpora:

- sesión adaptativa de cinco ejercicios con `sessionId`;
- cola de repaso priorizada y coherente con la recomendación de Hoy;
- ruta de cuatro cursos, progreso por alias y coach de análisis simulado;
- workspace de negocio con las vistas Hoy, Mi ruta, Coach IA, Práctica, Progreso e Historial;
- pruebas de frontend 119/119, backend 21/21 y build correcto;
- cuatro cambios OpenSpec archivados y cuatro specs principales validadas;
- despliegue público verificado en Netlify y Render, con capturas en `docs/2.0/evidencias/05-app/despliegue-*.png`.

El detalle, las capturas y la matriz de la rúbrica están en [`docs/2.0/README.md`](docs/2.0/README.md).

## Capturas de la demo

- [Vista general con los tres estudiantes](capturas/demo-general.png)
- [Perfil de luna_42: refuerza Fracciones](capturas/demo-luna.png)
- [Perfil de mateo_07: refuerza Geometría](capturas/demo-mateo.png)
- [Perfil de sofia_19: mantiene el nivel](capturas/demo-sofia.png)
- [Historial con los tres alias](capturas/demo-historial.png)
- [Estado con datos manuales y botón de demo](capturas/final-progreso-limpio.png)
- [Ritmo semanal, racha y meta](capturas/final-ritmo-semanal.png)
- [Banco de ejercicios filtrable](capturas/final-banco-ejercicios.png)
- [Filtros y exportación del historial](capturas/final-historial-filtros.png)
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

### Problemas frecuentes de conexión con PostgreSQL

Si el backend falla con `Connection to localhost:5434 refused`, PostgreSQL no está escuchando en ese
puerto. Comprueba que Docker Desktop esté iniciado y que el contenedor esté saludable:

```powershell
cd Docker
docker compose ps
Test-NetConnection localhost -Port 5434
```

Si el contenedor no aparece o está detenido, ejecuta `docker compose up -d` y revisa los logs con
`docker compose logs luminalearn_postgresql`.

Si el error es `The server requested SCRAM-based authentication, but no password was provided`, el
backend no recibió `SPRING_DATASOURCE_PASSWORD`. El backend no lee `Docker/.env` automáticamente;
define la variable en la misma terminal o en la configuración de ejecución de tu IDE antes de
arrancar Maven:

```powershell
cd backend
$env:SPRING_DATASOURCE_PASSWORD = "TU_CLAVE_LOCAL"
mvn spring-boot:run
```

Si el volumen de Docker ya existía con otra contraseña, cambiar `Docker/.env` no actualiza la clave
de la base. La alternativa no destructiva es cambiarla desde dentro del contenedor, que conserva los
datos:

```powershell
cd Docker
$pgPass = "TU_CLAVE_LOCAL"

docker exec luminalearn_postgresql psql -U luminalearn -d luminalearn -c "ALTER ROLE luminalearn WITH PASSWORD '$pgPass';"
Set-Content -Path .env -Value "POSTGRES_PASSWORD=$pgPass" -Encoding ascii
```

Después define `$env:SPRING_DATASOURCE_PASSWORD` con esa misma clave en la terminal del backend.
Verifica la autenticación por el puerto publicado:

```powershell
$env:PGPASSWORD = $pgPass
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -h localhost -p 5434 -U luminalearn -d luminalearn -c "select 1;"
```

No versiones `Docker/.env` ni incluyas contraseñas reales en documentación, capturas o logs. Si no
necesitas conservar los datos locales, `docker compose down -v` elimina el volumen y permite
inicializar la base con la contraseña nueva; es una operación destructiva.

### 3. Frontend

```powershell
cd frontend
npm ci
npm start
```

La aplicación queda en `http://localhost:4200` y consume la API en `http://localhost:8080/api`.

### Demo rápida

> La demo preparada incluye 21 registros de `luna_42`, `mateo_07` y `sofia_19`; las capturas de `capturas/demo-*.png` muestran ese estado. La instancia pública se actualizó a la v2.0 el 16 de diciembre de 2026 al desplegar la rama `deploy`; la verificación está en [`docs/2.0/evidencias/05-app/README.md`](docs/2.0/evidencias/05-app/README.md).

1. Para una base local vacía, registra una práctica manual. Cuando aparezca **Plan de hoy**, pulsa **Cargar demo (21 prácticas)**; la vista queda en **Todos los alias** para comparar los tres perfiles.
2. Revisa el plan, el progreso por tema, el ritmo semanal y cambia la **Vista** entre `luna_42`, `mateo_07` y `sofia_19`.
3. Elige un ejercicio en el **Banco de práctica** o baja a **Práctica guiada**; responde y guarda con el alias que aparece.
4. El intento se registra y los indicadores se actualizan sin recargar la página.
5. En **Respuestas registradas**, prueba la búsqueda, los filtros por tema, el filtro de repaso, el orden y la exportación a CSV.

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

Resultados de referencia de la v2.0: **21 pruebas de backend y 119 pruebas de frontend**, con build correcto. Las pruebas del frontend cubren CRUD, indicadores, diagnóstico, plan, filtro por alias, resumen semanal, filtros del historial, CSV, banco de ejercicios, práctica guiada, sesión adaptativa, cola de repaso, ruta, coach simulado y workspace.

## OpenCode

El proyecto incluye:

- Skills: `luminalearn-backend`, `luminalearn-db`, `luminalearn-frontend`, `luminalearn-qa`, `luminalearn-docs`.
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
