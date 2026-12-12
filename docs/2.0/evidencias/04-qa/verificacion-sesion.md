# Verificación QA — Cambio `add-practice-session` (revalidación)

- **Fecha:** 2026-12-12 10:19 (Europe/Madrid)
- **Rama:** `feature/2.0-practice-session`
- **Commit base:** `54c2753`; la verificación cubre el árbol de trabajo con los cambios aún sin commit.
- **Alcance:** backend, frontend, contrato OpenAPI, migración Flyway V3, diff completo (incluidos archivos nuevos sin seguimiento), accesibilidad básica y flujo real en el build de producción con API simulada.
- **Veredicto:** **APROBADO**

## 1. Resumen ejecutivo

Revalidación independiente después de las correcciones del backend y del frontend. Las tres verificaciones obligatorias pasan:

- Backend: `mvn test` y `mvn clean test` → **21 pruebas, 0 fallos, 0 errores, 0 omitidas**.
- Frontend: `npx ng test --watch=false --browsers=ChromeHeadless` → **61 de 61 SUCCESS**.
- Build: `npx ng build` → **BUILD SUCCESS**.
- OpenSpec: `openspec validate add-practice-session --strict` → **Change 'add-practice-session' is valid** (`EXIT=0`).

Los tres defectos que motivaron el veredicto anterior quedaron corregidos y verificados de forma independiente:

1. **Secuencia adaptativa:** con 2 y 3 errores consecutivos se conserva el tema y la dificultad no sube. Se comprobó con las funciones puras compiladas fuera del proyecto, con las nuevas pruebas y en el navegador con el build real.
2. **Edición de un intento:** el `PUT` conserva el `sessionId`. Se comprobó en el servicio, en el controlador, en `HomeComponent` y con una edición real en el navegador.
3. **Accesibilidad:** los campos obligatorios tienen `required` y `aria-required="true"`, y el foco se mueve de forma controlada a la retroalimentación, al error y al resumen. Se comprobó en pruebas de componente y en el DOM del navegador.

No se detectaron defectos bloqueantes nuevos. Las limitaciones que siguen son de entorno o de alcance y se documentan en la sección 8.

## 2. Comandos y resultados exactos

### 2.1 Backend

```powershell
cd backend
mvn test
```

Resultado:

```text
Tests run: 18, Failures: 0, Errors: 0, Skipped: 0 -- ExerciseResponseControllerTest
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 -- ExerciseResponseServiceTest
Tests run: 21, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

Se repitió con compilación limpia para descartar clases obsoletas:

```powershell
cd backend
mvn clean test
```

Resultado:

```text
Tests run: 18, Failures: 0, Errors: 0, Skipped: 0 -- ExerciseResponseControllerTest
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 -- ExerciseResponseServiceTest
Tests run: 21, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

> Limitación de cobertura: `ExerciseResponseControllerTest` usa `@WebMvcTest` (`backend/src/test/java/com/luminalearn/exercise/ExerciseResponseControllerTest.java:32`) y `ExerciseResponseServiceTest` usa Mockito. No arrancan JPA ni ejecutan Flyway; la persistencia real se revisa de forma estática y con el contrato HTTP, no contra PostgreSQL.

### 2.2 Frontend

```powershell
cd frontend
npx ng test --watch=false --browsers=ChromeHeadless
```

Resultado:

```text
Chrome Headless 159.0.0.0 (Windows 10): Executed 61 of 61 SUCCESS
TOTAL: 61 SUCCESS
```

Son 11 pruebas más que las 50 del informe anterior; las nuevas cubren los dos y tres errores consecutivos, la repetición controlada, los campos obligatorios, el foco en feedback/error/resumen y la conservación del `sessionId` al editar.

```powershell
cd frontend
npx ng build
```

Resultado:

```text
Application bundle generation complete. [2.396 seconds]
Initial total: 383.56 kB (raw) / 95.20 kB (transfer)
Output location: C:\Users\Demenx\Downloads\Lumina_Learn_2\frontend\dist\frontend
```

