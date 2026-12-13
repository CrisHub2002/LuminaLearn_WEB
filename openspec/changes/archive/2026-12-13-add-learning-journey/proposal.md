# Propuesta: Ruta de aprendizaje y coach simulado

## Why

La aplicación ya registra intentos, calcula indicadores y propone una sesión, pero la experiencia
sigue siendo una landing de utilidades sueltas. No existe un catálogo de cursos ni asignaturas que
permita al estudiante elegir un recorrido, y el plan de hoy no explica cómo se llegó a la
recomendación. El estudiante necesita una ruta visible y una experiencia guiada que convierta los
datos en una decisión de estudio concreta.

Además, la fase 2.0 excluye la IA en tiempo de ejecución. Para demostrar cómo se sentiría un
acompañamiento inteligente sin introducir un modelo, la aplicación puede simular un análisis
determinista de los intentos: mostrar un marco de carga, explicar las señales encontradas y
presentar ejercicios concretos. La simulación debe estar etiquetada como tal y usar las mismas
reglas verificables que el resto de la aplicación.

## What Changes

- Agregar un catálogo curado de cursos y asignaturas de matemáticas, con nivel, alcance,
  descripción y temas del banco de ejercicios.
- Permitir asignar un curso a la ruta activa del navegador y conservarlo entre recargas.
- Calcular el avance del curso y de cada asignatura a partir de los intentos del alias visible.
- Incorporar un panel de ruta activa con el siguiente foco y accesos para practicar cada asignatura.
- Incorporar un coach simulado que, tras una acción explícita, muestra etapas de análisis y luego
  presenta el tema foco, la evidencia, los ejercicios sugeridos y el curso relacionado.
- Conectar las acciones del coach y de la ruta con la sesión adaptativa existente, conservando el
  alias activo.
- Reorganizar la navegación y la landing para que ruta, progreso, coach, sesión, banco e historial
  tengan una jerarquía clara y responsive.
- Mantener la simulación libre de llamadas a IA y documentar sus límites.

## Capabilities

### New Capabilities

- `learning-journey`: catálogo de cursos, asignación de una ruta activa, progreso por asignatura y
  coach de práctica simulado con resultados deterministas.

### Modified Capabilities

- `practice-session`: la ruta y el coach pueden iniciar una sesión con el alias y el tema foco
  seleccionados, sin cambiar el contrato de cinco ejercicios ni el `sessionId`.

## Impact

- Frontend: nuevos datos de catálogo, lógica pura de progreso y análisis, dos componentes
  standalone, integración en `HomeComponent`, estilos responsive y pruebas unitarias/de componente.
- Backend: sin cambios de esquema ni de API. La ruta se guarda en `localStorage` y el análisis usa
  las respuestas ya disponibles.
- OpenSpec: nueva capability `learning-journey` y delta de `practice-session`.
- Evidencias: capturas de la ruta, el análisis simulado y la sesión iniciada desde cada flujo.
- Riesgo principal: que la simulación se confunda con IA real; se mitiga con una etiqueta visible,
  textos que explican las reglas y la ausencia de llamadas de red a modelos.
