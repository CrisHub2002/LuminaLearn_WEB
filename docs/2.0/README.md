# Lumina Learn 2.0

Esta carpeta contiene los artefactos de la fase 2.0, separados de la entrega de la v1.

## Contenido

- `requisitos/`: enunciado y rúbrica del Proyecto 2.
- `evidencias/`: capturas y resultados reales, organizados por agente.
- `presentacion/`: presentación final de la fase 2.0.

## Regla

La v1 se conserva en `main` y `deploy`. La v2.0 se integra en `v2.0` y no reemplaza la explicación general de la v1.

## Cierre de la fase 2.0

- Los cambios `add-practice-session`, `improve-adaptive-review` y `add-learning-journey` están archivados en `openspec/changes/archive/` (fechas 2026-12-12 y 2026-12-13) y sus specs principales están en `openspec/specs/`.
- La presentación final está en `presentacion/PRESENTACION_LUMINA_LEARN_2.0.pptx` y `presentacion/PRESENTACION_LUMINA_LEARN_2.0.pdf`; tiene 17 diapositivas e incluye la ampliación de producto.
- La integración real se verificó con PostgreSQL 17 local, backend Spring Boot y frontend Angular; los informes están en `evidencias/04-qa/verificacion-integracion.md` y `evidencias/04-qa/verificacion-learning-journey.md`.
- La ampliación de producto agrega una ruta de cuatro cursos con asignaturas enlazadas al banco, progreso por alias y un coach de práctica simulado. El coach está etiquetado como simulación determinista sin IA: la espera es visual y la recomendación usa reglas locales, sin modelos ni llamadas a proveedores externos. No hubo cambios de backend ni de esquema.
- Las capturas de la ruta, el coach y las sesiones contextuales están en `evidencias/05-app/`, con su README y las limitaciones declaradas.
- Verificación de cierre: 114 pruebas de frontend, 21 de backend, `ng build` correcto, `openspec validate --specs` y validación estricta del cambio en verde.
- El despliegue público de la v2.0 no se realizó en esta sesión: requiere credenciales de Netlify/Render y no se inventa un resultado. La demo local verificada se documenta en `evidencias/05-app/`.