Sin errores ni advertencias de presupuesto.

### 2.3 OpenSpec

El CLI no está en el `PATH`; se usó el ejecutable local:

```powershell
& "$env:LOCALAPPDATA\Programs\openspec\openspec.exe" --version
# 2.3.0

& "$env:LOCALAPPDATA\Programs\openspec\openspec.exe" validate add-practice-session --strict
# Change 'add-practice-session' is valid
# EXIT=0
```

### 2.4 Diff, archivos y seguridad

```powershell
git diff --check
```

Sin errores de whitespace. Solo aparece el aviso de Git sobre finales de línea CRLF/LF en `docs/opencode/evidencias/registro.jsonl`.

`git status --short`: 13 archivos modificados y 6 rutas nuevas/sin seguimiento. El cambio se limita al alcance previsto: entidad/DTO/request/servicio y pruebas, migración V3, OpenAPI, modelos y lógica de sesión, componente de sesión, integración en Home y fixtures.

- `backend/src/main/resources/db/migration/V3__add_session_id_to_exercise_responses.sql` sigue **sin seguimiento** (`??`). Debe añadirse al commit antes de integrar; si se despliega sin ella, Hibernate `validate` fallará contra una base sin la columna.
- `docs/opencode/evidencias/registro.jsonl` es un log generado que registra comandos de shell. No contiene secretos, credenciales ni datos personales; solo las palabras de los patrones de búsqueda usados por QA. Conviene decidir si debe formar parte del commit de la funcionalidad.
- No se detectaron `.env`, credenciales, tokens, claves privadas, `dist`, `target` ni `node_modules` en el diff. `CorsConfig` y `application.yml` no se modificaron.

### 2.5 Flujo real en navegador con API simulada

Se sirvió el build de producción (`frontend/dist/frontend/browser`) en `http://127.0.0.1:4300` con un servidor Node local y una API simulada en `/api` (mismo origen, sin CORS). La API registró los intentos y permitió forzar un 503 antes de guardar. No se usó Spring Boot ni PostgreSQL reales.

Resultados observados en Chrome headless:

```text
Inicio: Álgebra / Fácil / Ejercicio 1 de 5
Error 1: Álgebra / Fácil / 2x + 3 = 11 / foco en feedback
Error 2: Álgebra / Fácil / 2x + 3 = 11 / foco en feedback
Error 3: Álgebra / Fácil / 2x + 3 = 11 / foco en feedback
Acierto 4: Álgebra / Fácil / foco en feedback
Acierto 5: Fracciones / Fácil / resumen con foco
Resumen: 2 de 5 aciertos, 40%, tiempo total 32 s
```

- Los campos de inicio exponen en el DOM `required=true`, `aria-required="true"` y el `fieldset` de opciones `role="radiogroup"` con `aria-required="true"`.
- El error 503 mostró `role="alert"`, recibió el foco, mantuvo el ejercicio y la opción seleccionada, y el botón cambió a «Reintentar guardado».
- Tras reintentar, el intento se guardó una sola vez: 6 registros totales (5 de la primera sesión y 1 del reintento), 2 `sessionId` distintos y ningún duplicado del reintento.
- La edición real de la respuesta más reciente desde el listado envió un `PUT` y conservó el `sessionId` (`7ea00ce0-4cfd-4da6-8db9-a5873421fc67` antes y después).
- A 375 px: `innerWidth=375`, `scrollWidth=360`, tarjeta de sesión de 320 px; sin desbordamiento horizontal.
- Consola: solo el 503 simulado. Sin errores adicionales.

## 3. Verificación de las correcciones

### 3.1 Secuencia con 2 y 3 errores consecutivos

- **Implementación:** `selectAfterError()` en `frontend/src/app/core/practice/practice-session.ts:146-161` filtra el mismo tema y dificultad menor o igual; si no queda una opción sin mostrar, repite el ejercicio actual. `advanceSessionSequence()` (`197-231`) aplica esa regla solo a los errores.
- **Pruebas:** `practice-session.spec.ts:94-113` recorre 2 y 3 errores para `inicial` y `practica`, y afirma que el tema se conserva y que el rango de dificultad no aumenta. `practice-session.spec.ts:115-126` verifica la repetición controlada.
- **Reproducción independiente:** se compilaron las funciones puras a un directorio temporal y se ejecutaron fuera de Karma:

