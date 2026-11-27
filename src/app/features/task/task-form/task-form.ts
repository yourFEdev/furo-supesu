import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize, timeout } from 'rxjs';

import { TaskService } from '../../../core/services/task.service';
import { ProjectService } from '../../../core/services/project.service';
import { Project } from '../../../core/models/project.model';

import { TaskRequest, TaskStatus, TaskPriority } from '../../../core/models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatSnackBarModule],
  templateUrl: './task-form.html',
})
export class TaskFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private taskService = inject(TaskService);
  private projectService = inject(ProjectService);
  private snackBar = inject(MatSnackBar);

  isEditMode = signal(false);
  isLoading = signal(false);
  isSubmitting = signal(false);
  loadFailed = signal(false);
  errorMessage = signal('');

  // ID task dari route, bukan dari form
  taskId = signal<string | null>(null);

  projects = signal<Project[]>([]);
  isLoadingProjects = signal(false);
  projectsLoadFailed = signal(false);

  taskForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(150)]],
    description: ['', [Validators.maxLength(500)]],

    status: this.fb.nonNullable.control<TaskStatus>('todo', Validators.required),

    priority: this.fb.nonNullable.control<TaskPriority>('medium', Validators.required),

    projectId: ['', [Validators.required]],
    dueDate: ['', [Validators.required]],
  });

  get titleControl() {
    return this.taskForm.controls.title;
  }

  get descriptionControl() {
    return this.taskForm.controls.description;
  }

  ngOnInit(): void {
    this.loadProjects();

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.isEditMode.set(true);
      this.taskId.set(id);
      this.loadTask(id);
    }
  }

  loadProjects(): void {
    this.isLoadingProjects.set(true);
    this.projectsLoadFailed.set(false);

    this.projectService
      .getProjects(1, 100)
      .pipe(finalize(() => this.isLoadingProjects.set(false)))
      .subscribe({
        next: (response) => {
          this.projects.set(response.data);
        },
        error: (error) => {
          console.error('Load projects error:', error);
          this.projectsLoadFailed.set(true);

          this.errorMessage.set(
            error?.error?.error?.message || error?.error?.message || 'Unable to load projects.',
          );
        },
      });
  }

  loadTask(id: string): void {
    this.isLoading.set(true);
    this.loadFailed.set(false);
    this.errorMessage.set('');

    this.taskService
      .getTaskById(id)
      .pipe(
        timeout(15000),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (task) => {
          this.taskForm.patchValue({
            title: task.title,
            description: task.description ?? '',
            status: task.status,
            priority: task.priority,
            projectId: task.projectId,
            dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
          });
        },
        error: (error) => {
          console.error('Task detail error:', error);
          this.loadFailed.set(true);

          this.errorMessage.set(
            error?.error?.error?.message ||
              error?.error?.message ||
              (error?.name === 'TimeoutError'
                ? 'Request timeout. Please try again.'
                : 'Unable to load task. Please try again.'),
          );
        },
      });
  }

  onSubmit(): void {
    if (
      this.taskForm.invalid ||
      this.isSubmitting() ||
      this.isLoading() ||
      this.isLoadingProjects() ||
      this.projectsLoadFailed() ||
      this.loadFailed()
    ) {
      this.taskForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set('');
    this.isSubmitting.set(true);

    const payload: TaskRequest = this.taskForm.getRawValue();

    const id = this.taskId();

    const request$ =
      this.isEditMode() && id
        ? this.taskService.updateTask(id, payload)
        : this.taskService.createTask(payload);

    request$
      .pipe(
        timeout(15000),
        finalize(() => this.isSubmitting.set(false)),
      )
      .subscribe({
        next: () => {
          this.snackBar.open(
            this.isEditMode() ? 'Task updated successfully!' : 'Task created successfully!',
            'Close',
            {
              duration: 3000,
              horizontalPosition: 'end',
              verticalPosition: 'bottom',
              panelClass: ['snackbar-success'],
            },
          );

          this.router.navigate(['/tasks']);
        },
        error: (error) => {
          console.error('Save task error:', error);

          this.errorMessage.set(
            error?.error?.error?.message ||
              error?.error?.message ||
              (error?.name === 'TimeoutError'
                ? 'Request timeout. Please try again.'
                : 'Unable to save task. Please try again.'),
          );
        },
      });
  }
}
