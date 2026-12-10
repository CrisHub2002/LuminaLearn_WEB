import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { MasteryLevel } from '../../../core/insights/exercise-insights';
import { ExerciseResponseRequest } from '../../../core/models/exercise-response';
import {
  EXERCISE_BANK,
  PracticeDifficulty,
  PracticeExercise,
  pickExercise,
} from '../../../core/practice/exercise-bank';
import { ExerciseResponseService } from '../../../core/services/exercise-response.service';
import { aliasWithoutEmailOrFullName } from '../../../core/validators/alias.validator';

interface PracticeFeedback {
  correct: boolean;
  correctAnswer: string;
  explanation: string;
}

@Component({
  selector: 'app-practice-coach',
  imports: [ReactiveFormsModule],
  templateUrl: './practice-coach.component.html',
  styleUrl: './practice-coach.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PracticeCoachComponent implements OnInit, OnDestroy {
  private readonly service = inject(ExerciseResponseService);
  private readonly formBuilder = inject(FormBuilder);

  readonly recommendedTopic = input<string | null>(null);
  readonly masteryLevel = input<MasteryLevel | null>(null);
  readonly defaultAlias = input<string>('');
  readonly saved = output<string>();

  readonly exercise = signal<PracticeExercise | null>(null);
  readonly feedback = signal<PracticeFeedback | null>(null);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly elapsedSeconds = signal(0);

  readonly form = this.formBuilder.group({
    alias: ['', [Validators.required, Validators.maxLength(40), aliasWithoutEmailOrFullName()]],
    option: [null as number | null, [Validators.required]],
  });

  private startedAt: number | null = null;
  private exerciseOffset = 0;
  private timerId: ReturnType<typeof setInterval> | null = null;

  constructor() {
    effect(() => {
      const alias = this.defaultAlias();
      const control = this.form.controls.alias;
      if (alias && !control.value) {
        control.setValue(alias);
      }
    });
  }

  ngOnInit(): void {
    this.form.controls.alias.setValue(this.defaultAlias());
    this.loadExercise();
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  startTimerIfNeeded(): void {
    if (this.startedAt !== null) {
      return;
    }
    this.startedAt = Date.now();
    this.startTimer();
  }

  submit(): void {
    if (this.saving()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const current = this.exercise();
    const selected = this.form.controls.option.value;
    if (!current || selected === null) {
      return;
    }

    const alias = (this.form.controls.alias.value ?? '').trim();
    const correct = selected === current.correctOption;
    const request: ExerciseResponseRequest = {
      alias,
      topic: current.topic,
      statement: current.statement,
      answer: current.options[selected],
      timeSeconds:
        this.startedAt === null ? 1 : Math.max(1, this.elapsedSeconds()),
      frequentError: correct ? null : current.errorHint,
      masteredTopics: null,
      learningStyle: null,
      correct,
    };

    this.stopTimer();
    this.saving.set(true);
    this.error.set(null);
    this.service
      .create(request)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.feedback.set({
            correct,
            correctAnswer: current.options[current.correctOption],
            explanation: current.explanation,
          });
          this.saved.emit(alias);
        },
        error: (error: unknown) => this.error.set(this.errorMessage(error)),
      });
  }

  nextExercise(): void {
    this.selectDifferentExercise();
  }

  changeExercise(): void {
    this.selectDifferentExercise();
  }

  startExercise(exercise: PracticeExercise): void {
    if (this.saving()) {
      return;
    }
    this.useExercise(exercise);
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

  private selectDifferentExercise(): void {
    if (this.saving()) {
      return;
    }

    const current = this.exercise();
    const start = this.exerciseOffset + 1;
    for (let step = 0; step < EXERCISE_BANK.length; step += 1) {
      const candidate = pickExercise(
        this.recommendedTopic(),
        this.masteryLevel(),
        start + step,
      );
      if (!current || candidate.id !== current.id) {
        this.loadExercise(start + step);
        return;
      }
    }

    this.loadExercise(start);
  }

  private loadExercise(offset = 0): void {
    const next = pickExercise(this.recommendedTopic(), this.masteryLevel(), offset);
    this.exerciseOffset = offset;
    this.useExercise(next);
  }

  private useExercise(next: PracticeExercise): void {
    this.exercise.set(next);
    this.feedback.set(null);
    this.error.set(null);
    this.form.controls.option.reset(null);
    this.startedAt = null;
    this.elapsedSeconds.set(0);
    this.stopTimer();
  }

  private startTimer(): void {
    this.stopTimer();
    if (this.startedAt === null) {
      return;
    }
    const startedAt = this.startedAt;
    this.timerId = setInterval(() => {
      this.elapsedSeconds.set(Math.max(0, Math.floor((Date.now() - startedAt) / 1000)));
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private errorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'No pudimos conectar con la API. Verifica que el backend esté en marcha.';
      }
      const body = error.error as { message?: unknown } | null;
      if (body && typeof body.message === 'string' && body.message.trim().length > 0) {
        return body.message;
      }
    }
    return 'No pudimos guardar el intento. Inténtalo de nuevo.';
  }
}