```text
== mastery=inicial ==
inicio: algebra-1 | Álgebra | Fácil | step 1
error1: algebra-1 | Álgebra | Fácil | step 2
error2: algebra-1 | Álgebra | Fácil | step 3
error3: algebra-1 | Álgebra | Fácil | step 4

== mastery=practica ==
inicio: algebra-2 | Álgebra | Media | step 1
error1: algebra-1 | Álgebra | Fácil | step 2
error2: algebra-1 | Álgebra | Fácil | step 3
error3: algebra-1 | Álgebra | Fácil | step 4

== mastery=dominado ==
inicio: algebra-3 | Álgebra | Difícil | step 1
error1: algebra-1 | Álgebra | Fácil | step 2
error2: algebra-1 | Álgebra | Fácil | step 3
error3: algebra-1 | Álgebra | Fácil | step 4
```

- **Navegador:** con un perfil sin historial (`mastery` inicial), los tres primeros intentos fallidos mostraron siempre `Álgebra`/`Fácil` y el mismo enunciado. No hubo subida a media/difícil ni cambio de tema.

**Precedencia documentada:** el escenario «Sin ejercicios repetidos» se cumple mientras exista una opción compatible del mismo tema con dificultad menor o igual. Cuando no la hay, se repite el ejercicio actual para no violar el requisito principal de «error mantiene tema y no sube dificultad». La interfaz ya comunica «si fallas, repites tema con una pista» (`practice-session.component.html:6-8`). No es un defecto, sino la precedencia necesaria entre dos escenarios que pueden entrar en conflicto; conviene dejarla explícita en la spec al archivar.

### 3.2 El `PUT` conserva `sessionId`

- **Backend:** `ExerciseResponseService.copy()` (`backend/src/main/java/com/luminalearn/exercise/ExerciseResponseService.java:58-76`) solo asigna `sessionId` en actualización si la petición trae un valor; un `null` conserva el existente. En creación siempre lo asigna.
- **Frontend:** `HomeComponent.edit()` guarda `response.sessionId` en `editingSessionId` (`frontend/src/app/features/home/home.component.ts:465-482`), `buildRequest()` lo envía (`574-588`) y `resetForm()` lo limpia (`590-594`).
- **Pruebas:** `ExerciseResponseServiceTest.java:33-68` (conservar con `null`, reemplazar con UUID y crear sin sesión), `home.component.spec.ts:131-162` (el `PUT` envía el `sessionId` y se limpia al guardar/cancelar) y `ExerciseResponseControllerTest.java:228-241` (PUT con UUID válido). `mvn clean test` → 21/21.
- **Navegador:** se editó la respuesta más reciente desde «Respuestas» y se guardó; el `sessionId` persistido no cambió.

### 3.3 Campos obligatorios y gestión de foco

- **Plantilla:** `practice-session.component.html:64-79` y `100-117` añaden `required` y `aria-required="true"` a alias y tema foco. Las regiones de resumen, error y feedback tienen `tabindex="-1"` y `role="status"`/`role="alert"` (`148-155`, `250-258`, `260-280`).
- **Componente:** `focusRegion()` (`practice-session.component.ts:324-342`) mueve el foco después del render al feedback, al error o al resumen. Se invoca tras guardar y tras fallar (`246-251`).
- **Pruebas:** `practice-session.component.spec.ts:143-159` verifica `required`/`aria-required` y el `radiogroup`; `161-178`, `180-201` y `203-229` verifican el foco en feedback, error y resumen.
- **Navegador:** se confirmó `document.activeElement` en la región de feedback tras cada respuesta, en la alerta tras el 503 y en el resumen al completar los cinco intentos. Las regiones expusieron `role="status"`/`aria-live="polite"` y `role="alert"` respectivamente.

