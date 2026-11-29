import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

import { Observable, tap, map, catchError, of, mergeMap, throwError } from 'rxjs';
import { GoogleLoginRequest } from '../models/auth.model';
import { environment } from '../../../environments/environment';

import {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
  MeResponse,
} from '../models/auth.model';

import { TokenStorageService } from './token-storage.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private tokenStorage = inject(TokenStorageService);

  private readonly apiUrl = `${environment.apiUrl}/auth`;

  private userState = signal<User | null>(null);
  private initializedState = signal(false);

  readonly user = this.userState.asReadonly();
  readonly token = this.tokenStorage.token;

  readonly isAuthenticated = computed(() => !!this.userState());

  login(payload: LoginRequest): Observable<User> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, payload).pipe(
      mergeMap((response) => {
        if (!response.success) {
          return throwError(() => response);
        }

        this.setSession(response);

        return of(response.data.user);
      }),
    );
  }

  loginWithGoogle(payload: GoogleLoginRequest): Observable<User> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/google`, payload).pipe(
      mergeMap((response) => {
        if (!response.success) {
          return throwError(() => response);
        }

        this.setSession(response);

        return of(response.data.user);
      }),
    );
  }

  register(payload: RegisterRequest): Observable<User> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, payload).pipe(
      mergeMap((response) => {
        if (!response.success) {
          return throwError(() => response);
        }

        this.setSession(response);

        return of(response.data.user);
      }),
    );
  }

  getCurrentUser(): Observable<User> {
    return this.http.get<MeResponse>(`${this.apiUrl}/me`).pipe(
      map((response) => {
        if (!response.success) {
          throw response;
        }

        this.userState.set(response.data.user);

        return response.data.user;
      }),
    );
  }

  initializeSession(): Observable<User | null> {
    if (this.initializedState()) {
      return of(this.userState());
    }

    if (!this.token()) {
      this.userState.set(null);
      this.initializedState.set(true);

      return of(null);
    }

    return this.getCurrentUser().pipe(
      map((user) => {
        this.initializedState.set(true);
        return user;
      }),
      catchError((error) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.clearSession();
          this.initializedState.set(true);

          return of(null);
        }

        return throwError(() => error);
      }),
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/logout`, {}).pipe(
      catchError(() => of(undefined)),
      tap(() => this.clearSession()),
    );
  }

  private setSession(response: AuthResponse): void {
    this.tokenStorage.setToken(response.data.accessToken);
    this.userState.set(response.data.user);
    this.initializedState.set(true);

    console.log('SESSION CREATED:', {
      token: this.token(),
      user: this.user(),
      authenticated: this.isAuthenticated(),
    });
  }

  clearSession(): void {
    this.tokenStorage.clearToken();
    this.userState.set(null);
    this.initializedState.set(true);
  }
}
