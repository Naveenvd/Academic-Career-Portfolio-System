import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AdminApiService } from '../../../core/services/admin-api.service';
import { StudentProfile } from '../../../core/models/student.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatIconModule, MatButtonModule,
    MatSnackBarModule, MatPaginatorModule, MatTooltipModule
  ],
  template: `
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-left">
        <div class="header-icon"><mat-icon>school</mat-icon></div>
        <div>
          <h1>Student Directory</h1>
          <p>{{ totalElements }} students found</p>
        </div>
      </div>
      <button class="filter-toggle-btn" (click)="showFilter = !showFilter">
        <mat-icon>{{ showFilter ? 'filter_list_off' : 'filter_list' }}</mat-icon>
        {{ showFilter ? 'Hide Filters' : 'Show Filters' }}
      </button>
    </div>

    <!-- Filter Panel -->
    <div class="filter-panel" *ngIf="showFilter">
      <form [formGroup]="filterForm" (ngSubmit)="applyFilter()">
        <div class="filter-grid">
          <div class="filter-field">
            <label>Name</label>
            <input formControlName="name" placeholder="First or last name">
          </div>
          <div class="filter-field">
            <label>Department</label>
            <input formControlName="department" placeholder="CSE, ECE, IT…">
          </div>
          <div class="filter-field">
            <label>Degree</label>
            <input formControlName="degree" placeholder="B.E, B.Tech, MCA…">
          </div>
          <div class="filter-field">
            <label>Location</label>
            <input formControlName="location" placeholder="City or state">
          </div>
          <div class="filter-field">
            <label>Min CGPA</label>
            <input type="number" formControlName="minCgpa" min="0" max="10" step="0.1" placeholder="7.5">
          </div>
          <div class="filter-field">
            <label>Max CGPA</label>
            <input type="number" formControlName="maxCgpa" min="0" max="10" step="0.1" placeholder="10">
          </div>
          <div class="filter-field">
            <label>Min 10th %</label>
            <input type="number" formControlName="minTenthPercentage" placeholder="80">
          </div>
          <div class="filter-field">
            <label>Min 12th %</label>
            <input type="number" formControlName="minTwelfthPercentage" placeholder="80">
          </div>
          <div class="filter-field">
            <label>Min Age</label>
            <input type="number" formControlName="minAge" placeholder="18">
          </div>
          <div class="filter-field">
            <label>Max Age</label>
            <input type="number" formControlName="maxAge" placeholder="26">
          </div>
          <div class="filter-field">
            <label>Graduation Year (from)</label>
            <input type="number" formControlName="graduationYearFrom" placeholder="2025">
          </div>
          <div class="filter-field">
            <label>Graduation Year (to)</label>
            <input type="number" formControlName="graduationYearTo" placeholder="2026">
          </div>
          <div class="filter-field">
            <label>Skills (comma-separated)</label>
            <input formControlName="skillsRaw" placeholder="Java, Angular, SQL">
          </div>
          <div class="filter-field">
            <label>Certification Name</label>
            <input formControlName="certificationName" placeholder="AWS, Google Cloud…">
          </div>
          <div class="filter-field">
            <label>Internship Role</label>
            <input formControlName="internshipRole" placeholder="Developer, Analyst…">
          </div>
        </div>
        <div class="filter-actions">
          <button type="submit" class="btn-search">
            <mat-icon>search</mat-icon> Search
          </button>
          <button type="button" class="btn-clear" (click)="clearFilter()">
            <mat-icon>clear</mat-icon> Clear
          </button>
        </div>
      </form>
    </div>

    <!-- Loading state -->
    <div *ngIf="loading" class="loading-rows">
      <div class="skeleton-row" *ngFor="let i of [1,2,3,4,5,6]"></div>
    </div>

    <!-- Error state -->
    <div *ngIf="error && !loading" class="error-card">
      <mat-icon>error_outline</mat-icon>
      <h3>Failed to load students</h3>
      <p>{{ error }}</p>
      <button class="btn-search" (click)="load()"><mat-icon>refresh</mat-icon> Retry</button>
    </div>

    <!-- Empty state -->
    <div *ngIf="!loading && !error && students.length === 0" class="empty-card">
      <div class="empty-icon"><mat-icon>group_off</mat-icon></div>
      <h3>No students found</h3>
      <p>Try adjusting your filters or check back later.</p>
    </div>

    <!-- Student grid -->
    <div class="student-grid" *ngIf="!loading && !error && students.length > 0">
      <div *ngFor="let s of students" class="student-card" (click)="viewStudent(s)">
        <!-- Avatar -->
        <div class="card-avatar-wrap">
          <img *ngIf="photoUrl(s.profileImage)" [src]="photoUrl(s.profileImage)"
               class="card-photo" alt="photo">
          <div *ngIf="!photoUrl(s.profileImage)" class="card-avatar">{{ initial(s) }}</div>
          <span class="status-dot" [class.approved]="s.approved"
                matTooltip="{{ s.approved ? 'Approved' : 'Pending' }}"></span>
        </div>
        <!-- Info -->
        <div class="card-body">
          <div class="card-name">{{ s.firstName || '—' }} {{ s.lastName || '' }}</div>
          <div class="card-email">{{ s.email }}</div>
          <div class="card-meta">
            <span class="meta-tag dept">{{ s.department || 'N/A' }}</span>
            <span class="meta-tag cgpa">CGPA {{ s.cgpa || '—' }}</span>
          </div>
          <div class="card-skills" *ngIf="s.skills?.length">
            <span *ngFor="let sk of s.skills.slice(0,3)" class="skill-pill">{{ sk }}</span>
            <span *ngIf="s.skills.length > 3" class="skill-pill more">+{{ s.skills.length - 3 }}</span>
          </div>
        </div>
        <!-- Actions -->
        <div class="card-actions">
          <button mat-icon-button class="view-btn" matTooltip="View full profile"
                  (click)="viewStudent(s); $event.stopPropagation()">
            <mat-icon>open_in_new</mat-icon>
          </button>
          <button mat-icon-button class="feedback-btn" matTooltip="Send feedback"
                  (click)="sendFeedback(s); $event.stopPropagation()">
            <mat-icon>forum</mat-icon>
          </button>
        </div>
      </div>
    </div>

    <!-- Paginator -->
    <div class="paginator-wrap" *ngIf="totalElements > 20">
      <mat-paginator [length]="totalElements" [pageSize]="20"
                     [pageSizeOptions]="[10,20,50]" (page)="onPage($event)">
      </mat-paginator>
    </div>

    <!-- ── Detail side panel ──────────────────────────────────── -->
    <div class="overlay" *ngIf="selectedStudent" (click)="closeDetail()"></div>
    <div class="detail-panel" [class.open]="!!selectedStudent">
      <ng-container *ngIf="selectedStudent as s">
        <!-- Panel header -->
        <div class="dp-header">
          <button mat-icon-button (click)="closeDetail()"><mat-icon>close</mat-icon></button>
          <span class="dp-title">Student Profile</span>
          <button mat-icon-button class="feedback-btn" matTooltip="Send feedback"
                  (click)="sendFeedback(s)">
            <mat-icon>forum</mat-icon>
          </button>
        </div>

        <!-- Hero -->
        <div class="dp-hero">
          <div class="dp-avatar-wrap">
            <img *ngIf="photoUrl(s.profileImage)" [src]="photoUrl(s.profileImage)" class="dp-photo">
            <div *ngIf="!photoUrl(s.profileImage)" class="dp-avatar">{{ initial(s) }}</div>
          </div>
          <div class="dp-hero-info">
            <div class="dp-name">{{ s.firstName }} {{ s.lastName }}</div>
            <div class="dp-email">{{ s.email }}</div>
            <div class="dp-tags">
              <span class="tag-dept">{{ s.department }}</span>
              <span class="tag-degree">{{ s.degree }}</span>
              <span class="tag-approved" *ngIf="s.approved">✓ Approved</span>
              <span class="tag-pending"  *ngIf="!s.approved">⏳ Pending</span>
            </div>
          </div>
        </div>

        <!-- Body -->
        <div class="dp-body">

          <!-- Personal Info -->
          <div class="dp-section">
            <div class="dp-section-title"><mat-icon>person</mat-icon> Personal Info</div>
            <div class="dp-info-grid">
              <div class="dp-info-item"><span class="dp-lbl">Phone</span><span class="dp-val">{{ s.phone || '—' }}</span></div>
              <div class="dp-info-item"><span class="dp-lbl">Age</span><span class="dp-val">{{ s.age || '—' }}</span></div>
              <div class="dp-info-item"><span class="dp-lbl">Native</span><span class="dp-val">{{ s.nativeLocation || '—' }}</span></div>
              <div class="dp-info-item"><span class="dp-lbl">Current</span><span class="dp-val">{{ s.currentLocation || '—' }}</span></div>
            </div>
          </div>

          <!-- Academic -->
          <div class="dp-section">
            <div class="dp-section-title"><mat-icon>school</mat-icon> Academic</div>
            <div class="edu-cards">
              <div class="edu-card">
                <div class="edu-badge tenth">10th</div>
                <div class="edu-name">{{ s.tenthSchool || '—' }}</div>
                <div class="edu-meta">{{ s.tenthLocation }} · {{ s.tenthPercentage }}%</div>
              </div>
              <div class="edu-card">
                <div class="edu-badge twelfth">12th</div>
                <div class="edu-name">{{ s.twelfthSchool || '—' }}</div>
                <div class="edu-meta">{{ s.twelfthLocation }} · {{ s.twelfthPercentage }}%</div>
              </div>
              <div class="edu-card college">
                <div class="edu-badge college-badge">UG</div>
                <div class="edu-name">{{ s.collegeName || '—' }}</div>
                <div class="edu-meta">{{ s.department }} · CGPA {{ s.cgpa }}</div>
                <div class="edu-meta">{{ s.startYear }} – {{ s.endYear }}</div>
              </div>
            </div>
          </div>

          <!-- Skills -->
          <div class="dp-section" *ngIf="s.skills?.length">
            <div class="dp-section-title"><mat-icon>construction</mat-icon> Skills ({{ s.skills.length }})</div>
            <div class="skill-chips">
              <span *ngFor="let sk of s.skills" class="sk-chip">{{ sk }}</span>
            </div>
          </div>

          <!-- Certifications -->
          <div class="dp-section" *ngIf="s.certifications?.length">
            <div class="dp-section-title"><mat-icon>workspace_premium</mat-icon> Certifications</div>
            <div *ngFor="let c of s.certifications" class="cert-row">
              <mat-icon class="cert-ico">verified</mat-icon>
              <span class="cert-name">{{ c.certName }}</span>
              <a *ngIf="c.verificationUrl" [href]="c.verificationUrl" target="_blank" class="cert-link">
                <mat-icon>open_in_new</mat-icon>
              </a>
            </div>
          </div>

          <!-- Internships -->
          <div class="dp-section" *ngIf="s.internships?.length">
            <div class="dp-section-title"><mat-icon>work</mat-icon> Internships</div>
            <div *ngFor="let i of s.internships" class="intern-row">
              <div class="intern-icon-w"><mat-icon>business</mat-icon></div>
              <div>
                <div class="intern-company">{{ i.companyName }}</div>
                <div class="intern-role">{{ i.role }} · {{ i.duration }}</div>
              </div>
            </div>
          </div>

          <!-- Projects -->
          <div class="dp-section" *ngIf="s.projects?.length">
            <div class="dp-section-title"><mat-icon>rocket_launch</mat-icon> Projects ({{ s.projects.length }})</div>
            <div *ngFor="let proj of s.projects" class="project-row">
              <div class="proj-icon-w"><mat-icon>folder_code</mat-icon></div>
              <div class="proj-info">
                <div class="proj-name">{{ proj.projectName }}</div>
                <div class="proj-desc" *ngIf="proj.description">{{ proj.description }}</div>
                <div class="proj-links">
                  <a *ngIf="proj.githubUrl" [href]="proj.githubUrl" target="_blank" class="proj-link github-link">
                    <mat-icon>code</mat-icon> GitHub
                  </a>
                  <a *ngIf="proj.hostedUrl" [href]="proj.hostedUrl" target="_blank" class="proj-link live-link">
                    <mat-icon>open_in_new</mat-icon> View App
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- Platform Links -->
          <div class="dp-section" *ngIf="hasPlatforms(s)">
            <div class="dp-section-title"><mat-icon>link</mat-icon> Platform Links</div>
            <div class="platform-links">
              <a *ngIf="s.platformLinks?.github"     [href]="s.platformLinks!.github"     target="_blank" class="plat-link github">GitHub</a>
              <a *ngIf="s.platformLinks?.leetcode"   [href]="s.platformLinks!.leetcode"   target="_blank" class="plat-link leetcode">LeetCode</a>
              <a *ngIf="s.platformLinks?.gfg"        [href]="s.platformLinks!.gfg"        target="_blank" class="plat-link gfg">GFG</a>
              <a *ngIf="s.platformLinks?.hackerrank" [href]="s.platformLinks!.hackerrank" target="_blank" class="plat-link hr">HackerRank</a>
              <a *ngIf="s.platformLinks?.codechef"   [href]="s.platformLinks!.codechef"   target="_blank" class="plat-link cc">CodeChef</a>
              <a *ngIf="s.platformLinks?.codeforces" [href]="s.platformLinks!.codeforces" target="_blank" class="plat-link cf">Codeforces</a>
            </div>
          </div>

        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    :host { display: block; font-family: 'Inter', sans-serif; }

    /* ── Header ─────────────────────────────────────────────── */
    .page-header {
      display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;
    }
    .header-left { display: flex; align-items: center; gap: 14px; }
    .header-icon {
      width: 44px; height: 44px; border-radius: 12px;
      background: linear-gradient(135deg, #DBEAFE, #EDE9FE);
      display: flex; align-items: center; justify-content: center;
      mat-icon { color: #2563EB; font-size: 22px; width: 22px; height: 22px; }
    }
    h1 { font-size: 20px; font-weight: 700; color: #0F172A; margin: 0 0 2px; }
    .page-header p { font-size: 13px; color: #64748B; margin: 0; }
    .filter-toggle-btn {
      display: flex; align-items: center; gap: 6px;
      padding: 8px 16px; border: 1px solid #E2E8F0; border-radius: 10px;
      background: white; font-size: 13px; font-weight: 600; color: #475569;
      cursor: pointer; transition: all 0.15s;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
      &:hover { background: #F8FAFC; border-color: #CBD5E1; }
    }

    /* ── Filter Panel ────────────────────────────────────────── */
    .filter-panel {
      background: white; border: 1px solid #E2E8F0; border-radius: 16px;
      padding: 20px; margin-bottom: 20px; box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }
    .filter-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; margin-bottom: 16px; }
    .filter-field { display: flex; flex-direction: column; gap: 4px; }
    .filter-field label { font-size: 11px; font-weight: 600; color: #64748B; text-transform: uppercase; letter-spacing: 0.05em; }
    .filter-field input {
      padding: 8px 12px; border: 1px solid #E2E8F0; border-radius: 8px;
      font-size: 13px; color: #0F172A; font-family: 'Inter', sans-serif;
      outline: none; transition: border-color 0.15s;
      &:focus { border-color: #2563EB; }
    }
    .filter-actions { display: flex; gap: 10px; }
    .btn-search {
      display: flex; align-items: center; gap: 6px;
      padding: 9px 18px; background: #2563EB; color: white;
      border: none; border-radius: 8px; font-size: 13px; font-weight: 600;
      cursor: pointer; transition: background 0.15s;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
      &:hover { background: #1D4ED8; }
    }
    .btn-clear {
      display: flex; align-items: center; gap: 6px;
      padding: 9px 18px; background: white; color: #64748B;
      border: 1px solid #E2E8F0; border-radius: 8px; font-size: 13px; font-weight: 600;
      cursor: pointer; transition: all 0.15s;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
      &:hover { background: #F8FAFC; }
    }

    /* ── Loading ─────────────────────────────────────────────── */
    .loading-rows { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
    .skeleton-row {
      height: 140px; border-radius: 14px;
      background: linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%);
      background-size: 200% 100%; animation: shimmer 1.5s infinite;
    }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

    /* ── Error / Empty ───────────────────────────────────────── */
    .error-card, .empty-card {
      background: white; border: 1px solid #E2E8F0; border-radius: 16px;
      padding: 60px 32px; text-align: center; box-shadow: 0 1px 3px rgba(0,0,0,0.06);
      mat-icon { font-size: 48px; width: 48px; height: 48px; color: #CBD5E1; margin-bottom: 12px; }
      h3 { font-size: 16px; font-weight: 600; color: #475569; margin-bottom: 6px; }
      p  { font-size: 14px; color: #94A3B8; margin-bottom: 16px; }
    }
    .error-card mat-icon { color: #FCA5A5; }
    .empty-icon {
      width: 64px; height: 64px; border-radius: 50%; background: #F1F5F9;
      margin: 0 auto 12px; display: flex; align-items: center; justify-content: center;
    }

    /* ── Student grid ────────────────────────────────────────── */
    .student-grid {
      display: grid; grid-template-columns: repeat(3, 1fr);
      gap: 14px; margin-bottom: 20px;
    }
    .student-card {
      background: white; border: 1px solid #E2E8F0; border-radius: 14px;
      padding: 16px; display: flex; align-items: flex-start; gap: 12px;
      cursor: pointer; transition: box-shadow 0.2s, transform 0.2s;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      &:hover { box-shadow: 0 6px 18px rgba(0,0,0,0.09); transform: translateY(-2px); }
    }
    .card-avatar-wrap { position: relative; flex-shrink: 0; }
    .card-photo { width: 44px; height: 44px; border-radius: 12px; object-fit: cover; }
    .card-avatar {
      width: 44px; height: 44px; border-radius: 12px;
      background: linear-gradient(135deg, #DBEAFE, #EDE9FE);
      display: flex; align-items: center; justify-content: center;
      font-size: 18px; font-weight: 700; color: #2563EB;
    }
    .status-dot {
      width: 10px; height: 10px; border-radius: 50%; background: #E2E8F0;
      position: absolute; bottom: -2px; right: -2px; border: 2px solid white;
      &.approved { background: #10B981; }
    }
    .card-body { flex: 1; min-width: 0; }
    .card-name  { font-size: 14px; font-weight: 700; color: #0F172A; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .card-email { font-size: 11px; color: #94A3B8; margin-bottom: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .card-meta  { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 6px; }
    .meta-tag   { font-size: 10px; font-weight: 600; padding: 2px 7px; border-radius: 4px; }
    .dept  { background: #DBEAFE; color: #1D4ED8; }
    .cgpa  { background: #D1FAE5; color: #065F46; }
    .card-skills { display: flex; gap: 4px; flex-wrap: wrap; }
    .skill-pill {
      font-size: 10px; padding: 2px 7px; border-radius: 4px;
      background: #F1F5F9; color: #475569; font-weight: 500;
    }
    .skill-pill.more { background: #E0E7FF; color: #4338CA; }
    .card-actions { display: flex; flex-direction: column; gap: 4px; flex-shrink: 0; }
    .view-btn     { color: #2563EB !important; }
    .feedback-btn { color: #059669 !important; }

    /* ── Paginator ───────────────────────────────────────────── */
    .paginator-wrap {
      background: white; border: 1px solid #E2E8F0; border-radius: 12px; margin-top: 4px;
    }

    /* ── Detail panel ────────────────────────────────────────── */
    .overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.35);
      z-index: 100; backdrop-filter: blur(2px);
    }
    .detail-panel {
      position: fixed; top: 0; right: -520px; width: 500px; height: 100vh;
      background: white; z-index: 101; overflow-y: auto;
      transition: right 0.3s cubic-bezier(0.4,0,0.2,1);
      box-shadow: -8px 0 32px rgba(0,0,0,0.12);
      &.open { right: 0; }
    }
    .dp-header {
      display: flex; align-items: center; gap: 10px;
      padding: 16px 20px; border-bottom: 1px solid #F1F5F9;
      position: sticky; top: 0; background: white; z-index: 10;
    }
    .dp-title { flex: 1; font-size: 16px; font-weight: 700; color: #0F172A; }

    /* Hero */
    .dp-hero {
      display: flex; align-items: center; gap: 16px;
      padding: 20px; background: linear-gradient(135deg, #F8FAFF, #F0F4FF);
      border-bottom: 1px solid #E2E8F0;
    }
    .dp-avatar-wrap { flex-shrink: 0; }
    .dp-photo { width: 64px; height: 64px; border-radius: 16px; object-fit: cover; }
    .dp-avatar {
      width: 64px; height: 64px; border-radius: 16px;
      background: linear-gradient(135deg, #2563EB, #7C3AED);
      display: flex; align-items: center; justify-content: center;
      font-size: 24px; font-weight: 800; color: white;
    }
    .dp-name  { font-size: 18px; font-weight: 700; color: #0F172A; }
    .dp-email { font-size: 12px; color: #64748B; margin-bottom: 8px; }
    .dp-tags  { display: flex; flex-wrap: wrap; gap: 6px; }
    .tag-dept    { font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 6px; background: #DBEAFE; color: #1D4ED8; }
    .tag-degree  { font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 6px; background: #EDE9FE; color: #5B21B6; }
    .tag-approved{ font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 6px; background: #D1FAE5; color: #065F46; }
    .tag-pending { font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 6px; background: #FEF3C7; color: #92400E; }

    /* Body */
    .dp-body { padding: 16px 20px; display: flex; flex-direction: column; gap: 20px; }
    .dp-section-title {
      display: flex; align-items: center; gap: 8px;
      font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em;
      color: #64748B; margin-bottom: 12px;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
    }

    /* Info grid */
    .dp-info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .dp-info-item {
      background: #F8FAFC; border-radius: 8px; padding: 10px 12px;
      display: flex; flex-direction: column; gap: 2px;
    }
    .dp-lbl { font-size: 10px; font-weight: 600; color: #94A3B8; text-transform: uppercase; }
    .dp-val { font-size: 13px; font-weight: 600; color: #0F172A; }

    /* Edu cards */
    .edu-cards { display: flex; flex-direction: column; gap: 8px; }
    .edu-card {
      background: #F8FAFC; border-radius: 10px; padding: 12px;
      display: flex; align-items: center; gap: 12px;
    }
    .edu-badge { font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 6px; flex-shrink: 0; }
    .tenth        { background: #FEF3C7; color: #92400E; }
    .twelfth      { background: #DBEAFE; color: #1D4ED8; }
    .college-badge{ background: #D1FAE5; color: #065F46; }
    .edu-name { font-size: 13px; font-weight: 600; color: #0F172A; flex: 1; }
    .edu-meta { font-size: 11px; color: #64748B; }

    /* Skills */
    .skill-chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .sk-chip {
      font-size: 12px; padding: 4px 10px; border-radius: 6px;
      background: #EFF6FF; color: #2563EB; font-weight: 500;
    }

    /* Certs */
    .cert-row {
      display: flex; align-items: center; gap: 10px;
      padding: 8px 0; border-bottom: 1px solid #F1F5F9;
      &:last-child { border-bottom: none; }
    }
    .cert-ico  { font-size: 18px; width: 18px; height: 18px; color: #F59E0B; flex-shrink: 0; }
    .cert-name { flex: 1; font-size: 13px; font-weight: 500; color: #0F172A; }
    .cert-link { color: #2563EB; display: flex; mat-icon { font-size: 15px; width: 15px; height: 15px; } }

    /* Internships */
    .intern-row {
      display: flex; align-items: center; gap: 10px;
      padding: 8px 0; border-bottom: 1px solid #F1F5F9;
      &:last-child { border-bottom: none; }
    }
    .intern-icon-w {
      width: 34px; height: 34px; border-radius: 8px; background: #EDE9FE;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      mat-icon { font-size: 16px; width: 16px; height: 16px; color: #7C3AED; }
    }
    .intern-company { font-size: 13px; font-weight: 600; color: #0F172A; }
    .intern-role    { font-size: 11px; color: #64748B; }

    /* Projects */
    .project-row {
      display: flex; gap: 12px;
      padding: 10px 0; border-bottom: 1px solid #F1F5F9;
      &:last-child { border-bottom: none; }
    }
    .proj-icon-w {
      width: 34px; height: 34px; border-radius: 8px;
      background: linear-gradient(135deg, #EEF2FF, #E0E7FF);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      mat-icon { font-size: 16px; width: 16px; height: 16px; color: #4F46E5; }
    }
    .proj-info { flex: 1; min-width: 0; }
    .proj-name { font-size: 13px; font-weight: 700; color: #0F172A; margin-bottom: 3px; }
    .proj-desc { font-size: 11px; color: #64748B; margin-bottom: 6px; line-height: 1.4; }
    .proj-links { display: flex; gap: 6px; flex-wrap: wrap; }
    .proj-link {
      display: inline-flex; align-items: center; gap: 3px;
      padding: 2px 9px; border-radius: 5px; font-size: 11px; font-weight: 600;
      text-decoration: none; transition: all 0.15s;
      mat-icon { font-size: 11px; width: 11px; height: 11px; }
    }
    .github-link { background: #F3F4F6; color: #1F2937; &:hover { background: #1F2937; color: white; } }
    .live-link   { background: #EFF6FF; color: #2563EB; &:hover { background: #2563EB; color: white; } }

    /* Platform links */
    .platform-links { display: flex; flex-wrap: wrap; gap: 8px; }
    .plat-link {
      padding: 6px 14px; border-radius: 8px; font-size: 12px; font-weight: 600;
      text-decoration: none; transition: opacity 0.15s; &:hover { opacity: 0.8; }
    }
    .github   { background: #24292E; color: white; }
    .leetcode { background: #FFA116; color: white; }
    .gfg      { background: #2F8D46; color: white; }
    .hr       { background: #2EC866; color: white; }
    .cc       { background: #5B4638; color: white; }
    .cf       { background: #1F8AC0; color: white; }

    @media (max-width: 1200px) { .filter-grid { grid-template-columns: repeat(4, 1fr); } }
    @media (max-width: 1100px) { .student-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 700px)  {
      .student-grid { grid-template-columns: 1fr; }
      .filter-grid { grid-template-columns: 1fr 1fr; }
      .detail-panel { width: 100%; right: -100%; }
    }
  `]
})
export class StudentListComponent implements OnInit {
  private api   = inject(AdminApiService);
  private snack = inject(MatSnackBar);
  private fb    = inject(FormBuilder);

