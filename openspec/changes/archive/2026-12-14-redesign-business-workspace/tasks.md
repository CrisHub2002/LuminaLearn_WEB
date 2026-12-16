# Tasks

## 1. Workspace shell

- [x] 1.1 Añadir estado de vista activa y helpers para navegar entre Hoy, Ruta, Coach, Práctica, Progreso e Historial; verificar con una prueba que el cambio de vista actualiza la vista activa.
- [x] 1.2 Reemplazar la cabecera por una barra lateral y una barra superior con marca, alias activo y acción principal; verificar que las anclas existentes siguen presentes.
- [x] 1.3 Implementar el layout responsive del workspace para escritorio, tableta y móvil sin overflow horizontal; verificar con `ng build` y una prueba de DOM de la navegación.

## 2. Dashboard Hoy

- [x] 2.1 Mover los indicadores a un dashboard con saludo contextual, ruta activa y acción principal; verificar que las tarjetas de indicadores y sus `data-testid` siguen funcionando.
- [x] 2.2 Integrar la recomendación prioritaria y la actividad semanal en Hoy; conservar en Progreso la cola de repaso y verificar que ambas superficies enlazan la sesión con el tema foco.
- [x] 2.3 Añadir estados vacíos y de carga del dashboard con texto comprensible; verificar que un alias sin datos no muestra cifras inventadas.

## 3. Hub de práctica

- [x] 3.1 Añadir modos Guiada, Sesión de 5, Registro manual y Banco con un selector accesible; verificar que los cuatro paneles existen y que el modo activo se anuncia.
- [x] 3.2 Conectar las acciones de la ruta, el coach, la cola de repaso y el banco con la vista y el modo correctos; verificar que la sesión y la práctica guiada conservan el alias.
- [x] 3.3 Actualizar las pruebas de integración del home para cubrir el hub y el cambio de modo; ejecutar `npm test` en el frontend.

## 4. Coach de análisis simulado

- [x] 4.1 Integrar el coach en la vista Coach con cabecera de producto, estado y acceso desde Hoy; verificar que sigue etiquetado como simulación determinista sin IA.
- [x] 4.2 Reforzar las animaciones de etapas, progreso y resultado con `prefers-reduced-motion`; verificar que el análisis no realiza llamadas de red.
- [x] 4.3 Añadir o ajustar pruebas del coach para las etapas y el resultado; ejecutar las pruebas del componente.

## 5. Verificación final

- [x] 5.1 Ejecutar `npx ng test --watch=false --browsers=ChromeHeadless` y corregir regresiones.
- [x] 5.2 Ejecutar `npx ng build` y verificar que compila sin errores.
- [x] 5.3 Actualizar `docs/2.0/evidencias/05-app/README.md` con la nueva estructura y las capturas/estados verificados.
- [x] 5.4 Ejecutar `openspec validate redesign-business-workspace --strict` y revisar el diff final.

## 6. Correcciones de la revisión QA

- [x] 6.1 Convertir los CTAs de los estados vacíos del coach y de la cola de repaso en acciones que abren Práctica/Registro manual.
- [x] 6.2 Conectar «Volver al plan» del resumen de sesión con la vista Progreso.
- [x] 6.3 Sincronizar la vista activa con `location.hash` al iniciar y en `hashchange`; actualizar el hash al navegar.
- [x] 6.4 Subir el contraste del texto secundario de la barra lateral por encima de 4.5:1.
- [x] 6.5 Eliminar los `computed` sin uso y añadir pruebas de los CTAs, los enlaces profundos y la navegación por hash.
- [x] 6.6 Reejecutar `ng test`, `ng build`, `mvn test` y `openspec validate redesign-business-workspace --strict`.
- [x] 6.7 Repetir la revisión QA independiente y dejar su veredicto en las evidencias.

## Workflow follow-up

- Revisar el diff y ejecutar la verificación final del orquestador.
- Integrar la rama `feature/2.0-workspace-redesign` en `v2.0` después de QA.
