import { Component, DestroyRef, inject, OnInit, signal, computed } from '@angular/core';

import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';

import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { TaskService } from '../../../../../core/services/task.service';
import { Task, TaskStatus, UpdateTaskRequest } from '../../../../../core/models/task.model';

interface BoardColumn {
  id: TaskStatus;
  title: string;
  tasks: Task[];
}

@Component({
  selector: 'app-project-board',
  standalone: true,
  imports: [CommonModule, DragDropModule, RouterLink, MatSnackBarModule],
  templateUrl: './project-board.html',
})
export class ProjectBoardComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private taskService = inject(TaskService);
  private destroyRef = inject(DestroyRef);
  private snackBar = inject(MatSnackBar);

  projectId = signal<string | null>(null);

  // Sumber data utama (tidak dipakai langsung oleh template)
  private tasks = signal<Task[]>([]);

  isLoading = signal(true);
  errorMessage = signal('');

  searchQuery = signal('');

  // Drag dimatikan saat search aktif karena list sedang terfilter
  isSearching = computed(() => this.searchQuery().trim().length > 0);

  // Array tiap kolom dimutasi langsung oleh CDK saat drop
  columns: BoardColumn[] = [
    { id: 'todo', title: 'To Do', tasks: [] },
    { id: 'in_progress', title: 'In Progress', tasks: [] },
    { id: 'completed', title: 'Completed', tasks: [] },
  ];

  readonly connectedTo: string[] = this.columns.map((column) => column.id);

  ngOnInit(): void {
    // Project ID berada di parent route:
    // /projects/:id/board
    this.route.parent?.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = params.get('id');

      if (!id) {
        this.errorMessage.set('Project ID is missing.');
        this.isLoading.set(false);
        return;
      }

      this.projectId.set(id);
      this.loadTasks();
    });
  }

  loadTasks(): void {
    const projectId = this.projectId();

    if (!projectId) return;

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.taskService
      .getTasks(1, 100)
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (response) => {
          this.tasks.set(response.data.filter((task) => task.projectId === projectId));
          this.rebuildColumns();
        },
        error: (error) => {
          console.error('Load tasks error:', error);

          this.errorMessage.set(
            error?.error?.error?.message || error?.error?.message || 'Unable to load tasks.',
          );
        },
      });
  }

  onSearch(value: string): void {
    this.searchQuery.set(value);
    this.rebuildColumns();
  }

  private rebuildColumns(): void {
    const query = this.searchQuery().toLowerCase().trim();

    for (const column of this.columns) {
      column.tasks = this.tasks()
        .filter((task) => task.status === column.id)
        .filter((task) => {
          if (!query) return true;

          return (
            task.title.toLowerCase().includes(query) ||
            (task.description ?? '').toLowerCase().includes(query)
          );
        })
        .sort((a, b) => a.position - b.position);
    }
  }

  drop(event: CdkDragDrop<Task[]>, targetStatus: TaskStatus): void {
    const task = event.previousContainer.data[event.previousIndex];

    if (!task) return;

    const sameColumn = event.previousContainer === event.container;

    // Dijatuhkan di tempat yang sama
    if (sameColumn && event.previousIndex === event.currentIndex) return;

    const snapshot = this.tasks();

    // 1. Mutasi array kolom secara langsung (cara yang diharapkan CDK)
    if (sameColumn) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
    }

    // 2. Hitung posisi baru dari tetangga atas dan bawah
    const list = event.container.data;
    const position = this.calculatePosition(list, event.currentIndex);

    const movedTask: Task = { ...task, status: targetStatus, position };

    list[event.currentIndex] = movedTask;

    this.tasks.update((current) => current.map((item) => (item.id === task.id ? movedTask : item)));

    // 3. Simpan ke backend: hanya status + position
    const payload: UpdateTaskRequest = {
      status: targetStatus,
      position,
    };

    this.taskService
      .updateTask(task.id, payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updatedTask) => {
          // Merge field dari server tanpa membangun ulang kolom
          this.tasks.update((current) =>
            current.map((item) =>
              item.id === task.id
                ? {
                    ...item,
                    status: updatedTask.status ?? targetStatus,
                    position: updatedTask.position ?? position,
                    completedAt: updatedTask.completedAt ?? item.completedAt,
                    updatedAt: updatedTask.updatedAt ?? item.updatedAt,
                  }
                : item,
            ),
          );
        },
        error: (error) => {
          console.error('Update task error:', error);

          // Rollback: kembalikan data lalu bangun ulang kolom
          this.tasks.set(snapshot);
          this.rebuildColumns();

          this.snackBar.open('Failed to move task. Please try again.', 'Close', {
            duration: 3000,
          });
        },
      });
  }

  // Posisi baru = di antara tetangga atas dan bawah
  private calculatePosition(list: Task[], index: number): number {
    const prev = list[index - 1]?.position;
    const next = list[index + 1]?.position;

    if (prev === undefined && next === undefined) return 1000;
    if (prev === undefined) return Math.round(next! / 2);
    if (next === undefined) return prev + 1000;

    return Math.round((prev + next) / 2);
  }

  getPriorityClass(priority: string): string {
    const classes: Record<string, string> = {
      low: 'bg-slate-100 text-slate-600',
      medium: 'bg-amber-100 text-amber-700',
      high: 'bg-red-100 text-red-700',
    };

    return classes[priority] || classes['low'];
  }

  formatDate(date: string | null): string {
    if (!date) return 'No due date';

    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));
  }
}
