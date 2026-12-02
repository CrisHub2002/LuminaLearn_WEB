---
name: luminalearn-backend
description: Convenciones del backend Spring Boot de Lumina Learn. Úsala para crear endpoints, DTOs, validaciones, servicios, repositorios y pruebas del CRUD de ExerciseResponse.
---

# Backend de Lumina Learn

## Cuándo usar esta skill

- Crear o modificar el CRUD de `ExerciseResponse`.
- Añadir validaciones o códigos HTTP.
- Revisar la separación controller/service/repository.
- Configurar Flyway, CORS o OpenAPI.

## Estructura

```text
com.luminalearn
├── config
│   ├── CorsConfig.java
│   └── OpenApiConfig.java
├── exercise
│   ├── ExerciseResponse.java
│   ├── ExerciseResponseRequest.java
│   ├── ExerciseResponseDto.java
│   ├── ExerciseResponseRepository.java
│   ├── ExerciseResponseService.java
│   └── ExerciseResponseController.java
└── LuminaLearnApplication.java
```

## Reglas

- Spring Boot 3.x, Maven y la versión de Java declarada en `pom.xml` (la entrega se probó con Java 23).
- No exponer entidades JPA en la API. Usar `ExerciseResponseRequest` para la entrada y `ExerciseResponseDto` para la salida.
- Validar con Jakarta Validation: alias, tema, enunciado, respuesta y tiempo.
- `timeSeconds` no puede ser negativo.
- `alias` no puede contener un correo ni un nombre completo.
- Usar `@RestControllerAdvice` para errores de validación y 404.
- POST devuelve 201; DELETE devuelve 204; PUT devuelve 200.
- Flyway controla el esquema. `spring.jpa.hibernate.ddl-auto=validate`.
- Incluir `flyway-core` y `flyway-database-postgresql` en el `pom.xml`.
- Incluir `spring-boot-starter-actuator` para exponer `/actuator/health`.
- CORS solo para el frontend local y el contenedor de demo.
- Lombok solo para getters, setters y constructores. No esconder lógica en Lombok.
- Las pruebas usan `@SpringBootTest` o `@WebMvcTest` según el alcance.

## Endpoints

- `GET /api/exercise-responses`
- `GET /api/exercise-responses/{id}`
- `POST /api/exercise-responses`
- `PUT /api/exercise-responses/{id}`
- `DELETE /api/exercise-responses/{id}`
- `GET /actuator/health`
- `GET /v3/api-docs`

## Checklist

- [ ] El controller no contiene lógica de negocio.
- [ ] El service devuelve DTOs.
- [ ] Las validaciones tienen mensajes claros.
- [ ] La entidad no se serializa directamente.
- [ ] El `pom.xml` incluye `flyway-core` y `flyway-database-postgresql`.
- [ ] La migración y la entidad coinciden.
