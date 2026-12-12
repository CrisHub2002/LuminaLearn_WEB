package com.luminalearn.exercise;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record ExerciseResponseRequest(

        @NotBlank(message = "El alias es obligatorio.")
        @Size(max = 40, message = "El alias no puede superar los 40 caracteres.")
        @Pattern(
                regexp = "^(?:\\s*|[^\\s@]+)$",
                message = "El alias no puede ser un correo ni un nombre completo; usa un alias sin espacios ni @."
        )
        String alias,

        @Size(max = 36, message = "El identificador de sesión no puede superar los 36 caracteres.")
        @Pattern(
                regexp = "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
                message = "El identificador de sesión debe tener formato UUID."
        )
        String sessionId,

        @NotBlank(message = "El tema es obligatorio.")
        @Size(max = 80, message = "El tema no puede superar los 80 caracteres.")
        String topic,

        @NotBlank(message = "El enunciado es obligatorio.")
        String statement,

        @NotBlank(message = "La respuesta es obligatoria.")
        String answer,

        @NotNull(message = "El tiempo en segundos es obligatorio.")
        @PositiveOrZero(message = "El tiempo en segundos no puede ser negativo.")
        Integer timeSeconds,

        @Size(max = 160, message = "El error frecuente no puede superar los 160 caracteres.")
        String frequentError,

        @Size(max = 240, message = "Los temas dominados no pueden superar los 240 caracteres.")
        String masteredTopics,

        @Size(max = 40, message = "El estilo de aprendizaje no puede superar los 40 caracteres.")
        String learningStyle,

        boolean correct
) {
}
