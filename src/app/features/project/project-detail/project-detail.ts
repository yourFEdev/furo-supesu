import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { ProjectService } from '../../../core/services/project.service';
import { Project } from '../../../core/models/project.model';

import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import {
  InviteMemberDialogComponent
} from '../../../shared/components/invite-dialog.component/invite-dialog.component';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, MatDialogModule],
  templateUrl: './project-detail.html',
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private projectService = inject(ProjectService);
  private dialog = inject(MatDialog);

  projectId = signal<string | null>(null);
  project = signal<Project | null>(null);

  isLoading = signal(true);
  errorMessage = signal('');

  // Project filters
  searchQuery = signal('');
  selectedAssignee = signal('all');
  selectedPriority = signal('all');
  selectedDueDate = signal('any');

  // Temporary member avatars for UI preview.
  // Replace with actual project members when Members API is ready.
  memberAvatars = ['DS', 'RA', 'MN'];

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');

      if (!id) {
        this.errorMessage.set('Project ID is missing.');
        this.isLoading.set(false);
        return;
      }

      this.projectId.set(id);
      this.loadProject(id);
    });
  }

  loadProject(id: string): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.projectService.getProjectById(id).subscribe({
      next: (project) => {
        this.project.set(project);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Project detail error:', error);

        this.errorMessage.set(
          error?.error?.error?.message ||
            error?.error?.message ||
            'Unable to load project. Please try again.',
        );

        this.isLoading.set(false);
      },
    });
  }

  retryProject(): void {
    const id = this.projectId();

    if (id) {
      this.loadProject(id);
    }
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
  }

  onAssigneeChange(value: string): void {
    this.selectedAssignee.set(value);
  }

  onPriorityChange(value: string): void {
    this.selectedPriority.set(value);
  }

  onDueDateChange(value: string): void {
    this.selectedDueDate.set(value);
  }

  openInviteDialog(): void {
    const projectId = this.projectId();

    if (!projectId) {
      return;
    }

    const dialogRef = this.dialog.open(InviteMemberDialogComponent, {
      width: '480px',
      maxWidth: '95vw',
      autoFocus: false,
      data: {
        projectId,
      },
    });

    dialogRef.afterClosed().subscribe((member) => {
      if (member) {
        console.log('Member successfully invited:', member);

        // Nantinya refresh daftar anggota project di sini.
      }
    });
  }
}
