import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { DashboardResponse, DashboardData } from '../models/dashboard.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/dashboard/summary`;

  getDashboard(): Observable<DashboardData> {
    return this.http.get<DashboardResponse>(this.apiUrl).pipe(
      map((response) => {
        if (!response.success) {
          throw new Error('Failed to load dashboard data');
        }

        return response.data;
      }),
    );
  }
}
