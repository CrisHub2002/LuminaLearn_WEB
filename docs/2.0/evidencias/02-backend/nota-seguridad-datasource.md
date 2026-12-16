# Nota de seguridad: contraseña del datasource

Durante la verificación de integración, QA señaló que `backend/src/main/resources/application.yml` tenía el valor por defecto `admin` para `SPRING_DATASOURCE_PASSWORD`.

El orquestador eliminó ese valor por defecto:

```yaml
password: ${SPRING_DATASOURCE_PASSWORD:}
```

Con esto, el backend usa únicamente la contraseña proporcionada por el entorno; si no existe, Spring Boot no recibe una credencial versionada. La ejecución local de la evidencia usa la autenticación `trust` del PostgreSQL temporal y el despliegue configura la variable en el proveedor.

Verificación posterior:

```text
mvn test
Tests run: 21, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

El cambio es de configuración y no altera el contrato de la API ni las migraciones. No se añadieron secretos a la evidencia.
