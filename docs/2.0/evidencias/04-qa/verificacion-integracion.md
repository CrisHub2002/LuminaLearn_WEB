# Verificación QA de integración real — Lumina Learn 2.0

- **Fecha:** 2026-12-12, 11:11–11:20 (Europe/Madrid).
- **Rama:** `v2.0`; HEAD `9d35a54` (`merge: integrar cola de repaso adaptativa en v2.0`).
- **Commits de integración revisados:** `6128f80` (sesión de práctica) y `587f2da` (cola de repaso adaptativa), integrados en `v2.0` mediante `26df4f4` y `9d35a54`.
- **Entorno real:** backend Spring Boot 3.5.6 en `http://localhost:8080`; frontend Angular servido con `ng serve` en `http://127.0.0.1:4200`; PostgreSQL 17.0 local en `localhost:5434`, base `luminalearn`, usuario `luminalearn` (autenticación local `trust`); Chrome Headless 159.0.0.0 controlado con Playwright.
- **Alcance:** integración real de las specs `practice-session` y `adaptive-review`, base de datos, API, flujo de navegador, pruebas, build, evidencias, accesibilidad básica, seguridad y diff.
- **Veredicto:** **APROBADO** para la integración funcional. No se encontró ningún defecto reproducible en la aplicación. Quedan pendientes de proceso que no son defectos de código: `tasks.md` sin marcar, evidencias aún sin commitear, cambio sin archivar y despliegue pendiente. Se detallan en la sección 7.

> Esta verificación no modificó código de producción, no editó `tasks.md`, no hizo commit ni push, y no cambió de rama.

## 1. Resumen ejecutivo

Las comprobaciones solicitadas pasan con datos reales:

1. `GET /actuator/health` responde **HTTP 200** y `{"status":"UP"}`.
2. Flyway tiene las migraciones **1, 2 y 3** con `success = true`; `exercise_responses.session_id` es `character varying(36)`, nullable.
3. Hay **26 respuestas**: **21 demo con `session_id` nulo** y **5 con el UUID `72b21fa8-bf50-4225-92bd-5ca7d499782b`**. `GET /api/exercise-responses/26` devuelve ese mismo `sessionId`; una respuesta demo (`id 1`) lo devuelve nulo.
4. La app real muestra los indicadores calculados con las 26 respuestas y la cola **Geometría (alta), Fracciones (media), Álgebra (media)**, con Geometría primera. El botón de la primera tarjeta abre la sesión con tema **Geometría** y alias **`luna_42`**.
5. `mvn test` → **21/21**; `ng test --watch=false --browsers=ChromeHeadless` → **88/88 SUCCESS**; `ng build` → **BUILD SUCCESS**; ambos `openspec validate --strict` → **válidos**.
6. Las 9 capturas de `05-app` existen, son imágenes PNG reales y coinciden con los datos de PostgreSQL/API. La secuencia de fechas de modificación también es coherente con el flujo.
7. Las limitaciones son las declaradas (PostgreSQL 17 local en vez del 16 de Docker y despliegue pendiente) más las observaciones de la sección 7.

No se detectaron defectos funcionales nuevos ni regresiones bloqueantes.

## 2. Comandos y resultados exactos

### 2.1 Salud del backend

```powershell
curl.exe -s -o NUL -w "HTTP %{http_code}\n" http://localhost:8080/actuator/health
curl.exe -s http://localhost:8080/actuator/health
```

Resultado:

```text
HTTP 200
{"status":"UP"}
```

### 2.2 Flyway

```powershell
$psql = 'C:\Program Files\PostgreSQL\17\bin\psql.exe'
& $psql -h localhost -p 5434 -U luminalearn -d luminalearn `
  -c "SELECT installed_rank, version, description, success FROM flyway_schema_history ORDER BY installed_rank;"
```

Resultado exacto:

```text
 installed_rank | version |             description              | success
----------------+---------+--------------------------------------+---------
              1 | 1       | create exercise responses            | t
              2 | 2       | spread demo responses                | t
              3 | 3       | add session id to exercise responses | t
```

### 2.3 Columna `session_id`

```powershell
& $psql -h localhost -p 5434 -U luminalearn -d luminalearn `
  -c "SELECT column_name, data_type, character_maximum_length, is_nullable FROM information_schema.columns WHERE table_name='exercise_responses' AND column_name='session_id';"
```

Resultado:

