import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { finalize } from 'rxjs';
import { ExerciseResponse, ExerciseResponseRequest } from '../../core/models/exercise-response';
import { ExerciseResponseService } from '../../core/services/exercise-response.service';

function aliasWithoutEmailOrFullName(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (typeof value !== 'string' || value.trim().length === 0) {
      return null;
    }
    return /[\s@]/.test(value) ? { aliasInvalido: true } : null;
  };
}

@Component({
  selector: 'app-home',
  imports: [ReactiveFormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit {
  private readonly service = inject(ExerciseResponseService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly formSection = viewChild<ElementRef<HTMLElement>>('formSection');
  private readonly dateFormatter = new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  private readonly emptyForm = {
    alias: '',
    topic: '',
    statement: '',
    answer: '',
    timeSeconds: 0,
    frequentError: '',
    masteredTopics: '',
    learningStyle: '',
    correct: false,
  };

  readonly skeletons = [1, 2, 3];
  readonly year = new Date().getFullYear();
  readonly responses = signal<ExerciseResponse[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly deletingId = signal<number | null>(null);
  readonly error = signal<string | null>(null);
  readonly notice = signal<string | null>(null);
  readonly editingId = signal<number | null>(null);

  readonly total = computed(() => this.responses().length);
  readonly correctTotal = computed(
    () => this.responses().filter((response) => response.correct).length,
  );
  readonly successRate = computed(() => {
    const total = this.total();
    return total === 0 ? 0 : Math.round((this.correctTotal() * 100) / total);
  });
  readonly averageTime = computed(() => {
    const responses = this.responses();
    if (responses.length === 0) {
      return 0;
    }
    const totalTime = responses.reduce((sum, response) => sum + response.timeSeconds, 0);
    return Math.round((totalTime / responses.length) * 10) / 10;
  });

  readonly form = this.formBuilder.nonNullable.group({
    alias: ['', [Validators.required, Validators.maxLength(40), aliasWithoutEmailOrFullName()]],
    topic: ['', [Validators.required, Validators.maxLength(80)]],
    statement: ['', [Validators.required]],
    answer: ['', [Validators.required]],
    timeSeconds: [this.emptyForm.timeSeconds, [Validators.required, Validators.min(0)]],
    frequentError: ['', [Validators.maxLength(160)]],
    masteredTopics: ['', [Validators.maxLength(240)]],
    learningStyle: ['', [Validators.maxLength(40)]],
    correct: [false],
  });

  ngOnInit(): void {
    this.loadResponses();
  }

  loadResponses(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service
      .list()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (responses) => this.responses.set(responses),
        error: (error: unknown) =>
          this.error.set(this.errorMessage(error, 'No pudimos cargar las respuestas.')),
      });
  }

  submit(): void {
    if (this.saving()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const id = this.editingId();
    const request = this.buildRequest();
    this.saving.set(true);
    this.error.set(null);
    this.notice.set(null);

    const operation =
      id === null ? this.service.create(request) : this.service.update(id, request);

    operation.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.notice.set(
          id === null
            ? 'Práctica registrada. Tus indicadores ya están actualizados.'
            : 'Respuesta actualizada correctamente.',
        );
        this.resetForm();
        this.loadResponses();
      },
      error: (error: unknown) =>
        this.error.set(this.errorMessage(error, 'No pudimos guardar la respuesta.')),
    });
  }

  edit(response: ExerciseResponse): void {
    this.editingId.set(response.id);
    this.form.reset({
      alias: response.alias,
      topic: response.topic,
      statement: response.statement,
      answer: response.answer,
      timeSeconds: response.timeSeconds,
      frequentError: response.frequentError ?? '',
      masteredTopics: response.masteredTopics ?? '',
      learningStyle: response.learningStyle ?? '',
      correct: response.correct,
    });
    this.error.set(null);
    this.notice.set(null);
    this.formSection()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  remove(response: ExerciseResponse): void {
    const confirmed = window.confirm(`¿Eliminar la respuesta de ${response.alias}?`);
    if (!confirmed || this.deletingId() !== null) {
      return;
    }

    this.deletingId.set(response.id);
    this.error.set(null);
    this.notice.set(null);
    this.service
      .delete(response.id)
      .pipe(finalize(() => this.deletingId.set(null)))
      .subscribe({
        next: () => {
          this.responses.update((responses) =>
            responses.filter((item) => item.id !== response.id),
          );
          if (this.editingId() === response.id) {
            this.resetForm();
          }
          this.notice.set('Respuesta eliminada. La lista y los indicadores se actualizaron.');
        },
        error: (error: unknown) =>
          this.error.set(this.errorMessage(error, 'No pudimos eliminar la respuesta.')),
      });
  }

  dismissError(): void {
    this.error.set(null);
  }

  dismissNotice(): void {
    this.notice.set(null);
  }

  isInvalid(control: AbstractControl): boolean {
    return control.invalid && control.touched;
  }

  formatDate(value: string): string {
    return this.dateFormatter.format(new Date(value));
  }

  private buildRequest(): ExerciseResponseRequest {
    const value = this.form.getRawValue();
    return {
      alias: value.alias.trim(),
      topic: value.topic.trim(),
      statement: value.statement.trim(),
      answer: value.answer.trim(),
      timeSeconds: value.timeSeconds,
      frequentError: value.frequentError.trim() || null,
      masteredTopics: value.masteredTopics.trim() || null,
      learningStyle: value.learningStyle.trim() || null,
      correct: value.correct,
    };
  }

  private resetForm(): void {
    this.editingId.set(null);
    this.form.reset(this.emptyForm);
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'No pudimos conectar con la API. Verifica que el backend esté en marcha.';
      }
      const body = error.error as { message?: unknown } | null;
      if (body && typeof body.message === 'string' && body.message.trim().length > 0) {
        return body.message;
      }
    }
    return `${fallback} Inténtalo de nuevo.`;
  }
}
