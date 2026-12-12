# Evidencias de la aplicación

Capturas reales de Lumina Learn 2.0 tomadas el **12 de diciembre de 2026** sobre la aplicación en ejecución, no sobre un mock:

- Frontend Angular en `http://127.0.0.1:4200`.
- Backend Spring Boot en `http://localhost:8080`.
- PostgreSQL 17 local en `localhost:5434`, base `luminalearn`.
- Flyway aplicó las migraciones 1, 2 y 3; la migración 3 agregó `session_id`.
- Capturas tomadas con Playwright y Chrome Headless.

## Flujo 1: sesión de práctica adaptativa

| Archivo | Momento observado |
| --- | --- |
| `sesion-01-inicio.png` | Formulario de inicio con alias, tema foco, recomendación y acción «Usar este tema». |
| `sesion-02-respuesta-incorrecta.png` | Intento 1 de Geometría con respuesta incorrecta, explicación y pista guardada. |
| `sesion-03-respuesta-correcta.png` | Intento 2 de Geometría con respuesta correcta y acción para avanzar. |
| `sesion-04-ejercicio-siguiente.png` | Ejercicio 4 de 5 en Álgebra: la secuencia ya pasó por Geometría y Fracciones. |
| `sesion-05-resumen.png` | Cierre de la sesión: 4 de 5 aciertos, 80 %, 1.4 min y mensaje de guardado con el mismo identificador. |

La sesión se inició con el alias `luna_42` y el tema foco `Geometría`. Se guardaron cinco respuestas (ids 22 a 26) con el mismo `session_id` `72b21fa8-bf50-4225-92bd-5ca7d499782b`. La consulta real en PostgreSQL confirmó 5 filas con ese UUID y la API devolvió el campo `sessionId` en `GET /api/exercise-responses/26`.

## Flujo 2: plan de repaso adaptativo

| Archivo | Momento observado |
| --- | --- |
| `repaso-01-cola-desktop.png` | Cola inicial con Geometría, Fracciones y Álgebra, prioridades y motivos. |
| `repaso-02-sesion-desde-cola.png` | Acción «Iniciar sesión» de la tarjeta de Geometría: abre la sesión con tema Geometría y alias `luna_42`. |
| `repaso-03-cola-actualizada.png` | Cola recalculada tras cerrar la sesión: Geometría 40 %, Fracciones 67 %, Álgebra 75 %. |
| `repaso-04-cola-movil.png` | Cola responsive en móvil (captura de 351 px de ancho), sin desbordamiento horizontal. |

## Observaciones verificables

- La primera tarjeta de la cola fue **Geometría / Prioridad alta**, con 3 intentos y 33 % de acierto en la carga inicial.
- Al seleccionar la acción de esa tarjeta, la sesión abrió **Geometría** y conservó **`luna_42`** como alias activo.
- Después de cerrar la sesión, la cola se recalculó con los nuevos intentos: **Geometría 40 %**, **Fracciones 67 %** y **Álgebra 75 %**.
- La vista móvil se comprobó con un viewport estrecho; la captura mide **351 px de ancho** y no muestra desbordamiento horizontal.
- No se inventaron ni editaron capturas; todas corresponden a la app real.

## Limitaciones

- La base de datos usada para la evidencia es un PostgreSQL 17 local instalado en el equipo, no el contenedor PostgreSQL 16 de `Docker/docker-compose.yml`. El esquema y las migraciones son los mismos.
- El despliegue público de la v2.0 se realiza al final del proyecto; estas capturas son de la ejecución local.
- La cola móvil se capturó con viewport de 390 px; no se ejecutó un dispositivo físico.

## Reproducción

```powershell
# Backend (las credenciales son locales y no se versionan)
$env:SPRING_DATASOURCE_URL='jdbc:postgresql://localhost:5434/luminalearn'
$env:SPRING_DATASOURCE_USERNAME='luminalearn'
$env:SPRING_DATASOURCE_PASSWORD='<configurada-en-el-entorno-local>'
mvn spring-boot:run

# Frontend
cd frontend
npx ng serve --port 4200 --host 127.0.0.1
```

Las capturas se guardaron en esta carpeta y se referencian en la presentación de la fase 2.0.
