import { Routes } from '@angular/router';
import { StudentShellComponent } from './student-shell/student-shell.component';

export const STUDENT_ROUTES: Routes = [
  {
    path: '',
    component: StudentShellComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./dashboard/student-dashboard.component')
            .then(m => m.StudentDashboardComponent)
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./profile/student-profile.component')
            .then(m => m.StudentProfileComponent)
      },
      {
        path: 'profile/edit',
        loadComponent: () =>
          import('./profile-edit/profile-edit.component')
            .then(m => m.ProfileEditComponent)
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./notifications/notifications.component')
            .then(m => m.NotificationsComponent)
      },
      {
        path: 'analytics',
        loadComponent: () =>
          import('./analytics/platform-analytics.component')
            .then(m => m.PlatformAnalyticsComponent)
      }
    ]
  }
];
