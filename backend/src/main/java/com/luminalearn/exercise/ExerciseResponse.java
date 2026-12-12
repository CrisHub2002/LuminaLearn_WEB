package com.luminalearn.exercise;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;

import java.time.OffsetDateTime;

@Entity
@Table(name = "exercise_responses")
public class ExerciseResponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 40)
    private String alias;

    @Column(name = "session_id", length = 36)
    private String sessionId;

    @Column(nullable = false, length = 80)
    private String topic;

    @Column(nullable = false)
    private String statement;

    @Column(nullable = false)
    private String answer;

    @Column(name = "time_seconds", nullable = false)
    private Integer timeSeconds;

    @Column(name = "frequent_error", length = 160)
    private String frequentError;

    @Column(name = "mastered_topics", length = 240)
    private String masteredTopics;

    @Column(name = "learning_style", length = 40)
    private String learningStyle;

    @Column(nullable = false)
    private boolean correct;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    public ExerciseResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getAlias() {
        return alias;
    }

    public void setAlias(String alias) {
        this.alias = alias;
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public String getTopic() {
        return topic;
    }

    public void setTopic(String topic) {
        this.topic = topic;
    }

    public String getStatement() {
        return statement;
    }

    public void setStatement(String statement) {
        this.statement = statement;
    }

    public String getAnswer() {
        return answer;
    }

    public void setAnswer(String answer) {
        this.answer = answer;
    }

    public Integer getTimeSeconds() {
        return timeSeconds;
    }

    public void setTimeSeconds(Integer timeSeconds) {
        this.timeSeconds = timeSeconds;
    }

    public String getFrequentError() {
        return frequentError;
    }

    public void setFrequentError(String frequentError) {
        this.frequentError = frequentError;
    }

    public String getMasteredTopics() {
        return masteredTopics;
    }

    public void setMasteredTopics(String masteredTopics) {
        this.masteredTopics = masteredTopics;
    }

    public String getLearningStyle() {
        return learningStyle;
    }

    public void setLearningStyle(String learningStyle) {
        this.learningStyle = learningStyle;
    }

    public boolean isCorrect() {
        return correct;
    }

    public void setCorrect(boolean correct) {
        this.correct = correct;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
