# Evidencias de backend

Verificación real del backend de Lumina Learn 2.0, realizada el **12 de diciembre de 2026** contra PostgreSQL 17 y el backend Spring Boot en ejecución.

## Evidencias

| Archivo | Contenido |
| --- | --- |
| `verificacion-flyway-v3.md` | Migraciones 1–3, columna `session_id`, datos reales y contrato API. |
| `swagger-sessionid.png` | Swagger UI con `sessionId` y su validación UUID. |
| `swagger-sessionid-full.png` | Captura completa de la página de Swagger usada como contexto. |
| `swagger-sessionid-schema.png` | Esquema `ExerciseResponseRequest` con `sessionId`. |
| `api-sessionid-live.png` | Respuesta JSON real de `GET /api/exercise-responses/26`. |
| `sesion-backend-sessionid.png` | Sesión del agente backend con el resumen y `mvn test`. |
| `nota-seguridad-datasource.md` | Retirada del valor por defecto de la contraseña del datasource. |

## Resultado

- Flyway aplicó las migraciones **V1, V2 y V3** desde una base vacía, con `success = true` en las tres.
- `exercise_responses.session_id` existe como `VARCHAR`.
- Las cinco respuestas de la sesión real comparten el UUID `72b21fa8-bf50-4225-92bd-5ca7d499782b`.
- La API devuelve `sessionId` en el DTO de respuesta.
- Las respuestas antiguas de la demo conservan `sessionId: null`.
- `mvn test`: **21 pruebas, 0 fallos**.

## Limitaciones

- La ejecución local usó PostgreSQL 17; el compose del proyecto declara PostgreSQL 16.
- La captura es de la ejecución local. El despliegue público se verificó el 16 de diciembre de 2026: Flyway aplicó V3 y `GET /api/exercise-responses` devolvió `sessionId` en los 21 registros, con `null` en los heredados.