```text
 column_name |     data_type     | character_maximum_length | is_nullable
-------------+-------------------+--------------------------+-------------
 session_id  | character varying |                       36 | YES
```

También existe el índice no único `idx_exercise_responses_session_id` sobre `session_id`, confirmado con `pg_indexes`.

### 2.4 Datos reales

```powershell
& $psql ... -c "SELECT count(*) AS total, count(session_id) AS con_sesion, count(*)-count(session_id) AS sin_sesion FROM exercise_responses;"
& $psql ... -c "SELECT session_id, count(*) AS intentos FROM exercise_responses GROUP BY session_id ORDER BY intentos DESC;"
```

Resultado:

```text
 total | con_sesion | sin_sesion
-------+------------+------------
    26 |          5 |         21

              session_id              | intentos
--------------------------------------+----------
                                      |       21
 72b21fa8-bf50-4225-92bd-5ca7d499782b |        5
```

Las cinco respuestas de la sesión son:

```text
 id | alias   | topic      | correct | time_seconds |              session_id
----+---------+------------+---------+--------------+--------------------------------------
 22 | luna_42 | Geometría  | f       |           33 | 72b21fa8-bf50-4225-92bd-5ca7d499782b
 23 | luna_42 | Geometría  | t       |           13 | 72b21fa8-bf50-4225-92bd-5ca7d499782b
 24 | luna_42 | Fracciones | t       |           11 | 72b21fa8-bf50-4225-92bd-5ca7d499782b
 25 | luna_42 | Álgebra    | t       |           17 | 72b21fa8-bf50-4225-92bd-5ca7d499782b
 26 | luna_42 | Aritmética | t       |           12 | 72b21fa8-bf50-4225-92bd-5ca7d499782b
```

Las cinco filas suman 86 segundos (1.4 min) y 4 aciertos de 5 (80 %), que es exactamente lo que muestra el resumen de la evidencia.

### 2.5 API real

```powershell
curl.exe -s -i http://localhost:8080/api/exercise-responses/26
```

Resultado (cabecera `HTTP/1.1 200` y cuerpo):

```json
{
  "id": 26,
  "alias": "luna_42",
  "sessionId": "72b21fa8-bf50-4225-92bd-5ca7d499782b",
  "topic": "Aritmética",
  "statement": "7 × 8 = ?",
  "answer": "56",
  "timeSeconds": 12,
  "frequentError": null,
  "masteredTopics": null,
  "learningStyle": null,
  "correct": true,
  "createdAt": "2026-12-12T10:08:15.437949Z"
}
```

La respuesta demo consultada también devuelve `sessionId` nulo:

```json
{
  "id": 1,
  "alias": "luna_42",
  "sessionId": null,
  "topic": "Álgebra",
  "statement": "2x + 3 = 11",
  "answer": "x = 4",
  "timeSeconds": 48,
  "correct": true
}
```

La lista completa devuelve **26 elementos**; el primero es el `id 26` con el UUID y el último es el `id 1` con `sessionId` nulo. El frontend hace dos `GET /api/exercise-responses` (inicial y recarga) y ambos responden `200`.

### 2.6 App real en navegador

Carga de `http://127.0.0.1:4200/`:

```text
title: Lumina Learn | Práctica que ilumina
h1: Aprende de cada intento, no solo del resultado.
Indicadores: 26 prácticas, 73 % de acierto, 38.1 s de tiempo medio.
Plan de hoy: Prioridad alta, Refuerza Geometría, 40 % en 5 intentos.
```

Cifras comprobadas contra la base: 19 de 26 aciertos = 73 %; 991 segundos / 26 = 38.1 s.

Cola observada en la app:

| Posición | Tema | Intentos | Acierto | Prioridad | Estado |
| --- | --- | --- | --- | --- | --- |
| 1 | Geometría | 5 | 40 % | alta | Primero en tu cola |
| 2 | Fracciones | 6 | 67 % | media | Posición 2 de 3 |
| 3 | Álgebra | 8 | 75 % | media | Posición 3 de 3 |

El orden se explica por la tasa de acierto ascendente del comparador compartido: Geometría 40 % < Fracciones 66.7 % (mostrado 67 %) < Álgebra 75 %. Aritmética queda fuera porque tiene 100 % y la cola se limita a tres temas. El plan de hoy también es Geometría con prioridad alta, por lo que no contradice a la cola.

Inicio desde la primera tarjeta (Playwright, sin completar la sesión):

