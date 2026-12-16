# Verificación QA: ruta de aprendizaje y coach simulado

- **Fecha:** 2026-12-13
- **Cambio OpenSpec:** `add-learning-journey`
- **Rama:** `feature/2.0-learning-journey`, con cambios en el working tree **sin commit**.
- **Alcance:** catálogo de cursos, ruta activa persistida, progreso por asignatura, coach
  determinista, inicio contextual de la sesión, responsive, accesibilidad, seguridad y regresión.
- **Veredicto:** **APROBADO CON OBSERVACIONES** (observaciones de cierre documental, no bloqueantes).

## Entorno

| Elemento | Valor |
| --- | --- |
| Frontend | Angular en `http://127.0.0.1:4200`, HTTP 200 |
| Backend | Spring Boot en `http://localhost:8080`, HTTP 200 en `/api/exercise-responses` |
| Base de datos | PostgreSQL local en `localhost:5434`, base `luminalearn` |
| Datos disponibles | 26 respuestas: `luna_42` (12), `mateo_07` (7), `sofia_19` (7) |
| Navegador de pruebas | Chrome Headless 159.0.0.0 |
| Sistema | Windows 10, Java 23.0.1, Spring Boot 3.5.6 |

El README de `05-app` documenta PostgreSQL 17 local; en esta verificación se comprobó el puerto
`5434` y la base `luminalearn`, no la versión del motor.

## Comandos y resultados reales

```text
Backend:  mvn test
          Tests run: 21, Failures: 0, Errors: 0, Skipped: 0
          BUILD SUCCESS

Frontend: npx ng test --watch=false --browsers=ChromeHeadless
          TOTAL: 114 SUCCESS

Frontend: npx ng build
          Application bundle generation complete
          main-MWBF4IEO.js 406.70 kB (inicial total 446.03 kB)
          Salida: frontend/dist/frontend
          EXIT=0

OpenSpec: openspec validate add-learning-journey --strict
          Change 'add-learning-journey' is valid
          EXIT=0
```

No se modificaron `main` ni `deploy`: todos los cambios están en el working tree de
`feature/2.0-learning-journey` y no se creó ningún commit.

## Escenarios verificados

### 1. Catálogo de cursos y asignaturas

- La landing muestra **4 cursos**: Matemática esencial, Números en acción, Álgebra paso a paso y
  Geometría visual.
- Las asignaturas usan los temas existentes del banco: **Aritmética, Fracciones, Álgebra y
  Geometría**. El selector de temas del banco ofrece exactamente esos cuatro temas.
- El catálogo se muestra sin iniciar sesión y con el alias `luna_42` activo.
- El estado sin ruta activa muestra el catálogo completo y una tarjeta «Tu ruta empieza con una
  decisión».

### 2. Asignación, cambio y persistencia de la ruta

- «Asignar a mi ruta» en **Álgebra paso a paso** guardó
  `lumina-learn-active-course-v1 = algebra-paso-a-paso`, marcó la tarjeta como activa y recalculó
  la ruta: **35 %**, 6 intentos, 67 % de aciertos y siguiente foco **Álgebra**.
- Al recargar la página se restauró **Álgebra paso a paso** con el mismo progreso.
- Con un valor inválido (`curso-retirado`) en `localStorage`, la app descartó la selección, eliminó
  la clave y mostró el estado sin ruta activa, sin errores de consola.
- Después se restauró **Matemática esencial** para dejar la evidencia en el estado documentado.

### 3. Progreso y siguiente foco del alias de práctica

- La ruta y el coach consumen `journeyResponses`, calculado a partir de `practiceAlias`; no usan
  todos los alias. En la app se confirmó con `luna_42`: **12 intentos**, no los 26 totales.
- Ruta **Matemática esencial**: **53 %**, 12 intentos, **58 %** de aciertos, 4 asignaturas y
  siguiente foco **Fracciones**.
- Detalle por asignatura: Aritmética 1 intento / 100 % / Inicial; Fracciones 4 / 50 % / En práctica;
  Álgebra 5 / 60 % / En práctica; Geometría 2 / 50 % / En práctica.
- La ruta muestra «Progreso de luna_42» y una barra `role="progressbar"` con
  `aria-valuenow="53"`.

### 4. Coach simulado: idle, carga y resultado

- **Idle:** «La práctica ya tiene datos suficientes», 12 intentos en 4 temas, acción explícita
  «Analizar mi práctica» habilitada y etiqueta visible **«Simulación determinista · sin IA»**.
