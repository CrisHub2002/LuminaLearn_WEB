# Diseño: Sesión de práctica adaptativa

## Context

Ver `proposal.md` para la motivación. La v1 ya tiene un banco determinista de ejercicios, un componente de práctica guiada de un solo intento y un formulario CRUD. La API actual guarda cada intento de forma independiente y no tiene estado de sesión. La sesión se calcula en el frontend y se apoya en el `sessionId` para agrupar intentos.

## Goals / Non-Goals

### Goals

- Agrupar cinco intentos en una sesión sin agregar autenticación ni estado de sesión en el servidor.
- Mantener la selección determinista y testeable.
- Permitir que cada intento se guarde inmediatamente y que un fallo no pierda el estado local.
- Conservar compatibilidad total con el CRUD y los clientes existentes.

### Non-Goals

- No se agregan cuentas, login ni datos personales.
- No se usa IA en tiempo de ejecución ni un modelo adaptativo opaco.
- No se crea un endpoint de sesión ni un proceso batch; se reutiliza el POST existente.
- No se cambia el banco de ejercicios ni la semántica de los indicadores existentes.

## Decisions

### Decisión: `sessionId` opcional generado en el cliente

El frontend genera un UUID antes del primer intento. El backend solo lo valida y lo persiste. Esto evita sesiones de servidor, funciona sin autenticación y permite que cada intento sea independiente.

Alternativas consideradas: un endpoint `/sessions` con estado en PostgreSQL; se descartó por complejidad y porque la app no tiene identidad de usuario. Un contador secuencial local; se descartó porque puede colisionar entre pestañas.

### Decisión: guardar cada intento al comprobarlo

Cada respuesta se envía al API inmediatamente, con el `sessionId` y el tiempo medido. El resumen se calcula con los intentos confirmados. Si falla la red, el componente conserva el ejercicio y el formulario para reintentar.

Alternativa considerada: guardar todo al final; se descartó porque un cierre de pestaña perdería la sesión y no habría evidencia de progreso.

### Decisión: lógica de secuencia en funciones puras

La selección del siguiente ejercicio se implementa en `frontend/src/app/core/practice/practice-session.ts`, sin dependencias de Angular. Las pruebas cubren la adaptación, la no repetición y el límite de cinco ejercicios.

Alternativa considerada: lógica dentro del componente; se descartó por baja testabilidad.

### Decisión: migración Flyway nullable e índice

Se agrega `session_id VARCHAR(36)` con `NULL` permitido y un índice para consultas por sesión. Los registros existentes no se reescriben. El backend debe desplegarse antes o junto con el frontend; como el campo es opcional, un frontend nuevo con backend anterior fallaría solo al enviar el campo.

## Risks / Trade-offs

- [El backend antiguo rechaza `sessionId`] → Se despliega el backend primero y el cambio es compatible hacia atrás.
- [Un intento se guarda dos veces por doble clic] → Se bloquea el envío con la señal `saving` y se mantiene el botón deshabilitado mientras hay una petición.
- [UUID no disponible en navegadores antiguos] → Se usa `crypto.randomUUID()` con una función de respaldo que genera el mismo formato.
- [La secuencia puede agotar el banco] → El selector evita repetidos y, si no quedan opciones, reutiliza el banco con una rotación determinista.
- [La sesión no se reanuda tras recargar] → Fuera de alcance; los intentos ya guardados permanecen y se pueden consultar en el historial.

## Migration Plan

1. Crear la migración `V3__add_session_id_to_exercise_responses.sql`.
2. Desplegar el backend con el campo nullable y el índice.
3. Desplegar el frontend de la sesión.
4. Verificar con una sesión de prueba y comprobar que los registros antiguos mantienen `sessionId` nulo.
5. Rollback: el campo nullable no rompe la v1; si se requiere, una migración posterior puede eliminarlo tras respaldar los datos.

## Open Questions

Ninguna. El tamaño de la sesión, el contrato y la estrategia de persistencia quedan decididos en esta fase.
