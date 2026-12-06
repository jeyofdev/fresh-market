import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '@core/services/auth/auth.service';
import { inject } from '@angular/core';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const user = authService.currentUser();
  if (!user) {
    return router.createUrlTree(['/auth/login']);
  }

  const role = user.role?.toString().trim().toLowerCase();
  if (role === 'admin') {
    return true;
  }

  return router.createUrlTree(['/']);
};
