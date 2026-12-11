import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ExerciseResponse, ExerciseResponseRequest } from '../models/exercise-response';

@Injectable({ providedIn: 'root' })
export class ExerciseResponseService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/exercise-responses`;

  list(): Observable<ExerciseResponse[]> {
    return this.http.get<ExerciseResponse[]>(`${this.baseUrl}?_=${Date.now()}`);
  }

  getById(id: number): Observable<ExerciseResponse> {
    return this.http.get<ExerciseResponse>(`${this.baseUrl}/${id}`);
  }

  create(request: ExerciseResponseRequest): Observable<ExerciseResponse> {
    return this.http.post<ExerciseResponse>(this.baseUrl, request);
  }

  update(id: number, request: ExerciseResponseRequest): Observable<ExerciseResponse> {
    return this.http.put<ExerciseResponse>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
