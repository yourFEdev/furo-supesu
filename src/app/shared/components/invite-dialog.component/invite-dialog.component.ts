import { Component, DestroyRef, inject, signal } from '@angular/core';

import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

import {
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { debounceTime, distinctUntilChanged, switchMap, catchError, of, finalize } from 'rxjs';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MemberService } from '../../../core/services/member.service';
import { Member } from '../../../core/models/member.model';

interface InviteDialogData {
  projectId: string;
}

@Component({
  selector: 'app-invite-member-dialog',
  standalone: true,
  imports: [
    MatDialogModule,
    MatAutocompleteModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    ReactiveFormsModule,
  ],
  templateUrl: './invite-dialog.component.html',
})
export class InviteMemberDialogComponent {
  private dialogRef = inject(MatDialogRef<InviteMemberDialogComponent>);
  private data = inject<InviteDialogData>(MAT_DIALOG_DATA);
  private memberService = inject(MemberService);
  private destroyRef = inject(DestroyRef);

  searchControl = new FormControl<string | Member>('', {
    nonNullable: true,
  });

  users = signal<Member[]>([]);
  selectedUser = signal<Member | null>(null);

  isSearching = signal(false);
  isSubmitting = signal(false);
  errorMessage = signal('');

  constructor() {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(400),
        distinctUntilChanged(),
        switchMap((value) => {
          // Jangan search jika value merupakan object Member
          if (typeof value !== 'string') {
            return of([]);
          }

          const query = value.trim();

          this.selectedUser.set(null);
          this.errorMessage.set('');

          if (query.length < 2) {
            this.isSearching.set(false);
            return of([]);
          }

          this.isSearching.set(true);

          return this.memberService.searchUsers(query, this.data.projectId).pipe(
            catchError((error) => {
              console.error('User search error:', error);
              this.errorMessage.set('Unable to search users. Please try again.');
              return of([]);
            }),
            finalize(() => this.isSearching.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((users) => {
        this.users.set(users);
      });
  }

  displayUser(value: string | Member | null): string {
    if (typeof value === 'string') {
      return value;
    }

    return value?.name ?? '';
  }

  selectUser(event: MatAutocompleteSelectedEvent): void {
    const user = event.option.value as Member;

    this.selectedUser.set(user);
    this.errorMessage.set('');
  }

  invite(): void {
    const user = this.selectedUser();

    if (!user || this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    this.memberService
      .inviteMember(this.data.projectId, user.id)
      .pipe(
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (member) => {
          this.dialogRef.close(member);
        },
        error: (error) => {
          console.error('Invite member error:', error);

          this.errorMessage.set(
            error?.error?.error?.message ||
              error?.error?.message ||
              'Unable to invite member. Please try again.',
          );
        },
      });
  }

  close(): void {
    this.dialogRef.close();
  }
}