## 4. Matriz de escenarios de la spec

| Escenario / requirement | Resultado | Evidencia |
| --- | --- | --- |
| Inicio con alias válido y tema foco; primer ejercicio, «1 de 5» y tema | **PASS** | `practice-session.component.spec.ts:56-94`; navegador: inicio `Álgebra`, `Ejercicio 1 de 5`. |
| Inicio sin historial previo | **PASS** | `practice-session.spec.ts:67-73`; navegador con API vacía: seleccionó un ejercicio del banco sin diagnóstico previo. |
| Alias inválido (correo, espacios o >40) | **PASS** | `practice-session.component.spec.ts:287-298`; `alias.validator.ts:3-10`; backend `ExerciseResponseRequest.java:11-16`; `createRejectsEmailAlias` y `createRejectsFullNameAlias`. |
| Error mantiene tema y reduce o conserva dificultad | **PASS** | `practice-session.spec.ts:82-113`; reproducción independiente y navegador con 2 y 3 errores: mismo tema y dificultad no creciente. |
| Acierto avanza al siguiente tema de la cola | **PASS** | `practice-session.spec.ts:129-136`; navegador: tras acertar en el paso 4, el paso 5 pasó a `Fracciones`. |
| Sin ejercicios repetidos mientras haya opciones | **PASS con precedencia documentada** | `practice-session.spec.ts:115-126,138-154`; se repite solo cuando no hay opción del mismo tema con dificultad menor o igual. Ver 3.1. |
| Cada intento envía `sessionId`; la API lo persiste y lo devuelve | **PASS a nivel de contrato/HTTP y flujo simulado; no verificado contra PostgreSQL real** | `practice-session.component.spec.ts:56-94,245-285`; `ExerciseResponseService.java:58-97`; `ExerciseResponse.java:24-25`; `ExerciseResponseDto.java:8`; `ExerciseResponseControllerTest.java:121-135`; `V3__add_session_id_to_exercise_responses.sql`; navegador: 5 intentos con el mismo UUID y respuesta 201 simulada. |
| Registro manual sin `sessionId` devuelve nulo | **PASS** | `ExerciseResponseControllerTest.java:138-157`; `ExerciseResponseServiceTest.createWithoutSessionIdStoresNull`; Bean Validation acepta `null`. |
| UUID inválido responde 400 y no guarda | **PASS** | `ExerciseResponseControllerTest.java:159-177`; `ExerciseResponseRequest.java:19-24`; `GlobalExceptionHandler` devuelve errores de campo sin stack trace. |
| Resumen con 5 intentos, aciertos, porcentaje, tiempo y acción de cierre | **PASS** | `practice-session.component.spec.ts:203-229,245-285`; navegador: «2 de 5 aciertos», 40%, 32 s y acciones de cierre. La prueba unitaria no asevera el tiempo en el DOM; el navegador sí lo mostró. |
| Práctica incompleta: intentos guardados y sin resumen | **PASS por lógica** | Cada intento se guarda en `submit()` (`practice-session.component.ts:221-253`); `summary` exige 5 intentos y `step === 5` (`100-112`). No hay una prueba específica de abandono. |
| Error de red: mensaje, no avanza y permite reintentar sin duplicar | **PASS para fallo antes de guardar; riesgo residual en fallo ambiguo** | `practice-session.component.spec.ts:112-141`; navegador: 503, ejercicio y opción conservados, foco en la alerta y reintento con un solo registro. Ver limitación 5. |
| Navegación por teclado | **PASS estático/unitario** | Controles nativos (`input`, `radio`, `button`, `a`), etiquetas envolventes, `fieldset`/`radiogroup` y foco visible global (`styles.css:88-90`, `practice-session.component.css:310-312`). No se ejecutó un recorrido completo con Tab ni lector de pantalla. |
| Anuncio del resultado en `aria-live` sin mover el foco de forma inesperada | **PASS** | `role="status"` + `aria-live="polite"` y `role="alert"`; foco controlado en feedback/error/resumen verificado en pruebas y navegador. No se probó con lector de pantalla real. |

