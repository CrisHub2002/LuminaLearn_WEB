import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { formatMinutes } from '../../../core/insights/exercise-metrics';
import { MasteryLevel } from '../../../core/insights/exercise-insights';
import { ExerciseResponseRequest } from '../../../core/models/exercise-response';
import {
  PracticeDifficulty,
  PracticeExercise,
} from '../../../core/practice/exercise-bank';
import {
  SESSION_LENGTH,
  SessionSequence,
  advanceSessionSequence,
  createSessionId,
  createSessionSequence,
} from '../../../core/practice/practice-session';
import { ExerciseResponseService } from '../../../core/services/exercise-response.service';
import { aliasWithoutEmailOrFullName } from '../../../core/validators/alias.validator';

type SessionPhase = 'setup' | 'active';

interface SessionFeedback {
  correct: boolean;
  correctAnswer: string;
  explanation: string;
  errorHint: string | null;
}

interface SessionAttempt {
  correct: boolean;
  timeSeconds: number;
}

interface SessionSummary {
  attempts: number;
  correct: number;
  successRate: number;
  totalSeconds: number;
}

@Component({
  selector: 'app-practice-session',
  imports: [ReactiveFormsModule],
  templateUrl: './practice-session.component.html',
  styleUrl: './practice-session.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PracticeSessionComponent implements OnInit, OnDestroy {
  private readonly service = inject(ExerciseResponseService);
  private readonly formBuilder = inject(FormBuilder);

  readonly recommendedTopic = input<string | null>(null);
  readonly masteryLevel = input<MasteryLevel | null>(null);
  readonly defaultAlias = input<string>('');
  readonly reviewTopics = input<string[]>([]);
  readonly saved = output<string>();
  readonly backToPlan = output<void>();

  readonly sessionLength = SESSION_LENGTH;
  readonly form = this.formBuilder.nonNullable.group({
    alias: ['', [Validators.required, Validators.maxLength(40), aliasWithoutEmailOrFullName()]],
    focusTopic: ['', [Validators.required, Validators.maxLength(80)]],
  });

  readonly phase = signal<SessionPhase>('setup');
  readonly sessionId = signal<string | null>(null);
  readonly step = signal(1);
  readonly exercise = signal<PracticeExercise | null>(null);
  readonly selectedOption = signal<number | null>(null);
  readonly feedback = signal<SessionFeedback | null>(null);
  readonly elapsedSeconds = signal(0);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly attempts = signal<SessionAttempt[]>([]);

  private readonly feedbackRegion = viewChild<ElementRef<HTMLElement>>('feedbackRegion');
  private readonly errorRegion = viewChild<ElementRef<HTMLElement>>('errorRegion');
  private readonly summaryRegion = viewChild<ElementRef<HTMLElement>>('summaryRegion');

  readonly reviewTopicList = computed(() => [
    ...new Set(this.reviewTopics().map((topic) => topic.trim()).filter((topic) => topic.length > 0)),
  ]);
  readonly progressPercent = computed(() =>
    Math.round((this.step() * 100) / this.sessionLength),
  );
  readonly summary = computed<SessionSummary | null>(() => {
    const attempts = this.attempts();
    if (attempts.length < this.sessionLength || this.step() !== this.sessionLength) {
      return null;
    }
    const correct = attempts.filter((attempt) => attempt.correct).length;
    return {
      attempts: attempts.length,
      correct,
      successRate: Math.round((correct * 100) / attempts.length),
      totalSeconds: attempts.reduce((sum, attempt) => sum + attempt.timeSeconds, 0),
    };
  });

  private sequence: SessionSequence | null = null;
  private timerId: ReturnType<typeof setInterval> | null = null;

  constructor() {
    effect(() => {
      const alias = this.defaultAlias();
      const control = this.form.controls.alias;
      if (this.phase() === 'setup' && alias && (!control.value || control.pristine)) {
        control.setValue(alias);
      }
    });

    effect(() => {
      const topic = this.recommendedTopic();
      const control = this.form.controls.focusTopic;
      if (this.phase() === 'setup' && topic && !control.value) {
        control.setValue(topic);
      }
    });
  }

  ngOnInit(): void {
    this.form.controls.alias.setValue(this.defaultAlias());
    this.form.controls.focusTopic.setValue(this.recommendedTopic() ?? '');
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  useTopic(topic: string): void {
    this.form.controls.focusTopic.setValue(topic);
  }

  start(topic?: string, activeAlias?: string): void {
    if (this.saving()) {
      return;
    }
    if (this.phase() === 'active' && this.summary() === null) {
      return;
    }
    if (activeAlias !== undefined) {
      this.form.controls.alias.setValue(activeAlias);
    }
    if (topic !== undefined) {
      this.form.controls.focusTopic.setValue(topic);
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const alias = this.form.controls.alias.value.trim();
    const focusTopic = this.form.controls.focusTopic.value.trim();
    if (!alias || !focusTopic) {
      this.form.markAllAsTouched();
      return;
    }

    this.form.controls.alias.setValue(alias);
    this.form.controls.focusTopic.setValue(focusTopic);
    this.sessionId.set(createSessionId());
    this.sequence = createSessionSequence({
      focusTopic,
      mastery: this.masteryLevel(),
      reviewTopics: this.reviewTopics(),
    });
    this.phase.set('active');
    this.attempts.set([]);
    this.step.set(1);
    this.error.set(null);
    this.useExercise(this.sequence.exercise);
  }

  selectOption(index: number): void {
    if (this.saving() || this.feedback() !== null) {
      return;
    }
    this.selectedOption.set(index);
  }

  submit(): void {
    if (this.saving() || this.feedback() !== null || this.summary() !== null) {
      return;
    }
    if (this.phase() !== 'active') {
      return;
    }

    const current = this.exercise();
    const selected = this.selectedOption();
    if (!current || selected === null) {
      return;
    }

    const alias = this.form.controls.alias.value.trim();
    if (!alias) {
      this.form.controls.alias.markAsTouched();
      return;
    }

    const correct = selected === current.correctOption;
    const timeSeconds = Math.max(1, this.elapsedSeconds());
    const request: ExerciseResponseRequest = {
      alias,
      topic: current.topic,
      statement: current.statement,
      answer: current.options[selected],
      timeSeconds,
      frequentError: correct ? null : current.errorHint,
      masteredTopics: null,
      learningStyle: null,
      correct,
      sessionId: this.sessionId(),
    };

    this.stopTimer();
    this.saving.set(true);
    this.error.set(null);
    this.service
      .create(request)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          const completesSession =
            this.step() === this.sessionLength &&
            this.attempts().length + 1 === this.sessionLength;
          this.attempts.update((attempts) => [...attempts, { correct, timeSeconds }]);
          this.feedback.set({
            correct,
            correctAnswer: current.options[current.correctOption],
            explanation: current.explanation,
            errorHint: correct ? null : current.errorHint,
          });
          this.saved.emit(alias);
          this.focusRegion(completesSession ? 'summary' : 'feedback');
        },
        error: (error: unknown) => {
          this.error.set(this.errorMessage(error));
          this.focusRegion('error');
        },
      });
  }

  next(): void {
    if (this.saving() || this.summary() !== null) {
      return;
    }

    const result = this.feedback();
    const sequence = this.sequence;
    if (!result || !sequence || sequence.step >= this.sessionLength) {
      return;
    }

    this.sequence = advanceSessionSequence(sequence, result.correct);
    this.step.set(this.sequence.step);
    this.useExercise(this.sequence.exercise);
  }

  restart(): void {
    this.stopTimer();
    this.phase.set('setup');
    this.sessionId.set(null);
    this.sequence = null;
    this.step.set(1);
    this.exercise.set(null);
    this.selectedOption.set(null);
    this.feedback.set(null);
    this.elapsedSeconds.set(0);
    this.error.set(null);
    this.attempts.set([]);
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

  formatDuration(totalSeconds: number): string {
    return formatMinutes(totalSeconds);
  }

  private useExercise(exercise: PracticeExercise): void {
    this.exercise.set(exercise);
    this.selectedOption.set(null);
    this.feedback.set(null);
    this.error.set(null);
    this.beginTimer();
  }

  private beginTimer(): void {
    this.stopTimer();
    this.elapsedSeconds.set(0);
    const startedAt = Date.now();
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

  /**
   * Mueve el foco a la región anunciada después del siguiente render.
   * Es un movimiento controlado: solo ocurre al mostrar feedback, error o resumen.
   */
  private focusRegion(region: 'feedback' | 'error' | 'summary'): void {
    setTimeout(() => {
      switch (region) {
        case 'feedback':
          this.feedbackRegion()?.nativeElement.focus();
          break;
        case 'error':
          this.errorRegion()?.nativeElement.focus();
          break;
        case 'summary':
          this.summaryRegion()?.nativeElement.focus();
          break;
      }
    });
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
