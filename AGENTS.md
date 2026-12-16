# AGENTS.md — Lumina Learn 2.0

## 1. Contexto del proyecto

Lumina Learn es una aplicación web educativa para registrar la práctica de ejercicios, calcular indicadores de aprendizaje y recomendar el siguiente paso. La versión 2.0 continúa la aplicación de la fase 1, pero cambia la forma de desarrollarla: un equipo de agentes especializados, coordinados por un orquestador, trabaja sobre especificaciones abiertas y verificables con OpenSpec.

La aplicación no llama a modelos de IA en tiempo de ejecución. La IA se usa para construir y revisar el producto; el diagnóstico, las recomendaciones y la selección de ejercicios son deterministas y comprobables.

### Objetivos de la fase 2.0

- Incorporar una sesión de práctica adaptativa de varios ejercicios.
- Mejorar el plan de recomendación existente con una cola de repaso priorizada.
- Mantener el contrato de alias sin datos personales.
- Demostrar un flujo multiagente real con AGENTS.md, agentes, skills y OpenSpec.
- Dejar evidencias verificables de los dos procesos de trabajo.

## 2. Arquitectura y tecnologías

| Capa | Tecnología |
| --- | --- |
| Frontend | Angular 20.3.32, TypeScript, standalone components, signals |
| Backend | Java 23, Spring Boot 3.5.6, Spring Data JPA, Bean Validation |
| Base de datos | PostgreSQL 16, Flyway |
| Documentación API | Springdoc OpenAPI / Swagger UI |
| Contenedores | Docker Compose |
| Pruebas | JUnit, MockMvc, Karma/Jasmine |
| Desarrollo asistido | OpenCode, agentes, skills, OpenSpec |

Flujo: Angular consume una API REST de Spring Boot; PostgreSQL guarda los datos con migraciones Flyway. El frontend calcula los indicadores y recomendaciones a partir de las respuestas registradas.

## 3. Estructura de directorios

```text
Lumina_Learn_2/
├── AGENTS.md
├── openspec/                  # Especificaciones, cambios y archivo
├── .opencode/
│   ├── agents/                # Orquestador y agentes especializados
│   ├── skills/                # Skills del proyecto
│   └── plugins/               # Guard, quality y evidence
├── backend/                   # API Spring Boot, pruebas y migraciones
├── frontend/                  # Aplicación Angular
├── Docker/                    # Compose de PostgreSQL y stack completo
├── docs/
│   ├── 2.0/                   # Requisitos, evidencias y presentación
│   └── openapi/               # Contrato OpenAPI
├── pruebas/                   # Casos de ejemplo del plugin de calidad
└── tools/                     # Lanzador del MCP OpenAPI
```

## 4. Comandos de trabajo

```powershell
# Backend
cd backend
mvn test

# Frontend
cd frontend
npm ci
npx ng test --watch=false --browsers=ChromeHeadless
npx ng build

# Stack local
cd Docker
docker compose up -d
```

Para OpenSpec:

```powershell
openspec list
openspec status --change "<cambio>" --json
openspec instructions <artefacto> --change "<cambio>" --json
openspec validate --change "<cambio>"
openspec archive "<cambio>"
```

## 5. Convenciones de programación

- Respetar la versión de Java, Spring Boot y Angular declarada en los archivos de build.
- Backend: controller → service → repository; no exponer entidades JPA.
- DTOs de entrada con Jakarta Validation; errores con `@RestControllerAdvice`.
- Flyway es la única fuente del esquema; no usar `ddl-auto=update`.
- Frontend: componentes standalone, `inject()` y signals; no agregar NgModules.
- Formularios reactivos tipados; estados de carga, error y vacío visibles.
- No agregar librerías de UI o estado sin justificarlo.
- Cada cambio de comportamiento debe incluir pruebas.
- No usar `any` sin una justificación documentada.

## 6. Seguridad y datos

- Usar alias; nunca nombres completos, correos ni datos de menores.
- No versionar `.env`, credenciales, tokens ni logs con secretos.
- No registrar en evidencias contraseñas, API keys ni cadenas de conexión completas.
- Validar y normalizar entradas; no concatenar SQL.
- Mantener CORS limitado a los frontends conocidos.
- El plugin `luminalearn-guard` bloquea comandos destructivos; no intentar evadirlo.
- No ejecutar `git reset --hard`, force push ni borrados recursivos sin autorización explícita.

## 7. Sistema multiagente

