import { MasteryLevel, normalizeTopic } from '../insights/exercise-insights';

export type PracticeDifficulty = 'facil' | 'media' | 'dificil';

export interface PracticeExercise {
  id: string;
  topic: string;
  difficulty: PracticeDifficulty;
  statement: string;
  options: string[];
  correctOption: number;
  explanation: string;
  errorHint: string;
}

export const EXERCISE_BANK: PracticeExercise[] = [
  {
    id: 'algebra-1',
    topic: 'Álgebra',
    difficulty: 'facil',
    statement: '2x + 3 = 11',
    options: ['x = 3', 'x = 4', 'x = 5', 'x = 7'],
    correctOption: 1,
    explanation: '2x = 11 - 3 = 8, entonces x = 4.',
    errorHint: 'Olvidé restar el término independiente antes de dividir.',
  },
  {
    id: 'algebra-2',
    topic: 'Álgebra',
    difficulty: 'media',
    statement: '3x - 5 = 7',
    options: ['x = 2', 'x = 3', 'x = 4', 'x = 6'],
    correctOption: 2,
    explanation: '3x = 7 + 5 = 12, entonces x = 4.',
    errorHint: 'Olvidé invertir el signo al pasar el término al otro lado.',
  },
  {
    id: 'algebra-3',
    topic: 'Álgebra',
    difficulty: 'dificil',
    statement: '5(x - 2) = 15',
    options: ['x = 3', 'x = 4', 'x = 5', 'x = 7'],
    correctOption: 2,
    explanation: 'x - 2 = 3, entonces x = 5. También puedes distribuir: 5x - 10 = 15.',
    errorHint: 'Olvidé dividir entre 5 antes de despejar la x.',
  },
  {
    id: 'fracciones-1',
    topic: 'Fracciones',
    difficulty: 'facil',
    statement: '1/2 + 1/4 = ?',
    options: ['1/6', '2/6', '3/4', '2/4'],
    correctOption: 2,
    explanation: '1/2 = 2/4; entonces 2/4 + 1/4 = 3/4.',
    errorHint: 'Sumé los denominadores en lugar de buscar un denominador común.',
  },
  {
    id: 'fracciones-2',
    topic: 'Fracciones',
    difficulty: 'media',
    statement: '3/4 - 1/2 = ?',
    options: ['1/4', '1/2', '2/2', '2/4'],
    correctOption: 0,
    explanation: '1/2 = 2/4; entonces 3/4 - 2/4 = 1/4.',
    errorHint: 'Resté los denominadores directamente.',
  },
  {
    id: 'fracciones-3',
    topic: 'Fracciones',
    difficulty: 'dificil',
    statement: '1/2 ÷ 1/4 = ?',
    options: ['1/8', '1/2', '2', '4'],
    correctOption: 2,
    explanation: 'Dividir entre una fracción es multiplicar por su inversa: 1/2 × 4/1 = 2.',
    errorHint: 'Dividí los numeradores y denominadores en lugar de multiplicar por la inversa.',
  },
  {
    id: 'geometria-1',
    topic: 'Geometría',
    difficulty: 'facil',
    statement: 'Área de un rectángulo de 4 cm por 3 cm',
    options: ['7 cm²', '12 cm²', '14 cm²', '24 cm²'],
    correctOption: 1,
    explanation: 'Área del rectángulo = base × altura = 4 × 3 = 12 cm².',
    errorHint: 'Sumé los lados en lugar de multiplicar base por altura.',
  },
  {
    id: 'geometria-2',
    topic: 'Geometría',
    difficulty: 'media',
    statement: 'Perímetro de un rectángulo de 5 cm por 2 cm',
    options: ['7 cm', '10 cm', '14 cm', '20 cm'],
    correctOption: 2,
    explanation: 'Perímetro = 2 × (5 + 2) = 14 cm.',
    errorHint: 'Confundí el área con el perímetro.',
  },
  {
    id: 'geometria-3',
    topic: 'Geometría',
    difficulty: 'dificil',
    statement: 'Área de un triángulo con base 6 cm y altura 4 cm',
    options: ['10 cm²', '12 cm²', '24 cm²', '48 cm²'],
    correctOption: 1,
    explanation: 'Área del triángulo = (base × altura) / 2 = (6 × 4) / 2 = 12 cm².',
    errorHint: 'Olvidé dividir entre 2 al calcular el área del triángulo.',
  },
  {
    id: 'aritmetica-1',
    topic: 'Aritmética',
    difficulty: 'facil',
    statement: '7 × 8 = ?',
    options: ['48', '54', '56', '64'],
    correctOption: 2,
    explanation: '7 × 8 = 56.',
    errorHint: 'Confundí la tabla del 7 con la del 8.',
  },
  {
    id: 'aritmetica-2',
    topic: 'Aritmética',
    difficulty: 'media',
    statement: '45 ÷ 9 = ?',
    options: ['4', '5', '6', '9'],
    correctOption: 1,
    explanation: '45 ÷ 9 = 5 porque 9 × 5 = 45.',
    errorHint: 'Confundí el dividendo con el divisor.',
  },
  {
    id: 'aritmetica-3',
    topic: 'Aritmética',
    difficulty: 'dificil',
    statement: '15% de 200 = ?',
    options: ['15', '20', '30', '45'],
    correctOption: 2,
    explanation: '15% = 0.15; 0.15 × 200 = 30.',
    errorHint: 'Calculé el 10% y olvidé sumar el 5% restante.',
  },
];

export function difficultyForMastery(mastery: MasteryLevel | null): PracticeDifficulty {
  switch (mastery) {
    case 'reforzar':
    case 'inicial':
      return 'facil';
    case 'practica':
      return 'media';
    case 'dominado':
      return 'dificil';
    default:
      return 'facil';
  }
}

export function pickExercise(
  topic: string | null,
  mastery: MasteryLevel | null,
  offset = 0,
): PracticeExercise {
  const topicKey = normalizeTopic(topic ?? '');
  const byTopic = EXERCISE_BANK.filter((exercise) => normalizeTopic(exercise.topic) === topicKey);
  const exact = byTopic.filter((exercise) => exercise.difficulty === difficultyForMastery(mastery));
  const initialPool = exact.length > 0 ? exact : byTopic.length > 0 ? byTopic : EXERCISE_BANK;

  if (offset === 0) {
    return initialPool[0] ?? EXERCISE_BANK[0];
  }

  const changePool = byTopic.length > 1 ? byTopic : initialPool;
  return changePool[Math.abs(offset) % changePool.length] ?? EXERCISE_BANK[0];
}
