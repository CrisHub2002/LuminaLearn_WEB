import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import {
  Course,
  masteryLabel,
} from '../../../core/catalog/course-catalog';
import {
  LearningAnalysis,
  buildLearningAnalysis,
} from '../../../core/insights/learning-analysis';
import { normalizeTopic } from '../../../core/insights/exercise-insights';
import { ExerciseResponse } from '../../../core/models/exercise-response';
import {
  PracticeDifficulty,
  PracticeExercise,
} from '../../../core/practice/exercise-bank';

type ScanState = 'idle' | 'scanning' | 'done';
type StepState = 'pending' | 'active' | 'done';

interface ScanStep {
  readonly label: string;
  readonly detail: string;
}

@Component({
  selector: 'app-learning-analyzer',
  templateUrl: './learning-analyzer.component.html',
  styleUrl: './learning-analyzer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LearningAnalyzerComponent implements OnDestroy {
  readonly responses = input.required<readonly ExerciseResponse[]>();
  readonly activeCourse = input<Course | null>(null);
  readonly alias = input('');

  readonly startSession = output<string>();
  readonly assignCourse = output<Course>();
  readonly registerPractice = output<void>();

  readonly scanState = signal<ScanState>('idle');
  readonly activeStep = signal(0);

  readonly analysis = computed(() =>
    buildLearningAnalysis(this.responses(), this.activeCourse()),
  );
  readonly canAnalyze = computed(() => this.analysis() !== null);
  readonly topicCount = computed(
    () =>
      new Set(
        this.responses()
          .map((response) => normalizeTopic(response.topic))
          .filter((topic) => topic.length > 0),
      ).size,
  );
  readonly steps = computed<readonly ScanStep[]>(() => {
    const analysis = this.analysis();
    const topics = new Set(
      this.responses()
        .map((response) => normalizeTopic(response.topic))
        .filter((topic) => topic.length > 0),
    );
    return [
      {
        label: 'Leyendo tus intentos',
        detail: `${this.responses().length} registros disponibles`,
      },
      {
        label: 'Agrupando por tema',
        detail: `${topics.size} temas en revisión`,
      },
      {
        label: 'Comparando tendencias',
        detail: analysis ? 'Precisión, intentos y errores en revisión' : 'Sin señales suficientes',
      },
      {
        label: 'Seleccionando ejercicios',
        detail: `${analysis?.exercises.length ?? 0} retos listos para practicar`,
      },
    ];
  });
  readonly visibleAnalysis = computed<LearningAnalysis | null>(() =>
    this.scanState() === 'done' ? this.analysis() : null,
  );
  readonly progress = computed(() => {
    if (this.scanState() === 'done') {
      return 100;
    }
    return Math.round(((this.activeStep() + 1) / this.steps().length) * 100);
  });

  private timers: ReturnType<typeof setTimeout>[] = [];

  readonly masteryLabel = masteryLabel;

  runAnalysis(): void {
    if (!this.canAnalyze() || this.scanState() === 'scanning') {
      return;
    }

    this.clearTimers();
    this.scanState.set('scanning');
    this.activeStep.set(0);
    const stepDuration = 650;

    for (let index = 1; index < this.steps().length; index += 1) {
      this.timers.push(
        setTimeout(() => {
          this.activeStep.set(index);
        }, stepDuration * index),
      );
    }

    this.timers.push(
      setTimeout(() => {
        this.scanState.set('done');
        this.activeStep.set(this.steps().length);
      }, stepDuration * this.steps().length),
    );
  }

  reset(): void {
    this.clearTimers();
    this.scanState.set('idle');
    this.activeStep.set(0);
  }

  stepState(index: number): StepState {
    if (this.scanState() === 'done' || index < this.activeStep()) {
      return 'done';
    }
    if (this.scanState() === 'scanning' && index === this.activeStep()) {
      return 'active';
    }
    return 'pending';
  }

  requestSession(): void {
    const topic = this.visibleAnalysis()?.focus.topic;
    if (topic) {
      this.startSession.emit(topic);
    }
  }

  requestCourseAssignment(): void {
    const course = this.visibleAnalysis()?.course;
    if (course) {
      this.assignCourse.emit(course);
    }
  }

  isSuggestedCourseActive(course: Course): boolean {
    return this.activeCourse()?.id === course.id;
  }

  difficultyLabel(difficulty: PracticeDifficulty): string {
    switch (difficulty) {
      case 'facil':
        return 'Fácil';
      case 'media':
        return 'Media';
      case 'dificil':
        return 'Difícil';
    }
  }

  optionLabel(exercise: PracticeExercise, index: number): string {
    return `${String.fromCharCode(65 + index)}. ${exercise.options[index]}`;
  }

  trackExercise(_: number, exercise: PracticeExercise): string {
    return exercise.id;
  }

  ngOnDestroy(): void {
    this.clearTimers();
  }

  private clearTimers(): void {
    for (const timer of this.timers) {
      clearTimeout(timer);
    }
    this.timers = [];
  }
}
