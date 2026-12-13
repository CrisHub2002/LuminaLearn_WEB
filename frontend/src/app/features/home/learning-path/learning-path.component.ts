import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  COURSE_CATALOG,
  Course,
  CourseProgress,
  buildCourseProgress,
  findCourse,
  masteryLabel,
} from '../../../core/catalog/course-catalog';
import { ExerciseResponse } from '../../../core/models/exercise-response';

interface CourseCard {
  readonly course: Course;
  readonly progress: CourseProgress;
}

@Component({
  selector: 'app-learning-path',
  templateUrl: './learning-path.component.html',
  styleUrl: './learning-path.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LearningPathComponent {
  readonly responses = input.required<readonly ExerciseResponse[]>();
  readonly activeCourseId = input<string | null>(null);
  readonly practiceAlias = input('');

  readonly courseAssigned = output<Course>();
  readonly practiceRequested = output<string>();

  readonly cards = computed<readonly CourseCard[]>(() =>
    COURSE_CATALOG.map((course) => ({
      course,
      progress: buildCourseProgress(course, this.responses()),
    })),
  );
  readonly activeCourse = computed(() => findCourse(this.activeCourseId()));
  readonly activeProgress = computed(() => {
    const course = this.activeCourse();
    return course ? buildCourseProgress(course, this.responses()) : null;
  });

  readonly masteryLabel = masteryLabel;

  assignCourse(course: Course): void {
    this.courseAssigned.emit(course);
  }

  practice(topic: string): void {
    this.practiceRequested.emit(topic);
  }

  statusLabel(status: CourseProgress['status']): string {
    switch (status) {
      case 'sin-iniciar':
        return 'Por comenzar';
      case 'en-curso':
        return 'En curso';
      case 'completado':
        return 'Ruta completada';
    }
  }

  courseSubjectCount(progress: CourseProgress): string {
    const count = progress.subjects.length;
    return `${count} ${count === 1 ? 'asignatura' : 'asignaturas'}`;
  }
}