## 5. Contrato backend, OpenAPI y migración

- `ExerciseResponseRequest` (`backend/src/main/java/com/luminalearn/exercise/ExerciseResponseRequest.java:19-24`) define `sessionId` opcional con `@Size(max = 36)` y `@Pattern` UUID. `null` es válido para Bean Validation; `""` y un valor no UUID fallan.
- `ExerciseResponse` (`ExerciseResponse.java:24-25`) mapea `session_id` con longitud 36 y sin `nullable = false`. `ExerciseResponseDto` incluye `sessionId` (`8`).
- `V3__add_session_id_to_exercise_responses.sql:5-9` agrega `session_id VARCHAR(36)` nullable y el índice no único `idx_exercise_responses_session_id`. Coincide con la entidad.
- `docs/openapi/luminalearn.json:169-176` declara `sessionId` nullable, `maxLength: 36` y patrón UUID; **no** está en `required` (`213-219`). `ExerciseResponseDto.sessionId` es nullable (`231-236`). `POST /api/exercise-responses` figura como `201 Created` (`143-154`).
- No se detectó SQL concatenado: el repositorio es Spring Data JPA y la migración es DDL estático.

**No se aplicó la migración contra PostgreSQL real.** `Test-NetConnection localhost:5434` devolvió `False` y `docker ps` no pudo conectar con el daemon de Docker Desktop. `mvn test` no arranca JPA/Flyway. La coherencia es estática y el contrato HTTP está cubierto; falta una prueba de integración con PostgreSQL/Testcontainers. Es una limitación de entorno, no un defecto detectado en el DDL.

## 6. Seguridad y datos

- **Alias sin PII:** la sesión solo pide alias y tema; el validador rechaza correos, espacios y nombres completos (`alias.validator.ts:3-10`), y el backend aplica la misma restricción (`ExerciseResponseRequest.java:11-16`).
- **Datos de prueba:** `luna@example.com` se usa solo como alias inválido en una prueba de rechazo; no se persiste. `qa_reval` es un alias ficticio de la comprobación en navegador.
- **Secretos:** no se añadieron credenciales, tokens, API keys, claves privadas ni cadenas de conexión. La API simulada no usa secretos.
- **SQL:** sin concatenación; no hay consultas nativas nuevas.
- **CORS:** `CorsConfig` no se modificó; sigue limitado a los orígenes configurados (`http://localhost:4200`, `http://127.0.0.1:4200` por defecto).
- **Validación:** `POST` y `PUT` usan `@Valid`; `sessionId` inválido devuelve 400 antes del servicio. El `GlobalExceptionHandler` no expone stack traces.
- **Log generado:** `docs/opencode/evidencias/registro.jsonl` contiene comandos de shell, incluidos los patrones de búsqueda de esta verificación, pero ningún valor sensible. Es un archivo generado y conviene revisarlo antes de commitear.

## 7. Regresión

- **Backend:** 21/21 pruebas pasan (18 del controlador y 3 del servicio). Se mantienen los casos de alias, tiempo, creación, actualización, borrado y validación; las nuevas cubren `sessionId` válido, ausente, nulo, vacío, inválido y conservación en actualización.
- **Frontend:** 61/61 pruebas pasan. Los fixtures de `exercise-insights.spec.ts` y `exercise-metrics.spec.ts` se actualizaron con `sessionId: null`; `home.component.spec.ts` verifica la integración de la sesión, los enlaces `#sesion` y la conservación del `sessionId` al editar.
- **Build:** `ng build` completa sin errores; no se añadieron dependencias ni NgModules.
- **Flujos existentes:** el formulario manual, la práctica guiada, los indicadores, el plan y el listado siguen funcionando en las pruebas. En el navegador se creó un intento, se actualizaron indicadores y plan, se editó una respuesta y se conservó la agrupación.
- **Sesión:** inicio, tres errores consecutivos sin subir dificultad, acierto que avanza de tema, resumen con 5 intentos, error 503 con reintento sin duplicado y foco gestionado.

