import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const APP_ROUTES: Routes = [
  { path: '', redirectTo: 'auth/login', pathMatch: 'full' },

  {
    path: 'auth',
    loadChildren: () =>
      import('./modules/auth/auth.routes').then(m => m.AUTH_ROUTES)
  },

  {
    path: 'student',
    canActivate: [authGuard, roleGuard(['STUDENT'])],
    loadChildren: () =>
      import('./modules/student/student.routes').then(m => m.STUDENT_ROUTES)
  },

  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['ADMIN'])],
    loadChildren: () =>
      import('./modules/admin/admin.routes').then(m => m.ADMIN_ROUTES)
  },

  {
    path: 'hr',
    canActivate: [authGuard, roleGuard(['HR', 'ADMIN'])],
    loadChildren: () =>
      import('./modules/hr/hr.routes').then(m => m.HR_ROUTES)
  },

  {
    path: 'unauthorized',
    loadComponent: () =>
      import('./shared/components/unauthorized/unauthorized.component')
        .then(m => m.UnauthorizedComponent)
  },

  { path: '**', redirectTo: 'auth/login' }
];
