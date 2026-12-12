package com.luminalearn.exercise;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;

@ExtendWith(MockitoExtension.class)
class ExerciseResponseServiceTest {

    private static final String EXISTING_SESSION_ID = "7f9c2d1a-3b4e-4a5f-8c6d-9e0f1a2b3c4d";
    private static final String NEW_SESSION_ID = "0b5e6c7d-8f9a-4b1c-9d2e-3f4a5b6c7d8e";

    @Mock
    private ExerciseResponseRepository repository;

    private ExerciseResponseService service;

    @BeforeEach
    void setUp() {
        service = new ExerciseResponseService(repository);
    }

    @Test
    void updateKeepsExistingSessionIdWhenRequestIsNull() {
        ExerciseResponse existing = entityWithSessionId(EXISTING_SESSION_ID);
        given(repository.findById(1L)).willReturn(Optional.of(existing));
        given(repository.save(existing)).willReturn(existing);

        ExerciseResponseDto updated = service.update(1L, request(null));

        assertThat(updated.sessionId()).isEqualTo(EXISTING_SESSION_ID);
        assertThat(existing.getSessionId()).isEqualTo(EXISTING_SESSION_ID);
    }

    @Test
    void updateReplacesSessionIdWhenRequestHasNewValue() {
        ExerciseResponse existing = entityWithSessionId(EXISTING_SESSION_ID);
        given(repository.findById(1L)).willReturn(Optional.of(existing));
        given(repository.save(existing)).willReturn(existing);

        ExerciseResponseDto updated = service.update(1L, request(NEW_SESSION_ID));

        assertThat(updated.sessionId()).isEqualTo(NEW_SESSION_ID);
        assertThat(existing.getSessionId()).isEqualTo(NEW_SESSION_ID);
    }

    @Test
    void createWithoutSessionIdStoresNull() {
        given(repository.save(any(ExerciseResponse.class)))
                .willAnswer(invocation -> invocation.getArgument(0));

        ExerciseResponseDto created = service.create(request(null));

        assertThat(created.sessionId()).isNull();
        ArgumentCaptor<ExerciseResponse> captor = ArgumentCaptor.forClass(ExerciseResponse.class);
        then(repository).should().save(captor.capture());
        assertThat(captor.getValue().getSessionId()).isNull();
    }

    private static ExerciseResponse entityWithSessionId(String sessionId) {
        ExerciseResponse response = new ExerciseResponse();
        response.setId(1L);
        response.setAlias("ana");
        response.setSessionId(sessionId);
        response.setTopic("fracciones");
        response.setStatement("1/2 + 1/4");
        response.setAnswer("3/4");
        response.setTimeSeconds(15);
        response.setCorrect(true);
        return response;
    }

    private static ExerciseResponseRequest request(String sessionId) {
        return new ExerciseResponseRequest(
                "ana",
                sessionId,
                "fracciones",
                "1/2 + 1/4",
                "3/4",
                15,
                null,
                null,
                "visual",
                true
        );
    }
}
