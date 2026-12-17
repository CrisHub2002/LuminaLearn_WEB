# Presentación de Lumina Learn 2.0

## Archivos

| Archivo | Uso |
| --- | --- |
| `PRESENTACION_LUMINA_LEARN_2.0.pptx` | Editable en PowerPoint; 17 diapositivas. |
| `PRESENTACION_LUMINA_LEARN_2.0.pdf` | Exportación para entrega y revisión. |

## Contenido

1. Portada y alcance.
2. La fase 2.0 en una página: cinco agentes, cuatro cambios, flujos y pruebas.
3. `AGENTS.md` y reglas compartidas.
4. Sistema multiagente y límites de edición: orquestador, backend, frontend, QA y documentación.
5. Skills: convenciones antes de escribir código, incluida `luminalearn-docs`.
6. OpenSpec: qué se configura en el YAML, estructura, uso real de la CLI, cuatro cambios, validación estricta y trazabilidad.
7. Ciclo OpenSpec aplicado y explicación llana de las features de sesión y repaso.
8. Funcionalidad nueva: sesión adaptativa de cinco ejercicios.
9. Contrato de la sesión y `sessionId` en la API.
10. Mejora significativa: cola de repaso priorizada.
11. Algoritmo determinista y hallazgo D1 corregido.
12. Ramas e integración de las cuatro funcionalidades en `v2.0`.
13. Evidencias reales de los dos flujos obligatorios.
14. QA y verificación final: 119/119 frontend, 21/21 backend, build y 4/4 specs.
15. Aprendizajes y límites declarados.
16. Workspace de negocio, ruta de cursos y coach simulado.
17. Cierre, demo pública y despliegue.

## Fuente de las capturas

Las imágenes incrustadas provienen de `docs/2.0/evidencias/` y de la app real:

- frontend Angular en `http://127.0.0.1:4200`;
- backend Spring Boot en `http://localhost:8080`;
- PostgreSQL 17 local con Flyway V1–V3 para los flujos 1–3;
- API local de fixtures deterministas para el flujo 4 del workspace;
- capturas del workspace tomadas el **14 de diciembre de 2026**;
- capturas del sitio público tomadas el **16 de diciembre de 2026** desde <https://lumina-learn-web.netlify.app/>;
- sesiones reales de OpenCode para orquestador, backend, frontend y QA; el cierre documental del agente `docs` se registra en `evidencias/06-documentacion/`.

No se inventaron capturas ni resultados. La presentación no repite la explicación general de la v1.

## Limitaciones

- La v2.0 se publicó el **16 de diciembre de 2026** en la infraestructura existente: frontend en Netlify y API en Render. La verificación pública está en `evidencias/05-app/README.md`; la v1 queda respaldada en Git.
- PostgreSQL 17 local sustituyó al contenedor PostgreSQL 16 para la verificación; el esquema y las migraciones son los mismos.
- Las capturas del workspace se tomaron con una API local de fixtures deterministas y son anteriores al último ajuste de contraste; la estructura y los flujos son los mismos.
- La accesibilidad se comprobó con Chrome Headless y análisis DOM/ARIA; no se ejecutó un lector de pantalla.
- Las capturas móviles nuevas son de viewport completo (390 × 844); no se usó un dispositivo físico.
- El coach es una simulación determinista etiquetada: no hay un modelo de IA ni llamadas de red durante el análisis.

## Regeneración

El PPTX se actualizó con `python-pptx` y se exportó a PDF con PowerPoint. Las diapositivas se revisaron visualmente a 1600 × 900 para comprobar que no hubiera texto desbordado ni imágenes recortadas. Para cambiar contenido hay que editar el PPTX y volver a exportar ambos formatos.
