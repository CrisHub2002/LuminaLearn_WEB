package com.luminalearn.exercise;

public class ExerciseResponseNotFoundException extends RuntimeException {

    public ExerciseResponseNotFoundException(Long id) {
        super("No existe una respuesta de práctica con id " + id + ".");
    }
}
