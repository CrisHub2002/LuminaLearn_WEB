import { MasteryLevel, normalizeTopic } from '../insights/exercise-insights';
import {
  EXERCISE_BANK,
  PracticeDifficulty,
  PracticeExercise,
  difficultyForMastery,
} from './exercise-bank';

export const SESSION_LENGTH = 5;

export interface SessionSequence {
  readonly topics: readonly string[];
  readonly topicIndex: number;
  readonly mastery: MasteryLevel | null;
  readonly step: number;
  readonly difficulty: PracticeDifficulty;
  readonly exercise: PracticeExercise;
  readonly shownIds: readonly string[];
}

export interface SessionSequenceOptions {
  readonly focusTopic: string | null;
  readonly mastery: MasteryLevel | null;
  readonly reviewTopics?: readonly string[];
}

const DIFFICULTIES: readonly PracticeDifficulty[] = ['facil', 'media', 'dificil'];
const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Genera un identificador de sesión con `crypto.randomUUID()`.
 * Si la API no está disponible (o devuelve un valor inválido) usa un respaldo UUID v4.
 */
export function createSessionId(generate?: () => string): string {
  try {
    const candidate = generate ? generate() : globalThis.crypto?.randomUUID();
    if (typeof candidate === 'string' && UUID_V4_PATTERN.test(candidate)) {
      return candidate;
    }
  } catch {
    // El respaldo mantiene el mismo formato sin depender de la API del navegador.
  }
  return fallbackUuidV4();
}

function fallbackUuidV4(): string {
  const bytes = new Uint8Array(16);
  const source = globalThis.crypto;
  if (source && typeof source.getRandomValues === 'function') {
    source.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * Cola determinista de temas: primero el tema foco, luego la cola de repaso y
 * al final el resto del banco. La comparación ignora mayúsculas y acentos.
 */
export function buildTopicQueue(
  focusTopic: string | null,
  reviewTopics: readonly string[] = [],
): string[] {
  const seen = new Set<string>();
  const queue: string[] = [];

  const add = (value: string): void => {
    const display = value.trim();
    const key = normalizeTopic(display);
    if (!key || seen.has(key)) {
      return;
    }
    seen.add(key);
    queue.push(display);
  };

  add(focusTopic ?? '');
  reviewTopics.forEach((topic) => add(topic));
  EXERCISE_BANK.forEach((exercise) => add(exercise.topic));
  return queue;
}

function exercisesForTopic(topic: string): PracticeExercise[] {
  const key = normalizeTopic(topic);
  return EXERCISE_BANK.filter((exercise) => normalizeTopic(exercise.topic) === key);
}

function orderedDifficulties(target: PracticeDifficulty): PracticeDifficulty[] {
  const index = DIFFICULTIES.indexOf(target);
  const order: PracticeDifficulty[] = [target];
  const lower = DIFFICULTIES[Math.max(0, index - 1)];
  const higher = DIFFICULTIES[Math.min(DIFFICULTIES.length - 1, index + 1)];
  if (lower && !order.includes(lower)) {
    order.push(lower);
  }
  if (higher && !order.includes(higher)) {
    order.push(higher);
  }
  return order;
}

function difficultyRank(difficulty: PracticeDifficulty): number {
  return DIFFICULTIES.indexOf(difficulty);
}

function pickUnused(
  pool: readonly PracticeExercise[],
  difficulties: readonly PracticeDifficulty[],
  shownIds: readonly string[],
): PracticeExercise | null {
  const shown = new Set(shownIds);
  for (const difficulty of difficulties) {
    const candidate = pool.find(
      (exercise) => exercise.difficulty === difficulty && !shown.has(exercise.id),
    );
    if (candidate) {
      return candidate;
    }
  }
  return pool.find((exercise) => !shown.has(exercise.id)) ?? null;
}

function selectExercise(
  topic: string,
  difficulties: readonly PracticeDifficulty[],
  shownIds: readonly string[],
): PracticeExercise {
  const topicPool = exercisesForTopic(topic);
  // Primero respeta tema y dificultad; si el tema no tiene opciones sin repetir,
  // continúa con el banco para no mostrar dos veces el mismo ejercicio.
  return (
    pickUnused(topicPool, difficulties, shownIds) ??
    pickUnused(EXERCISE_BANK, difficulties, shownIds) ??
    topicPool[0] ??
    EXERCISE_BANK[0]
  );
}

/**
 * Selección tras un error: nunca sube la dificultad ni cambia de tema.
 * Prefiere un ejercicio sin mostrar del mismo tema con dificultad menor o igual;
 * si no existe, repite el ejercicio actual (que cumple la misma cota).
 */
function selectAfterError(sequence: SessionSequence): PracticeExercise {
  const topicPool = exercisesForTopic(sequence.exercise.topic);
  const maxRank = difficultyRank(sequence.difficulty);
  const shown = new Set(sequence.shownIds);
  const unused = topicPool
    .filter((exercise) => difficultyRank(exercise.difficulty) <= maxRank)
    .filter((exercise) => !shown.has(exercise.id))
    .sort((left, right) => difficultyRank(left.difficulty) - difficultyRank(right.difficulty));

  return unused[0] ?? sequence.exercise;
}

function resolveTopicIndex(
  topics: readonly string[],
  exercise: PracticeExercise,
  fallbackIndex: number,
): number {
  const key = normalizeTopic(exercise.topic);
  const index = topics.findIndex((topic) => normalizeTopic(topic) === key);
  return index === -1 ? fallbackIndex : index;
}

/** Crea la secuencia inicial de una sesión de cinco ejercicios. */
export function createSessionSequence(options: SessionSequenceOptions): SessionSequence {
  const topics = buildTopicQueue(options.focusTopic, options.reviewTopics ?? []);
  const mastery = options.mastery;
  const focus = options.focusTopic?.trim();
  const requestedTopic =
    focus && focus.length > 0 ? focus : (topics[0] ?? EXERCISE_BANK[0].topic);
  const exercise = selectExercise(
    requestedTopic,
    orderedDifficulties(difficultyForMastery(mastery)),
    [],
  );

  return {
    topics,
    topicIndex: resolveTopicIndex(topics, exercise, 0),
    mastery,
    step: 1,
    difficulty: exercise.difficulty,
    exercise,
    shownIds: [exercise.id],
  };
}

/**
 * Calcula la secuencia tras un intento:
 * - error: conserva el tema y nunca sube la dificultad actual;
 * - acierto: avanza al siguiente tema de la cola.
 * Evita repetir ejercicios mientras queden opciones compatibles sin mostrar.
 */
export function advanceSessionSequence(
  sequence: SessionSequence,
  correct: boolean,
): SessionSequence {
  if (!correct) {
    const exercise = selectAfterError(sequence);
    return {
      ...sequence,
      step: sequence.step + 1,
      difficulty: exercise.difficulty,
      exercise,
      shownIds: [...sequence.shownIds, exercise.id],
    };
  }

  const difficulties = orderedDifficulties(difficultyForMastery(sequence.mastery));
  const nextTopicIndex = (sequence.topicIndex + 1) % sequence.topics.length;
  const topic = sequence.topics[nextTopicIndex] ?? sequence.exercise.topic;
  const exercise = selectExercise(topic, difficulties, sequence.shownIds);

  return {
    ...sequence,
    topicIndex: resolveTopicIndex(sequence.topics, exercise, nextTopicIndex),
    step: sequence.step + 1,
    difficulty: exercise.difficulty,
    exercise,
    shownIds: [...sequence.shownIds, exercise.id],
  };
}
