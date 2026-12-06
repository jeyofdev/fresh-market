import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '@core/services/auth/auth.service';
import { inject } from '@angular/core';

export const guestGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return true;
  }

  const previousUrl = router.lastSuccessfulNavigation()?.previousNavigation?.finalUrl;
  if (previousUrl) {
    const urlString = previousUrl.toString();
    const cleanPath = urlString.split('?')[0];
    if (!cleanPath.startsWith('/auth')) {
      return previousUrl;
    }
  }

  return router.createUrlTree(['/']);
};
