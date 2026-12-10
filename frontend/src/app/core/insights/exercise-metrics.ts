import { ExerciseResponse } from '../models/exercise-response';

export const WEEKLY_GOAL = 3;

export interface DailyActivity {
  dateKey: string;
  label: string;
  dayNumber: string;
  attempts: number;
  correct: number;
  incorrect: number;
  totalSeconds: number;
  isToday: boolean;
}

export interface WeeklySnapshot {
  days: DailyActivity[];
  attempts: number;
  correct: number;
  accuracy: number;
  totalSeconds: number;
  activeDays: number;
  goal: number;
  goalProgress: number;
  goalRemaining: number;
  streak: number;
  previousAttempts: number;
  previousAccuracy: number;
  attemptsDelta: number;
  accuracyDelta: number | null;
}

const weekdayFormatter = new Intl.DateTimeFormat('es-MX', { weekday: 'short' });

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseResponseDate(value: string): Date | null {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function buildDay(date: Date, todayKey: string, responses: ExerciseResponse[]): DailyActivity {
  const key = localDateKey(date);
  const dayResponses = responses.filter((response) => {
    const responseDate = parseResponseDate(response.createdAt);
    return responseDate !== null && localDateKey(responseDate) === key;
  });
  const correct = dayResponses.filter((response) => response.correct).length;

  return {
    dateKey: key,
    label: weekdayFormatter.format(date).replace('.', ''),
    dayNumber: String(date.getDate()).padStart(2, '0'),
    attempts: dayResponses.length,
    correct,
    incorrect: dayResponses.length - correct,
    totalSeconds: dayResponses.reduce((sum, response) => sum + response.timeSeconds, 0),
    isToday: key === todayKey,
  };
}

function calculateStreak(responses: ExerciseResponse[], today: Date): number {
  const activity = new Set<string>();

  for (const response of responses) {
    const date = parseResponseDate(response.createdAt);
    if (date) {
      activity.add(localDateKey(date));
    }
  }

  let cursor = today;
  if (!activity.has(localDateKey(cursor))) {
    cursor = addDays(cursor, -1);
  }

  let streak = 0;
  while (activity.has(localDateKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

function accuracyFor(responses: ExerciseResponse[]): number {
  if (responses.length === 0) {
    return 0;
  }
  return Math.round((responses.filter((response) => response.correct).length * 100) / responses.length);
}

export function buildWeeklySnapshot(
  responses: ExerciseResponse[],
  now = new Date(),
  goal = WEEKLY_GOAL,
): WeeklySnapshot {
  const today = startOfLocalDay(now);
  const todayKey = localDateKey(today);
  const days: DailyActivity[] = [];

  for (let offset = -6; offset <= 0; offset += 1) {
    days.push(buildDay(addDays(today, offset), todayKey, responses));
  }

  const weekStart = addDays(today, -6);
  const previousStart = addDays(today, -13);
  const currentWeek = responses.filter((response) => {
    const date = parseResponseDate(response.createdAt);
    return date !== null && date >= weekStart;
  });
  const previousWeek = responses.filter((response) => {
    const date = parseResponseDate(response.createdAt);
    return date !== null && date >= previousStart && date < weekStart;
  });

  const attempts = days.reduce((sum, day) => sum + day.attempts, 0);
  const correct = days.reduce((sum, day) => sum + day.correct, 0);
  const totalSeconds = days.reduce((sum, day) => sum + day.totalSeconds, 0);
  const accuracy = accuracyFor(currentWeek);
  const previousAttempts = previousWeek.length;
  const previousAccuracy = accuracyFor(previousWeek);
  const safeGoal = Math.max(1, goal);

  return {
    days,
    attempts,
    correct,
    accuracy,
    totalSeconds,
    activeDays: days.filter((day) => day.attempts > 0).length,
    goal: safeGoal,
    goalProgress: Math.min(100, Math.round((attempts * 100) / safeGoal)),
    goalRemaining: Math.max(0, safeGoal - attempts),
    streak: calculateStreak(responses, today),
    previousAttempts,
    previousAccuracy,
    attemptsDelta: attempts - previousAttempts,
    accuracyDelta: previousAttempts === 0 ? null : accuracy - previousAccuracy,
  };
}

const CSV_HEADERS = [
  'id',
  'alias',
  'tema',
  'enunciado',
  'respuesta',
  'segundos',
  'correcta',
  'error_frecuente',
  'temas_dominados',
  'estilo_aprendizaje',
  'fecha',
];

function csvCell(value: string | number | boolean | null): string {
  const text = value === null ? '' : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export function buildResponsesCsv(responses: ExerciseResponse[]): string {
  const rows = responses.map((response) =>
    [
      response.id,
      response.alias,
      response.topic,
      response.statement,
      response.answer,
      response.timeSeconds,
      response.correct ? 'sí' : 'no',
      response.frequentError,
      response.masteredTopics,
      response.learningStyle,
      response.createdAt,
    ]
      .map(csvCell)
      .join(','),
  );

  return [CSV_HEADERS.join(','), ...rows].join('\r\n');
}

export function formatMinutes(totalSeconds: number): string {
  if (totalSeconds < 60) {
    return `${totalSeconds} s`;
  }
  const minutes = Math.round((totalSeconds / 60) * 10) / 10;
  return `${minutes} min`;
}
