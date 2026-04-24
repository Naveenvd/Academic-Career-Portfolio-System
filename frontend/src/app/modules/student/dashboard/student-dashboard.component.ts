import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { StudentApiService } from '../../../core/services/student-api.service';
import { StudentProfile } from '../../../core/models/student.model';
import { environment } from '../../../../environments/environment';

interface StatCard {
  label: string;
  value: string | number;
  icon: string;
  colorClass: string;
  sublabel?: string;
}

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    MatIconModule, MatButtonModule, MatProgressBarModule, MatTooltipModule
  ],
  template: `
    <!-- Loading -->
    <div *ngIf="!profile" class="loading-shimmer">
      <div class="shimmer-header"></div>
      <div class="shimmer-grid">
        <div class="shimmer-card" *ngFor="let i of [1,2,3,4]"></div>
      </div>
    </div>

    <!-- Content -->
    <div *ngIf="profile">

      <!-- ── Hero header ─────────────────────────────── -->
      <div class="hero">
        <div class="hero-left">
          <div class="hero-avatar">
            <img *ngIf="profile.profileImage"
                 [src]="photoUrl(profile.profileImage)"
                 alt="Profile photo"
                 class="hero-avatar-img">
            <span *ngIf="!profile.profileImage" class="hero-avatar-initials">
              {{ initials() }}
            </span>
          </div>
          <div class="hero-info">
            <h1>Welcome back, <span class="accent">{{ profile.firstName || 'Student' }}</span>!</h1>
            <p class="hero-sub">
              <mat-icon class="inline-icon">school</mat-icon>
              {{ profile.department || 'Department not set' }}
              <span class="dot">·</span>
              {{ profile.collegeName || 'College not set' }}
            </p>
            <div class="status-chip"
                 [class.approved]="profile.approved"
                 [class.pending]="!profile.approved">
              <mat-icon>{{ profile.approved ? 'verified' : 'schedule' }}</mat-icon>
              {{ profile.approved ? 'Profile Approved' : 'Pending Approval' }}
            </div>
          </div>
        </div>
        <a mat-flat-button color="primary" routerLink="../profile/edit" class="update-btn">
          <mat-icon>edit</mat-icon> Update Profile
        </a>
      </div>

      <!-- ── Stat cards ──────────────────────────────── -->
      <div class="stats-grid">
        <div *ngFor="let card of statCards" class="stat-card {{ card.colorClass }}">
          <div class="stat-icon-wrap">
            <mat-icon>{{ card.icon }}</mat-icon>
          </div>
          <div class="stat-body">
            <div class="stat-value">{{ card.value }}</div>
            <div class="stat-label">{{ card.label }}</div>
            <div *ngIf="card.sublabel" class="stat-sublabel">{{ card.sublabel }}</div>
          </div>
        </div>
      </div>

      <!-- ── Profile completion ──────────────────────── -->
      <div class="card mb-20">
        <div class="card-header">
          <div class="card-title">
            <mat-icon>insights</mat-icon>
            Profile Completeness
          </div>
          <span class="completion-pct" [class.complete]="completionPct === 100">
            {{ completionPct }}%
          </span>
        </div>
        <div class="card-body">
          <mat-progress-bar
            mode="determinate"
            [value]="completionPct"
            [color]="completionPct >= 80 ? 'primary' : 'warn'">
          </mat-progress-bar>
          <div class="completion-steps">
            <div *ngFor="let step of completionSteps" class="step-item" [class.done]="step.done">
              <mat-icon>{{ step.done ? 'check_circle' : 'radio_button_unchecked' }}</mat-icon>
              <span>{{ step.label }}</span>
            </div>
          </div>
          <p *ngIf="completionPct < 100" class="completion-hint">
            <a routerLink="../profile/edit">Complete your profile</a> to improve your recruiter visibility.
          </p>
        </div>
      </div>

      <!-- ── Skills + Platforms ──────────────────────── -->
      <div class="two-col">

        <!-- Skills -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><mat-icon>code</mat-icon> Skills</div>
            <a mat-button color="primary" routerLink="../profile/edit" class="card-link">
              <mat-icon>edit</mat-icon>
            </a>
          </div>
          <div class="card-body">
            <div class="skills-wrap" *ngIf="profile.skills?.length; else noSkills">
              <span *ngFor="let s of profile.skills" class="skill-chip">{{ s }}</span>
            </div>
            <ng-template #noSkills>
              <div class="mini-empty">
                <mat-icon>code_off</mat-icon>
                <span>No skills added yet. <a routerLink="../profile/edit">Add skills</a></span>
              </div>
            </ng-template>
          </div>
        </div>

        <!-- Platform links -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><mat-icon>link</mat-icon> Coding Profiles</div>
            <a mat-button color="primary" routerLink="../profile/edit" class="card-link">
              <mat-icon>edit</mat-icon>
            </a>
          </div>
          <div class="card-body">
            <div class="platforms-wrap" *ngIf="hasLinks(); else noLinks">
              <ng-container *ngFor="let p of platformDefs">
                <a *ngIf="getLink(p.key)"
                   [href]="getLink(p.key)"
                   target="_blank"
                   class="platform-pill"
                   [style.background]="p.bg"
                   [style.color]="p.color">
                  <mat-icon>{{ p.icon }}</mat-icon>
                  {{ p.label }}
                </a>
              </ng-container>
            </div>
            <ng-template #noLinks>
              <div class="mini-empty">
                <mat-icon>link_off</mat-icon>
                <span>No platform links. <a routerLink="../profile/edit">Add now</a></span>
              </div>
            </ng-template>
          </div>
        </div>

      </div>

      <!-- ── Recent Certifications ───────────────────── -->
      <div class="card" *ngIf="profile.certifications?.length">
        <div class="card-header">
          <div class="card-title"><mat-icon>workspace_premium</mat-icon> Certifications</div>
          <span class="card-count">{{ profile.certifications!.length }}</span>
        </div>
        <div class="card-body cert-list">
          <div *ngFor="let c of profile.certifications!.slice(0,4)" class="cert-row">
            <div class="cert-icon"><mat-icon>verified</mat-icon></div>
            <div class="cert-info">
              <span class="cert-name">{{ c.certName }}</span>
              <a *ngIf="c.verificationUrl" [href]="c.verificationUrl" target="_blank"
                 class="cert-link">View certificate</a>
            </div>
          </div>
          <p *ngIf="profile.certifications!.length > 4" class="show-more">
            +{{ profile.certifications!.length - 4 }} more ·
            <a routerLink="../profile">View all</a>
          </p>
        </div>
      </div>

    </div>
  `,
  styles: [`
    /* ── Loading shimmer ─────────────────────────────── */
    @keyframes shimmer {
      0%   { background-position: -600px 0; }
      100% { background-position:  600px 0; }
    }
    .shimmer-base {
      background: linear-gradient(90deg, #E2E8F0 25%, #F1F5F9 50%, #E2E8F0 75%);
      background-size: 1200px 100%;
      animation: shimmer 1.5s infinite;
      border-radius: 12px;
    }
    .loading-shimmer { display: flex; flex-direction: column; gap: 16px; }
    .shimmer-header  { @extend .shimmer-base; height: 88px; }
    .shimmer-grid    { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; }
    .shimmer-card    { @extend .shimmer-base; height: 100px; }

    /* ── Hero ────────────────────────────────────────── */
    .hero {
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 16px;
      padding: 24px 28px;
      margin-bottom: 24px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.07);
    }
    .hero-left { display: flex; align-items: center; gap: 20px; }
    .hero-avatar {
      width: 72px; height: 72px;
      border-radius: 50%;
      background: linear-gradient(135deg, #DBEAFE, #EDE9FE);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      overflow: hidden;
    }
    .hero-avatar-img { width: 100%; height: 100%; object-fit: cover; }
    .hero-avatar-initials {
      font-size: 24px; font-weight: 700;
      background: linear-gradient(135deg, #2563EB, #7C3AED);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .hero-info h1 {
      font-size: 20px; font-weight: 700; color: #0F172A;
      margin-bottom: 6px;
    }
    .accent { color: #2563EB; }
    .hero-sub {
      font-size: 13px; color: #64748B;
      display: flex; align-items: center; gap: 4px;
      margin-bottom: 10px;
    }
    .inline-icon { font-size: 14px; width: 14px; height: 14px; }
    .dot { color: #CBD5E1; }
    .status-chip {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 4px 12px; border-radius: 100px;
      font-size: 12px; font-weight: 600;
      mat-icon { font-size: 14px; width: 14px; height: 14px; }
    }
    .status-chip.approved { background: #D1FAE5; color: #065F46; }
    .status-chip.pending  { background: #FEF3C7; color: #92400E; }
    .update-btn { border-radius: 10px !important; gap: 4px; }

    /* ── Stat cards ──────────────────────────────────── */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 20px;
    }
    .stat-card {
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 14px;
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }
    .stat-icon-wrap {
      width: 48px; height: 48px;
      border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      background: var(--stat-bg, #DBEAFE);
      flex-shrink: 0;
      mat-icon { font-size: 22px; width: 22px; height: 22px; color: var(--stat-color, #2563EB); }
    }
    .stat-value  { font-size: 24px; font-weight: 800; color: #0F172A; line-height: 1.1; }
    .stat-label  { font-size: 13px; font-weight: 500; color: #64748B; margin-top: 2px; }
    .stat-sublabel { font-size: 11px; color: #94A3B8; margin-top: 1px; }

    /* Stat color variants */
    .stat-blue   { --stat-color: #2563EB; --stat-bg: #DBEAFE; }
    .stat-green  { --stat-color: #059669; --stat-bg: #D1FAE5; }
    .stat-purple { --stat-color: #7C3AED; --stat-bg: #EDE9FE; }
    .stat-orange { --stat-color: #EA580C; --stat-bg: #FFEDD5; }

    /* ── Cards ───────────────────────────────────────── */
    .card {
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 14px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }
    .mb-20 { margin-bottom: 20px; }
    .card-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 18px 20px 12px;
      border-bottom: 1px solid #F1F5F9;
    }
    .card-title {
      font-size: 14px; font-weight: 600; color: #0F172A;
      display: flex; align-items: center; gap: 8px;
      mat-icon { font-size: 18px; width: 18px; height: 18px; color: #2563EB; }
    }
    .card-link {
      min-width: 0 !important; padding: 4px 8px !important;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
    }
    .card-count {
      background: #F1F5F9; color: #475569;
      font-size: 12px; font-weight: 600;
      padding: 2px 8px; border-radius: 100px;
    }
    .card-body { padding: 16px 20px 20px; }

    /* Completion */
    .completion-pct {
      font-size: 16px; font-weight: 700; color: #D97706;
      &.complete { color: #059669; }
    }
    mat-progress-bar { border-radius: 4px; height: 8px !important; }
    .completion-steps {
      display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-top: 16px;
    }
    .step-item {
      display: flex; align-items: center; gap: 4px;
      font-size: 11px; color: #94A3B8; white-space: nowrap; overflow: hidden;
      mat-icon { font-size: 14px; width: 14px; height: 14px; color: #94A3B8; flex-shrink: 0; }
      span { overflow: hidden; text-overflow: ellipsis; }
    }
    .step-item.done { color: #059669; }
    .step-item.done mat-icon { color: #059669; }
    .completion-hint {
      margin-top: 12px; font-size: 12px; color: #64748B;
      a { color: #2563EB; text-decoration: none; font-weight: 500; }
    }

    /* Two-col grid */
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }

    /* Skills */
    .skills-wrap { display: flex; flex-wrap: wrap; gap: 8px; }
    .skill-chip {
      display: inline-flex; align-items: center;
      padding: 5px 12px; border-radius: 100px;
      background: #EFF6FF; color: #1D4ED8;
      font-size: 12px; font-weight: 500;
    }

    /* Platforms */
    .platforms-wrap { display: flex; flex-wrap: wrap; gap: 8px; }
    .platform-pill {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 7px 14px; border-radius: 8px;
      font-size: 12px; font-weight: 600;
      text-decoration: none; transition: all 0.15s ease;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
      &:hover { transform: translateY(-1px); filter: brightness(0.92); }
    }

    /* Certifications */
    .cert-list { display: flex; flex-direction: column; gap: 0; }
    .cert-row {
      display: flex; align-items: center; gap: 12px;
      padding: 10px 0; border-bottom: 1px solid #F1F5F9;
      &:last-child { border-bottom: none; }
    }
    .cert-icon {
      width: 34px; height: 34px; border-radius: 8px;
      background: #FEF3C7; display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      mat-icon { font-size: 18px; width: 18px; height: 18px; color: #D97706; }
    }
    .cert-info { display: flex; flex-direction: column; gap: 2px; }
    .cert-name { font-size: 13px; font-weight: 500; color: #0F172A; }
    .cert-link { font-size: 12px; color: #2563EB; text-decoration: none; }
    .show-more { font-size: 12px; color: #64748B; margin-top: 8px; padding-top: 8px;
                 border-top: 1px solid #F1F5F9;
                 a { color: #2563EB; text-decoration: none; font-weight: 500; } }

    .mini-empty {
      display: flex; align-items: center; gap: 8px;
      color: #94A3B8; font-size: 13px; padding: 8px 0;
      mat-icon { font-size: 20px; width: 20px; height: 20px; }
      a { color: #2563EB; text-decoration: none; font-weight: 500; }
    }
  `]
})
export class StudentDashboardComponent implements OnInit {
  private api = inject(StudentApiService);
  profile: StudentProfile | null = null;
  completionPct = 0;
  statCards: StatCard[] = [];

