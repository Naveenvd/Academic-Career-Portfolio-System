import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HrApiService } from '../../../core/services/hr-api.service';

interface ActionCard {
  label:  string;
  icon:   string;
  route:  string;
  accent: string;
  bg:     string;
  desc:   string;
}

@Component({
  selector: 'app-hr-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    MatIconModule, MatButtonModule, MatProgressSpinnerModule
  ],
  template: `
    <!-- Header -->
    <div class="page-header">
      <div class="header-left">
        <h1>HR Dashboard</h1>
        <p>Discover talent and manage your recruitment pipeline</p>
      </div>
      <div class="date-chip">
        <mat-icon>calendar_today</mat-icon>
        <span>{{ today }}</span>
      </div>
    </div>

    <!-- Loading -->
    <div *ngIf="loading" class="loading-state">
      <mat-spinner diameter="40"></mat-spinner>
      <span>Loading…</span>
    </div>

    <ng-container *ngIf="!loading">

      <!-- Stats -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon-wrap" style="background:#DBEAFE">
            <mat-icon style="color:#2563EB">school</mat-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.totalApprovedStudents ?? 0 }}</div>
            <div class="stat-label">Available Students</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon-wrap" style="background:#EDE9FE">
            <mat-icon style="color:#7C3AED">event</mat-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.myInterviews ?? 0 }}</div>
            <div class="stat-label">Scheduled Interviews</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon-wrap" style="background:#D1FAE5">
            <mat-icon style="color:#059669">campaign</mat-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.myAnnouncements ?? 0 }}</div>
            <div class="stat-label">Announcements Sent</div>
          </div>
        </div>
      </div>

      <!-- Action cards -->
      <div class="section-title">Quick Actions</div>
      <div class="action-grid">
        <a *ngFor="let ac of actionCards"
           class="action-card"
           [routerLink]="ac.route">
          <div class="ac-icon-wrap" [style.background]="ac.bg">
            <mat-icon [style.color]="ac.accent">{{ ac.icon }}</mat-icon>
          </div>
          <div class="ac-label">{{ ac.label }}</div>
          <div class="ac-desc">{{ ac.desc }}</div>
          <div class="ac-link">
            <span>Go now</span>
            <mat-icon>arrow_forward</mat-icon>
          </div>
        </a>
      </div>

    </ng-container>
  `,
  styles: [`
    :host { display: block; font-family: 'Inter', sans-serif; }

    /* Header */
    .page-header {
      display: flex; align-items: flex-start; justify-content: space-between;
      margin-bottom: 28px;
    }
    .page-header h1 { font-size: 22px; font-weight: 800; color: #0F172A; margin: 0 0 4px; }
    .page-header p  { font-size: 13px; color: #64748B; margin: 0; }
    .date-chip {
      display: flex; align-items: center; gap: 6px;
      padding: 6px 12px; background: white; border: 1px solid #E2E8F0;
      border-radius: 8px; font-size: 12px; color: #64748B;
      mat-icon { font-size: 14px; width: 14px; height: 14px; }
    }

    /* Loading */
    .loading-state {
      display: flex; flex-direction: column; align-items: center;
      gap: 12px; padding: 80px 0; color: #64748B; font-size: 14px;
    }

    /* Stats */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-bottom: 28px;
    }
    .stat-card {
      background: white; border: 1px solid #E2E8F0; border-radius: 16px;
      padding: 20px; display: flex; align-items: center; gap: 14px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }
    .stat-icon-wrap {
      width: 48px; height: 48px; border-radius: 12px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      mat-icon { font-size: 24px; width: 24px; height: 24px; }
    }
    .stat-value { font-size: 30px; font-weight: 800; color: #0F172A; line-height: 1; }
    .stat-label { font-size: 12px; color: #64748B; margin-top: 4px; font-weight: 500; }

    /* Section title */
    .section-title {
      font-size: 13px; font-weight: 700; color: #64748B;
      text-transform: uppercase; letter-spacing: 0.07em;
      margin-bottom: 14px;
    }

    /* Action grid */
    .action-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }
    .action-card {
      background: white; border: 1px solid #E2E8F0; border-radius: 16px;
      padding: 24px 20px; text-decoration: none; display: flex; flex-direction: column;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
      transition: box-shadow 0.2s, transform 0.2s;
      &:hover { box-shadow: 0 8px 24px rgba(0,0,0,0.09); transform: translateY(-3px); }
    }
    .ac-icon-wrap {
      width: 48px; height: 48px; border-radius: 14px; margin-bottom: 14px;
      display: flex; align-items: center; justify-content: center;
      mat-icon { font-size: 24px; width: 24px; height: 24px; }
    }
    .ac-label { font-size: 15px; font-weight: 700; color: #0F172A; margin-bottom: 6px; }
    .ac-desc  { font-size: 13px; color: #64748B; line-height: 1.5; flex: 1; margin-bottom: 16px; }
    .ac-link  {
      display: flex; align-items: center; gap: 4px;
      font-size: 12px; font-weight: 600; color: #0891B2;
      mat-icon { font-size: 14px; width: 14px; height: 14px; }
    }

    @media (max-width: 900px) {
      .stats-grid, .action-grid { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 600px) {
      .stats-grid, .action-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class HrDashboardComponent implements OnInit {
  private api = inject(HrApiService);
  loading = true;
  stats: any = {};

  get today(): string {
    return new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }

  actionCards: ActionCard[] = [
    {
      label:  'Browse Students',
      icon:   'school',
      route:  '../students',
      accent: '#2563EB',
      bg:     '#DBEAFE',
      desc:   'Filter by skills, CGPA, department and more to find the right candidates.'
    },
    {
      label:  'Schedule Interview',
      icon:   'event_available',
      route:  '../interviews',
      accent: '#7C3AED',
      bg:     '#EDE9FE',
      desc:   'Create and manage interview slots for shortlisted students.'
    },
    {
      label:  'Announcements',
      icon:   'campaign',
      route:  '../announcements',
      accent: '#059669',
      bg:     '#D1FAE5',
      desc:   'Post targeted announcements to groups of matching students.'
    },
  ];

  ngOnInit(): void {
    this.api.getDashboardStats().subscribe({
      next: s => { this.stats = s; this.loading = false; },
      error: ()  => { this.loading = false; }
    });
  }
}
