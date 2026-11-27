import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';

import { finalize } from 'rxjs';

import { DashboardService } from '../../core/services/dashboard.service';
import { DashboardData } from '../../core/models/dashboard.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './dashboard.html',
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);

  dashboard = signal<DashboardData | null>(null);
  isLoading = signal(true);
  errorMessage = signal('');

  completionRate = computed(() => {
    const data = this.dashboard();

    if (!data || data.totalTasks === 0) {
      return 0;
    }

    return Math.round((data.completedTasks / data.totalTasks) * 100);
  });

  pendingTasks = computed(() => {
    const data = this.dashboard();

    if (!data) return 0;

    return Math.max(data.totalTasks - data.completedTasks, 0);
  });

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.dashboardService
      .getDashboard()
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          this.dashboard.set(response);
        },
        error: (error) => {
          console.error('Dashboard error:', error);

          this.errorMessage.set(
            error?.error?.error?.message ||
              error?.error?.message ||
              'Unable to load dashboard. Please try again.',
          );
        },
      });
  }
}
