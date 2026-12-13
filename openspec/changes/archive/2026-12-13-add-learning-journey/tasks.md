# Tareas: Ruta de aprendizaje y coach simulado

## 1. Catálogo, progreso y análisis puro

- [x] 1.1 Crear el modelo de cursos y asignaturas en `core/catalog/course-catalog.ts` con al menos tres cursos y asignaturas enlazadas a los temas del banco.
- [x] 1.2 Implementar `buildCourseProgress` y `courseForTopic` con avance, siguiente foco y estados sin datos; cubrir cursos vacíos, parciales y completos con pruebas unitarias.
- [x] 1.3 Implementar `buildLearningAnalysis` con tema foco, punto fuerte, evidencia, ejercicios sugeridos y curso relacionado; cubrir el estado vacío y los datos suficientes con pruebas unitarias.

## 2. Componentes de ruta y coach

- [x] 2.1 Crear `LearningPathComponent` standalone con ruta activa, progreso por asignatura, acciones de práctica y catálogo responsive.
- [x] 2.2 Crear `LearningAnalyzerComponent` standalone con etiqueta de simulación, etapas de carga accesibles, resultado determinista, estado vacío y acciones de sesión/asignación.
- [x] 2.3 Agregar pruebas de componente para asignación de curso, emisión de práctica, análisis sin datos, análisis simulado y etiqueta visible de «sin IA».
- [x] 2.4 Revisar estilos responsive, foco visible, contraste, jerarquía de encabezados y ausencia de desbordamiento horizontal.

## 3. Integración en la landing

- [x] 3.1 Integrar ambos componentes en `HomeComponent` y reorganizar la navegación para ruta, progreso, coach, sesión, banco e historial.
- [x] 3.2 Persistir y restaurar la ruta activa en `localStorage`, tolerando valores inválidos y sin guardar datos personales.
- [x] 3.3 Conectar ruta y coach con `PracticeSessionComponent.start(topic, alias)` conservando el alias de práctica y cubrirlo con pruebas de `HomeComponent`.
- [x] 3.4 Actualizar las pruebas de `HomeComponent` para la nueva estructura, la restauración de ruta y los dos accesos a la sesión.

## 4. Verificación y cierre

- [x] 4.1 Ejecutar `npx ng test --watch=false --browsers=ChromeHeadless` y corregir todos los fallos.
- [x] 4.2 Ejecutar `npx ng build` y revisar el tamaño y los avisos del build.
- [x] 4.3 Ejecutar `openspec validate add-learning-journey --strict` y corregir los problemas de la delta spec.
- [x] 4.4 Verificar los flujos con la API real o el entorno local y documentar las limitaciones sin inventar resultados.
- [x] 4.5 Capturar evidencias reales de la ruta, el coach y la sesión iniciada desde cada flujo en `docs/2.0/evidencias/05-app/`.
- [x] 4.6 Revisar el diff, confirmar que `main` y `deploy` no se tocaron y reportar el estado al orquestador/QA.

## Workflow follow-up

- Integrar en `v2.0` después de la verificación de QA.
- Archivar el cambio y actualizar las specs principales.
- Actualizar la presentación y la documentación con la nueva experiencia y sus límites.
