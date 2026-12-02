# Archivos de prueba del plugin de calidad

Copia estos archivos a `pruebas/` en la raíz del proyecto:

- `ejemplo-calidad.ts`: tiene `TODO`, `any`, `console.log` y una línea larga. Sirve para la **captura 16**.
- `ejemplo-calidad-corregido.ts`: la versión sin hallazgos. Sirve para la **captura 17**.

El plugin `luminalearn_quality_check` lee rutas relativas al directorio del proyecto, así que la ruta que debes pasar es `pruebas/ejemplo-calidad.ts`.