  students: StudentProfile[] = [];
  totalElements = 0;
  loading  = true;
  error    = '';
  showFilter = false;
  selectedStudent: StudentProfile | null = null;

  filterForm = this.fb.group({
    name: [''], department: [''], degree: [''], location: [''],
    minCgpa: [null as number | null], maxCgpa: [null as number | null],
    minTenthPercentage: [null as number | null],
    minTwelfthPercentage: [null as number | null],
    minAge: [null as number | null], maxAge: [null as number | null],
    graduationYearFrom: [null as number | null], graduationYearTo: [null as number | null],
    skillsRaw: [''], certificationName: [''], internshipRole: ['']
  });

  ngOnInit(): void { this.load(); }

  load(page = 0): void {
    this.loading = true;
    this.error   = '';
    this.api.getStudents({}, page).subscribe({
      next: data => {
        this.students      = data.content ?? [];
        this.totalElements = data.totalElements ?? 0;
        this.loading = false;
      },
      error: err => {
        this.error   = err.error?.message ?? 'Unable to load students. Ensure the backend is running.';
        this.loading = false;
      }
    });
  }

  applyFilter(): void {
    const v = this.filterForm.value;
    const filter: any = {};
    if (v.name)                   filter.name                  = v.name;
    if (v.department)             filter.department             = v.department;
    if (v.degree)                 filter.degree                 = v.degree;
    if (v.location)               filter.location               = v.location;
    if (v.minCgpa != null)        filter.minCgpa                = v.minCgpa;
    if (v.maxCgpa != null)        filter.maxCgpa                = v.maxCgpa;
    if (v.minTenthPercentage != null)   filter.minTenthPercentage   = v.minTenthPercentage;
    if (v.minTwelfthPercentage != null) filter.minTwelfthPercentage = v.minTwelfthPercentage;
    if (v.minAge != null)         filter.minAge                 = v.minAge;
    if (v.maxAge != null)         filter.maxAge                 = v.maxAge;
    if (v.graduationYearFrom != null) filter.graduationYearFrom = v.graduationYearFrom;
    if (v.graduationYearTo != null)   filter.graduationYearTo   = v.graduationYearTo;
    if (v.skillsRaw)              filter.skills = v.skillsRaw!.split(',').map((s: string) => s.trim()).filter(Boolean);
    if (v.certificationName)      filter.certifications = [v.certificationName];
    if (v.internshipRole)         filter.internshipRole = v.internshipRole;

    this.loading = true;
    this.api.getStudents(filter).subscribe({
      next: data => {
        this.students      = data.content ?? [];
        this.totalElements = data.totalElements ?? 0;
        this.loading = false;
      },
      error: err => { this.error = err.error?.message ?? 'Search failed'; this.loading = false; }
    });
  }

