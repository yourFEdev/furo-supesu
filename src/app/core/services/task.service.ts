import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  Task,
  TaskDetailResponse,
  TaskListResponse,
  TaskRequest,
  UpdateTaskRequest,
} from '../models/task.model';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/tasks`;

  getTasks(page = 1, limit = 100): Observable<TaskListResponse> {
    const params = new HttpParams().set('page', page).set('limit', limit);

    return this.http.get<TaskListResponse>(this.apiUrl, { params });
  }

  getTaskById(id: string): Observable<Task> {
    return this.http
      .get<TaskDetailResponse>(`${this.apiUrl}/${id}`)
      .pipe(map((response) => response.data));
  }

  createTask(payload: TaskRequest): Observable<Task> {
    return this.http
      .post<TaskDetailResponse>(this.apiUrl, payload)
      .pipe(map((response) => response.data));
  }

  // Body dikirim apa adanya: jangan tambahkan projectId di sini
  updateTask(id: string, payload: UpdateTaskRequest): Observable<Task> {
    return this.http
      .patch<TaskDetailResponse>(`${this.apiUrl}/${id}`, payload)
      .pipe(map((response) => response.data));
  }

  deleteTask(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
