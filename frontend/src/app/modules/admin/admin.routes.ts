import { Routes } from '@angular/router';
import { AdminShellComponent } from './admin-shell/admin-shell.component';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminShellComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./dashboard/admin-dashboard.component')
            .then(m => m.AdminDashboardComponent)
      },
      {
        path: 'students',
        loadComponent: () =>
          import('./students/student-list.component')
            .then(m => m.StudentListComponent)
      },
      {
        path: 'update-requests',
        loadComponent: () =>
          import('./update-requests/update-requests.component')
            .then(m => m.UpdateRequestsComponent)
      },
      {
        path: 'announcements',
        loadComponent: () =>
          import('./announcements/announcements.component')
            .then(m => m.AnnouncementsComponent)
      },
      {
        path: 'hr-management',
        loadComponent: () =>
          import('./hr-management/hr-management.component')
            .then(m => m.HrManagementComponent)
      }
    ]
  }
];
