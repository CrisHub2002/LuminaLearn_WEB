package com.luminalearn.exercise;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.nullValue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ExerciseResponseController.class)
class ExerciseResponseControllerTest {

    private static final String SESSION_ID = "7f9c2d1a-3b4e-4a5f-8c6d-9e0f1a2b3c4d";

    private static final ExerciseResponseDto SAMPLE = new ExerciseResponseDto(
            1L,
            "ana",
            SESSION_ID,
            "fracciones",
            "1/2 + 1/4",
            "3/4",
            15,
            null,
            null,
            "visual",
            true,
            OffsetDateTime.parse("2026-01-01T10:00:00Z")
    );

    private static final ExerciseResponseDto SAMPLE_WITHOUT_SESSION = new ExerciseResponseDto(
            2L,
            "ana",
            null,
            "fracciones",
            "1/2 + 1/4",
            "3/4",
            15,
            null,
            null,
            "visual",
            true,
            OffsetDateTime.parse("2026-01-01T10:00:00Z")
    );

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private ExerciseResponseService service;

    @Test
    void findAllReturnsOk() throws Exception {
        given(service.findAll()).willReturn(List.of(SAMPLE));

        mockMvc.perform(get("/api/exercise-responses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].alias").value("ana"))
                .andExpect(jsonPath("$[0].sessionId").value(SESSION_ID))
                .andExpect(jsonPath("$[0].correct").value(true));
    }

    @Test
    void findByIdReturnsOk() throws Exception {
        given(service.findById(1L)).willReturn(SAMPLE);

        mockMvc.perform(get("/api/exercise-responses/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.createdAt").exists());
    }

    @Test
    void findByIdReturnsNotFound() throws Exception {
        given(service.findById(99L)).willThrow(new ExerciseResponseNotFoundException(99L));

        mockMvc.perform(get("/api/exercise-responses/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("No existe una respuesta de práctica con id 99."))
                .andExpect(jsonPath("$.fieldErrors").doesNotExist());
    }

    @Test
    void createReturnsCreatedWithLocation() throws Exception {
        given(service.create(any(ExerciseResponseRequest.class))).willReturn(SAMPLE);

        mockMvc.perform(post("/api/exercise-responses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson("ana", 15)))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", containsString("/api/exercise-responses/1")))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.alias").value("ana"));
    }

    @Test
    void createStoresValidSessionId() throws Exception {
        given(service.create(any(ExerciseResponseRequest.class))).willReturn(SAMPLE);

        mockMvc.perform(post("/api/exercise-responses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson("ana", 15, SESSION_ID)))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", containsString("/api/exercise-responses/1")))
                .andExpect(jsonPath("$.sessionId").value(SESSION_ID));

        ArgumentCaptor<ExerciseResponseRequest> captor = ArgumentCaptor.forClass(ExerciseResponseRequest.class);
        then(service).should().create(captor.capture());
        assertThat(captor.getValue().sessionId()).isEqualTo(SESSION_ID);
    }

    @Test
    void createAcceptsMissingSessionId() throws Exception {
        given(service.create(any(ExerciseResponseRequest.class))).willReturn(SAMPLE_WITHOUT_SESSION);

        mockMvc.perform(post("/api/exercise-responses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson("ana", 15)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sessionId").value(nullValue()));
    }

    @Test
    void createAcceptsNullSessionId() throws Exception {
        given(service.create(any(ExerciseResponseRequest.class))).willReturn(SAMPLE_WITHOUT_SESSION);

        mockMvc.perform(post("/api/exercise-responses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson("ana", 15, null)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sessionId").value(nullValue()));
    }

    @Test
    void createRejectsEmptySessionId() throws Exception {
        mockMvc.perform(post("/api/exercise-responses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson("ana", 15, "")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.sessionId")
                        .value("El identificador de sesión debe tener formato UUID."));
    }

    @Test
    void createRejectsInvalidSessionId() throws Exception {
        mockMvc.perform(post("/api/exercise-responses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson("ana", 15, "sesion-123")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.sessionId")
                        .value("El identificador de sesión debe tener formato UUID."));
    }

    @Test
    void createRejectsEmailAlias() throws Exception {
        mockMvc.perform(post("/api/exercise-responses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson("ana@example.com", 15)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.alias").exists())
                .andExpect(jsonPath("$.message").value("La solicitud contiene datos inválidos."));
    }

    @Test
    void createRejectsFullNameAlias() throws Exception {
        mockMvc.perform(post("/api/exercise-responses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson("ana perez", 15)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.alias").exists());
    }

    @Test
    void createRejectsBlankAlias() throws Exception {
        mockMvc.perform(post("/api/exercise-responses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson("   ", 15)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.alias").value("El alias es obligatorio."));
    }

    @Test
    void createRejectsNegativeTime() throws Exception {
        mockMvc.perform(post("/api/exercise-responses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson("ana", -1)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.timeSeconds")
                        .value("El tiempo en segundos no puede ser negativo."));
    }

    @Test
    void updateReturnsOk() throws Exception {
        given(service.update(eq(1L), any(ExerciseResponseRequest.class))).willReturn(SAMPLE);

        mockMvc.perform(put("/api/exercise-responses/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson("ana", 20)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void updateStoresValidSessionId() throws Exception {
        given(service.update(eq(1L), any(ExerciseResponseRequest.class))).willReturn(SAMPLE);

        mockMvc.perform(put("/api/exercise-responses/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson("ana", 20, SESSION_ID)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sessionId").value(SESSION_ID));

        ArgumentCaptor<ExerciseResponseRequest> captor = ArgumentCaptor.forClass(ExerciseResponseRequest.class);
        then(service).should().update(eq(1L), captor.capture());
        assertThat(captor.getValue().sessionId()).isEqualTo(SESSION_ID);
    }

    @Test
    void updateReturnsNotFound() throws Exception {
        given(service.update(eq(99L), any(ExerciseResponseRequest.class)))
                .willThrow(new ExerciseResponseNotFoundException(99L));

        mockMvc.perform(put("/api/exercise-responses/99")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestJson("ana", 20)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.fieldErrors").doesNotExist());
    }

    @Test
    void deleteReturnsNoContent() throws Exception {
        mockMvc.perform(delete("/api/exercise-responses/1"))
                .andExpect(status().isNoContent());

        then(service).should().delete(1L);
    }

    @Test
    void nonNumericIdReturnsBadRequest() throws Exception {
        mockMvc.perform(get("/api/exercise-responses/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("El identificador debe ser un número entero."));
    }

    private String requestJson(String alias, int timeSeconds) throws Exception {
        return requestJson(alias, timeSeconds, null, false);
    }

    private String requestJson(String alias, int timeSeconds, String sessionId) throws Exception {
        return requestJson(alias, timeSeconds, sessionId, true);
    }

    private String requestJson(
            String alias,
            int timeSeconds,
            String sessionId,
            boolean includeSessionId
    ) throws Exception {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("alias", alias);
        if (includeSessionId) {
            body.put("sessionId", sessionId);
        }
        body.put("topic", "fracciones");
        body.put("statement", "1/2 + 1/4");
        body.put("answer", "3/4");
        body.put("timeSeconds", timeSeconds);
        body.put("frequentError", "");
        body.put("masteredTopics", "suma de fracciones");
        body.put("learningStyle", "visual");
        body.put("correct", true);
        return objectMapper.writeValueAsString(body);
    }
}
