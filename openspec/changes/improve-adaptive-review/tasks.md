# Tareas: Plan de repaso adaptativo

## 1. Lógica de priorización

- [ ] 1.1 Implementar `ReviewPlanItem`, `buildReviewPlan` y el comparador compartido en el frontend, y verificar las pruebas unitarias de orden.
- [ ] 1.2 Cubrir los desempates, el límite de tres temas, el estado vacío y la coherencia con `buildRecommendation`, y confirmar que las pruebas pasan.
- [ ] 1.3 Agregar una prueba con cuatro temas y otra con datos insuficientes para validar la cola visible.

## 2. Componente y estilos

- [ ] 2.1 Crear `ReviewPlanComponent` standalone con lista, prioridad, motivo, acción y estado vacío; verificar sus pruebas de componente.
- [ ] 2.2 Agregar estilos responsive y accesibles, con foco visible, jerarquía de encabezados y objetivos táctiles; verificar la vista móvil y escritorio.
- [ ] 2.3 Probar que el botón de cada tarjeta emite el tema correcto y que la cola no depende solo del color.

## 3. Integración en la landing

- [ ] 3.1 Integrar la cola en `HomeComponent`, calcularla con `buildReviewPlan()` y mantener el plan de hoy coherente; verificar con pruebas de `HomeComponent`.
- [ ] 3.2 Conectar las acciones de la cola y del plan con `PracticeSessionComponent.start(topic)` y verificar que la sesión recibe el tema foco.
- [ ] 3.3 Recargar los indicadores después de guardar una sesión y verificar que la cola se recalcula.
- [ ] 3.4 Ejecutar `npx ng test --watch=false --browsers=ChromeHeadless` y `npx ng build`; corregir los fallos antes de QA.

## 4. Verificación y evidencias

- [ ] 4.1 Revisar los escenarios de `adaptive-review` y documentar el veredicto de QA.
- [ ] 4.2 Capturar la cola de repaso y el inicio de sesión desde una tarjeta en `docs/2.0/evidencias/05-app/`.
- [ ] 4.3 Revisar el diff completo y confirmar que no hay secretos, datos personales ni archivos generados.
- [ ] 4.4 Ejecutar la regresión de los flujos existentes y registrar el resultado.

## Workflow follow-up

- Archivar el cambio después de que QA emita el veredicto y el orquestador integre en `v2.0`.
- Verificar las specs principales después del archivado.
