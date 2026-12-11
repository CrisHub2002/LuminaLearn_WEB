# Propuesta: Sesión de práctica adaptativa

## Why

La v1 registra intentos aislados y ofrece un solo ejercicio guiado. El estudiante no tiene una unidad de trabajo que agrupe varios intentos, ajuste la dificultad y muestre un cierre de sesión. Sin esa agrupación no se puede evaluar el desempeño de una sesión completa ni conectar la práctica con la cola de repaso.

## What Changes

- Agregar un identificador opcional `sessionId` a cada respuesta de práctica.
- Guardar `sessionId` en PostgreSQL mediante una migración Flyway y exponerlo en la API.
- Incorporar una sesión de 5 ejercicios con selección determinista y ajuste de dificultad.
- Guardar cada intento al comprobarlo, sin esperar al final de la sesión.
- Mostrar progreso, retroalimentación, resumen de aciertos, tiempo y una acción de cierre.
- Integrar la sesión con el alias y el tema foco del plan de repaso.
- Cubrir el flujo con pruebas de backend, frontend y build.

## Capabilities

### New Capabilities

- `practice-session`: inicio, secuencia adaptativa, registro por sesión y resumen final.

### Modified Capabilities

- Ninguna. El CRUD existente se mantiene y `sessionId` es opcional para no romper clientes anteriores.

## Impact

- Backend: entidad, DTO, request, servicio, migración V3, OpenAPI y pruebas.
- Frontend: modelos, lógica de sesión, componente standalone, integración en la landing y pruebas.
- Base de datos: columna nullable e índice para consultas por sesión; los registros existentes quedan con `NULL`.
- Seguridad: no se agregan datos personales; se conserva la validación de alias.
- Compatibilidad: los clientes que no envían `sessionId` siguen funcionando.
