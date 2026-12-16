# Evidencias de la aplicación

Capturas reales de Lumina Learn 2.0 tomadas el **13 y 14 de diciembre de 2026** sobre la aplicación
en ejecución. La fuente de datos se indica por flujo para no atribuir a una base real lo que se
verificó con fixtures:

- **Flujos 1 a 3 (13 de diciembre):** frontend Angular en `http://127.0.0.1:4200`, backend Spring
  Boot en `http://localhost:8080` y PostgreSQL 17 local; Flyway aplicó las migraciones 1, 2 y 3, y
  la migración 3 agregó `session_id`.
- **Flujo 4 (14 de diciembre):** frontend Angular en `http://127.0.0.1:4200` con una API local de
  fixtures deterministas que reproduce el mismo contrato HTTP. El backend real no estaba disponible
  en esa sesión; las capturas validan la interfaz del workspace, no una consulta a PostgreSQL.
- **Despliegue público (16 de diciembre):** frontend en Netlify y backend en Render, con la API y la
  base de datos públicas. Las capturas `despliegue-*.png` validan el sitio publicado.
- Capturas tomadas con Playwright y Chrome Headless 159.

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

## Flujo 3: ruta de aprendizaje y coach simulado

La ruta y el coach trabajan con el alias que se usará en la sesión. En esta ejecución el alias activo
era `luna_42`, con **12 intentos** en los cuatro temas del curso.

| Archivo | Momento observado |
| --- | --- |
| `ruta-01-catalogo.png` | Ruta activa «Matemática esencial»: 53 % de avance, 12 intentos, 58 % de aciertos, cuatro asignaturas y siguiente foco **Fracciones**. |
| `ruta-02-catalogo.png` | Catálogo de cuatro cursos creados, con nivel, alcance, asignaturas, avance y acción para asignar la ruta. |
| `coach-01-listo.png` | Coach en estado listo: 12 intentos en cuatro temas, etiqueta «Simulación determinista · sin IA» y acción explícita. |
| `coach-02-cargando.png` | Simulación en curso: 25 %, cuatro etapas anunciadas y esqueletos de carga; no hay petición de red. |
| `coach-03-resultado.png` | Resultado determinista: foco **Fracciones** (50 % en 4 intentos), punto fuerte Álgebra, dos ejercicios del banco y curso relacionado. |
| `coach-04-sesion-desde-coach.png` | «Iniciar sesión enfocada» abre la sesión en **Fracciones** con `luna_42`, ejercicio 1 de 5. |
| `ruta-04-sesion.png` | «Practicar» en el siguiente foco de la ruta abre la misma sesión contextual en **Fracciones**. |
| `ruta-03-movil.png` | Ruta activa en viewport de 390 × 844; las tarjetas se apilan sin desbordamiento horizontal. |
| `coach-05-movil.png` | Coach en móvil: etiqueta, explicación, acción principal a ancho completo y estado listo. |

Las capturas de escritorio usan un viewport de **1440 × 1000**. Las móviles usan **390 × 844**; el
ancho de documento medido fue **375 px**, igual al ancho de cliente, por lo que no existe
desplazamiento horizontal. El coach espera cuatro etapas de **650 ms** y calcula el resultado con las
mismas reglas del plan y del banco de ejercicios. No se llama a un modelo ni a un servicio externo.

## Flujo 4: workspace de negocio del rediseño 2.0

El cambio OpenSpec `redesign-business-workspace` reemplaza la portada larga por un espacio de trabajo
con barra lateral, barra superior y seis vistas. Las capturas se tomaron el **14 de diciembre de
2026** con un viewport de escritorio de **1440 × 1000** y uno móvil de **390 × 844**. El alias activo
fue `luna_42`, con **7 intentos** registrados.

