# Diseño: Ruta de aprendizaje y coach simulado

## Contexto

`HomeComponent` ya reúne el registro, los indicadores, el plan de hoy, la cola de repaso, la
práctica guiada, la sesión adaptativa, el banco y el historial. La nueva experiencia debe añadir
jerarquía sin duplicar la lógica de indicadores ni introducir una segunda fuente de verdad.

## Decisiones

### Catálogo curado, no un nuevo backend

Los cursos y las asignaturas son contenido editorial estable. Se modelan en
`frontend/src/app/core/catalog/course-catalog.ts` con asignaturas que apuntan a los temas ya
existentes del banco y de las respuestas (`Aritmética`, `Fracciones`, `Álgebra`, `Geometría`).

Esto evita una migración innecesaria y mantiene el progreso calculado con datos reales. El
catálogo podrá pasar a API en una fase posterior sin cambiar la interfaz del componente.

### Una ruta activa por navegador

`HomeComponent` persiste el identificador del curso en `localStorage`
(`lumina-learn-active-course-v1`). La ruta no contiene datos personales: el alias seleccionado en
la vista sigue siendo la única clave para filtrar los intentos. Si el curso deja de existir en el
catálogo, se descarta la selección sin romper la página.

### Progreso derivado y determinista

`buildCourseProgress(course, responses)` reutiliza `buildTopicInsights()`. Para cada asignatura
calcula intentos, aciertos, porcentaje, dominio y último intento. El avance de la ruta se obtiene
de una escala fija de dominio por asignatura:

- `inicial`: 0
- `reforzar`: 35
- `practica`: 70
- `dominado`: 100

El siguiente foco es la asignatura con menor porcentaje entre las que ya tienen intentos; si aún
no hay intentos, es la primera asignatura del curso. No hay números aleatorios ni estados ocultos.

### Coach simulado, reglas reales

`buildLearningAnalysis(responses)` reutiliza el comparador de temas y el banco de ejercicios:

1. Agrupa los intentos y elige el tema con el comparador compartido (el mismo que usa el plan de
   hoy y la cola de repaso).
2. Busca el tema con mejor tasa de acierto como punto fuerte, cuando tiene al menos dos intentos.
3. Selecciona hasta dos ejercicios del tema foco desde `EXERCISE_BANK`, priorizando la dificultad
   adecuada al dominio.
4. Relaciona el tema con un curso del catálogo.

El componente `LearningAnalyzerComponent` solo simula la espera de un análisis. Al pulsar
«Analizar mi práctica» recorre cuatro etapas visuales con `setTimeout` y luego muestra el resultado.
No hay peticiones de red, modelos, tokens ni resultados inventados. La etiqueta «Simulación
determinista · sin IA» y el texto explicativo son obligatorios.

### Integración con la sesión

Tanto el panel de ruta como el resultado del coach emiten el tema elegido. `HomeComponent` llama a
`PracticeSessionComponent.start(topic, practiceAlias())`, conservando el alias activo, y desplaza
la vista a la sesión. La sesión mantiene sus cinco ejercicios y el contrato `sessionId` ya
verificado.

## Flujo de interfaz

```text
Header: Ruta · Progreso · Coach · Sesión · Banco · Historial
  └─ Hero: elegir ruta / analizar práctica
       ├─ Ruta de aprendizaje: curso activo + asignaturas + catálogo
       ├─ Progreso: indicadores, temas y cola de repaso
       ├─ Coach simulado: etapas → tema foco + ejercicios → iniciar sesión
       ├─ Sesión adaptativa
       └─ Banco e historial
```

En móvil, las tarjetas de curso se apilan, las asignaturas pasan a filas táctiles y el coach
mantiene el botón principal a ancho completo. La navegación no depende del color y conserva foco
visible.

## Pruebas

- Lógica pura: cursos con/sin intentos, avance, siguiente foco, análisis vacío, tema foco, punto
  fuerte, ejercicios sugeridos y curso relacionado.
- Componentes: catálogo renderizado, asignación emitida, práctica emitida, estados vacío/cargando,
  resultado del coach, etiqueta de simulación y botón de inicio de sesión.
- Integración: `HomeComponent` restaura la ruta desde `localStorage`, conecta ambos flujos con la
  sesión y conserva la navegación existente.
- Regresión: pruebas de todos los componentes, `ng build` y validación OpenSpec estricta.
