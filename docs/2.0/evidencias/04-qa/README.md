# Evidencias de QA

Verificación independiente del agente QA y hallazgos reales de Lumina Learn 2.0.

## Informes

| Archivo | Alcance |
| --- | --- |
| `verificacion-sesion.md` | Feature 1: sesión adaptativa, `sessionId`, accesibilidad y regresión. |
| `verificacion-repaso.md` | Feature 2: cola de repaso, orden, coherencia y responsive. |
| `verificacion-integracion.md` | Integración real con PostgreSQL, Flyway, API y app en ejecución. |
| `verificacion-learning-journey.md` | Feature 3: ruta de aprendizaje, coach simulado y sesión contextual. |
| `../05-app/README.md` | Feature 4 y cierre: workspace de negocio, enlaces profundos, CTAs, contraste y regresión final. |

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
- Feature 4 / workspace: **PASS** en la segunda revisión independiente; detalle en `../05-app/README.md`.
- Integración real: **APROBADO**; detalle en `verificacion-integracion.md`.
- Verificación final: **119/119 frontend, 21/21 backend, build correcto y 4/4 specs OpenSpec válidas**.

## Limitaciones documentadas por QA

- Las primeras verificaciones se hicieron con API simulada; la integración real se añadió después con PostgreSQL 17 y el backend en ejecución.
- La comprobación de accesibilidad usó Chrome Headless y análisis DOM/ARIA; no se ejecutó un lector de pantalla.
- El valor por defecto de la contraseña del datasource fue retirado después de la verificación; ver `02-backend/nota-seguridad-datasource.md`.
- En la feature 3 las capturas se revisaron por metadatos, dimensiones y coherencia con la app; el orquestador completó la inspección visual individual de las 9 capturas antes de cerrar la presentación.
- Las capturas del workspace son anteriores a los últimos ajustes de contraste; la estructura se mantiene y el contraste final está medido en `05-app/README.md`.
- El flujo del workspace se verificó con fixtures deterministas, no con PostgreSQL real; la integración del backend ya estaba cubierta por los flujos 1–3.
- El despliegue público se verificó el **16 de diciembre de 2026** en <https://lumina-learn-web.netlify.app/>; frontend y API responden desde la rama `deploy` y las capturas están en `05-app/despliegue-*.png`.
