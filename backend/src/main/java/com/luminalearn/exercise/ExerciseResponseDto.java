package com.luminalearn.exercise;

import java.time.OffsetDateTime;

public record ExerciseResponseDto(
        Long id,
        String alias,
        String sessionId,
        String topic,
        String statement,
        String answer,
        Integer timeSeconds,
        String frequentError,
        String masteredTopics,
        String learningStyle,
        boolean correct,
        OffsetDateTime createdAt
) {
}