## 8. Limitaciones de esta verificación (no bloqueantes)

1. **Sin PostgreSQL real ni Flyway ejecutado:** Docker no está disponible y el puerto 5434 está cerrado. No se puede afirmar que V3 se aplique contra PostgreSQL 16; solo que el DDL y el mapeo son coherentes y que el contrato HTTP funciona con la API simulada.
2. **Sin prueba de integración backend:** `mvn test` combina `@WebMvcTest` y Mockito; no prueba la persistencia real de `sessionId` ni Flyway.
3. **Sin backend real ni lector de pantalla:** el flujo de navegador usó una API simulada, no Spring Boot/PostgreSQL. No se probó con lector de pantalla, zoom, contraste ni dispositivos físicos. La navegación por teclado se revisó de forma estática/Unitaria.
4. **Sin capturas en `docs/2.0/evidencias/05-app/`:** la carpeta solo contiene su README; las capturas reales del flujo siguen pendientes y las debe aportar el orquestador. Este informe no inventa capturas.
5. **Reintento ambiguo:** si el servidor guarda la fila pero la respuesta se pierde, el reintento puede crear un duplicado porque el POST no tiene clave de idempotencia. El caso probado (fallo antes de guardar) no duplica. Queda como riesgo residual documentado; una solución de idempotencia o deduplicación sería otro cambio.
6. **Tiempo del resumen:** la prueba unitaria verifica intentos, aciertos y porcentaje, pero no asevera el tiempo en el DOM; el navegador mostró `32 s` para la sesión de prueba.
7. **Archivos de proceso:** la migración V3 sigue sin seguimiento y `docs/opencode/evidencias/registro.jsonl` es un log generado. Ambos deben resolverse antes del commit de integración.
8. **Tareas OpenSpec:** QA no editó `tasks.md`; las tareas de verificación y capturas quedan para el orquestador.

## 9. Recomendación para el orquestador

1. **Integrar con la migración V3 incluida en el commit**; sin ella el backend fallará al validar el esquema.
2. **Decidir el destino de `docs/opencode/evidencias/registro.jsonl`** (log generado) antes de commitear.
3. **Marcar las tareas 4.1, 4.2 y 4.4** de `tasks.md` con esta evidencia y completar las capturas de `05-app` (4.3).
4. **Documentar en la spec la precedencia de repetición** cuando no exista otra opción compatible del mismo tema; el comportamiento actual es coherente con el requisito de error.
5. **Valorar una prueba de integración con PostgreSQL/Testcontainers** y, en un cambio posterior, una clave de idempotencia para el reintento ambiguo.

## 10. Archivos revisados

- `AGENTS.md`
- `.opencode/skills/luminalearn-qa/SKILL.md`
- `openspec/changes/add-practice-session/proposal.md`
- `openspec/changes/add-practice-session/design.md`
- `openspec/changes/add-practice-session/specs/practice-session/spec.md`
- `openspec/changes/add-practice-session/tasks.md`
- Backend: `ExerciseResponse.java`, `ExerciseResponseDto.java`, `ExerciseResponseRequest.java`, `ExerciseResponseService.java`, `ExerciseResponseControllerTest.java`, `ExerciseResponseServiceTest.java`, `V3__add_session_id_to_exercise_responses.sql`, `application.yml`, `CorsConfig.java`, `GlobalExceptionHandler.java`.
- Frontend: `practice-session.ts`, `practice-session.spec.ts`, `practice-session.component.ts/html/css/spec.ts`, `home.component.ts/html/spec.ts`, `exercise-response.ts`, `exercise-insights.ts`, `exercise-bank.ts`, `alias.validator.ts`, `exercise-metrics.ts`, `styles.css`.
- Contrato: `docs/openapi/luminalearn.json`.
- Evidencias y diff: `docs/2.0/evidencias/**`, `docs/opencode/evidencias/registro.jsonl`, `git diff`, `git status`, build estático servido en local con API simulada.
