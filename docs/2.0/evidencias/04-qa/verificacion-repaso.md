# Verificación QA — Plan de repaso adaptativo (`improve-adaptive-review`)

- **Fecha:** 12/12/2026 (verificación inicial y revalidación).
- **Rama:** `feature/2.0-adaptive-review`.
- **Alcance:** solo frontend; backend sin cambios.
- **Verificador:** agente QA.
- **Veredicto final:** **APROBADO**.

> Revalidación posterior a la corrección de D1. La verificación inicial había emitido **CAMBIOS REQUERIDOS** por una incoherencia de prioridad entre el plan de hoy y la cola; el defecto está corregido y verificado en código, pruebas y navegador.

## 1. Artefactos revisados

- `AGENTS.md` y `.opencode/skills/luminalearn-qa/SKILL.md`.
- `openspec/changes/improve-adaptive-review/proposal.md`.
- `openspec/changes/improve-adaptive-review/design.md`.
- `openspec/changes/improve-adaptive-review/specs/adaptive-review/spec.md`.
- `openspec/changes/improve-adaptive-review/tasks.md`.
- Diff completo de la rama (7 archivos modificados y rutas nuevas de frontend).
- Pruebas: `review-plan.spec.ts`, `review-plan.component.spec.ts`, `home.component.spec.ts` y `exercise-insights.spec.ts`.

## 2. Comandos ejecutados y resultados exactos

| Comando | Directorio | Resultado |
| --- | --- | --- |
| `openspec validate improve-adaptive-review --strict` | raíz | `Change 'improve-adaptive-review' is valid` |
| `npx ng test --watch=false --browsers=ChromeHeadless` | `frontend/` | **TOTAL: 88 SUCCESS** (88/88, 0 fallos) |
| `npx ng build` | `frontend/` | **Application bundle generation complete**; salida `frontend/dist/frontend` (ignorado por `.gitignore`) |
| `mvn test` (regresión) | `backend/` | **Tests run: 21, Failures: 0, Errors: 0, Skipped: 0 — BUILD SUCCESS** |

El incremento de 87 a 88 pruebas corresponde a la nueva prueba de coherencia del plan y la cola.

## 3. Corrección de D1 — verificada

- La rama de confirmación de `buildRecommendation()` ahora calcula `tone` con los mismos umbrales que `priorityFor()`:
  - `frontend/src/app/core/insights/exercise-insights.ts:206`:
    `tone: focus.successRate < 50 ? 'alta' : focus.successRate < 80 ? 'media' : 'baja'`
- El tema foco sigue siendo el primer elemento del comparador compartido (`exercise-insights.ts:194-196`), por lo que el primer elemento de la cola y el tema del plan coinciden.
- La prueba nueva `review-plan.spec.ts:254-276` reproduce exactamente el caso del defecto:
  - Álgebra: 1 intento, 0 %.
  - Fracciones: 2 intentos, 50 %.
  - Geometría: 2 intentos, 50 %.
  - Comprueba `plan[0].topic === 'Álgebra'`, `plan[0].priority === 'alta'`, `recommendation.topic === plan[0].topic` y `recommendation.tone === 'alta'`.
- No se detectó una agrupación oculta: el tema de un solo intento con menor tasa sigue primero (prueba `review-plan.spec.ts:214-252`).

## 4. Verificación de escenarios de `adaptive-review`

### 4.1 Cola priorizada y determinista — PASA

- `buildReviewPlan` filtra `attempts > 0`, ordena con `compareTopicInsights` y corta en 3 (`frontend/src/app/core/insights/review-plan.ts:95-105`).
- Orden: tasa de acierto ascendente, `trendDelta` ascendente, intentos descendentes, tiempo medio descendente, última práctica más antigua y tema alfabético (`exercise-insights.ts:63-72`).
- Verificado en navegador con el caso del defecto: cola exacta `[Álgebra, Fracciones, Geometría]`, con Álgebra (1 intento, 0 %) primero.
- Empates verificados: tendencia, intentos, tiempo, fecha antigua, fecha inválida al final y orden alfabético español.
- Datos insuficientes: cola vacía.

### 4.2 Justificación de cada elemento — PASA

- Cada `ReviewPlanItem` expone `topic`, `priority`, `reason`, `action`, `target`, `mastery`, `attempts`, `successRate`, `trend` y `trendDelta` (`review-plan.ts:10-22`).
- Prioridades: alta `<50`, media `50–79`, baja `>=80` (`review-plan.ts:26-34`; prueba `review-plan.spec.ts:121-128`).
- Motivo con porcentaje, intentos y tendencia; acción y meta acordes a la prioridad.
- En navegador, cada tarjeta mostró tema, prioridad textual, intentos, acierto, tendencia, dominio, acción, meta y botón accesible.

### 4.3 Coherencia con el plan de hoy — PASA

- **Caso del defecto revalidado en navegador (API simulada):**
  - Datos: Álgebra 1 intento/0 %, Fracciones 2 intentos/50 % y Geometría 2 intentos/50 %.
  - Plan: `Confirma tu punto de partida en Álgebra` / `Prioridad alta`.
  - Cola, primera tarjeta: `Álgebra` / `Prioridad alta`, 1 intento, 0 %.
  - **Ambas prioridades coinciden.**
