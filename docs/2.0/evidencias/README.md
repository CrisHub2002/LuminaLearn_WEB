# Evidencias de la fase 2.0

Este directorio guarda capturas, registros y resultados reales de la ejecución multiagente. No se editan capturas ni se inventan resultados.

## Estructura

```text
docs/2.0/evidencias/
├── 01-orquestador/   # Plan, reparto, revisión y archivado
├── 02-backend/       # Migración, API, pruebas y OpenAPI
├── 03-frontend/      # Sesión, plan, componentes y pruebas
├── 04-qa/            # Veredicto, regresión y hallazgos
├── 05-app/           # Capturas reales de los dos flujos y del workspace
└── 06-documentacion/ # Cierre documental y matriz de la rúbrica
```

## Convención de nombres

```text
<flujo>-<paso>-<descripcion>.png
```

Ejemplo: `sesion-03-ejercicio-incorrecto.png`.

Cada captura debe ir acompañada de una nota en el `README.md` de su carpeta con:

- Escenario y fecha.
- Agente o comando que la produjo.
- Resultado observado.
- Limitaciones, si existen.

## Dos flujos obligatorios

1. **Sesión de práctica adaptativa:** inicio, ejercicio, respuesta, siguiente, resumen.
2. **Plan de repaso adaptativo:** cola priorizada, selección de tema e inicio de sesión.

## Verificación

- Los resultados de `mvn test`, `ng test` y `ng build` se registran en `04-qa/` y en `05-app/`.
- Las capturas de la app se toman de la aplicación en ejecución.
- La presentación y el índice de la fase se alinean con la evidencia en `06-documentacion/`.
- No se incluyen contraseñas, tokens, cadenas de conexión ni datos personales.
