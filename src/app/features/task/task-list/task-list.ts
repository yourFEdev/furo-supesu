import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { TaskService } from '../../../core/services/task.service';
import { Task } from '../../../core/models/task.model';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [DatePipe, TitleCasePipe, RouterLink],
  templateUrl: './task-list.html',
})
export class TaskListComponent implements OnInit {
  private taskService = inject(TaskService);

  tasks = signal<Task[]>([]);
  isLoading = signal(true);
  errorMessage = signal('');

  searchQuery = signal('');
  selectedStatus = signal('all');
  selectedPriority = signal('all');

  currentPage = signal(1);
  totalPages = signal(1);
  totalTasks = signal(0);
  pageSize = 20;

  statuses = computed(() => [...new Set(this.tasks().map((task) => task.status))]);

  priorities = computed(() => [...new Set(this.tasks().map((task) => task.priority))]);

  filteredTasks = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const status = this.selectedStatus();
    const priority = this.selectedPriority();

    return this.tasks().filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(query);

      const matchesStatus = status === 'all' || task.status === status;

      const matchesPriority = priority === 'all' || task.priority === priority;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  });

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.taskService.getTasks(this.currentPage(), this.pageSize).subscribe({
      next: (response) => {
        this.tasks.set(response.data);
        this.currentPage.set(response.meta.pagination.page);
        this.totalPages.set(response.meta.pagination.totalPages);
        this.totalTasks.set(response.meta.pagination.total);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Tasks error:', error);

        this.errorMessage.set(
          error?.error?.error?.message ||
            error?.error?.message ||
            'Unable to load tasks. Please try again.',
        );

        this.isLoading.set(false);
      },
    });
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
  }

  onStatusChange(value: string): void {
    this.selectedStatus.set(value);
  }

  onPriorityChange(value: string): void {
    this.selectedPriority.set(value);
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;

    this.currentPage.set(page);
    this.loadTasks();
  }
}
