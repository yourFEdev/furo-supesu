import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  Project,
  ProjectDetailResponse,
  ProjectListResponse,
  ProjectRequest,
  UpdateProjectRequest,
} from '../models/project.model';

@Injectable({
  providedIn: 'root',
})
export class ProjectService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/projects`;

  getProjects(page = 1, limit = 20): Observable<ProjectListResponse> {
    const params = new HttpParams().set('page', page).set('limit', limit);

    return this.http.get<ProjectListResponse>(this.apiUrl, { params });
  }

  getProjectById(id: string): Observable<Project> {
    return this.http
      .get<ProjectDetailResponse>(`${this.apiUrl}/${id}`)
      .pipe(map((response) => response.data));
  }

  createProject(payload: ProjectRequest): Observable<Project> {
    return this.http
      .post<ProjectDetailResponse>(this.apiUrl, payload)
      .pipe(map((response) => response.data));
  }

  updateProject(id: string, payload: UpdateProjectRequest): Observable<Project> {
    return this.http
      .put<ProjectDetailResponse>(`${this.apiUrl}/${id}`, payload)
      .pipe(map((response) => response.data));
  }

  deleteProject(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  leaveProject(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/projects/${id}/members/me`);
  }
}
