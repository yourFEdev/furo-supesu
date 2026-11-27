import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize, timeout } from 'rxjs';

import { ProjectService } from '../../../core/services/project.service';
import { ProjectRequest } from '../../../core/models/project.model';
import { ProjectStatus } from '../../../core/models/project.model';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatSnackBarModule],
  templateUrl: './project-form.html',
})
export class ProjectFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private projectService = inject(ProjectService);
  private snackBar = inject(MatSnackBar);

  isEditMode = signal(false);
  isLoading = signal(false);
  isSubmitting = signal(false);
  errorMessage = signal('');
  projectId = signal<string | null>(null);

  projectForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(500)]],
    status: this.fb.nonNullable.control<ProjectStatus>('active', [Validators.required]),
  });

  get nameControl() {
    return this.projectForm.controls.name;
  }

  get descriptionControl() {
    return this.projectForm.controls.description;
  }

  get statusControl() {
    return this.projectForm.controls.status;
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.isEditMode.set(true);
      this.projectId.set(id);
      this.loadProject(id);
    }
  }

  loadProject(id: string): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.projectService
      .getProjectById(id)
      .pipe(
        timeout(15000),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (project) => {
          this.projectForm.patchValue({
            name: project.name,
            description: project.description ?? '',
            status: project.status,
          });
        },
        error: (error) => {
          console.error('Project detail error:', error);

          this.errorMessage.set(
            error?.error?.error?.message ||
              error?.error?.message ||
              (error?.name === 'TimeoutError'
                ? 'Request timeout. Please try again.'
                : 'Unable to load project. Please try again.'),
          );
        },
      });
  }

  onSubmit(): void {
    if (this.projectForm.invalid || this.isSubmitting()) {
      this.projectForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set('');
    this.isSubmitting.set(true);

    const payload: ProjectRequest = this.projectForm.getRawValue();
    const id = this.projectId();

    const request$ =
      this.isEditMode() && id
        ? this.projectService.updateProject(id, payload)
        : this.projectService.createProject(payload);

    request$
      .pipe(
        timeout(15000),
        finalize(() => this.isSubmitting.set(false)),
      )
      .subscribe({
        next: () => {
          this.snackBar.open(
            this.isEditMode() ? 'Project updated successfully!' : 'Project created successfully!',
            'Close',
            {
              duration: 3000,
              horizontalPosition: 'end',
              verticalPosition: 'bottom',
              panelClass: ['snackbar-success'],
            },
          );

          this.router.navigate(['/projects']);
        },
        error: (error) => {
          console.error('Save project error:', error);

          this.errorMessage.set(
            error?.error?.error?.message ||
              error?.error?.message ||
              (error?.name === 'TimeoutError'
                ? 'Request timeout. Please try again.'
                : 'Unable to save project. Please try again.'),
          );
        },
      });
  }
}
