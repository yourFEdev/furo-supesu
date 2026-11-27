import { Component, DestroyRef, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize, forkJoin } from 'rxjs';

import { ProjectService } from '../../../../../core/services/project.service';
import { MemberService } from '../../../../../core/services/member.service';
import { AuthService } from '../../../../../core/services/auth.service';
import { Project } from '../../../../../core/models/project.model';
import { MemberRole } from '../../../../../core/models/member.model';

@Component({
  selector: 'app-project-settings',
  standalone: true,
  imports: [ReactiveFormsModule, MatSnackBarModule],
  templateUrl: './project-settings.html',
})
export class ProjectSettingsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private projectService = inject(ProjectService);
  private memberService = inject(MemberService);
  private authService = inject(AuthService);
  private destroyRef = inject(DestroyRef);
  private snackBar = inject(MatSnackBar);

  projectId = signal<string | null>(null);
  project = signal<Project | null>(null);
  myRole = signal<MemberRole | null>(null);

  isLoading = signal(true);
  errorMessage = signal('');

  isSaving = signal(false);
  isDeleting = signal(false);
  isLeaving = signal(false);

  confirmName = signal('');

  isOwner = computed(() => this.myRole() === 'owner');
  canEdit = computed(() => this.myRole() === 'owner' || this.myRole() === 'admin');

  canConfirmDelete = computed(() => {
    const name = this.project()?.name?.trim();

    return !!name && this.confirmName().trim() === name;
  });

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(500)]],
  });

  ngOnInit(): void {
    // Project ID berada di parent route: /projects/:id/settings
    this.route.parent?.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = params.get('id');

      if (!id) {
        this.errorMessage.set('Project ID is missing.');
        this.isLoading.set(false);
        return;
      }

      this.projectId.set(id);
      this.load();
    });
  }

  load(): void {
    const projectId = this.projectId();

    if (!projectId) return;

    this.isLoading.set(true);
    this.errorMessage.set('');

    forkJoin({
      project: this.projectService.getProjectById(projectId),
      members: this.memberService.getMembers(projectId),
    })
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ project, members }) => {
          this.project.set(project);

          this.form.patchValue({
            name: project.name,
            description: project.description ?? '',
          });

          const me = members.find((member) => member.id === this.authService.user()?.id);

          this.myRole.set(me?.role ?? 'member');

          if (!this.canEdit()) {
            this.form.disable();
          }
        },
        error: (error) => {
          console.error('Load project settings error:', error);

          this.errorMessage.set(
            error?.error?.error?.message || error?.error?.message || 'Unable to load settings.',
          );
        },
      });
  }

  save(): void {
    const projectId = this.projectId();

    if (!projectId || !this.canEdit() || this.isSaving()) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);

    this.projectService
      .updateProject(projectId, this.form.getRawValue())
      .pipe(
        finalize(() => this.isSaving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (project) => {
          this.project.set(project);
          this.form.markAsPristine();

          this.snackBar.open('Project updated.', 'Close', { duration: 3000 });
        },
        error: (error) => this.showError(error, 'Failed to update project.'),
      });
  }

  deleteProject(): void {
    const projectId = this.projectId();

    if (!projectId || !this.isOwner() || !this.canConfirmDelete() || this.isDeleting()) return;

    this.isDeleting.set(true);

    this.projectService
      .deleteProject(projectId)
      .pipe(
        finalize(() => this.isDeleting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.snackBar.open('Project deleted.', 'Close', { duration: 3000 });
          this.router.navigate(['/projects']);
        },
        error: (error) => this.showError(error, 'Failed to delete project.'),
      });
  }

  leaveProject(): void {
    const projectId = this.projectId();

    if (!projectId || this.isOwner() || this.isLeaving()) return;

    if (!window.confirm('Leave this project? You will lose access to its tasks.')) return;

    this.isLeaving.set(true);

    this.projectService
      .leaveProject(projectId)
      .pipe(
        finalize(() => this.isLeaving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.snackBar.open('You left the project.', 'Close', { duration: 3000 });
          this.router.navigate(['/projects']);
        },
        error: (error) => this.showError(error, 'Failed to leave project.'),
      });
  }

  private showError(error: any, fallback: string): void {
    console.error(fallback, error);

    this.snackBar.open(error?.error?.error?.message || error?.error?.message || fallback, 'Close', {
      duration: 4000,
    });
  }
}
