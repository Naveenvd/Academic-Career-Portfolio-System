import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Role } from '../models/user.model';

export const roleGuard = (allowedRoles: Role[]): CanActivateFn => () => {
  const auth   = inject(AuthService);
  const router = inject(Router);

  const userRole = auth.role();
  if (userRole && allowedRoles.includes(userRole)) return true;

  router.navigate(['/unauthorized']);
  return false;
};
