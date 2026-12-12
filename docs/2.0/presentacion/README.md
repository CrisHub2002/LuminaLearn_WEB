# Presentación de Lumina Learn 2.0

## Archivos

| Archivo | Uso |
| --- | --- |
| `PRESENTACION_LUMINA_LEARN_2.0.pptx` | Editable en PowerPoint; 16 diapositivas. |
| `PRESENTACION_LUMINA_LEARN_2.0.pdf` | Exportación para entrega y revisión. |

## Contenido

1. Portada y alcance.
2. Sistema multiagente y límites de edición.
3. Evidencias de las sesiones de los agentes.
4. OpenSpec de punta a punta.
5. Ciclo de trabajo y ramas.
6. Funcionalidad nueva: sesión adaptativa de cinco ejercicios.
7. Mejora significativa: cola de repaso priorizada.
8. Integración y merge en `v2.0`.
9. Evidencias reales de los dos flujos.
10. Verificación final, límites y cierre.

## Fuente de las capturas

Las imágenes incrustadas provienen de `docs/2.0/evidencias/` y de la app real ejecutada el **12 de diciembre de 2026**:

- frontend Angular en `http://127.0.0.1:4200`;
- backend Spring Boot en `http://localhost:8080`;
- PostgreSQL 17 local con Flyway V1–V3;
- sesiones reales de OpenCode para orquestador, backend, frontend y QA.

No se inventaron capturas ni resultados. La presentación no repite la explicación general de la v1.

## Limitaciones

- La demo incluida en el cierre es la ejecución local verificada; el despliegue público de la v2 queda pendiente de las credenciales de Netlify y Render. No se afirma un despliegue que no se haya realizado.
- PostgreSQL 17 local sustituyó al contenedor PostgreSQL 16 para la verificación; el esquema y las migraciones son los mismos.
- La accesibilidad se comprobó con Chrome Headless y análisis DOM/ARIA; no se ejecutó un lector de pantalla.
- La captura móvil es un recorte del elemento de la cola de 351 px de ancho sobre un viewport de 390 px; no se usó un dispositivo físico.

## Regeneración

El PPTX se generó con PptxGenJS y se abrió en PowerPoint para exportar el PDF. Las diapositivas se revisaron visualmente a 1600 × 900. Para cambiar contenido hay que editar el PPTX o el generador y volver a exportar ambos formatos.
