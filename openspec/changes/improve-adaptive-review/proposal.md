# Propuesta: Plan de repaso adaptativo

## Why

El plan actual devuelve un único tema débil. No muestra una cola priorizada, no explica por qué un tema va antes que otro y no conecta la recomendación con una sesión de varios ejercicios. El estudiante necesita saber qué repasar primero cuando tiene varios temas pendientes.

## What Changes

- Calcular una cola determinista de hasta tres temas de repaso a partir de los indicadores existentes.
- Ordenar por tasa de acierto, tendencia, intentos, tiempo medio y antigüedad, con desempates estables.
- Exponer prioridad, motivo, acción, meta, dominio y error frecuente por cada tema.
- Mostrar la cola en la landing con el primer tema destacado y una acción para iniciar sesión.
- Conectar cada tarjeta con la sesión adaptativa y refrescar la cola al guardar intentos.
- Cubrir el orden, los estados vacíos y la integración con pruebas unitarias y de componente.

## Capabilities

### New Capabilities

- `adaptive-review`: generación, priorización y presentación de la cola de repaso.

### Modified Capabilities

- Ninguna. Se conserva el plan de hoy como resumen del primer elemento y se reutilizan los indicadores existentes.

## Impact

- Frontend: lógica pura de priorización, componente de cola, integración con la landing y pruebas.
- Backend: sin cambios; el cálculo sigue siendo local y determinista.
- Datos: no se agregan campos ni migraciones.
- Seguridad: no se agregan datos personales ni dependencias externas.
- Experiencia: el estudiante pasa de una recomendación única a una cola explicada y accionable.
