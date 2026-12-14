# Design

## Context

La portada actual conserva el formulario, indicadores, ruta, coach, sesión, banco e historial dentro
de una sola página larga. Los componentes ya calculan todo localmente y las pruebas dependen de que
varias secciones y anclas existan en el DOM. La nueva experiencia debe reutilizar esa lógica y evitar
cambios de backend.

## Goals / Non-Goals

**Goals:**

- Dar al producto una silueta de aplicación de negocio: sidebar, topbar, vistas y dashboard.
- Reducir la competencia entre recomendaciones con una acción prioritaria en Hoy.
- Agrupar la práctica en modos y mantener el estado de cada modo al cambiar.
- Hacer visible el análisis simulado con etapas, progreso y resultados deterministas.
- Mantener compatibilidad con pruebas, anclas y flujos existentes.

**Non-Goals:**

- No integrar un modelo de IA real, API externa ni streaming de tokens.
- No cambiar el CRUD, el esquema PostgreSQL ni las migraciones Flyway.
- No añadir librerías de UI, gráficos o estado.
- No eliminar rutas internas ni datos existentes.

## Decisions

### Workspace en el mismo `HomeComponent`

Se añade un estado local de vista y de modo de práctica al componente existente. Las vistas se
renderizan siempre y se alternan con una clase `is-hidden` que aplica `display: none`, en lugar de
usar `@if`. Así se conserva el estado de los componentes hijos y las pruebas que consultan el DOM
siguen funcionando. Alternativa descartada: routing hijo, que habría exigido otra capa de configuración
y habría roto enlaces actuales.

### Sidebar y topbar con anclas compatibles

La navegación principal conserva enlaces `#ruta`, `#coach`, `#sesion`, etc. Cada enlace actualiza la
vista activa y hace scroll a su panel cuando ya está visible. La barra lateral es la navegación
primaria en escritorio; en móvil se transforma en una franja horizontal compacta que se envuelve en
pantallas estrechas y mantiene visibles las seis vistas.

### Enlaces profundos sin router

La vista activa se restaura desde `location.hash` al iniciar y se sincroniza en `hashchange`, de modo
que `#ruta`, `#coach`, `#sesion`, `#practica`, `#progreso` y `#respuestas` abren su vista aunque se
carguen en una pestaña nueva. Al navegar se actualiza el hash con `history.replaceState` para no
introducir un router ni recargar la aplicación. Los CTAs de estados vacíos y el retorno al plan emiten
eventos hacia `HomeComponent` en lugar de usar anclas que apuntarían a una vista oculta.

### Dashboard que reutiliza los cálculos existentes

Los indicadores, la recomendación, la semana y la cola de repaso se siguen calculando con
`exercise-insights` y `exercise-metrics`. No se duplican fórmulas ni se crean datos nuevos. Las
tarjetas de indicadores se mueven a Hoy y Progreso conserva el detalle semanal y por tema.

La barra superior selecciona un único alias activo que alimenta Hoy, Ruta, Coach, Práctica, Progreso
e Historial. Se elimina la vista agregada «Todos los alias» para que los indicadores, la
recomendación y el análisis siempre describan al mismo estudiante y no mezclen intentos.

### Hub de práctica con subvistas

La práctica guiada, la sesión, el formulario manual y el banco se agrupan con un selector de modo.
Cada modo mantiene su componente montado y se oculta con CSS; los métodos que abren una sesión
primero activan la vista Práctica y el modo Sesión. Esto evita cuatro secciones consecutivas y
mantiene intactos los componentes y sus pruebas.

### Coach como producto de análisis

El componente de análisis existente se integra en la vista Coach y se refuerza visualmente con una
cabecera de producto, un indicador de estado y animaciones de escaneo. Su lógica de cuatro etapas ya
es determinista; se mantiene la etiqueta «simulación determinista · sin IA» y no se añade ninguna
llamada HTTP.

### Lenguaje visual

Se pasa a una paleta más neutra y profesional con acento violeta, superficies blancas, sidebar oscuro,
tipografía de sistema y tarjetas de borde suave. Se conservan los colores semánticos de éxito,
advertencia y error. Las animaciones se limitan a progreso, pulso y shimmer, con respeto a
`prefers-reduced-motion`.

## Risks / Trade-offs

- [Ocultar vistas con `display:none` mantiene componentes y listeners activos] → Los efectos de carga
  ya existen; no se añaden peticiones y los controles ocultos no son tabulables.
- [Una sola página con estado local no ofrece URLs por vista] → La vista activa se sincroniza con el
  hash y las anclas existentes; se puede añadir routing más adelante sin cambiar los componentes.
- [Los estilos globales afectan componentes existentes] → Se mantienen las variables y se verifican
  las capturas y el build; los cambios de paleta son aditivos y no alteran contratos.
- [El hub puede confundir si el modo activo no es visible en móvil] → El selector de modo se fija
  como tabs visibles y se anuncia con `aria-selected`.

## Migration Plan

1. Implementar el shell y el estado de vistas sin retirar anclas.
2. Mover el dashboard y los indicadores; mantener selectores de prueba.
3. Agrupar la práctica y conectar acciones de ruta, coach y banco con la vista correcta.
4. Reforzar el coach y los estilos responsive.
5. Ejecutar pruebas y build; actualizar evidencias y documentación.

Rollback: revertir el commit del cambio; no hay migraciones ni datos que deshacer.