| Archivo | Momento observado |
| --- | --- |
| `workspace-01-hoy.png` | Vista Hoy: saludo contextual, ruta activa, tarjeta de inteligencia con cobertura y acciones principales. |
| `workspace-02-hoy-prioridad.png` | Indicadores sincronizados con el alias activo y una única recomendación prioritaria: **Fracciones**, 33 % en 3 intentos. |
| `workspace-03-ruta.png` | Vista Mi ruta: curso activo «Matemática esencial», avance 26 %, siguiente foco Fracciones y catálogo de cursos. |
| `workspace-04-practica.png` | Hub de práctica: modos Guiada, Sesión de 5, Registro manual y Banco; el modo activo conserva su panel. |
| `workspace-05-progreso.png` | Progreso: detalle por tema con precisión, tiempo medio, tendencia y errores frecuentes. |
| `workspace-06-cola-repaso.png` | Cola de repaso priorizada en Progreso: Fracciones, Álgebra y Geometría, con acción «Iniciar sesión». |
| `workspace-07-coach-cargando.png` | Coach en etapa 1 de 4: 25 %, progreso visible, pasos anunciados y esqueletos de carga. |
| `workspace-08-coach-resultado.png` | Resultado determinista del coach: foco Fracciones, 33 %, evidencia, dos ejercicios y curso relacionado. |
| `workspace-09-historial.png` | Historial del alias activo: 7 respuestas, filtros, edición y eliminación. |
| `workspace-10-movil-hoy.png` | Móvil: las seis vistas caben en dos filas, el topbar se apila y el dashboard no desborda en horizontal. |
| `workspace-11-movil-practica.png` | Móvil: hub de práctica apilado, tabs visibles y contenido a una columna. |
| `despliegue-01-hoy.png` | Sitio público: Hoy con el alias `sofia_19`, 7 prácticas y datos reales de la API de Render. |
| `despliegue-02-progreso.png` | Sitio público: Progreso con la cola de repaso y el detalle por tema del alias activo. |
| `despliegue-03-coach.png` | Sitio público: Coach IA con el análisis determinista listo para ejecutar. |

Observaciones del flujo:

- La barra superior mantiene **un solo alias activo**. Los indicadores de Hoy (7 prácticas, 57 % de
  aciertos y 54.3 s de tiempo medio) coinciden con los 7 intentos que lee el coach; ya no existe la
  vista agregada «Todos los alias».
- Hoy concentra la acción principal y la recomendación prioritaria. El detalle por tema y la cola de
  repaso se trasladaron a Progreso para que no compitan con el siguiente paso.
- La práctica conserva los cuatro modos montados: al cambiar de modo no se recarga la página y cada
  panel mantiene su estado interno.
- El coach mostró **25 % al iniciar la primera etapa**, avanzó por las cuatro etapas de 650 ms y
  terminó en **100 %**. Durante la simulación no se registraron entradas de red en
  `performance.getEntriesByType('resource')`.
- En móvil, el ancho del documento coincidió con el ancho de cliente (375 px) en las vistas
  comprobadas, sin desplazamiento horizontal. La navegación principal muestra Hoy, Mi ruta, Coach IA,
  Práctica, Progreso e Historial en dos filas.
- La navegación por teclado se comprobó con Tab y Enter: el foco permaneció en el enlace de la vista
  y el contenido oculto usa `display: none`, por lo que no entra en el orden de tabulación.
- Se conservan las anclas existentes, incluida `.main-nav a[href="#ruta"]`, `#coach`, `#sesion` y el
  componente `app-learning-analyzer`.

## Observaciones verificables de los flujos 1 a 3

Las siguientes observaciones corresponden a las capturas del 13 de diciembre; las del rediseño del
workspace están en la sección anterior.

- La primera tarjeta de la cola fue **Geometría / Prioridad alta**, con 3 intentos y 33 % de acierto en la carga inicial.
- Al seleccionar la acción de esa tarjeta, la sesión abrió **Geometría** y conservó **`luna_42`** como alias activo.
- Después de cerrar la sesión, la cola se recalculó con los nuevos intentos: **Geometría 40 %**, **Fracciones 67 %** y **Álgebra 75 %**.
- La ruta persistió en `localStorage` (`lumina-learn-active-course-v1`) después de recargar la página.
- El coach mostró 25 % al iniciar la primera etapa y 100 % al terminar; el resultado no apareció antes de completar la simulación.
- Los accesos de ruta y coach iniciaron la sesión con el tema foco y el alias visibles; no se creó una cuenta ni se enviaron datos personales.
- La vista móvil se comprobó con un viewport estrecho; las capturas no muestran desbordamiento horizontal.
- No se inventaron ni editaron capturas; todas corresponden a la app real.

## Revisión QA y correcciones

La primera revisión independiente detectó tres CTAs que apuntaban a vistas ocultas, enlaces profundos
que cargaban siempre Hoy y contraste insuficiente en el texto secundario de la barra lateral. Se
corrigieron antes de integrar:

- «Registrar una práctica» del coach vacío y «Registrar mi primera práctica» de la cola vacía ahora
  abren Práctica → Registro manual mediante eventos de los componentes hijos.
- «Volver al plan» del resumen de sesión abre Progreso.
- `#ruta`, `#coach`, `#sesion`, `#practica`, `#progreso` y `#respuestas` restauran su vista al cargar y
  responden a `hashchange`; la navegación actualiza el hash sin recargar.
