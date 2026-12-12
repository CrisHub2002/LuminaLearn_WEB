export interface ExerciseResponse {
  id: number;
  alias: string;
  topic: string;
  statement: string;
  answer: string;
  timeSeconds: number;
  frequentError: string | null;
  masteredTopics: string | null;
  learningStyle: string | null;
  correct: boolean;
  sessionId: string | null;
  createdAt: string;
}

export interface ExerciseResponseRequest {
  alias: string;
  topic: string;
  statement: string;
  answer: string;
  timeSeconds: number;
  frequentError: string | null;
  masteredTopics: string | null;
  learningStyle: string | null;
  correct: boolean;
  sessionId?: string | null;
}