```text
GEOMETRÍA / Fácil / Guardando como luna_42
Ejercicio 1 de 5
Geometría
```

El foco permaneció en el botón de origen y no se creó ninguna respuesta nueva: el total siguió siendo 26 antes y después del clic. No fue necesario repetir la sesión completa.

Vista móvil real a 390 × 844:

```text
innerWidth = 390
documentElement.scrollWidth = 375
body.scrollWidth = 375
ancho de la cola = 351
ancho de cada tarjeta = 312
alto del primer botón = 44
overflow = false
```

Consola: tras recargar la pestaña de la app, **0 errores y 0 warnings**. El colector del navegador mostró un único `404` de `http://localhost:8080/favicon.ico` que pertenece a la pestaña Swagger UI abierta en el mismo navegador, no a la pestaña de la app; al recargar la app el contador quedó a cero.

### 2.7 Pruebas, build y OpenSpec

Backend:

```powershell
cd backend
mvn test
```

Resultado exacto:

```text
Tests run: 18, Failures: 0, Errors: 0, Skipped: 0 -- ExerciseResponseControllerTest
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 -- ExerciseResponseServiceTest
Tests run: 21, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

Frontend:

```powershell
cd frontend
npx ng test --watch=false --browsers=ChromeHeadless
```

Resultado:

```text
Chrome Headless 159.0.0.0 (Windows 10): Executed 88 of 88 SUCCESS
TOTAL: 88 SUCCESS
```

Build:

```powershell
npx ng build
```

Resultado:

```text
Application bundle generation complete. [4.064 seconds]
Initial total: 395.04 kB (raw) / 97.18 kB (transfer)
Output location: C:\Users\Demenx\Downloads\Lumina_Learn_2\frontend\dist\frontend
```

OpenSpec desde la raíz:

```powershell
openspec validate add-practice-session --strict
openspec validate improve-adaptive-review --strict
```

Resultado:

```text
Change 'add-practice-session' is valid
EXIT=0
Change 'improve-adaptive-review' is valid
EXIT=0
```

No se ejecutó `openspec archive`.

## 3. Matriz de escenarios de las specs

### 3.1 `practice-session`

| Escenario | Evidencia | Resultado |
| --- | --- | --- |
| Inicio con alias y tema foco | Playwright: tarjeta de Geometría abre «Ejercicio 1 de 5 / Geometría» con `luna_42`; `sesion-01-inicio.png` muestra el formulario con ambos valores; `practice-session.component.spec.ts` | **PASS real** |
| Inicio sin historial previo | `practice-session.spec.ts:67` («elige un ejercicio del banco cuando no hay historial ni tema foco»); no se puede reproducir en vivo sin vaciar la base | **PASS por prueba; no ejercitado en vivo** |
| Alias inválido | `POST` real con alias que contiene `@` devolvió `400` y `fieldErrors.alias`; pruebas de componente y controlador | **PASS real y por pruebas** |
| Error mantiene el tema | Filas 22 y 23: el primer intento de Geometría falla y el segundo sigue en Geometría; `sesion-02` y `sesion-03`; pruebas de secuencia | **PASS real** |
| Acierto avanza de tema | Secuencia real Geometría → Fracciones → Álgebra → Aritmética (filas 23–26); `sesion-04` muestra el paso 4 en Álgebra | **PASS real** |
| Sin ejercicios repetidos | `practice-session.spec.ts:115-154`; en la sesión real se repite el mismo ejercicio de Geometría tras el error porque no hay otra opción de dificultad igual o menor. Se respeta la precedencia documentada: no subir dificultad ni cambiar de tema prevalece sobre la no repetición cuando no quedan opciones compatibles | **PASS con precedencia documentada; no es un defecto nuevo** |
| Intento asociado a la sesión | 5 filas con el mismo UUID; `GET /26` devuelve `sessionId`; componente lo envía en el modelo | **PASS real** |
| Registro manual sin sesión | Respuesta `id 1` devuelve `sessionId: null`; 21 filas demo sin sesión; pruebas de servicio `createWithoutSessionIdStoresNull` y controlador | **PASS real y por pruebas** |
| Identificador inválido | `POST` real con `sessionId` no UUID devolvió `400` con `fieldErrors.sessionId`; el total siguió en 26 | **PASS real** |
| Cierre con cinco intentos | `sesion-05-resumen.png`: 5 de 5 intentos, 4 aciertos, 80 %, 1.4 min; filas 22–26 y suma de 86 s | **PASS real** |
| Práctica incompleta | Cada intento se guarda inmediatamente en `submit()`; no hay resumen hasta completar cinco; no se probó un abandono real | **PASS por lógica; no ejercitado en vivo** |
| Error de red al guardar | `practice-session.component.spec.ts:112-141` y la verificación previa con 503 simulado; no se repitió en esta corrida real | **PASS por prueba; no ejercitado ahora en vivo** |
| Reintento exitoso | Prueba de componente que conserva ejercicio/opción y reintenta sin duplicar; no se repitió en esta corrida | **PASS por prueba; no ejercitado ahora en vivo** |
| Navegación por teclado | Controles nativos, etiquetas, `required`/`aria-required`, foco visible y pruebas de foco; no se hizo un recorrido completo con Tab ni lector de pantalla | **PASS estático/unitario; limitación de lector** |
| Anuncio del resultado | Regiones `role="status"`/`aria-live` y `role="alert"`; pruebas de foco y código revisado; no se probó con lector de pantalla | **PASS estático/unitario; limitación de lector** |

### 3.2 `adaptive-review`

| Escenario | Evidencia | Resultado |
| --- | --- | --- |
| Varios temas pendientes | 4 temas con intentos; cola real de 3: Geometría, Fracciones, Álgebra | **PASS real** |
| Empate de tasa de acierto | Pruebas de desempate en `review-plan.spec.ts:59-112`; en los datos reales no hay empate de tasa | **PASS por prueba; no ejercitado en vivo** |
| Datos insuficientes | Prueba `review-plan.spec.ts:21` y estado vacío del componente; no se puede reproducir sin vaciar la base | **PASS por prueba; no ejercitado en vivo** |
| Tema con prioridad alta | Geometría: 5 intentos, 40 %, prioridad alta y primera tarjeta | **PASS real** |
| Tema consolidado | Prueba de prioridad baja y acción de mantener (`review-plan.spec.ts:153`); Aritmética 100 % queda fuera de la cola por el límite de 3 | **PASS por prueba; no visible como tarjeta** |
| Tema foco compartido | Plan de hoy: «Refuerza Geometría / Prioridad alta»; primera tarjeta: Geometría / Prioridad alta | **PASS real** |
| Sin temas comparables | Prueba `review-plan.spec.ts:199`; no se ejercitó con datos reales | **PASS por prueba; no ejercitado en vivo** |
| Inicio desde una tarjeta | Playwright: el botón de Geometría abre la sesión con `luna_42` y tema Geometría; `repaso-02-sesion-desde-cola.png` | **PASS real** |
| Actualización después de practicar | `repaso-01` antes de la sesión (3/33 %, 5/60 %, 7/71 %) y `repaso-03` después (5/40 %, 6/67 %, 8/75 %); la app actual muestra la cola actualizada | **PASS real** |
| Lectura y foco | `ol`/`li`, encabezados, prioridad en texto y botones con `aria-label`; foco conservado en el botón de origen; no se probó lector de pantalla | **PASS estático/DOM; limitación de lector** |
| Vista móvil | Medición real a 390 px sin overflow; `repaso-04-cola-movil.png` (captura del elemento de 351 × 1980); sin dispositivo físico | **PASS real; limitación de dispositivo** |

## 4. Evidencias gráficas de `05-app`

Se revisaron las 9 imágenes; todas son PNG válidos, no están en blanco y sus datos coinciden con PostgreSQL/API.

| Archivo | Dimensiones | Contenido comprobado |
| --- | --- | --- |
| `sesion-01-inicio.png` | 1425 × 751 | Formulario con alias `luna_42`, tema `Geometría`, recomendación y botón «Iniciar sesión». |
| `sesion-02-respuesta-incorrecta.png` | 1234 × 1048 | Geometría, intento 1 de 5, 33 s, respuesta `7 cm²` incorrecta, respuesta correcta `12 cm²` y pista. Coincide con la fila 22 (`time_seconds = 33`, `correct = false`). |
| `sesion-03-respuesta-correcta.png` | 1234 × 940 | Geometría, intento 2 de 5, 13 s, respuesta `12 cm²` correcta. Coincide con la fila 23 (`time_seconds = 13`). |
| `sesion-04-ejercicio-siguiente.png` | 1234 × 798 | Ejercicio 4 de 5 en Álgebra, enunciado `2x + 3 = 11`, coherente con la fila 25. |
| `sesion-05-resumen.png` | 1234 × 734 | 4 de 5 aciertos, 80 %, 1.4 min y mensaje de los cinco intentos con el mismo identificador. |
| `repaso-01-cola-desktop.png` | 1160 × 622 | Cola inicial antes de la sesión: Geometría 3 intentos/33 %, Fracciones 5/60 %, Álgebra 7/71 %; Geometría primera y prioridad alta. |
| `repaso-02-sesion-desde-cola.png` | 1234 × 841 | Sesión abierta en Geometría, «Guardando como luna_42», intento 1 de 5. |
| `repaso-03-cola-actualizada.png` | 1160 × 622 | Cola posterior: Geometría 5/40 %, Fracciones 6/67 %, Álgebra 8/75 %; coincide con la consulta actual. |
| `repaso-04-cola-movil.png` | 351 × 1980 | Cola apilada en vista estrecha, sin desbordes visibles; es una captura del elemento de la cola (351 px) a un viewport de 390 px, no una captura de dispositivo completo. |

La cronología de archivos respalda el flujo: `repaso-01` se guardó a las 11:05:39, antes de las filas 22–26 (11:06:31–11:08:15); `repaso-03` se guardó a las 11:08:46, después de la sesión; las capturas de sesión se escalonaron entre 11:06:39 y 11:09:43. No se modificaron, sustituyeron ni generaron capturas durante esta verificación.

## 5. Seguridad, diff y datos

- **Alias:** la base solo contiene `luna_42`, `mateo_07` y `sofia_19`; no hay nombres completos, correos ni datos de menores. La UI pide alias y el backend rechaza alias con `@` o espacios.
- **Validación real:** `POST` con `sessionId` no UUID → `HTTP 400` y `fieldErrors.sessionId`; `POST` con alias que contiene `@` → `HTTP 400` y `fieldErrors.alias`. Ninguna de las dos peticiones creó filas: el total permaneció en 26.
- **CORS:** `OPTIONS` con `Origin: http://127.0.0.1:4200` → `200` y `Access-Control-Allow-Origin: http://127.0.0.1:4200`; con un origen desconocido → `403 Invalid CORS request`. `CorsConfig` sigue limitado a los dos orígenes locales conocidos.
- **Secretos:** el diff de integración (`54c2753..HEAD`, 36 archivos) no incluye `.env`, `target/`, `dist/`, `node_modules/`, tokens ni claves. `Docker/.env.example` ya existía y solo contiene el marcador `change-me`. No se añadieron credenciales en este cambio. Existe un valor por defecto local preexistente para la contraseña del datasource en `application.yml`; no se usa en esta ejecución (`trust`) y no se reproduce en esta evidencia. Conviene externalizarlo o eliminarlo en un cambio aparte.
- **Diff generado:** `git diff --check` termina con `EXIT=0`; solo hay avisos de Git por finales de línea CRLF/LF. `git status` no muestra código de producción modificado: solo documentación/evidencias y el log generado `docs/opencode/evidencias/registro.jsonl`, que no forma parte del diff integrado y no contiene secretos.
- **OpenAPI:** el contrato estático `docs/openapi/luminalearn.json` declara `sessionId` como `type: ["string","null"]` y no lo marca como requerido. El endpoint generado en vivo por springdoc (`/v3/api-docs`) lo muestra solo como `type: "string"`, sin marcar la nulabilidad; es una imprecisión menor del documento generado, no del comportamiento de la API. El contrato estático y la API real son correctos.
- **Datos personales:** no se usaron ni registraron nombres, correos reales ni identificadores personales; los alias son ficticios y las capturas solo muestran alias.

