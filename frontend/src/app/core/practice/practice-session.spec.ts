import { normalizeTopic } from '../insights/exercise-insights';
import { EXERCISE_BANK, PracticeDifficulty } from './exercise-bank';
import {
  SESSION_LENGTH,
  advanceSessionSequence,
  buildTopicQueue,
  createSessionId,
  createSessionSequence,
} from './practice-session';

const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DIFFICULTY_RANK: Record<PracticeDifficulty, number> = {
  facil: 0,
  media: 1,
  dificil: 2,
};

describe('practice session', () => {
  it('genera identificadores UUID v4 únicos', () => {
    const first = createSessionId();
    const second = createSessionId();

    expect(first).toMatch(UUID_V4_PATTERN);
    expect(second).toMatch(UUID_V4_PATTERN);
    expect(first).not.toBe(second);
  });

  it('usa el respaldo UUID v4 cuando la API del navegador falla', () => {
    const failed = createSessionId(() => {
      throw new Error('randomUUID no disponible');
    });
    const invalid = createSessionId(() => 'no-es-un-uuid');

    expect(failed).toMatch(UUID_V4_PATTERN);
    expect(invalid).toMatch(UUID_V4_PATTERN);
  });

  it('construye una cola única con el tema foco, la cola de repaso y el banco', () => {
    const queue = buildTopicQueue('álgebra', ['Álgebra', 'Fracciones', 'fracciones']);

    expect(queue[0]).toBe('álgebra');
    expect(new Set(queue.map((topic) => normalizeTopic(topic))).size).toBe(queue.length);
    expect(queue).toContain('Geometría');
    expect(queue).toContain('Aritmética');
  });

  it('respeta la cola de repaso antes de completar con el banco', () => {
    const queue = buildTopicQueue('Álgebra', ['Fracciones']);

    expect(queue.slice(0, 3)).toEqual(['Álgebra', 'Fracciones', 'Geometría']);
  });

  it('inicia con el tema foco y la dificultad del dominio actual', () => {
    const sequence = createSessionSequence({
      focusTopic: 'Álgebra',
      mastery: 'practica',
      reviewTopics: [],
    });

    expect(sequence.step).toBe(1);
    expect(sequence.exercise.topic).toBe('Álgebra');
    expect(sequence.exercise.difficulty).toBe('media');
    expect(sequence.shownIds).toEqual([sequence.exercise.id]);
  });

  it('elige un ejercicio del banco cuando no hay historial ni tema foco', () => {
    const sequence = createSessionSequence({ focusTopic: null, mastery: null });

    expect(sequence.step).toBe(1);
    expect(EXERCISE_BANK.map((exercise) => exercise.id)).toContain(sequence.exercise.id);
    expect(sequence.topics.length).toBeGreaterThan(0);
  });

  it('cae al banco cuando el tema foco no existe en el banco', () => {
    const sequence = createSessionSequence({ focusTopic: 'Química', mastery: null });

    expect(EXERCISE_BANK.map((exercise) => exercise.id)).toContain(sequence.exercise.id);
    expect(sequence.exercise.topic).not.toBe('Química');
  });

  it('mantiene el tema y reduce la dificultad después de un error', () => {
    const start = createSessionSequence({ focusTopic: 'Álgebra', mastery: 'dominado' });
    expect(start.exercise.difficulty).toBe('dificil');

    const next = advanceSessionSequence(start, false);

    expect(next.step).toBe(2);
    expect(next.exercise.topic).toBe(start.exercise.topic);
    expect(['facil', 'media']).toContain(next.exercise.difficulty);
    expect(next.exercise.id).not.toBe(start.exercise.id);
  });

  for (const mastery of ['inicial', 'practica'] as const) {
    for (const errors of [2, 3]) {
      it(`mantiene el tema y no sube la dificultad tras ${errors} errores con dominio ${mastery}`, () => {
        let sequence = createSessionSequence({ focusTopic: 'Álgebra', mastery });
        const topic = sequence.exercise.topic;
        let previousRank = DIFFICULTY_RANK[sequence.exercise.difficulty];

        for (let index = 0; index < errors; index += 1) {
          sequence = advanceSessionSequence(sequence, false);
          const rank = DIFFICULTY_RANK[sequence.exercise.difficulty];

          expect(sequence.exercise.topic).toBe(topic);
          expect(rank).toBeLessThanOrEqual(previousRank);
          previousRank = rank;
        }

        expect(sequence.step).toBe(errors + 1);
      });
    }
  }

  it('repite un ejercicio del mismo tema antes de cambiar de tema o subir dificultad', () => {
    let sequence = createSessionSequence({ focusTopic: 'Álgebra', mastery: 'practica' });
    const topic = sequence.exercise.topic;

    sequence = advanceSessionSequence(sequence, false);
    sequence = advanceSessionSequence(sequence, false);
    sequence = advanceSessionSequence(sequence, false);

    expect(sequence.exercise.topic).toBe(topic);
    expect(sequence.exercise.difficulty).toBe('facil');
    expect(sequence.shownIds.filter((id) => id === sequence.exercise.id).length).toBeGreaterThan(1);
  });

  it('avanza al siguiente tema de la cola después de un acierto', () => {
    const start = createSessionSequence({ focusTopic: 'Álgebra', mastery: 'reforzar' });

    const next = advanceSessionSequence(start, true);

    expect(next.step).toBe(2);
    expect(next.exercise.topic).not.toBe(start.exercise.topic);
    expect(next.exercise.topic).toBe('Fracciones');
  });

  it('no repite ejercicios durante los cinco pasos mientras haya opciones', () => {
    let sequence = createSessionSequence({
      focusTopic: 'Álgebra',
      mastery: 'practica',
      reviewTopics: ['Fracciones'],
    });
    const shown = [sequence.exercise.id];

    for (let step = 1; step < SESSION_LENGTH; step += 1) {
      sequence = advanceSessionSequence(sequence, step % 2 === 0);
      shown.push(sequence.exercise.id);
      expect(sequence.step).toBe(step + 1);
    }

    expect(sequence.step).toBe(SESSION_LENGTH);
    expect(new Set(shown).size).toBe(SESSION_LENGTH);
  });
});
