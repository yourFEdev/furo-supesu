import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';

import { AuthService } from '../services/auth.service';

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.initializeSession().pipe(
    map((user) => {
      return user ? router.createUrlTree(['/dashboard']) : true;
    }),
    catchError((error) => {
      console.error('Session validation failed:', error);
      return of(true);
    }),
  );
};
