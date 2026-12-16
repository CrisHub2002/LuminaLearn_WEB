# Tareas: Sesión de práctica adaptativa

## 1. Backend y contrato

- [x] 1.1 Agregar la migración `V3__add_session_id_to_exercise_responses.sql` con `session_id VARCHAR(36)` nullable e índice, y verificar que `mvn test` arranca el contexto sin errores.
- [x] 1.2 Agregar `sessionId` a entidad, request, DTO y servicio con validación UUID opcional, y verificar los casos válido, nulo e inválido con `mvn test`.
- [x] 1.3 Actualizar `docs/openapi/` con el campo `sessionId` y verificar que el contrato coincide con la respuesta de la API.
- [x] 1.4 Agregar pruebas de controlador para `sessionId` válido, nulo e inválido, y confirmar que `mvn test` pasa.

## 2. Lógica de sesión en frontend

- [x] 2.1 Agregar `sessionId` a los modelos de respuesta y solicitud, y verificar la compilación con `npx ng build`.
- [x] 2.2 Implementar las funciones puras de secuencia, selección adaptativa y generación de UUID, y verificar sus pruebas unitarias.
- [x] 2.3 Agregar pruebas de la secuencia: cinco pasos, error mantiene tema, acierto avanza y no hay ejercicios repetidos.

## 3. Componente e integración

- [x] 3.1 Crear el componente standalone de sesión con inicio, progreso, opciones, feedback, error y resumen; verificar la compilación y las pruebas del componente.
- [x] 3.2 Integrar la sesión en la landing, conectar el plan de repaso y recargar los indicadores al guardar; verificar el flujo con una prueba de `HomeComponent`.
- [x] 3.3 Agregar estilos responsive y estados de foco/teclado; verificar con una revisión visual en escritorio y móvil.
- [x] 3.4 Ejecutar `npx ng test --watch=false --browsers=ChromeHeadless` y corregir cualquier fallo antes de pasar a QA.

## 4. Verificación y evidencias

- [x] 4.1 Ejecutar `mvn test` y `npx ng build` desde el estado integrado y registrar los resultados.
- [x] 4.2 Revisar los escenarios de la spec de `practice-session` y documentar el veredicto de QA.
- [x] 4.3 Capturar el flujo real de sesión en `docs/2.0/evidencias/05-app/` y guardar la evidencia del agente de QA.
- [x] 4.4 Revisar el diff completo y confirmar que no hay secretos, datos personales ni archivos generados.

## Workflow follow-up

- Archivar el cambio después de que QA emita el veredicto y el orquestador integre en `v2.0`.
- Verificar las specs principales después del archivado.
