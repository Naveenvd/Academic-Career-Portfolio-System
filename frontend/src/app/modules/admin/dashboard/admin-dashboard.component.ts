import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NgChartsModule } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { AdminApiService } from '../../../core/services/admin-api.service';

interface StatCard {
  label:   string;
  value:   number | string;
  icon:    string;
  accent:  string;
  bg:      string;
  route:   string;
  trend?:  string;
}

interface QuickAction {
  label:  string;
  icon:   string;
  route:  string;
  accent: string;
  bg:     string;
  desc:   string;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    MatIconModule, MatButtonModule, MatProgressSpinnerModule, NgChartsModule
  ],
  template: `
    <!-- Header -->
    <div class="page-header">
      <div class="header-left">
        <h1>Dashboard</h1>
        <p>Welcome back — here's what's happening today</p>
      </div>
      <div class="header-right">
        <div class="date-chip">
          <mat-icon>calendar_today</mat-icon>
          <span>{{ today }}</span>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div *ngIf="loading" class="loading-state">
      <mat-spinner diameter="40"></mat-spinner>
      <span>Loading dashboard…</span>
    </div>

    <ng-container *ngIf="!loading">

      <!-- Stat cards -->
      <div class="stats-grid">
        <a *ngFor="let s of statCards"
           class="stat-card"
           [routerLink]="s.route">
          <div class="stat-icon-wrap" [style.background]="s.bg">
            <mat-icon [style.color]="s.accent">{{ s.icon }}</mat-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ s.value }}</div>
            <div class="stat-label">{{ s.label }}</div>
          </div>
          <mat-icon class="stat-arrow">arrow_forward</mat-icon>
        </a>
      </div>

      <!-- Content row -->
      <div class="content-row">

        <!-- Chart -->
        <div class="card chart-card">
          <div class="card-header">
            <div class="card-title-row">
              <div class="card-icon" style="background:#DBEAFE">
                <mat-icon style="color:#2563EB">pie_chart</mat-icon>
              </div>
              <div>
                <div class="card-title">Overview</div>
                <div class="card-sub">Snapshot of all key metrics</div>
              </div>
            </div>
          </div>
          <div class="chart-wrap">
            <canvas baseChart [data]="pieData" [options]="pieOptions" type="doughnut" height="220"></canvas>
          </div>
        </div>

        <!-- Quick actions -->
        <div class="card actions-card">
          <div class="card-header">
            <div class="card-title-row">
              <div class="card-icon" style="background:#D1FAE5">
                <mat-icon style="color:#059669">bolt</mat-icon>
              </div>
              <div>
                <div class="card-title">Quick Actions</div>
                <div class="card-sub">Jump to key workflows</div>
              </div>
            </div>
          </div>
          <div class="quick-actions">
            <a *ngFor="let qa of quickActions"
               class="qa-item"
               [routerLink]="qa.route">
              <div class="qa-icon" [style.background]="qa.bg">
                <mat-icon [style.color]="qa.accent">{{ qa.icon }}</mat-icon>
              </div>
              <div class="qa-text">
                <div class="qa-label">{{ qa.label }}</div>
                <div class="qa-desc">{{ qa.desc }}</div>
              </div>
              <mat-icon class="qa-arrow">chevron_right</mat-icon>
            </a>
          </div>
        </div>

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
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }
    .stat-card {
      background: white; border: 1px solid #E2E8F0; border-radius: 16px;
      padding: 20px; display: flex; align-items: center; gap: 14px;
      text-decoration: none; cursor: pointer;
      transition: box-shadow 0.2s, transform 0.2s;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
      &:hover { box-shadow: 0 6px 20px rgba(0,0,0,0.09); transform: translateY(-2px); }
    }
    .stat-icon-wrap {
      width: 48px; height: 48px; border-radius: 12px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      mat-icon { font-size: 24px; width: 24px; height: 24px; }
    }
    .stat-info { flex: 1; min-width: 0; }
    .stat-value { font-size: 28px; font-weight: 800; color: #0F172A; line-height: 1; }
    .stat-label { font-size: 12px; color: #64748B; margin-top: 4px; font-weight: 500; }
    .stat-arrow { color: #CBD5E1; font-size: 18px; width: 18px; height: 18px; }

    /* Content row */
    .content-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }

    .card {
      background: white; border: 1px solid #E2E8F0; border-radius: 16px;
      overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }
    .card-header { padding: 20px 20px 16px; border-bottom: 1px solid #F1F5F9; }
    .card-title-row { display: flex; align-items: center; gap: 12px; }
    .card-icon {
      width: 38px; height: 38px; border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      mat-icon { font-size: 18px; width: 18px; height: 18px; }
    }
    .card-title { font-size: 15px; font-weight: 700; color: #0F172A; }
    .card-sub   { font-size: 12px; color: #94A3B8; margin-top: 2px; }

    /* Chart */
    .chart-wrap { padding: 16px 20px; display: flex; justify-content: center; }

    /* Quick actions */
    .quick-actions { display: flex; flex-direction: column; }
    .qa-item {
      display: flex; align-items: center; gap: 12px;
      padding: 14px 20px; text-decoration: none;
      border-bottom: 1px solid #F8FAFC;
      transition: background 0.15s;
      &:last-child { border-bottom: none; }
      &:hover { background: #F8FAFC; }
    }
    .qa-icon {
      width: 38px; height: 38px; border-radius: 10px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      mat-icon { font-size: 18px; width: 18px; height: 18px; }
    }
    .qa-text { flex: 1; }
    .qa-label { font-size: 13px; font-weight: 600; color: #0F172A; }
    .qa-desc  { font-size: 11px; color: #94A3B8; margin-top: 2px; }
    .qa-arrow { color: #CBD5E1; font-size: 18px; width: 18px; height: 18px; }

    @media (max-width: 1100px) {
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 768px) {
      .stats-grid { grid-template-columns: 1fr; }
      .content-row { grid-template-columns: 1fr; }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private api = inject(AdminApiService);
  loading = true;
  statCards: StatCard[] = [];

  get today(): string {
    return new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  }

  quickActions: QuickAction[] = [
    { label: 'Review Requests',  icon: 'pending_actions', route: '../update-requests', accent: '#D97706', bg: '#FEF3C7', desc: 'Approve or reject pending updates' },
    { label: 'New Announcement', icon: 'campaign',        route: '../announcements',   accent: '#7C3AED', bg: '#EDE9FE', desc: 'Broadcast to filtered students' },
    { label: 'Search Students',  icon: 'school',          route: '../students',        accent: '#2563EB', bg: '#DBEAFE', desc: 'Filter and browse student profiles' },
    { label: 'Add HR Account',   icon: 'person_add',      route: '../hr-management',   accent: '#059669', bg: '#D1FAE5', desc: 'Create a new recruiter account' },
  ];

  pieData: ChartData<'doughnut'> = {
    labels: ['Approved', 'Pending Requests', 'HR Accounts'],
    datasets: [{
      data: [0, 0, 0],
      backgroundColor: ['#059669', '#D97706', '#2563EB'],
      borderWidth: 0,
      hoverOffset: 6
    }]
  };

  pieOptions: ChartOptions<'doughnut'> = {
    plugins: {
      legend: {
        position: 'bottom',
        labels: { font: { family: 'Inter', size: 12 }, padding: 16 }
      }
    },
    cutout: '65%'
  };

  ngOnInit(): void {
    this.api.getDashboardStats().subscribe(stats => {
      this.statCards = [
        { label: 'Total Students',    value: stats.totalStudents,         icon: 'school',          accent: '#2563EB', bg: '#DBEAFE', route: '../students'        },
        { label: 'Approved Profiles', value: stats.approvedProfiles,      icon: 'verified_user',   accent: '#059669', bg: '#D1FAE5', route: '../students'        },
        { label: 'Pending Requests',  value: stats.pendingUpdateRequests, icon: 'pending_actions', accent: '#D97706', bg: '#FEF3C7', route: '../update-requests' },
        { label: 'Total HRs',         value: stats.totalHrs,              icon: 'work',            accent: '#7C3AED', bg: '#EDE9FE', route: '../hr-management'   },
      ];
      this.pieData = {
        ...this.pieData,
        datasets: [{
          data: [stats.approvedProfiles, stats.pendingUpdateRequests, stats.totalHrs],
          backgroundColor: ['#059669', '#D97706', '#2563EB'],
          borderWidth: 0,
          hoverOffset: 6
        }]
      };
      this.loading = false;
    });
  }
}