- **Carga:** al pulsar la acción se mostró el estado `role="status"`, una barra
  `role="progressbar"` con `aria-valuemin=0`, `aria-valuemax=100` y valor accesible, y 4 etapas:
  1. Leyendo tus intentos.
  2. Agrupando por tema.
  3. Comparando tendencias.
  4. Seleccionando ejercicios.
- Progreso observado: **25 %** al iniciar (etapa 1 activa), **50 %** en la etapa 2, **100 %** en la
  etapa 4 y resultado visible al completarse la simulación.
- **Resultado:** tema foco **Fracciones** (50 % en 4 intentos), evidencia con el error frecuente
  «Dividí los numeradores en lugar de multiplicar por la inversa» y punto fuerte **Álgebra**
  (60 % en 5 intentos).
- Se muestran **2 ejercicios concretos** de Fracciones: «3/4 - 1/2 = ?» (media) y
  «1/2 + 1/4 = ?» (fácil), con opciones.
- Curso relacionado: **Matemática esencial**, con la etiqueta «Ruta activa».
- La etiqueta «reglas, no IA» y el texto de simulación permanecen visibles en el resultado.

### 5. Inicio contextual de la sesión

- **Desde el coach:** «Iniciar sesión enfocada» abrió la sesión en fase activa con alias
  **`luna_42`**, tema foco **Fracciones**, `sessionId` generado y ejercicio **1 de 5**. La vista se
  desplazó a `#sesion` (scrollY 7607, sección a 92 px del viewport).
- **Desde la ruta:** «Practicar» del siguiente foco abrió la sesión con alias **`luna_42`**, tema
  **Fracciones**, ejercicio **1 de 5** y el mismo desplazamiento a la sesión.
- Ambas sesiones se reiniciaron sin guardar respuestas, para no alterar los datos de la evidencia.

### 6. Responsividad

| Viewport | Ancho de cliente | Ancho de documento | Desbordamiento horizontal |
| --- | --- | --- | --- |
| 1440 × 1000 | 1425 px | 1425 px | No |
| 390 × 844 | 375 px | 375 px | No |

- En móvil las 4 tarjetas de curso miden 301 px y el contenedor del coach 335 px; se apilan sin
  desbordamiento.
- No se encontraron elementos con borde derecho fuera del viewport ni scroll horizontal.

### 7. Accesibilidad básica

- Un solo `h1`; jerarquía `h1 → h2 → h3 → h4` sin saltos en ruta y coach.
- `#ruta` usa `aria-labelledby="ruta-title"` y `#coach` usa `aria-labelledby="coach-title"`.
- Formularios con `label` asociado; botones nuevos con `type="button"`, texto visible y
  `aria-label` en «Practicar» y «Asignar a mi ruta».
- `aria-live="polite"` en la ruta activa y en la etapa del coach; el estado de carga es
  `role="status"` y anuncia el progreso.
- Foco visible con `outline` de 3 px (ámbar en el botón del coach); enlace «Saltar al contenido»
  presente.
- No se ejecutó un lector de pantalla ni una auditoría automática completa de contraste.

### 8. Red y consola durante el análisis

- Solo se registró **una** petición a la API: `GET /api/exercise-responses` (HTTP 200) al cargar la
  página.
- No hubo peticiones de red adicionales durante la simulación ni al mostrar el resultado.
- Consola: 3 mensajes, **0 errores y 0 warnings**.

### 9. Seguridad y datos

- El diff no incluye `.env`, credenciales, tokens ni cadenas de conexión completas.
- No se añadieron nombres completos, correos ni datos de menores; la clave de filtrado sigue siendo
  el alias (`practiceAlias`).
- La ruta activa se guarda en `localStorage` sin datos personales.
- `main` y `deploy` no fueron modificados; no se hizo commit, push ni archivo del cambio.
- No se detectaron archivos temporales ni artefactos generados dentro del cambio.

## Evidencias revisadas

Capturas nuevas en `docs/2.0/evidencias/05-app/`:

| Archivo | Dimensiones | Contenido declarado |
| --- | --- | --- |
| `ruta-01-catalogo.png` | 1440 × 1000 | Ruta activa Matemática esencial, 53 %, 12 intentos, foco Fracciones |
| `ruta-02-catalogo.png` | 1440 × 1000 | Catálogo de 4 cursos y acción de asignación |
| `ruta-03-movil.png` | 390 × 844 | Ruta en móvil sin desbordamiento |
| `ruta-04-sesion.png` | 1440 × 1000 | Sesión abierta desde la ruta en Fracciones |
| `coach-01-listo.png` | 1440 × 1000 | Coach idle con 12 intentos, 4 temas y etiqueta de simulación |
| `coach-02-cargando.png` | 1440 × 1000 | Simulación en curso con 25 % y 4 etapas |
| `coach-03-resultado.png` | 1440 × 1000 | Resultado con foco Fracciones, evidencia y ejercicios |
| `coach-04-sesion-desde-coach.png` | 1440 × 1000 | Sesión desde el coach en Fracciones |
| `coach-05-movil.png` | 390 × 844 | Coach en móvil |

Las 9 capturas existen, tienen peso no nulo (96-298 kB) y dimensiones coherentes con escritorio o
móvil. Sus descripciones coinciden con los datos obtenidos en la app (53 %, 12 intentos, 58 % de
aciertos, foco Fracciones, coach con 25 %/100 % y alias `luna_42`). La revisión de QA fue por
metadatos, dimensiones y contraste con la ejecución real; el orquestador completó después la
inspección visual individual. El README de `05-app` es coherente con lo observado.

## Regresión

- La suite completa de frontend (114 pruebas) y backend (21 pruebas) pasa.
- `ng build` compila sin errores ni warnings.
- La landing conserva las secciones previas: progreso, plan, práctica, sesión, banco e historial, y
  la navegación principal incluye Mi ruta, Progreso, Coach, Sesión, Banco e Historial.
- No se ejecutó una regresión manual exhaustiva de todos los flujos anteriores (CRUD, repaso y
  edición), aunque sus pruebas automatizadas siguen pasando.

## Límites

- El coach es una simulación determinista: la espera es visual y el resultado se calcula con reglas
  locales; no hay IA, modelo, tokens ni llamadas a un proveedor externo.
- El estado vacío del coach y el inicio sin alias se cubren con pruebas unitarias; en la app real no
  se probaron porque el alias visible (`luna_42`) tenía 12 intentos.
- Las sesiones iniciadas desde ruta y coach se reiniciaron sin guardar respuestas; no se completó un
  ciclo de cinco ejercicios para estas dos entradas.
- No se usó un dispositivo físico: la vista móvil se verificó con viewport de 390 × 844.
- La accesibilidad se comprobó con DOM/ARIA, foco por teclado y revisión de estilos; no se ejecutó
  un lector de pantalla.
- La inspección visual individual de las 9 capturas y de la presentación (PDF/PPTX) quedó fuera de la
  sesión de QA; el orquestador la completó antes del cierre, revisó las 9 capturas y las diapositivas
  clave, y verificó que el PDF tenga 17 páginas.

## Observaciones de cierre documental (no bloqueantes)

1. El informe y el README de QA se completan después de la verificación funcional; no afectan al
   comportamiento del producto.
2. Las capturas de `05-app` están verificadas por metadatos y coherencia; se recomienda una
   inspección visual final antes de la presentación.
3. Los binarios `PRESENTACION_LUMINA_LEARN_2.0.pdf` y `.pptx` aparecen modificados en el working
   tree; conviene confirmar con el orquestador que forman parte intencionada del cambio.
4. No se marcó la tarea 4.6 de `tasks.md` desde QA; el cierre de tareas corresponde al orquestador.

## Cierre del orquestador (2026-12-13)

- Se completó la inspección visual de las 9 capturas y de las diapositivas clave de la presentación;
  el PDF exportado tiene 17 páginas.
- La actualización de `PRESENTACION_LUMINA_LEARN_2.0.pptx` y `.pdf` es intencional: incorpora la
  ruta de cursos y el coach simulado, y se revisó antes de archivar el cambio.
- Se revisó el diff completo, se confirmó que `main` y `deploy` no se tocaron, se marcó la tarea 4.6,
  se sincronizaron las specs principales y se archivó `add-learning-journey` como
  `2026-12-13-add-learning-journey`.
- Las observaciones 1 a 4 quedan cerradas. El veredicto funcional de QA se mantiene sin cambios.

## Veredicto

**APROBADO CON OBSERVACIONES**

Los escenarios de la delta `learning-journey` y de `practice-session` verificados en la app real
pasan, la regresión automatizada está en verde y no se detectaron defectos bloqueantes de
funcionalidad, seguridad o accesibilidad. Las observaciones son de cierre documental y de
inspección visual final, no requieren cambios de producción.
