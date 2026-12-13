import { Course, courseForTopic } from '../catalog/course-catalog';
import {
  TopicInsight,
  buildTopicInsights,
  compareTopicInsights,
  normalizeTopic,
} from './exercise-insights';
import {
  EXERCISE_BANK,
  PracticeExercise,
  difficultyForMastery,
} from '../practice/exercise-bank';
import { ExerciseResponse } from '../models/exercise-response';

export interface LearningAnalysis {
  readonly focus: TopicInsight;
  readonly strength: TopicInsight | null;
  readonly headline: string;
  readonly summary: string;
  readonly evidence: readonly string[];
  readonly exercises: readonly PracticeExercise[];
  readonly course: Course | null;
}

function evidenceFor(insight: TopicInsight): string {
  const attemptsLabel = insight.attempts === 1 ? 'intento' : 'intentos';
  const base = `${insight.topic}: ${insight.successRate}% de aciertos en ${insight.attempts} ${attemptsLabel}.`;

  if (insight.trend === 'mejorando') {
    return `${base} La precisión subió ${insight.trendDelta} puntos frente a los primeros intentos.`;
  }
  if (insight.trend === 'bajando') {
    return `${base} La precisión bajó ${Math.abs(insight.trendDelta)} puntos frente a los primeros intentos.`;
  }
  if (insight.trend === 'estable') {
    return `${base} La precisión se mantiene estable.`;
  }
  return `${base} Todavía no hay suficientes intentos para medir una tendencia.`;
}

function exercisesFor(insight: TopicInsight): PracticeExercise[] {
  const topicKey = normalizeTopic(insight.topic);
  const topicPool = EXERCISE_BANK.filter(
    (exercise) => normalizeTopic(exercise.topic) === topicKey,
  );
  const pool = topicPool.length > 0 ? topicPool : EXERCISE_BANK;
  const preferredDifficulty = difficultyForMastery(insight.mastery);

  return [...pool]
    .sort(
      (left, right) =>
        Number(right.difficulty === preferredDifficulty) -
          Number(left.difficulty === preferredDifficulty) ||
        left.statement.localeCompare(right.statement, 'es'),
    )
    .slice(0, 2);
}

export function buildLearningAnalysis(
  responses: readonly ExerciseResponse[],
  preferredCourse: Course | null = null,
): LearningAnalysis | null {
  const insights = buildTopicInsights([...responses]).filter(
    (insight) => insight.attempts > 0,
  );
  if (insights.length === 0) {
    return null;
  }

  const focus = [...insights].sort(compareTopicInsights)[0];
  const strength =
    insights
      .filter(
        (insight) =>
          insight.attempts >= 2 && normalizeTopic(insight.topic) !== normalizeTopic(focus.topic),
      )
      .sort(
        (left, right) =>
          right.successRate - left.successRate ||
          right.attempts - left.attempts ||
          left.topic.localeCompare(right.topic, 'es'),
      )[0] ?? null;
  const evidence = [evidenceFor(focus)];

  if (focus.frequentError) {
    evidence.push(`Error que más se repite: "${focus.frequentError}".`);
  }
  if (strength) {
    evidence.push(
      `Punto fuerte: ${strength.topic} con ${strength.successRate}% de aciertos en ${strength.attempts} intentos.`,
    );
  }
  if (focus.attempts < 2) {
    evidence.push('Un solo intento todavía no confirma el patrón; el siguiente paso es practicar otra vez.');
  }

  const course =
    preferredCourse &&
    preferredCourse.subjects.some(
      (subject) => normalizeTopic(subject.topic) === normalizeTopic(focus.topic),
    )
      ? preferredCourse
      : courseForTopic(focus.topic);

  return {
    focus,
    strength,
    headline: `Tu siguiente foco es ${focus.topic}`,
    summary:
      focus.successRate < 50
        ? `Hay una señal clara para reforzar ${focus.topic}.`
        : `Estás cerca de consolidar ${focus.topic}; una práctica corta puede cerrar la brecha.`,
    evidence,
    exercises: exercisesFor(focus),
    course,
  };
}