- El contraste medido de `.nav-sub`, `.sidebar-note`, `.nav-section-label` y el subtítulo del perfil
  pasó a **6.15:1** sobre el fondo base de la barra lateral y **5.32:1** en el peor punto del
  gradiente radial; ambos superan 4.5:1.
- Se eliminaron dos `computed` sin uso y se añadieron pruebas de los CTAs, los enlaces profundos y la
  navegación por hash.

Comprobaciones repetidas con Playwright: las tres acciones de retorno abren la vista esperada, las
anclas profundas abren Ruta, Coach y Sesión, y una sesión completa de cinco intentos vuelve a Progreso
desde «Volver al plan». Las capturas de esta carpeta son anteriores a estos ajustes y siguen
representando la misma estructura visual; no se editaron.

La segunda revisión QA independiente emitió **PASS**: 119/119 pruebas de frontend, 21/21 de backend,
build correcto, validación OpenSpec estricta correcta, enlaces profundos operativos, CTAs de estados
vacíos funcionales, 6.15:1 de contraste base (5.32:1 en el peor caso del gradiente) y análisis del
coach sin recursos de red adicionales. Las observaciones restantes son de severidad baja: el
presupuesto de estilos se elevó de forma deliberada para el CSS del workspace y las capturas
conservan la estructura previa a los ajustes de contraste.

## Despliegue público verificado

El **16 de diciembre de 2026** se publicó la rama `deploy` con el merge de `v2.0` (`1a6c5e6`).
Netlify reconstruyó el frontend y Render reconstruyó la API desde la misma rama:

- **Frontend:** <https://lumina-learn-web.netlify.app/> — título `Lumina Learn | Ruta, práctica y coach simulado`.
- **API:** <https://lumina-learn-api.onrender.com/api> — health `UP`.
- **Verificación HTTP:** `GET /api/exercise-responses` devolvió **200** con **21 registros** de
  `luna_42`, `mateo_07` y `sofia_19`; los registros heredados muestran `sessionId: null`.
- **Verificación en navegador:** Playwright cargó el sitio sin errores de consola, seleccionó
  `sofia_19`, mostró **7 prácticas** y abrió las vistas `#progreso` y `#coach`.
- **Capturas:** `despliegue-01-hoy.png`, `despliegue-02-progreso.png` y `despliegue-03-coach.png`.

La migración Flyway V3 se aplicó sobre la base pública: la columna `session_id` existe y continúa
siendo nullable para los intentos anteriores. No se modificaron `main` ni la etiqueta de respaldo de
la v1.

## Pruebas y build de la entrega

```text
Backend:  mvn test ................................ 21/21, BUILD SUCCESS
Frontend: npx ng test --watch=false ................ 119/119 SUCCESS
Frontend: npx ng build ............................. BUILD SUCCESS
OpenSpec: openspec validate redesign-business-workspace --strict ... válido
```

## Limitaciones

- La base de datos usada en los flujos 1 a 3 es un PostgreSQL 17 local instalado en el equipo, no el contenedor PostgreSQL 16 de `Docker/docker-compose.yml`. El esquema y las migraciones son los mismos.
- Las capturas del flujo 4 se tomaron con una API local de fixtures deterministas, no contra PostgreSQL, porque el backend no estaba disponible en esa sesión. La interfaz y el contrato HTTP son los mismos; la integración está cubierta por las pruebas de frontend y backend.
- El coach es una **simulación determinista**: la espera es visual y las recomendaciones se calculan con reglas locales. No hay IA, modelo, tokens ni llamadas a un proveedor externo.
- La ruta activa se guarda en el navegador, no en el backend; no contiene datos personales y puede perderse al limpiar el almacenamiento.
- Las capturas de los flujos 1 a 4 son de la ejecución local; las capturas `despliegue-*.png` son del sitio público verificado el 16 de diciembre de 2026. El flujo 4 usó fixtures y el despliegue usa la API real.
- Las capturas móviles se tomaron con un viewport de 390 px; no se ejecutó un dispositivo físico.
- La accesibilidad se comprobó con DOM/ARIA y navegación por teclado básica; no se ejecutó un lector de pantalla.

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

Si aparece un error de autenticación SCRAM o `Connection refused` en `localhost:5434`, consulta la
sección «Problemas frecuentes de conexión con PostgreSQL» de [`../../../../README.md`](../../../../README.md).

Las capturas se guardaron en esta carpeta y se referencian en la presentación de la fase 2.0.