## 6. Regresión, accesibilidad y estados

- **Backend:** 21/21 pruebas pasan; se mantienen los casos de creación, actualización, borrado, validación de alias/tiempo y los nuevos de `sessionId` válido, nulo, ausente e inválido.
- **Frontend:** 88/88 pruebas pasan; incluyen la secuencia de cinco pasos, la adaptación tras errores, la no repetición, la conservación del `sessionId` en el `PUT`, la cola, la coherencia con el plan, el inicio desde tarjeta, los campos obligatorios y el foco.
- **Build:** compila sin errores ni advertencias de presupuesto. La app real sigue respondiendo tras el build.
- **Flujos existentes:** la app real carga la landing, los indicadores, el plan, la cola y el historial; las pruebas cubren el CRUD y la práctica guiada. No se reejecutó manualmente una edición/borrado real para no alterar los datos de evidencia; la cobertura existente no mostró regresión.
- **Accesibilidad básica:** la cola usa lista semántica, encabezados y prioridad en texto (no solo color); el botón de la primera tarjeta tiene `aria-label` y 44 px de alto; los campos de sesión son nativos, con etiquetas y `required`/`aria-required`; el feedback y el resumen usan regiones de estado. El foco se mantuvo en el botón de origen al abrir la sesión desde la cola. No se ejecutó un lector de pantalla real.
- **Estados de error/vacío:** están implementados y cubiertos por pruebas (estado vacío de la cola, error de guardado, reintento, foco en alerta). No se forzaron contra la API real para no detener el backend ni alterar datos.

