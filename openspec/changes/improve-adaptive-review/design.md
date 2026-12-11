# Diseño: Plan de repaso adaptativo

## Context

Ver `proposal.md` para la motivación. Los indicadores por tema ya existen en `ExerciseInsight[]` y el plan actual usa `buildRecommendation()` para elegir un único tema. La sesión adaptativa de la v2.0 recibe un tema foco y una lista de temas de repaso. El cambio se concentra en el frontend y no modifica la API.

## Goals / Non-Goals

### Goals

- Producir una cola de hasta tres temas con orden reproducible y explicación visible.
- Mantener coherencia entre el primer elemento de la cola y el plan de hoy.
- Permitir iniciar la sesión desde cualquier tarjeta de la cola.
- Reutilizar los indicadores y el componente de sesión sin nuevas dependencias.

### Non-Goals

- No se agrega un endpoint de recomendaciones ni se mueve el cálculo al backend.
- No se usa IA ni un ranking opaco; el algoritmo debe poder probarse con datos fijos.
- No se cambia el contrato de alias ni se agregan datos personales.
- No se reemplaza el historial, el banco ni los indicadores existentes.

## Decisions

### Decisión: función pura `buildReviewPlan`

Se implementa en `frontend/src/app/core/insights/review-plan.ts` y recibe `TopicInsight[]`. Devuelve hasta tres `ReviewPlanItem` con `topic`, `priority`, `reason`, `action`, `target`, `mastery`, `attempts`, `successRate`, `trend` y `lastPracticedAt`.

El orden usa un comparador único y exportado:

1. `successRate` ascendente.
2. `trendDelta` ascendente.
3. `attempts` descendente.
4. `averageTime` descendente.
5. `lastPracticedAt` más antigua primero.
6. `topic` alfabético como desempate final.

`buildRecommendation()` reutiliza el mismo comparador para los temas comparables, de modo que el plan de hoy y la primera tarjeta de la cola no se contradigan.

Alternativas consideradas: ordenar solo por tasa de acierto; se descartó porque ignora la tendencia. Calcular el orden en el componente; se descartó por baja testabilidad.

### Decisión: componente de presentación separado

`ReviewPlanComponent` recibe la cola por `input()` y emite `practiceRequested` con el tema. No conoce la sesión ni el servicio HTTP. La landing conecta el evento con `PracticeSessionComponent.start(topic)` y recarga los indicadores después de cada intento.

Alternativa considerada: renderizar la cola directamente en `HomeComponent`; se descartó para mantener la plantilla principal manejable y permitir pruebas aisladas.

### Decisión: integrar sin romper el plan de hoy

El plan de hoy se conserva como resumen del primer tema. Debajo se agrega la cola completa. La acción principal del plan y las tarjetas de la cola abren la misma sesión, con el tema correspondiente como foco.

## Risks / Trade-offs

- [Duplicación de la lógica de recomendación] → `buildRecommendation()` y `buildReviewPlan()` comparten el comparador y se cubren con una prueba de coherencia.
- [Cola vacía con datos insuficientes] → La interfaz muestra un estado vacío con CTA a registrar la primera práctica.
- [Cambio de orden percibido como regresión] → Se agregan pruebas de los desempates y se documenta el criterio en la UI.
- [La cola se recalcula durante una sesión] → La sesión mantiene su secuencia local; la cola solo se actualiza al volver al plan.
- [Texto excesivo en móvil] → Se usa un resumen corto, detalles en una lista y botones de ancho completo.

## Migration Plan

No hay migración de datos ni cambios de API. El despliegue es solo frontend y se puede revertir con el commit anterior. No se requiere ventana de mantenimiento.

## Open Questions

Ninguna. El límite de tres temas y el comparador quedan decididos en esta fase.