- Casos adicionales comprobados:
  - Un solo tema con 1 intento correcto (100 %): plan `Mantener` (tone baja) y cola `Prioridad baja`. Coherentes.
  - Dos temas con un solo intento (0 % y 100 %): plan `Prioridad alta` y primera tarjeta `Prioridad alta`. Coherentes.
- El escenario “Sin temas comparables” mantiene el mensaje de confirmación sin inventar una comparación, y ahora tampoco contradice la prioridad de la cola.

### 4.4 Presentación y acción desde la cola — PASA

- Lista semántica `<ol>` con `h3`/`h4` y `aria-labelledby` (`review-plan.component.html:1-5, 22-42`).
- Prioridad en texto, no solo color (`review-plan.component.html:37-39`).
- Una acción nativa por tarjeta con `aria-label` específico (`review-plan.component.html:67-74`).
- Estado vacío con `role="status"`, texto y enlace a `#practica` (`review-plan.component.html:13-20`).
- Revalidado a 375 px: `scrollWidth` 360 < 375, sin desbordamiento; tarjetas de 297 px; botones de 263 px y altura mínima de 44 px.
- Foco visible verificado previamente: `outline: 3px solid`.
- Capturas: `repaso-coherencia-plan-alta.png`, `repaso-coherencia-cola-alta.png`, `repaso-cola-desktop.png` y `repaso-cola-movil.png`.

### 4.5 Integración con Home y sesión — PASA

- Home calcula `reviewPlan` y deriva `reviewTopics` de la cola (`home.component.ts:138-139`).
- Pasa la cola a `PracticeSessionComponent` (`home.component.html:694-700`).
- `onReviewPractice` inicia la sesión con el tema de la tarjeta y el alias activo (`home.component.ts:350-354`).
- Verificado en navegador: una tarjeta abrió la sesión con el tema correcto y el alias activo; el foco permaneció en el botón de origen.
- Guardar una sesión recarga respuestas y recalcula la cola y los indicadores (verificado en la primera pasada: cola e indicadores cambiaron tras el guardado simulado).

## 5. Revalidación en navegador

- Build servido: `frontend/dist/frontend/browser` en `http://localhost:4200` (servidor estático local). El `index.html` servido referencia `main-VQUKVAKZ.js`, el bundle generado en esta revalidación.
- Navegador: Chrome Headless 159.0.0.0 vía Playwright MCP.
- API simulada con `page.route('**/api/exercise-responses*')`: `GET` con respuestas de prueba, `POST` simulado con `201` y `OPTIONS` con CORS.
- Resultado exacto del caso del defecto:
  - `planTone`: `Prioridad alta`.
  - `planTopic`: `Álgebra`.
  - `firstQueueTopic`: `Álgebra`.
  - `firstQueuePriority`: `Prioridad alta`.
  - `queue`: `[Álgebra, Fracciones, Geometría]`.
- **Limitación:** no se usó la API real ni PostgreSQL; la comprobación usa datos simulados y un build estático local. No se modificó código de producción.

## 6. Seguridad y limpieza del diff

- Sin dependencias nuevas: `package.json` no cambia.
- Sin `.env`, credenciales, tokens, cadenas de conexión ni datos personales; solo alias (`luna`, `Mateo`).
- Sin cambios de CORS ni de API.
- `frontend/dist/` está en `.gitignore` y no aparece en `git status`.
- **Observación:** `docs/opencode/evidencias/registro.jsonl` aparece modificado por el plugin de evidencias (bitácora de comandos, sin secretos). Es un archivo generado que debe decidirse si se incluye o se descarta antes del commit; no es un defecto funcional.
- No se hicieron commit, push ni cambios de rama.

## 7. Evidencias gráficas

- `docs/2.0/evidencias/04-qa/repaso-coherencia-plan-alta.png`: plan de hoy corregido con `Prioridad alta` para Álgebra (caso del defecto).
- `docs/2.0/evidencias/04-qa/repaso-coherencia-cola-alta.png`: cola del mismo escenario, con Álgebra primera y `Prioridad alta`.
- `docs/2.0/evidencias/04-qa/repaso-cola-desktop.png` y `repaso-cola-movil.png`: vistas de la cola en escritorio y móvil.
- `docs/2.0/evidencias/04-qa/inconsistencia-plan-sesion.png` e `inconsistencia-cola-primero.png`: **evidencia histórica del D1 ya corregido**; no reflejan el estado actual.

## 8. Estado de `tasks.md`

Todas las tareas siguen sin marcar (`[ ]`), incluidas las de verificación y evidencias. QA no las edita; el orquestador debe actualizarlas y completar la captura de `docs/2.0/evidencias/05-app/` (tarea 4.2), que no está presente.

## 9. Conclusión

- D1 corregido y verificado: plan y cola muestran la misma prioridad en el caso de un tema con un solo intento, incluido el caso exacto Álgebra 1/0 %, Fracciones 2/50 %, Geometría 2/50 %.
- `ng test` (88/88), `ng build`, `openspec validate --strict` y `mvn test` (21/21) pasan.
- Veredicto final: **APROBADO**.
