import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize, timeout } from 'rxjs';

import { ProjectService } from '../../../core/services/project.service';
import { TaskService } from '../../../core/services/task.service';
import { Project } from '../../../core/models/project.model';
import { Task } from '../../../core/models/task.model';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [DatePipe, TitleCasePipe, RouterLink],
  templateUrl: './project-list.html',
})
export class ProjectListComponent implements OnInit {
  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);

  projects = signal<Project[]>([]);
  tasks = signal<Task[]>([]);

  isLoading = signal(true);
  isLoadingTasks = signal(true);
  errorMessage = signal('');
  taskProgressError = signal(false);

  searchQuery = signal('');
  selectedStatus = signal('all');

  currentPage = signal(1);
  totalPages = signal(1);
  totalProjects = signal(0);

  pageSize = 20;

  statuses = computed(() => [...new Set(this.projects().map((project) => project.status))]);

  filteredProjects = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const status = this.selectedStatus();

    return this.projects().filter((project) => {
      const matchesName =
        project.name.toLowerCase().includes(query) ||
        (project.description ?? '').toLowerCase().includes(query);

      const matchesStatus = status === 'all' || project.status === status;

      return matchesName && matchesStatus;
    });
  });

  ngOnInit(): void {
    this.loadProjects();
    this.loadTasks();
  }

  loadProjects(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.projectService
      .getProjects(this.currentPage(), this.pageSize)
      .pipe(
        timeout(15000),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (response) => {
          this.projects.set(response.data);
          this.currentPage.set(response.meta.pagination.page);
          this.totalPages.set(response.meta.pagination.totalPages);
          this.totalProjects.set(response.meta.pagination.total);
        },
        error: (error) => {
          console.error('Projects error:', error);

          this.errorMessage.set(
            error?.error?.error?.message ||
              error?.error?.message ||
              'Unable to load projects. Please try again.',
          );
        },
      });
  }

  loadTasks(): void {
    this.isLoadingTasks.set(true);
    this.taskProgressError.set(false);

    this.taskService
      .getTasks(1, 100)
      .pipe(
        timeout(15000),
        finalize(() => this.isLoadingTasks.set(false)),
      )
      .subscribe({
        next: (response) => {
          this.tasks.set(response.data);
        },
        error: (error) => {
          console.error('Project task progress error:', error);
          this.taskProgressError.set(true);
        },
      });
  }

  getProjectTasks(projectId: string): Task[] {
    return this.tasks().filter((task) => task.projectId === projectId);
  }

  getCompletedTasks(projectId: string): number {
    return this.getProjectTasks(projectId).filter((task) => task.status === 'completed').length;
  }

  getTotalTasks(projectId: string): number {
    return this.getProjectTasks(projectId).length;
  }

  getProjectProgress(projectId: string): number {
    const total = this.getTotalTasks(projectId);

    if (total === 0) return 0;

    const completed = this.getCompletedTasks(projectId);

    return Math.round((completed / total) * 100);
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;

    this.currentPage.set(page);
    this.loadProjects();
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
  }

  onStatusChange(value: string): void {
    this.selectedStatus.set(value);
  }
}
