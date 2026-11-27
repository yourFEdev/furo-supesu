import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { finalize, timeout } from 'rxjs';

import { TaskService } from '../../core/services/task.service';
import { ProjectService } from '../../core/services/project.service';
import { Task, TaskRequest } from '../../core/models/task.model';
import { Project } from '../../core/models/project.model';

type TaskStatus = 'todo' | 'in_progress' | 'completed';

interface KanbanColumn {
  status: TaskStatus;
  title: string;
  dot: string;
  badge: string;
  empty: string;
}

@Component({
  selector: 'app-kanban',
  standalone: true,
  imports: [DatePipe, RouterLink, DragDropModule, MatSnackBarModule],
  templateUrl: './kanban.html',
})
export class KanbanComponent implements OnInit {
  private taskService = inject(TaskService);
  private projectService = inject(ProjectService);
  private snackBar = inject(MatSnackBar);

  readonly columns: KanbanColumn[] = [
    {
      status: 'todo',
      title: 'To Do',
      dot: 'bg-slate-400',
      badge: 'bg-slate-100 text-slate-600',
      empty: 'No tasks to do',
    },
    {
      status: 'in_progress',
      title: 'In Progress',
      dot: 'bg-amber-500',
      badge: 'bg-amber-50 text-amber-700',
      empty: 'No tasks in progress',
    },
    {
      status: 'completed',
      title: 'Completed',
      dot: 'bg-green-500',
      badge: 'bg-green-50 text-green-700',
      empty: 'No completed tasks',
    },
  ];

  tasks = signal<Task[]>([]);
  projects = signal<Project[]>([]);

  isLoading = signal(false);
  errorMessage = signal('');

  // Menyimpan ID task yang sedang diproses API.
  updatingTaskIds = signal<Set<string>>(new Set());

  // Task dikelompokkan per status sekali saja (dihitung ulang hanya saat tasks berubah).
  private tasksByStatus = computed(() => {
    const groups: Record<TaskStatus, Task[]> = {
      todo: [],
      in_progress: [],
      completed: [],
    };

    for (const task of this.tasks()) {
      groups[task.status as TaskStatus]?.push(task);
    }

    return groups;
  });

  ngOnInit(): void {
    this.loadTasks();
    this.loadProjects();
  }

  tasksFor(status: TaskStatus): Task[] {
    return this.tasksByStatus()[status];
  }

  loadTasks(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.taskService
      .getTasks(1, 100)
      .pipe(
        timeout(15000),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (response) => {
          this.tasks.set(response.data);
        },
        error: (error) => {
          console.error('Load kanban tasks error:', error);

          this.errorMessage.set(
            error?.error?.error?.message ||
              error?.error?.message ||
              'Unable to load tasks. Please try again.',
          );
        },
      });
  }

  loadProjects(): void {
    this.projectService.getProjects(1, 100).subscribe({
      next: (response) => {
        this.projects.set(response.data);
      },
      error: (error) => {
        console.error('Load projects error:', error);
      },
    });
  }

  getProjectName(projectId: string): string {
    return this.projects().find((project) => project.id === projectId)?.name || 'Unknown Project';
  }

  priorityClass(priority: string): string {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'bg-red-50 text-red-700';
      case 'low':
        return 'bg-green-50 text-green-700';
      default:
        return 'bg-amber-50 text-amber-700';
    }
  }

  isUpdatingTask(taskId: string): boolean {
    return this.updatingTaskIds().has(taskId);
  }

  onDrop(event: CdkDragDrop<Task[]>, newStatus: TaskStatus): void {
    const task = event.item.data as Task;

    if (!task || this.isUpdatingTask(task.id)) {
      return;
    }

    const previousStatus = task.status as TaskStatus;

    // REORDER: pindah posisi di kolom yang sama.
    if (previousStatus === newStatus) {
      if (event.previousIndex === event.currentIndex) {
        return;
      }

      const column = [...this.tasksFor(newStatus)];
      moveItemInArray(column, event.previousIndex, event.currentIndex);

      this.tasks.update((current) => [
        ...current.filter((item) => item.status !== newStatus),
        ...column,
      ]);

      return;
    }

    // MOVE: pindah ke kolom lain, sisipkan tepat di posisi drop.
    const withoutTask = this.tasks().filter((item) => item.id !== task.id);
    const targetColumn = withoutTask.filter((item) => item.status === newStatus);
    targetColumn.splice(event.currentIndex, 0, { ...task, status: newStatus });

    this.tasks.set([...withoutTask.filter((item) => item.status !== newStatus), ...targetColumn]);

    this.updatingTaskIds.update((ids) => new Set(ids).add(task.id));

    const payload: TaskRequest = {
      title: task.title,
      description: task.description ?? '',
      status: newStatus,
      priority: task.priority,
      projectId: task.projectId,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    };

    this.taskService
      .updateTask(task.id, payload)
      .pipe(
        timeout(15000),
        finalize(() =>
          this.updatingTaskIds.update((ids) => {
            const next = new Set(ids);
            next.delete(task.id);
            return next;
          }),
        ),
      )
      .subscribe({
        next: () => {
          this.snackBar.open('Task status updated!', 'Close', {
            duration: 2000,
            horizontalPosition: 'end',
            verticalPosition: 'bottom',
            panelClass: ['snackbar-success'],
          });
        },
        error: (error) => {
          console.error('Update task status error:', error);

          // Rollback ke status sebelumnya.
          this.tasks.update((current) =>
            current.map((item) =>
              item.id === task.id ? { ...item, status: previousStatus } : item,
            ),
          );

          this.snackBar.open(
            error?.error?.error?.message ||
              error?.error?.message ||
              'Failed to update task status.',
            'Close',
            {
              duration: 3500,
              horizontalPosition: 'end',
              verticalPosition: 'bottom',
            },
          );
        },
      });
  }
}
