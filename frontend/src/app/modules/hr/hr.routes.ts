import { Routes } from '@angular/router';
import { HrShellComponent } from './hr-shell/hr-shell.component';

export const HR_ROUTES: Routes = [
  {
    path: '',
    component: HrShellComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./dashboard/hr-dashboard.component').then(m => m.HrDashboardComponent)
      },
      {
        path: 'students',
        loadComponent: () =>
          import('./students/hr-student-list.component').then(m => m.HrStudentListComponent)
      },
      {
        path: 'interviews',
        loadComponent: () =>
          import('./interviews/interview-schedule.component')
            .then(m => m.InterviewScheduleComponent)
      },
      {
        path: 'announcements',
        loadComponent: () =>
          import('./announcements/hr-announcements.component')
            .then(m => m.HrAnnouncementsComponent)
      }
    ]
  }
];
