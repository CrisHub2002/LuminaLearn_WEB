package com.luminalearn.exercise;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ExerciseResponseService {

    private static final Sort NEWEST_FIRST = Sort.by(
            Sort.Order.desc("createdAt"),
            Sort.Order.desc("id")
    );

    private final ExerciseResponseRepository repository;

    public ExerciseResponseService(ExerciseResponseRepository repository) {
        this.repository = repository;
    }

    public List<ExerciseResponseDto> findAll() {
        return repository.findAll(NEWEST_FIRST).stream()
                .map(ExerciseResponseService::toDto)
                .toList();
    }

    public ExerciseResponseDto findById(Long id) {
        return toDto(findEntity(id));
    }

    @Transactional
    public ExerciseResponseDto create(ExerciseResponseRequest request) {
        ExerciseResponse response = new ExerciseResponse();
        copy(request, response, true);
        return toDto(repository.save(response));
    }

    @Transactional
    public ExerciseResponseDto update(Long id, ExerciseResponseRequest request) {
        ExerciseResponse response = findEntity(id);
        copy(request, response, false);
        return toDto(repository.save(response));
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(findEntity(id));
    }

    private ExerciseResponse findEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ExerciseResponseNotFoundException(id));
    }

    private static void copy(
            ExerciseResponseRequest request,
            ExerciseResponse response,
            boolean overwriteSessionId
    ) {
        response.setAlias(request.alias());
        // En actualización, un sessionId ausente no debe borrar la agrupación existente.
        if (overwriteSessionId || request.sessionId() != null) {
            response.setSessionId(request.sessionId());
        }
        response.setTopic(request.topic());
        response.setStatement(request.statement());
        response.setAnswer(request.answer());
        response.setTimeSeconds(request.timeSeconds());
        response.setFrequentError(blankToNull(request.frequentError()));
        response.setMasteredTopics(blankToNull(request.masteredTopics()));
        response.setLearningStyle(blankToNull(request.learningStyle()));
        response.setCorrect(request.correct());
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private static ExerciseResponseDto toDto(ExerciseResponse response) {
        return new ExerciseResponseDto(
                response.getId(),
                response.getAlias(),
                response.getSessionId(),
                response.getTopic(),
                response.getStatement(),
                response.getAnswer(),
                response.getTimeSeconds(),
                response.getFrequentError(),
                response.getMasteredTopics(),
                response.getLearningStyle(),
                response.isCorrect(),
                response.getCreatedAt()
        );
    }
}
