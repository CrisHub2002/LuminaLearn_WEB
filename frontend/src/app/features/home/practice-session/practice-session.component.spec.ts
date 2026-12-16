import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { SESSION_LENGTH } from '../../../core/practice/practice-session';
import { PracticeSessionComponent } from './practice-session.component';

const API_URL = 'http://localhost:8080/api/exercise-responses';
const UUID_V4_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe('PracticeSessionComponent', () => {
  let fixture: ComponentFixture<PracticeSessionComponent>;
  let component: PracticeSessionComponent;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PracticeSessionComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PracticeSessionComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('recommendedTopic', 'Álgebra');
    fixture.componentRef.setInput('masteryLevel', 'reforzar');
    fixture.componentRef.setInput('defaultAlias', 'luna');
    fixture.componentRef.setInput('reviewTopics', ['Álgebra', 'Fracciones']);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    http.verify();
  });

  function startSession(): void {
    component.start();
    fixture.detectChanges();
  }

  function currentExercise() {
    const exercise = component.exercise();
    expect(exercise).not.toBeNull();
    if (!exercise) {
      throw new Error('La sesión no tiene un ejercicio activo.');
    }
    return exercise;
  }

  function wrongOption(): number {
    const exercise = currentExercise();
    return (exercise.correctOption + 1) % exercise.options.length;
  }

  it('inicia la sesión con alias y tema foco y guarda el primer intento con sessionId', () => {
    expect(component.form.controls.alias.value).toBe('luna');
    expect(component.form.controls.focusTopic.value).toBe('Álgebra');

    startSession();

    const exercise = currentExercise();
    const sessionId = component.sessionId();
    expect(exercise.topic).toBe('Álgebra');
    expect(component.step()).toBe(1);
    expect(component.phase()).toBe('active');
    expect(sessionId).toMatch(UUID_V4_PATTERN);

    let savedAlias = '';
    component.saved.subscribe((alias) => (savedAlias = alias));
    component.selectOption(exercise.correctOption);
    component.submit();

    const post = http.expectOne({ method: 'POST', url: API_URL });
    expect(post.request.body).toEqual(
      jasmine.objectContaining({
        alias: 'luna',
        topic: 'Álgebra',
        answer: exercise.options[exercise.correctOption],
        correct: true,
        frequentError: null,
        sessionId,
      }),
    );
    expect(post.request.body.timeSeconds).toBeGreaterThanOrEqual(1);
    post.flush({});
    fixture.detectChanges();

    expect(component.attempts().length).toBe(1);
    expect(component.feedback()?.correct).toBeTrue();
    expect(savedAlias).toBe('luna');
    const feedback = fixture.nativeElement.querySelector('[data-testid="session-feedback"]');
    expect(feedback.textContent).toContain('¡Correcto!');
  });

  it('guarda la pista del error cuando la respuesta es incorrecta', () => {
    startSession();
    const exercise = currentExercise();
    component.selectOption(wrongOption());
    component.submit();

    const post = http.expectOne({ method: 'POST', url: API_URL });
    expect(post.request.body.correct).toBeFalse();
    expect(post.request.body.frequentError).toBe(exercise.errorHint);
    post.flush({});
    fixture.detectChanges();

    expect(component.feedback()?.correct).toBeFalse();
    expect(component.feedback()?.correctAnswer).toBe(exercise.options[exercise.correctOption]);
  });

  it('conserva ejercicio y opción al fallar y reintenta sin duplicar', () => {
    startSession();
    const exercise = currentExercise();
    const selected = wrongOption();
    component.selectOption(selected);
    component.submit();

    const first = http.expectOne({ method: 'POST', url: API_URL });
    const sessionId = first.request.body.sessionId;
    first.flush(
      { message: 'La API no está disponible.' },
      { status: 503, statusText: 'Service Unavailable' },
    );
    fixture.detectChanges();

    expect(component.error()).toContain('La API no está disponible.');
    expect(component.exercise()?.id).toBe(exercise.id);
    expect(component.selectedOption()).toBe(selected);
    expect(component.feedback()).toBeNull();
    http.expectNone({ method: 'POST', url: API_URL });

    component.submit();
    const retry = http.expectOne({ method: 'POST', url: API_URL });
    expect(retry.request.body.sessionId).toBe(sessionId);
    retry.flush({});
    fixture.detectChanges();

    expect(component.attempts().length).toBe(1);
    expect(component.feedback()).not.toBeNull();
  });

  it('expone los campos obligatorios y el grupo de opciones para tecnologías de asistencia', () => {
    const alias = fixture.nativeElement.querySelector('#sessionAlias') as HTMLInputElement;
    const topic = fixture.nativeElement.querySelector('#sessionTopic') as HTMLInputElement;

    expect(alias.required).toBeTrue();
    expect(alias.getAttribute('aria-required')).toBe('true');
    expect(topic.required).toBeTrue();
    expect(topic.getAttribute('aria-required')).toBe('true');

    startSession();

    const options = fixture.nativeElement.querySelector(
      'fieldset.session-options',
    ) as HTMLFieldSetElement;
    expect(options.getAttribute('role')).toBe('radiogroup');
    expect(options.getAttribute('aria-required')).toBe('true');
  });

  it('mueve el foco al feedback después de guardar', fakeAsync(() => {
    startSession();
    component.selectOption(currentExercise().correctOption);
    component.submit();

    http.expectOne({ method: 'POST', url: API_URL }).flush({});
    fixture.detectChanges();
    tick();

    const feedback = fixture.nativeElement.querySelector(
      '[data-testid="session-feedback"]',
    ) as HTMLElement;
    expect(feedback.getAttribute('tabindex')).toBe('-1');
    expect(document.activeElement).toBe(feedback);

    component.restart();
    fixture.detectChanges();
  }));

  it('mueve el foco al error cuando falla el guardado', fakeAsync(() => {
    startSession();
    component.selectOption(wrongOption());
    component.submit();

    http
      .expectOne({ method: 'POST', url: API_URL })
      .flush(
        { message: 'La API no está disponible.' },
        { status: 503, statusText: 'Service Unavailable' },
      );
    fixture.detectChanges();
    tick();

    const alert = fixture.nativeElement.querySelector('.session-alert') as HTMLElement;
    expect(alert.getAttribute('role')).toBe('alert');
    expect(alert.getAttribute('tabindex')).toBe('-1');
    expect(document.activeElement).toBe(alert);

    component.restart();
    fixture.detectChanges();
  }));

  it('mueve el foco al resumen al completar la sesión', fakeAsync(() => {
    startSession();

    for (let attempt = 1; attempt <= SESSION_LENGTH; attempt += 1) {
      const exercise = currentExercise();
      component.selectOption(exercise.correctOption);
      component.submit();

      http.expectOne({ method: 'POST', url: API_URL }).flush({});
      fixture.detectChanges();
      tick();

      if (attempt < SESSION_LENGTH) {
        component.next();
        fixture.detectChanges();
      }
    }

    const summary = fixture.nativeElement.querySelector(
      '[data-testid="session-summary"]',
    ) as HTMLElement;
    expect(summary.getAttribute('tabindex')).toBe('-1');
    expect(document.activeElement).toBe(summary);

    component.restart();
    fixture.detectChanges();
  }));

  it('bloquea el doble envío mientras hay una petición en curso', () => {
    startSession();
    component.selectOption(currentExercise().correctOption);
    component.submit();
    component.submit();

    const post = http.expectOne({ method: 'POST', url: API_URL });
    http.expectNone({ method: 'POST', url: API_URL });
    post.flush({});
    fixture.detectChanges();

    expect(component.attempts().length).toBe(1);
  });

  it('completa cinco intentos, muestra el resumen y permite reiniciar', () => {
    startSession();
    const sessionId = component.sessionId();
    const stepIds = [currentExercise().id];

    for (let attempt = 1; attempt <= SESSION_LENGTH; attempt += 1) {
      const exercise = currentExercise();
      component.selectOption(exercise.correctOption);
      component.submit();

      const post = http.expectOne({ method: 'POST', url: API_URL });
      expect(post.request.body.sessionId).toBe(sessionId);
      post.flush({});
      fixture.detectChanges();

      expect(component.step()).toBe(attempt);

      if (attempt < SESSION_LENGTH) {
        component.next();
        fixture.detectChanges();
        stepIds.push(currentExercise().id);
      }
    }

    expect(new Set(stepIds).size).toBe(SESSION_LENGTH);
    expect(component.summary()).toEqual(
      jasmine.objectContaining({ attempts: 5, correct: 5, successRate: 100 }),
    );

    const summary = fixture.nativeElement.querySelector('[data-testid="session-summary"]');
    expect(summary.textContent).toContain('5 de 5 aciertos');
    expect(summary.textContent).toContain('100%');

    let backToPlan = false;
    component.backToPlan.subscribe(() => (backToPlan = true));
    const back = summary.querySelector('.button-ghost') as HTMLButtonElement;
    expect(back.textContent).toContain('Volver al plan');
    back.click();
    expect(backToPlan).toBeTrue();

    component.restart();
    fixture.detectChanges();

    expect(component.phase()).toBe('setup');
    expect(component.summary()).toBeNull();
    expect(component.attempts().length).toBe(0);
    expect(fixture.nativeElement.querySelector('#sessionAlias')).not.toBeNull();
  });

  it('no inicia la sesión con un alias inválido', () => {
    component.form.controls.alias.setValue('luna@example.com');
    component.start();
    fixture.detectChanges();

    expect(component.phase()).toBe('setup');
    expect(component.form.controls.alias.touched).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain(
      'El alias no puede ser un correo ni un nombre completo.',
    );
    http.expectNone({ method: 'POST', url: API_URL });
  });

  it('permite iniciar con el tema recibido en start(topic)', () => {
    component.start('Fracciones');
    fixture.detectChanges();

    expect(component.form.controls.focusTopic.value).toBe('Fracciones');
    expect(currentExercise().topic).toBe('Fracciones');
  });
});
