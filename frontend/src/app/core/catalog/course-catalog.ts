import {
  MasteryLevel,
  TopicInsight,
  buildTopicInsights,
  normalizeTopic,
} from '../insights/exercise-insights';
import { ExerciseResponse } from '../models/exercise-response';

export type CourseAccent = 'violet' | 'mint' | 'amber' | 'ink';

export interface CourseSubject {
  readonly id: string;
  readonly name: string;
  readonly topic: string;
  readonly description: string;
}

export interface Course {
  readonly id: string;
  readonly name: string;
  readonly tagline: string;
  readonly description: string;
  readonly level: 'Base' | 'Intermedio' | 'Aplicado';
  readonly scope: string;
  readonly accent: CourseAccent;
  readonly subjects: readonly CourseSubject[];
}

export interface SubjectProgress {
  readonly subject: CourseSubject;
  readonly attempts: number;
  readonly correct: number;
  readonly successRate: number;
  readonly mastery: MasteryLevel;
  readonly lastPracticedAt: string | null;
}

export interface CourseProgress {
  readonly course: Course;
  readonly attempts: number;
  readonly correct: number;
  readonly successRate: number;
  readonly completion: number;
  readonly status: 'sin-iniciar' | 'en-curso' | 'completado';
  readonly subjects: readonly SubjectProgress[];
  readonly nextSubject: SubjectProgress | null;
}

export const ACTIVE_COURSE_STORAGE_KEY = 'lumina-learn-active-course-v1';

const SUBJECTS = {
  arithmetic: {
    id: 'aritmetica',
    name: 'Aritmética',
    topic: 'Aritmética',
    description: 'Operaciones base, porcentajes y cálculo mental.',
  },
  fractions: {
    id: 'fracciones',
    name: 'Fracciones',
    topic: 'Fracciones',
    description: 'Partes, equivalencias y operaciones entre fracciones.',
  },
  algebra: {
    id: 'algebra',
    name: 'Álgebra',
    topic: 'Álgebra',
    description: 'Ecuaciones lineales, despejes y razonamiento simbólico.',
  },
  geometry: {
    id: 'geometria',
    name: 'Geometría',
    topic: 'Geometría',
    description: 'Perímetro, área y lectura del espacio.',
  },
} as const satisfies Record<string, CourseSubject>;

export const COURSE_CATALOG: readonly Course[] = [
  {
    id: 'matematica-esencial',
    name: 'Matemática esencial',
    tagline: 'La base para resolver con confianza',
    description:
      'Un recorrido completo por los cuatro temas del banco, pensado para ordenar lo que ya sabes y detectar el siguiente paso.',
    level: 'Base',
    scope: '4 asignaturas · ruta completa',
    accent: 'violet',
    subjects: [SUBJECTS.arithmetic, SUBJECTS.fractions, SUBJECTS.algebra, SUBJECTS.geometry],
  },
  {
    id: 'numeros-en-accion',
    name: 'Números en acción',
    tagline: 'Operaciones y fracciones con sentido',
    description:
      'Una ruta corta para afianzar el cálculo y conectar las fracciones con situaciones cotidianas.',
    level: 'Intermedio',
    scope: '2 asignaturas · ruta corta',
    accent: 'mint',
    subjects: [SUBJECTS.arithmetic, SUBJECTS.fractions],
  },
  {
    id: 'algebra-paso-a-paso',
    name: 'Álgebra paso a paso',
    tagline: 'Despeja la incógnita sin perder el hilo',
    description:
      'Practica ecuaciones lineales y vuelve a la aritmética cuando necesites una base más firme.',
    level: 'Intermedio',
    scope: '2 asignaturas · ruta aplicada',
    accent: 'amber',
    subjects: [SUBJECTS.algebra, SUBJECTS.arithmetic],
  },
  {
    id: 'geometria-visual',
    name: 'Geometría visual',
    tagline: 'Mide, compara y explica el espacio',
    description:
      'Una ruta para entrenar perímetros, áreas y la relación entre las figuras y sus medidas.',
    level: 'Aplicado',
    scope: '2 asignaturas · ruta visual',
    accent: 'ink',
    subjects: [SUBJECTS.geometry, SUBJECTS.fractions],
  },
];

const MASTERY_POINTS: Record<MasteryLevel, number> = {
  inicial: 0,
  reforzar: 35,
  practica: 70,
  dominado: 100,
};

export function findCourse(courseId: string | null | undefined): Course | null {
  if (!courseId) {
    return null;
  }
  return COURSE_CATALOG.find((course) => course.id === courseId) ?? null;
}

export function courseForTopic(topic: string | null | undefined): Course | null {
  const key = normalizeTopic(topic ?? '');
  if (!key) {
    return null;
  }

  return (
    COURSE_CATALOG.filter((course) =>
      course.subjects.some((subject) => normalizeTopic(subject.topic) === key),
    ).sort((left, right) => left.subjects.length - right.subjects.length)[0] ?? null
  );
}

function toSubjectProgress(subject: CourseSubject, insight: TopicInsight | undefined): SubjectProgress {
  return {
    subject,
    attempts: insight?.attempts ?? 0,
    correct: insight?.correct ?? 0,
    successRate: insight?.successRate ?? 0,
    mastery: insight?.mastery ?? 'inicial',
    lastPracticedAt: insight?.lastPracticedAt ?? null,
  };
}

export function buildCourseProgress(
  course: Course,
  responses: readonly ExerciseResponse[],
): CourseProgress {
  const insights = buildTopicInsights([...responses]);
  const insightByTopic = new Map(
    insights.map((insight) => [normalizeTopic(insight.topic), insight]),
  );
  const subjects = course.subjects.map((subject) =>
    toSubjectProgress(subject, insightByTopic.get(normalizeTopic(subject.topic))),
  );
  const attempts = subjects.reduce((sum, subject) => sum + subject.attempts, 0);
  const correct = subjects.reduce((sum, subject) => sum + subject.correct, 0);
  const completion =
    subjects.length === 0
      ? 0
      : Math.round(
          subjects.reduce((sum, subject) => sum + MASTERY_POINTS[subject.mastery], 0) /
            subjects.length,
        );
  const attemptedSubjects = subjects.filter((subject) => subject.attempts > 0);
  const nextSubject =
    attemptedSubjects.length === 0
      ? subjects[0] ?? null
      : [...attemptedSubjects].sort(
          (left, right) =>
            left.successRate - right.successRate ||
            right.attempts - left.attempts ||
            left.subject.name.localeCompare(right.subject.name, 'es'),
        )[0] ?? null;

  return {
    course,
    attempts,
    correct,
    successRate: attempts === 0 ? 0 : Math.round((correct * 100) / attempts),
    completion,
    status: attempts === 0 ? 'sin-iniciar' : completion >= 100 ? 'completado' : 'en-curso',
    subjects,
    nextSubject,
  };
}

export function masteryLabel(mastery: MasteryLevel): string {
  switch (mastery) {
    case 'reforzar':
      return 'Reforzar';
    case 'practica':
      return 'En práctica';
    case 'dominado':
      return 'Dominado';
    case 'inicial':
      return 'Inicial';
  }
}