  readonly completionSteps: { label: string; done: boolean }[] = [];

  readonly platformDefs = [
    { key: 'github',     label: 'GitHub',     icon: 'code',         bg: '#24292e', color: '#fff' },
    { key: 'leetcode',   label: 'LeetCode',   icon: 'laptop_mac',   bg: '#FFA116', color: '#fff' },
    { key: 'gfg',        label: 'GFG',        icon: 'school',       bg: '#2F8D46', color: '#fff' },
    { key: 'hackerrank', label: 'HackerRank', icon: 'terminal',     bg: '#1BA94C', color: '#fff' },
    { key: 'codechef',   label: 'CodeChef',   icon: 'restaurant_menu', bg: '#5B4638', color: '#fff' },
    { key: 'codeforces', label: 'Codeforces', icon: 'sports_esports', bg: '#1F8AD2', color: '#fff' },
  ];

  ngOnInit(): void {
    this.api.getProfile().subscribe(p => {
      this.profile = p;
      this.buildStats();
      this.buildCompletion();
    });
  }

  initials(): string {
    const f = this.profile?.firstName?.[0] ?? '';
    const l = this.profile?.lastName?.[0] ?? '';
    return (f + l).toUpperCase() || '?';
  }

  photoUrl(path: string | null): string {
    return path ? `${environment.apiUrl}${path}` : '';
  }