  clearFilter(): void { this.filterForm.reset(); this.load(); }
  onPage(event: PageEvent): void { this.load(event.pageIndex); }

  viewStudent(s: StudentProfile): void {
    this.api.getStudent(s.id).subscribe({
      next: full => { this.selectedStudent = full; },
      error: ()   => { this.selectedStudent = s; }
    });
  }

  closeDetail(): void { this.selectedStudent = null; }

  sendFeedback(s: StudentProfile): void {
    const msg = prompt(`Send feedback to ${s.firstName || s.email}:`);
    if (!msg?.trim()) return;
    this.api.sendFeedback(s.userId, msg).subscribe({
      next: () => this.snack.open('Feedback sent!', 'Close', { duration: 3000 }),
      error: err => this.snack.open(err.error?.message ?? 'Failed to send', 'Close', { duration: 4000 })
    });
  }

  initial(s: StudentProfile): string {
    if (s.firstName) return s.firstName.charAt(0).toUpperCase();
    if (s.email)     return s.email.charAt(0).toUpperCase();
    return '?';
  }

  photoUrl(path?: string): string {
    return path ? `${environment.apiUrl}${path}` : '';
  }

  hasPlatforms(s: StudentProfile): boolean {
    const p = s.platformLinks;
    return !!(p && (p.github || p.leetcode || p.gfg || p.hackerrank || p.codechef || p.codeforces));
  }
}