| Agente | Responsabilidad | Skills principales | Alcance de edición |
| --- | --- | --- | --- |
| `orquestador` | Analiza, planifica, reparte tareas, revisa, integra y archiva | `openspec`, `openspec-propose`, `openspec-apply-change`, `openspec-archive-change` | `openspec/**`, `docs/2.0/**`, `AGENTS.md` |
| `backend` | API, JPA, Flyway, OpenAPI y pruebas de backend | `luminalearn-backend`, `luminalearn-db` | `backend/**`, `docs/openapi/**`, tareas OpenSpec |
| `frontend` | Componentes, sesión, plan, UI y pruebas de frontend | `luminalearn-frontend` | `frontend/**`, tareas OpenSpec |
| `qa` | Pruebas cruzadas, regresión, accesibilidad, seguridad y evidencias | `luminalearn-qa` | pruebas, evidencias y tareas OpenSpec |
| `docs` | Documentación, presentación, evidencias y consistencia con la rúbrica | `luminalearn-docs` | `docs/2.0/**`, `README.md`, tareas OpenSpec |

Reglas de coordinación:

1. El orquestador lee `AGENTS.md`, el cambio activo y las specs antes de repartir trabajo.
2. Cada especialista lee `AGENTS.md`, su skill y `tasks.md` antes de editar.
3. Ningún especialista edita el área de otro sin autorización del orquestador.
4. Cada tarea completada se marca en `tasks.md`; no se marca una tarea parcial.
5. El QA no implementa producción: verifica, documenta hallazgos y actualiza evidencias.
6. El orquestador revisa el diff, ejecuta la verificación final y archiva el cambio.
7. El agente `docs` no implementa producción: mantiene `README.md`, la presentación y las evidencias alineados con las specs y la rúbrica.

## 8. Flujo OpenSpec

OpenSpec es la fuente común de requisitos. Cada mejora sigue este ciclo:

1. **Explorar:** entender el problema y el código afectado.
2. **Proponer:** crear `proposal.md`, delta specs, `design.md` si aplica y `tasks.md`.
3. **Revisar:** validar que las specs sean comprobables y que las tareas cubran el alcance.
4. **Aplicar:** implementar tareas, actualizar checkboxes y ejecutar pruebas.
5. **Verificar:** QA comprueba escenarios, regresión, build y evidencias.
6. **Archivar:** mover el cambio a `openspec/changes/archive/` y actualizar `openspec/specs/`.

No se implementa una funcionalidad sin un cambio OpenSpec aprobado. Los artefactos se escriben en español; las palabras estructurales `SHALL`/`MUST` y los encabezados de OpenSpec se conservan en inglés.

## 9. Git y ramas

- `v2.0` es la rama de integración de la fase 2.0.
- Cada funcionalidad se desarrolla en una rama `feature/2.0-*`.
- Las ramas feature se integran en `v2.0` después de QA.
- `main` pertenece a la v1 y no se modifica desde la v2.0.
- `deploy` publica la versión actual en Netlify y Render; al cierre de la fase 2.0 se reemplazó con autorización por el merge de `v2.0`.
- La v1 se conserva en `main`, en la rama `backup/v1-deploy` y en la etiqueta `v1-public-deploy`.
- No se hace commit directo en `main` ni `deploy`; los cambios llegan por merge desde `v2.0`.
- Antes de un commit: revisar `git diff`, ejecutar pruebas y no incluir secretos.
- Los mensajes de commit usan prefijos `feat:`, `fix:`, `test:`, `docs:` o `chore:`.

## 10. Evidencias y presentación

- Las capturas reales se guardan en `docs/2.0/evidencias/`, separadas por agente.
- Los dos flujos obligatorios son: sesión de práctica y plan de repaso adaptativo.
- Cada flujo debe mostrar al orquestador distribuyendo trabajo, la intervención de los especialistas y la verificación.
- La presentación de la fase 2.0 se guarda en `docs/2.0/presentacion/` y no repite la explicación general de la v1.
- No se inventan capturas ni resultados de pruebas.

## 11. Definición de terminado

Una tarea está terminada cuando:

- Cumple los escenarios de la spec OpenSpec.
- Tiene pruebas nuevas o actualizadas.
- `mvn test`, `ng test` y `ng build` pasan.
- No introduce secretos ni datos personales.
- La documentación y las evidencias están actualizadas.
- El orquestador revisó el diff y el QA emitió su veredicto.
- La tarea está marcada en `tasks.md`.
