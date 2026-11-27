import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Observable, finalize, timeout } from 'rxjs';

import { BaseInputComponent } from '../../../shared/components/base-input.component/base-input.component';
import { BaseButtonComponent } from '../../../shared/components/base-button.ts/base-button.component';
import { GoogleButtonComponent } from '../../../shared/components/google-button.component/google-button.component';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models/auth.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatSnackBarModule,
    BaseInputComponent,
    BaseButtonComponent,
    GoogleButtonComponent,
  ],
  templateUrl: './login.html',
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);
  private snackBar = inject(MatSnackBar);

  isLoading = signal(false);
  errorMessage = signal('');

  readonly googleEnabled =
    '745643283387-gnbibcg0ndbhljtj1eednj5dcjcgm68l.apps.googleusercontent.com';

  loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  get emailControl() {
    return this.loginForm.controls.email;
  }

  onSubmit(): void {
    if (this.loginForm.invalid || this.isLoading()) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.handleAuth(this.authService.login(this.loginForm.getRawValue()));
  }

  onGoogleCredential(idToken: string): void {
    if (this.isLoading()) return;

    this.handleAuth(this.authService.loginWithGoogle({ idToken }));
  }

  private handleAuth(request$: Observable<User>): void {
    this.errorMessage.set('');
    this.isLoading.set(true);

    request$
      .pipe(
        timeout(15000),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: () => {
          this.snackBar.open('Welcome back to Furosupesu!', 'Close', {
            duration: 3000,
            horizontalPosition: 'end',
            verticalPosition: 'bottom',
            panelClass: ['snackbar-success'],
          });

          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          console.error('Login error:', error);

          const message =
            error?.error?.error?.message ||
            error?.error?.message ||
            (error?.name === 'TimeoutError'
              ? 'Request timeout. Please try again.'
              : 'Unable to sign in. Please check your connection.');

          this.errorMessage.set(message);
        },
      });
  }
}