## 7. Limitaciones y observaciones (no bloqueantes)

1. **PostgreSQL 17 local:** la ejecución usa PostgreSQL 17.0 instalado en el equipo, no el PostgreSQL 16 del `Docker/docker-compose.yml`. El esquema se aplicó con Flyway y la consulta real confirma las tres migraciones y la columna; la diferencia de versión queda documentada.
2. **Sin despliegue:** la verificación es local (`localhost`/`127.0.0.1`); no se ha desplegado la v2.0. El despliegue público queda para el cierre de la fase.
3. **Pruebas de backend sin JPA/Flyway:** `mvn test` usa `@WebMvcTest` y Mockito; no arranca PostgreSQL ni ejecuta Flyway. La persistencia real se verificó aparte con la API y las consultas SQL de esta evidencia, pero no hay una prueba automatizada de integración con Testcontainers.
4. **Evidencia móvil:** la vista móvil se comprobó a 390 px y la captura es un recorte del elemento de la cola (351 × 1980), no una captura de dispositivo físico. No se probaron zoom, contraste ni lector de pantalla.
5. **Tareas OpenSpec sin marcar:** `openspec list` sigue mostrando **0/15** para `add-practice-session` y **0/14** para `improve-adaptive-review`. No se editaron por instrucción expresa. El orquestador debe marcar las tareas y completar el flujo de evidencias antes de archivar.
6. **Evidencias sin commitear:** las capturas de `05-app` y este informe están en el árbol de trabajo, sin commit. El orquestador debe incorporarlas al commit/entrega. `docs/opencode/evidencias/registro.jsonl` es un log generado por el plugin y también está modificado en el árbol; no contiene secretos.
7. **Cambios sin archivar:** `add-practice-session` e `improve-adaptive-review` siguen en `openspec/changes/`; no se ejecutó `openspec archive` (prohibido en esta tarea).
8. **Escenarios no ejercitados en vivo:** error de red, reintento, práctica incompleta, empate de tasa, datos insuficientes, tema consolidado y navegación/lector de pantalla se apoyan en las pruebas y en la revisión estática; no se reprodujeron todos contra la app real en esta corrida para no alterar la base ni detener servicios.
9. **OpenAPI generado:** como se indicó en la sección 5, el springdoc en vivo no expresa la nulabilidad de `sessionId`; el contrato estático sí. Es una mejora de documentación, no un fallo funcional.
10. **Valor por defecto de datasource:** existe un fallback local preexistente en `application.yml`; no se usa con la autenticación `trust` de esta ejecución y no se añadió en este cambio. Se recomienda eliminarlo o externalizarlo en una tarea de seguridad separada.

## 8. Veredicto

**APROBADO** para la integración funcional de `add-practice-session` e `improve-adaptive-review` en `v2.0`.

Las comprobaciones obligatorias pasan con resultados reales: salud `UP`, Flyway 1–3 con `success = true`, `session_id VARCHAR(36)` nullable, 5 intentos con el UUID `72b21fa8-bf50-4225-92bd-5ca7d499782b`, API con `sessionId` y demo con `null`, cola Geometría/Fracciones/Álgebra con Geometría primera y prioridad alta, inicio desde tarjeta con `luna_42`, 21/21 pruebas de backend, 88/88 de frontend, build correcto y ambas validaciones OpenSpec estrictas correctas.

No se encontró un defecto reproducible que justifique **CAMBIOS REQUERIDOS**. Los pendientes de la sección 7 son de proceso, documentación o entorno; deben resolverse antes de archivar/desplegar, pero no bloquean la verificación funcional de la integración.
