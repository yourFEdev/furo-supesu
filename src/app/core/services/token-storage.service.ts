import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class TokenStorageService {
  private readonly storageKey = 'flowspace_access_token';

  private tokenState = signal<string | null>(
    typeof localStorage !== 'undefined' ? localStorage.getItem(this.storageKey) : null,
  );

  readonly token = this.tokenState.asReadonly();

  getToken(): string | null {
    return this.tokenState();
  }

  setToken(token: string): void {
    localStorage.setItem(this.storageKey, token);
    this.tokenState.set(token);
  }

  clearToken(): void {
    localStorage.removeItem(this.storageKey);
    this.tokenState.set(null);
  }
}
