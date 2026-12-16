# Lumina Learn 2.0

Esta carpeta reúne la documentación, las evidencias y la presentación de la fase 2.0. La explicación general de la v1 se conserva en `main` y en el historial de Git; `deploy` publica la v2.0 desde el 16 de diciembre de 2026.

## Contenido

- `requisitos/`: enunciado y rúbrica del Proyecto 2.
- `evidencias/`: capturas, informes y resultados reales, organizados por agente.
- `presentacion/`: presentación final en PPTX y PDF.

## Estado de la entrega

- **Rama de integración:** `v2.0`.
- **Equipo:** orquestador + backend + frontend + QA + documentación (`docs`).
- **Cambios OpenSpec archivados:** 4.
- **Specs principales validadas:** 4.
- **Pruebas:** 119/119 de frontend y 21/21 de backend.
- **Build:** `ng build` correcto.
- **Demo local verificada:** frontend en `http://127.0.0.1:4200`; los flujos 1–3 usaron backend Spring Boot y PostgreSQL real.
- **Demo pública:** <https://lumina-learn-web.netlify.app/> y API en <https://lumina-learn-api.onrender.com/api>, verificadas el 16 de diciembre de 2026 sobre la rama `deploy`.

## Cambios y specs

| Cambio archivado | Tipo | Tareas | Spec principal |
| --- | --- | ---: | --- |
| `2026-12-12-add-practice-session` | Funcionalidad nueva | 15 | `practice-session` |
| `2026-12-12-improve-adaptive-review` | Mejora significativa | 14 | `adaptive-review` |
| `2026-12-13-add-learning-journey` | Ampliación de producto | 17 | `learning-journey` |
| `2026-12-14-redesign-business-workspace` | Rediseño del workspace | 23 | `learning-workspace` |

Las specs se validaron con:

```powershell
openspec validate --specs --strict
```

Resultado: **4/4 specs válidas**.

## Cumplimiento de la rúbrica

| Criterio | Evidencia principal | Estado |
| --- | --- | --- |
| 1. `AGENTS.md` | `AGENTS.md`; lectura previa en cada agente y slides 3–4 de la presentación. | Completo |
| 2. Sistema multiagente | Orquestador + `backend`, `frontend`, `qa` y `docs`; permisos, reparto y sesiones en `evidencias/`. | Completo |
| 3. Skills de los agentes | `luminalearn-backend`, `luminalearn-db`, `luminalearn-frontend`, `luminalearn-qa` y `luminalearn-docs`; uso real en la presentación. | Completo |
| 4. Instalación y configuración de OpenSpec | CLI 2.3.0, `openspec init`, `openspec/config.yaml`, estructura de `specs/` y `changes/`, validación estricta. | Completo |
| 5. Integración con los agentes | Cuatro cambios con proposal, specs, design, tasks, rama y QA; archivados y validados. | Completo |
| 6. Mejoras de la aplicación | Sesión adaptativa, cola priorizada, ruta, coach simulado y workspace; 119/21 pruebas, build y demo pública verificada. | Completo |
| 7. Documentación y evidencias | README raíz, este índice, presentación actualizada, `05-app/` y `06-documentacion/`. | Completo |
| 8. Autonomía y comprensión | Decisiones de diseño, hallazgo D1, correcciones, límites y siguiente paso en specs y slides 11–15. | Completo |

## Agentes y skills

| Agente | Responsabilidad | Skills |
| --- | --- | --- |
| `orquestador` | Analiza, reparte, revisa, integra y archiva | `openspec`, `openspec-propose`, `openspec-apply-change`, `openspec-archive-change` |
| `backend` | API, JPA, Flyway, OpenAPI y pruebas | `luminalearn-backend`, `luminalearn-db` |
| `frontend` | Componentes, sesión, plan, UI y pruebas | `luminalearn-frontend` |
| `qa` | Regresión, accesibilidad, seguridad y evidencias | `luminalearn-qa` |
| `docs` | README, presentación, evidencias y rúbrica | `luminalearn-docs` |

El detalle de coordinación y las capturas están en [`evidencias/01-orquestador/README.md`](evidencias/01-orquestador/README.md). La intervención del agente de documentación se registra en [`evidencias/06-documentacion/README.md`](evidencias/06-documentacion/README.md).

## Flujos obligatorios

1. **Sesión de práctica adaptativa:** capturas `sesion-01` a `sesion-05`, informe de QA y contrato `sessionId`.
2. **Plan de repaso adaptativo:** capturas `repaso-01` a `repaso-04`, cola priorizada y recálculo tras practicar.

La evidencia de los dos flujos está en [`evidencias/05-app/README.md`](evidencias/05-app/README.md). El workspace final se documenta en el mismo README, con once capturas adicionales y tres capturas del despliegue público.

## Verificación final

```text
Backend:   mvn test ................................ 21/21, BUILD SUCCESS
Frontend:  npx ng test --watch=false ............... 119/119 SUCCESS
Frontend:  npx ng build ............................ BUILD SUCCESS
OpenSpec:  openspec validate --specs --strict ...... 4/4 specs válidas
```

Los informes completos están en [`evidencias/04-qa/`](evidencias/04-qa/) y el cierre del workspace en [`evidencias/05-app/README.md`](evidencias/05-app/README.md).

## Limitaciones declaradas

- La verificación local usó PostgreSQL 17, no el contenedor PostgreSQL 16 de `Docker/docker-compose.yml`; el esquema y las migraciones son los mismos.
- Las capturas del workspace se tomaron con una API local de fixtures deterministas porque el backend no estaba disponible en esa sesión; la interfaz y el contrato HTTP son los mismos.
- Las capturas del workspace son anteriores a los últimos ajustes de contraste; la estructura visual y los flujos son los mismos y el ajuste está medido en el README de `05-app`.
- La accesibilidad se comprobó con Chrome Headless y análisis DOM/ARIA; no se ejecutó un lector de pantalla.
- El despliegue público se verificó el 16 de diciembre de 2026 en la infraestructura existente. La API aplicó Flyway V3 sobre la base pública y conserva `session_id` nullable en los registros anteriores.

## Reproducción

Los comandos y las variables de entorno de la demo local están en [`evidencias/05-app/README.md`](evidencias/05-app/README.md). No se versionan credenciales ni cadenas de conexión completas.
