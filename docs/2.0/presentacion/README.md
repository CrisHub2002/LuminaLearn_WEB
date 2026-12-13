# Presentación de Lumina Learn 2.0

## Archivos

| Archivo | Uso |
| --- | --- |
| `PRESENTACION_LUMINA_LEARN_2.0.pptx` | Editable en PowerPoint; 17 diapositivas. |
| `PRESENTACION_LUMINA_LEARN_2.0.pdf` | Exportación para entrega y revisión. |

## Contenido

1. Portada y alcance.
2. La fase 2.0 en una página: agentes, cambios, flujos y pruebas.
3. `AGENTS.md` y reglas compartidas.
4. Sistema multiagente y límites de edición.
5. Skills: convenciones antes de escribir código.
6. OpenSpec como fuente común de requisitos.
7. Ciclo OpenSpec y trabajo por ramas.
8. Funcionalidad nueva: sesión adaptativa de cinco ejercicios.
9. Contrato de la sesión y `sessionId` en la API.
10. Mejora significativa: cola de repaso priorizada.
11. Algoritmo determinista y hallazgo D1 corregido.
12. Ramas e integración en `v2.0`.
13. Evidencias reales de los dos flujos obligatorios.
14. QA y verificación final.
15. Aprendizajes y límites declarados.
16. Ampliación de producto: ruta de cursos y coach simulado.
17. Cierre.

## Fuente de las capturas

Las imágenes incrustadas provienen de `docs/2.0/evidencias/` y de la app real ejecutada el **13 de diciembre de 2026**:

- frontend Angular en `http://127.0.0.1:4200`;
- backend Spring Boot en `http://localhost:8080`;
- PostgreSQL 17 local con Flyway V1–V3;
- sesiones reales de OpenCode para orquestador, backend, frontend y QA.

Las capturas de la ruta y el coach simulado se agregaron después de la primera versión de la presentación;
no se inventaron capturas ni resultados. La presentación no repite la explicación general de la v1.

## Limitaciones

- La demo incluida en el cierre es la ejecución local verificada; el despliegue público de la v2 queda pendiente de las credenciales de Netlify y Render. No se afirma un despliegue que no se haya realizado.
- PostgreSQL 17 local sustituyó al contenedor PostgreSQL 16 para la verificación; el esquema y las migraciones son los mismos.
- La accesibilidad se comprobó con Chrome Headless y análisis DOM/ARIA; no se ejecutó un lector de pantalla.
- Las capturas móviles nuevas son de viewport completo (390 × 844); la captura anterior de la cola es un recorte del elemento de 351 px sobre ese viewport. No se usó un dispositivo físico.
- El coach de la diapositiva 16 es una simulación determinista etiquetada: no hay un modelo de IA ni llamadas de red durante el análisis.

## Regeneración

El PPTX se generó con PptxGenJS y se abrió en PowerPoint para exportar el PDF. Las diapositivas se revisaron visualmente a 1600 × 900. Para cambiar contenido hay que editar el PPTX o el generador y volver a exportar ambos formatos.
