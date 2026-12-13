# Evidencias de QA

Verificación independiente del agente QA y hallazgos reales de Lumina Learn 2.0.

## Informes

| Archivo | Alcance |
| --- | --- |
| `verificacion-sesion.md` | Feature 1: sesión adaptativa, `sessionId`, accesibilidad y regresión. |
| `verificacion-repaso.md` | Feature 2: cola de repaso, orden, coherencia y responsive. |
| `verificacion-integracion.md` | Integración real con PostgreSQL, Flyway, API y app en ejecución. |
| `verificacion-learning-journey.md` | Feature 3: ruta de aprendizaje, coach simulado y sesión contextual. |

## Capturas de las sesiones de agentes

| Archivo | Contenido |
| --- | --- |
| `sesion-qa-sesion-adaptativa.png` | Veredicto APROBADO de la sesión adaptativa. |
| `sesion-qa-cola-repaso.png` | Revalidación APROBADO de la cola y corrección de D1. |

## Capturas de los escenarios revisados

| Archivo | Contenido |
| --- | --- |
| `repaso-cola-desktop.png` | Cola revisada en escritorio. |
| `repaso-cola-movil.png` | Cola revisada en móvil. |
| `repaso-coherencia-plan-alta.png` | Plan de hoy con prioridad alta tras la corrección. |
| `repaso-coherencia-cola-alta.png` | Cola coherente con el plan. |
| `inconsistencia-cola-primero.png` | Hallazgo histórico D1: cola y plan no coincidían. |
| `inconsistencia-plan-sesion.png` | Hallazgo histórico D1: prioridad del plan. |

## Veredictos

- Feature 1: **APROBADO**.
- Feature 2: **APROBADO** tras corregir D1 y revalidar.
- Feature 3: **APROBADO CON OBSERVACIONES CERRADAS**; detalle en `verificacion-learning-journey.md`.
- Integración real: **APROBADO**; detalle en `verificacion-integracion.md`.

## Limitaciones documentadas por QA

- Las primeras verificaciones se hicieron con API simulada; la integración real se añadió después con PostgreSQL 17 y el backend en ejecución.
- La comprobación de accesibilidad usó Chrome Headless y análisis DOM/ARIA; no se ejecutó un lector de pantalla.
- El valor por defecto de la contraseña del datasource fue retirado después de la verificación; ver `02-backend/nota-seguridad-datasource.md`.
- En la feature 3 las capturas se revisaron por metadatos, dimensiones y coherencia con la app; el orquestador completó la inspección visual individual de las 9 capturas antes de cerrar la presentación.
- El despliegue público corresponde al cierre de la fase.