  getLink(key: string): string | undefined {
    return (this.profile?.platformLinks as any)?.[key];
  }

  hasLinks(): boolean {
    const pl = this.profile?.platformLinks;
    return !!(pl && Object.values(pl).some(v => !!v));
  }

  private buildStats(): void {
    const p = this.profile!;
    this.statCards = [
      {
        label: 'CGPA',
        value: p.cgpa ?? '—',
        icon: 'grade',
        colorClass: 'stat-blue',
        sublabel: p.cgpa ? `out of 10.0` : 'Not set'
      },
      {
        label: 'Skills',
        value: p.skills?.length ?? 0,
        icon: 'code',
        colorClass: 'stat-green',
        sublabel: p.skills?.length ? 'Technical skills' : 'Add skills'
      },
      {
        label: 'Certifications',
        value: p.certifications?.length ?? 0,
        icon: 'workspace_premium',
        colorClass: 'stat-purple',
        sublabel: 'Certificates earned'
      },
      {
        label: 'Internships',
        value: p.internships?.length ?? 0,
        icon: 'work',
        colorClass: 'stat-orange',
        sublabel: 'Work experiences'
      },
    ];
  }

  private buildCompletion(): void {
    const p = this.profile!;
    const steps = [
      { label: 'Name set',        done: !!(p.firstName && p.lastName) },
      { label: 'Phone added',     done: !!p.phone },
      { label: 'Date of birth',   done: !!p.dob },
      { label: '10th details',    done: !!p.tenthSchool },
      { label: '12th details',    done: !!p.twelfthSchool },
      { label: 'College info',    done: !!p.collegeName },
      { label: 'CGPA entered',    done: !!p.cgpa },
      { label: 'Skills added',    done: (p.skills?.length ?? 0) > 0 },
      { label: 'Certification',   done: (p.certifications?.length ?? 0) > 0 },
      { label: 'GitHub linked',   done: !!p.platformLinks?.github },
    ];
    (this as any).completionSteps = steps;
    this.completionPct = Math.round(steps.filter(s => s.done).length / steps.length * 100);
  }
}
