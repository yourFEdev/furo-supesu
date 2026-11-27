import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import {
  Subject,
  catchError,
  debounceTime,
  distinctUntilChanged,
  finalize,
  of,
  switchMap,
  tap,
} from 'rxjs';

import { MemberService } from '../../../../../core/services/member.service';
import { Member } from '../../../../../core/models/member.model';

@Component({
  selector: 'app-project-members',
  standalone: true,
  imports: [MatSnackBarModule],
  templateUrl: './project-members.html',
})
export class ProjectMembersComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private memberService = inject(MemberService);
  private destroyRef = inject(DestroyRef);
  private snackBar = inject(MatSnackBar);

  projectId = signal<string | null>(null);

  members = signal<Member[]>([]);
  isLoading = signal(true);
  errorMessage = signal('');

  // Invite
  searchQuery = signal('');
  searchResults = signal<Member[]>([]);
  isSearching = signal(false);
  invitingId = signal<string | null>(null);

  private search$ = new Subject<string>();

  ngOnInit(): void {
    this.setupSearch();

    // Project ID berada di parent route: /projects/:id/members
    this.route.parent?.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = params.get('id');

      if (!id) {
        this.errorMessage.set('Project ID is missing.');
        this.isLoading.set(false);
        return;
      }

      this.projectId.set(id);
      this.loadMembers();
    });
  }

  loadMembers(): void {
    const projectId = this.projectId();

    if (!projectId) return;

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.memberService
      .getMembers(projectId)
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (members) => this.members.set(members),
        error: (error) => {
          console.error('Load members error:', error);

          this.errorMessage.set(
            error?.error?.error?.message || error?.error?.message || 'Unable to load members.',
          );
        },
      });
  }

  onSearch(value: string): void {
    this.searchQuery.set(value);
    this.search$.next(value);
  }

  invite(user: Member): void {
    const projectId = this.projectId();

    if (!projectId || this.invitingId()) return;

    this.invitingId.set(user.id);

    this.memberService
      .inviteMember(projectId, user.id)
      .pipe(
        finalize(() => this.invitingId.set(null)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (member) => {
          // Pakai data dari search kalau response invite tidak lengkap
          const added: Member = {
            ...user,
            ...member,
            role: member.role ?? 'member',
          };

          this.members.update((current) => [...current, added]);
          this.searchResults.update((current) => current.filter((item) => item.id !== user.id));

          this.snackBar.open(`${user.name} added to the project.`, 'Close', {
            duration: 3000,
          });
        },
        error: (error) => {
          console.error('Invite member error:', error);

          this.snackBar.open(
            error?.error?.error?.message || error?.error?.message || 'Failed to invite member.',
            'Close',
            { duration: 3000 },
          );
        },
      });
  }

  private setupSearch(): void {
    this.search$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap((query) => {
          if (query.trim().length < 2) {
            this.searchResults.set([]);
            this.isSearching.set(false);
          }
        }),
        switchMap((query) => {
          const projectId = this.projectId();
          const trimmed = query.trim();

          if (!projectId || trimmed.length < 2) return of(null);

          this.isSearching.set(true);

          return this.memberService.searchUsers(trimmed, projectId).pipe(
            catchError((error) => {
              console.error('Search users error:', error);
              return of([] as Member[]);
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((results) => {
        if (results) {
          this.searchResults.set(results);
          this.isSearching.set(false);
        }
      });
  }

  getInitials(name: string): string {
    return (name || 'U')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('');
  }

  getRoleClass(role?: string): string {
    const classes: Record<string, string> = {
      owner: 'bg-indigo-100 text-indigo-700',
      admin: 'bg-amber-100 text-amber-700',
      member: 'bg-slate-100 text-slate-600',
    };

    return classes[role ?? 'member'] || classes['member'];
  }
}
