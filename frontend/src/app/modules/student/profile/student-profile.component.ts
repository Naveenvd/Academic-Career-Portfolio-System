import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { StudentApiService } from '../../../core/services/student-api.service';
import { StudentProfile } from '../../../core/models/student.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    MatIconModule, MatButtonModule, MatTabsModule,
    MatSnackBarModule, MatProgressSpinnerModule, MatTooltipModule
  ],
  template: `
    <!-- Header card -->
    <div class="profile-hero" *ngIf="profile">

      <!-- Avatar with upload overlay -->
      <div class="avatar-wrap">
        <div class="avatar">
          <img *ngIf="profile.profileImage"
               [src]="photoUrl(profile.profileImage)"
               alt="Profile photo"
               class="avatar-img">
          <span *ngIf="!profile.profileImage" class="avatar-initials">
            {{ initials() }}
          </span>
          <!-- Upload overlay -->
          <label class="avatar-overlay" matTooltip="Change photo" matTooltipPosition="below">
            <mat-icon *ngIf="!uploading">photo_camera</mat-icon>
            <mat-progress-spinner *ngIf="uploading" diameter="20" mode="indeterminate"
                                  color="accent"></mat-progress-spinner>
            <input type="file" accept="image/jpeg,image/png,image/webp"
                   (change)="onPhotoSelected($event)" [disabled]="uploading" hidden>
          </label>
        </div>
        <div class="upload-hint">Click photo to update</div>
      </div>

      <!-- Info -->
      <div class="hero-info">
        <div class="hero-top">
          <div>
            <h1>{{ profile.firstName }} {{ profile.lastName }}</h1>
            <p class="hero-meta">
              <mat-icon>school</mat-icon>
              {{ profile.degree || '—' }} in {{ profile.department || '—' }}
              <span class="dot">·</span>
              {{ profile.collegeName || 'College not set' }}
            </p>
          </div>
          <div class="status-badge" [class.approved]="profile.approved" [class.pending]="!profile.approved">
            <mat-icon>{{ profile.approved ? 'verified' : 'hourglass_empty' }}</mat-icon>
            {{ profile.approved ? 'Approved' : 'Pending Approval' }}
          </div>
        </div>

        <div class="contact-row">
          <span class="contact-chip" *ngIf="profile.email">
            <mat-icon>email</mat-icon> {{ profile.email }}
          </span>
          <span class="contact-chip" *ngIf="profile.phone">
            <mat-icon>phone</mat-icon> {{ profile.phone }}
          </span>
          <span class="contact-chip" *ngIf="profile.currentLocation">
            <mat-icon>location_on</mat-icon> {{ profile.currentLocation }}
          </span>
        </div>

        <a mat-flat-button color="primary" routerLink="../profile/edit" class="edit-btn">
          <mat-icon>edit_note</mat-icon> Update Profile
        </a>
      </div>
    </div>

    <!-- Tabs -->
    <div class="tabs-card" *ngIf="profile">
      <mat-tab-group animationDuration="200ms">

        <!-- ── Academic tab ─────────────────────────── -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon class="tab-icon">school</mat-icon> Academic
          </ng-template>
          <div class="tab-body">
            <div class="edu-grid">
              <div class="edu-card">
                <div class="edu-badge edu-tenth">10th</div>
                <h3>Secondary School</h3>
                <div class="info-row">
                  <span class="info-label">School</span>
                  <span class="info-value">{{ profile.tenthSchool || '—' }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Location</span>
                  <span class="info-value">{{ profile.tenthLocation || '—' }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Percentage</span>
                  <span class="info-value pct">{{ profile.tenthPercentage != null ? (profile.tenthPercentage + '%') : '—' }}</span>
                </div>
              </div>

              <div class="edu-card">
                <div class="edu-badge edu-twelfth">12th</div>
                <h3>Higher Secondary</h3>
                <div class="info-row">
                  <span class="info-label">School</span>
                  <span class="info-value">{{ profile.twelfthSchool || '—' }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Location</span>
                  <span class="info-value">{{ profile.twelfthLocation || '—' }}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Percentage</span>
                  <span class="info-value pct">{{ profile.twelfthPercentage != null ? (profile.twelfthPercentage + '%') : '—' }}</span>
                </div>
              </div>

              <div class="edu-card college-card">
                <div class="edu-badge edu-college">UG</div>
                <h3>{{ profile.collegeName || 'College' }}</h3>
                <div class="college-grid">
                  <div class="info-row">
                    <span class="info-label">Degree</span>
                    <span class="info-value">{{ profile.degree || '—' }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Department</span>
                    <span class="info-value">{{ profile.department || '—' }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">CGPA</span>
                    <span class="info-value pct">{{ profile.cgpa != null ? profile.cgpa : '—' }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Duration</span>
                    <span class="info-value">
                      {{ profile.startYear || '—' }} – {{ profile.endYear || '—' }}
                    </span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">Location</span>
                    <span class="info-value">{{ profile.collegeLocation || '—' }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </mat-tab>

        <!-- ── Technical tab ────────────────────────── -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon class="tab-icon">code</mat-icon> Technical
          </ng-template>
          <div class="tab-body">

            <!-- Skills -->
            <div class="section-block">
              <div class="section-header">
                <div class="section-title"><mat-icon>construction</mat-icon> Skills</div>
                <span class="count-badge">{{ profile.skills.length || 0 }}</span>
              </div>
              <div class="skills-wrap" *ngIf="profile.skills.length; else noSkills">
                <span *ngFor="let s of profile.skills" class="skill-chip">{{ s }}</span>
              </div>
              <ng-template #noSkills>
                <p class="empty-text">No skills added. <a routerLink="../profile/edit">Add skills</a></p>
              </ng-template>
            </div>

            <!-- Certifications -->
            <div class="section-block">
              <div class="section-header">
                <div class="section-title"><mat-icon>workspace_premium</mat-icon> Certifications</div>
                <span class="count-badge">{{ profile.certifications.length || 0 }}</span>
              </div>
              <div class="cert-list" *ngIf="profile.certifications.length; else noCerts">
                <div *ngFor="let c of profile.certifications" class="cert-item">
                  <div class="cert-icon-wrap">
                    <mat-icon>verified</mat-icon>
                  </div>
                  <div class="cert-details">
                    <span class="cert-name">{{ c.certName }}</span>
                    <a *ngIf="c.verificationUrl" [href]="c.verificationUrl"
                       target="_blank" class="cert-verify">
                      <mat-icon>open_in_new</mat-icon> Verify Certificate
                    </a>
                  </div>
                </div>
              </div>
              <ng-template #noCerts>
                <p class="empty-text">No certifications added.</p>
              </ng-template>
            </div>

            <!-- Internships -->
            <div class="section-block">
              <div class="section-header">
                <div class="section-title"><mat-icon>work</mat-icon> Internships</div>
                <span class="count-badge">{{ profile.internships.length || 0 }}</span>
              </div>
              <div class="intern-list" *ngIf="profile.internships.length; else noInterns">
                <div *ngFor="let i of profile.internships" class="intern-item">
                  <div class="intern-icon-wrap">
                    <mat-icon>business</mat-icon>
                  </div>
                  <div class="intern-details">
                    <span class="intern-company">{{ i.companyName }}</span>
                    <span class="intern-role">{{ i.role }}</span>
                    <span class="intern-duration" *ngIf="i.duration">
                      <mat-icon>schedule</mat-icon> {{ i.duration }}
                    </span>
                  </div>
                </div>
              </div>
              <ng-template #noInterns>
                <p class="empty-text">No internships added.</p>
              </ng-template>
            </div>
          </div>
        </mat-tab>

        <!-- ── Projects tab ─────────────────────────── -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon class="tab-icon">rocket_launch</mat-icon> Projects
          </ng-template>
          <div class="tab-body">
            <div *ngIf="profile.projects?.length; else noProjects" class="projects-grid">
              <div *ngFor="let proj of profile.projects" class="project-card">
                <div class="project-header">
                  <div class="project-icon-wrap">
                    <mat-icon>folder_code</mat-icon>
                  </div>
                  <div class="project-title-area">
                    <span class="project-name">{{ proj.projectName }}</span>
                    <div class="project-links">
                      <a *ngIf="proj.githubUrl" [href]="proj.githubUrl" target="_blank"
                         class="proj-link github-link" matTooltip="View Source Code">
                        <mat-icon>code</mat-icon> GitHub
                      </a>
                      <a *ngIf="proj.hostedUrl" [href]="proj.hostedUrl" target="_blank"
                         class="proj-link live-link" matTooltip="Open Live App">
                        <mat-icon>open_in_new</mat-icon> View App
                      </a>
                    </div>
                  </div>
                </div>
                <p *ngIf="proj.description" class="project-desc">{{ proj.description }}</p>
              </div>
            </div>
            <ng-template #noProjects>
              <div class="empty-state-block">
                <mat-icon>rocket_launch</mat-icon>
                <p>No projects added yet.</p>
                <a mat-stroked-button color="primary" routerLink="../profile/edit">
                  Add Projects
                </a>
              </div>
            </ng-template>
          </div>
        </mat-tab>

        <!-- ── Platforms tab ─────────────────────────── -->
        <mat-tab>
          <ng-template mat-tab-label>
            <mat-icon class="tab-icon">link</mat-icon> Platforms
          </ng-template>
          <div class="tab-body">
            <div class="platforms-grid" *ngIf="hasAnyLink(); else noLinks">
              <ng-container *ngFor="let p of platformDefs">
                <a *ngIf="getLink(p.key)"
                   [href]="getLink(p.key)"
                   target="_blank"
                   class="platform-card">
                  <div class="platform-icon" [style.background]="p.bg">
                    <mat-icon>{{ p.icon }}</mat-icon>
                  </div>
                  <div class="platform-info">
                    <span class="platform-name">{{ p.label }}</span>
                    <span class="platform-url">{{ shortenUrl(getLink(p.key)!) }}</span>
                  </div>
                  <mat-icon class="platform-arrow">arrow_outward</mat-icon>
                </a>
              </ng-container>
            </div>
            <ng-template #noLinks>
              <div class="empty-state-block">
                <mat-icon>link_off</mat-icon>
                <p>No platform profiles linked yet.</p>
                <a mat-stroked-button color="primary" routerLink="../profile/edit">
                  Add Platform Links
                </a>
              </div>
            </ng-template>
          </div>
        </mat-tab>

      </mat-tab-group>
    </div>

    <!-- Loading -->
    <div *ngIf="!profile" class="loading-placeholder">
      <mat-spinner diameter="36"></mat-spinner>
      <p>Loading profile…</p>
    </div>
  `,
  styles: [`
    /* Hero card */
    .profile-hero {
      display: flex; gap: 32px; align-items: flex-start;
      background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px;
      padding: 28px 32px; margin-bottom: 20px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.07);
    }

    /* Avatar */
    .avatar-wrap { display: flex; flex-direction: column; align-items: center; gap: 6px; flex-shrink: 0; }
    .avatar {
      width: 110px; height: 110px; border-radius: 50%; position: relative;
      background: linear-gradient(135deg, #DBEAFE, #EDE9FE);
      display: flex; align-items: center; justify-content: center;
      border: 3px solid #E2E8F0; overflow: hidden;
    }
    .avatar-img { width: 100%; height: 100%; object-fit: cover; }
    .avatar-initials {
      font-size: 36px; font-weight: 700;
      background: linear-gradient(135deg, #2563EB, #7C3AED);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .avatar-overlay {
      position: absolute; inset: 0; border-radius: 50%;
      background: rgba(0,0,0,0); cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: background 0.2s ease;
      mat-icon {
        color: white; opacity: 0; transition: opacity 0.2s ease;
        font-size: 28px; width: 28px; height: 28px;
      }
      mat-progress-spinner { opacity: 0; transition: opacity 0.2s ease; }
    }
    .avatar:hover .avatar-overlay { background: rgba(0,0,0,0.45); }
    .avatar:hover .avatar-overlay mat-icon,
    .avatar:hover .avatar-overlay mat-progress-spinner { opacity: 1; }
    .upload-hint { font-size: 11px; color: #94A3B8; text-align: center; }

    /* Hero info */
    .hero-info { flex: 1; }
    .hero-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
    h1 { font-size: 22px; font-weight: 700; color: #0F172A; margin-bottom: 6px; }
    .hero-meta {
      font-size: 14px; color: #64748B;
      display: flex; align-items: center; gap: 4px;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
    }
    .dot { color: #CBD5E1; }
    .status-badge {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 6px 14px; border-radius: 100px;
      font-size: 12px; font-weight: 600; white-space: nowrap;
      mat-icon { font-size: 14px; width: 14px; height: 14px; }
    }
    .status-badge.approved { background: #D1FAE5; color: #065F46; }
    .status-badge.pending  { background: #FEF3C7; color: #92400E; }
    .contact-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
    .contact-chip {
      display: inline-flex; align-items: center; gap: 4px;
      background: #F8FAFC; border: 1px solid #E2E8F0;
      padding: 5px 10px; border-radius: 8px; font-size: 12px; color: #475569;
      mat-icon { font-size: 14px; width: 14px; height: 14px; color: #94A3B8; }
    }
    .edit-btn { border-radius: 10px !important; }

    /* Tabs card */
    .tabs-card {
      background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06); overflow: hidden;
    }
    .tab-icon { font-size: 16px; width: 16px; height: 16px; margin-right: 4px; }
    .tab-body { padding: 24px; }

    /* Academic edu cards */
    .edu-grid { display: grid; grid-template-columns: 1fr 1fr 1.5fr; gap: 16px; }
    .edu-card {
      background: #FAFAFA; border: 1px solid #E2E8F0; border-radius: 12px;
      padding: 16px; position: relative;
    }
    .edu-badge {
      display: inline-flex; align-items: center;
      font-size: 10px; font-weight: 700; letter-spacing: 0.06em;
      padding: 3px 8px; border-radius: 100px; margin-bottom: 8px;
    }
    .edu-tenth   { background: #DBEAFE; color: #1D4ED8; }
    .edu-twelfth { background: #D1FAE5; color: #065F46; }
    .edu-college { background: #EDE9FE; color: #5B21B6; }
    .edu-card h3 { font-size: 14px; font-weight: 600; color: #0F172A; margin-bottom: 12px; }
    .info-row { padding: 6px 0; border-bottom: 1px solid #F1F5F9; }
    .info-row:last-child { border-bottom: none; }
    .info-label { display: block; font-size: 10px; font-weight: 600; text-transform: uppercase;
                  letter-spacing: 0.06em; color: #94A3B8; margin-bottom: 2px; }
    .info-value { font-size: 13px; font-weight: 500; color: #0F172A; }
    .info-value.pct { color: #2563EB; font-weight: 700; }
    .college-card { grid-column: span 1; }
    .college-grid { display: flex; flex-direction: column; }

    /* Technical */
    .section-block { margin-bottom: 28px; }
    .section-block:last-child { margin-bottom: 0; }
    .section-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 14px;
    }
    .section-title {
      font-size: 14px; font-weight: 600; color: #0F172A;
      display: flex; align-items: center; gap: 6px;
      mat-icon { font-size: 18px; width: 18px; height: 18px; color: #2563EB; }
    }
    .count-badge {
      background: #F1F5F9; color: #64748B;
      font-size: 12px; font-weight: 600; padding: 2px 8px; border-radius: 100px;
    }
    .skills-wrap { display: flex; flex-wrap: wrap; gap: 8px; }
    .skill-chip {
      padding: 5px 14px; border-radius: 100px;
      background: #EFF6FF; color: #1D4ED8; font-size: 12px; font-weight: 500;
    }

    /* Certifications */
    .cert-list { display: flex; flex-direction: column; gap: 8px; }
    .cert-item {
      display: flex; align-items: center; gap: 12px;
      padding: 12px; background: #FAFAFA; border: 1px solid #E2E8F0; border-radius: 10px;
    }
    .cert-icon-wrap {
      width: 36px; height: 36px; background: #FEF3C7; border-radius: 8px;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      mat-icon { font-size: 20px; width: 20px; height: 20px; color: #D97706; }
    }
    .cert-details { display: flex; flex-direction: column; gap: 3px; }
    .cert-name { font-size: 13px; font-weight: 600; color: #0F172A; }
    .cert-verify {
      display: inline-flex; align-items: center; gap: 3px;
      font-size: 12px; color: #2563EB; text-decoration: none;
      mat-icon { font-size: 12px; width: 12px; height: 12px; }
    }

    /* Internships */
    .intern-list { display: flex; flex-direction: column; gap: 8px; }
    .intern-item {
      display: flex; align-items: center; gap: 12px;
      padding: 12px; background: #FAFAFA; border: 1px solid #E2E8F0; border-radius: 10px;
    }
    .intern-icon-wrap {
      width: 36px; height: 36px; background: #EDE9FE; border-radius: 8px;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      mat-icon { font-size: 20px; width: 20px; height: 20px; color: #7C3AED; }
    }
    .intern-details { display: flex; flex-direction: column; gap: 2px; }
    .intern-company { font-size: 13px; font-weight: 600; color: #0F172A; }
    .intern-role    { font-size: 12px; color: #475569; }
    .intern-duration {
      display: inline-flex; align-items: center; gap: 3px;
      font-size: 11px; color: #94A3B8;
      mat-icon { font-size: 12px; width: 12px; height: 12px; }
    }

    .empty-text { font-size: 13px; color: #94A3B8;
                  a { color: #2563EB; text-decoration: none; font-weight: 500; } }

    /* Projects */
    .projects-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }
    .project-card {
      background: #FAFAFA; border: 1px solid #E2E8F0; border-radius: 12px;
      padding: 16px; transition: all 0.15s ease;
      &:hover { border-color: #A5B4FC; box-shadow: 0 4px 12px rgba(79,70,229,0.08); }
    }
    .project-header { display: flex; gap: 12px; align-items: flex-start; margin-bottom: 8px; }
    .project-icon-wrap {
      width: 38px; height: 38px; background: linear-gradient(135deg, #EEF2FF, #E0E7FF);
      border-radius: 10px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      mat-icon { font-size: 20px; width: 20px; height: 20px; color: #4F46E5; }
    }
    .project-title-area { flex: 1; min-width: 0; }
    .project-name { display: block; font-size: 14px; font-weight: 700; color: #0F172A; margin-bottom: 6px; }
    .project-links { display: flex; gap: 8px; flex-wrap: wrap; }
    .proj-link {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 3px 10px; border-radius: 6px; font-size: 11px; font-weight: 600;
      text-decoration: none; transition: all 0.15s;
      mat-icon { font-size: 12px; width: 12px; height: 12px; }
    }
    .github-link { background: #F3F4F6; color: #1F2937;
      &:hover { background: #1F2937; color: white; } }
    .live-link { background: #EFF6FF; color: #2563EB;
      &:hover { background: #2563EB; color: white; } }
    .project-desc { font-size: 12px; color: #64748B; line-height: 1.5; margin: 0; }

    /* Platforms */
    .platforms-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; }
    .platform-card {
      display: flex; align-items: center; gap: 12px;
      padding: 14px 16px; background: #FAFAFA; border: 1px solid #E2E8F0; border-radius: 12px;
      text-decoration: none; transition: all 0.15s ease;
      &:hover { background: #F8FAFC; border-color: #BFDBFE; transform: translateY(-1px);
                box-shadow: 0 4px 8px rgba(37,99,235,0.08); }
    }
    .platform-icon {
      width: 40px; height: 40px; border-radius: 10px;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      mat-icon { font-size: 20px; width: 20px; height: 20px; color: white; }
    }
    .platform-info { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
    .platform-name { font-size: 13px; font-weight: 600; color: #0F172A; }
    .platform-url  { font-size: 11px; color: #94A3B8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .platform-arrow { font-size: 16px; width: 16px; height: 16px; color: #CBD5E1; }

    .empty-state-block {
      display: flex; flex-direction: column; align-items: center; gap: 12px;
      padding: 48px 24px; text-align: center;
      mat-icon { font-size: 48px; width: 48px; height: 48px; color: #CBD5E1; }
      p { font-size: 14px; color: #94A3B8; }
    }

    .loading-placeholder {
      display: flex; flex-direction: column; align-items: center; gap: 12px;
      padding: 80px 24px; color: #94A3B8;
      p { font-size: 14px; }
    }
  `]
})
export class StudentProfileComponent implements OnInit {
  private api   = inject(StudentApiService);
  private snack = inject(MatSnackBar);
  profile: StudentProfile | null = null;
  uploading = false;

  readonly platformDefs = [
    { key: 'github',     label: 'GitHub',     icon: 'code',             bg: '#24292e' },
    { key: 'leetcode',   label: 'LeetCode',   icon: 'laptop_mac',       bg: '#FFA116' },
    { key: 'gfg',        label: 'GeeksForGeeks', icon: 'school',        bg: '#2F8D46' },
    { key: 'hackerrank', label: 'HackerRank', icon: 'terminal',         bg: '#1BA94C' },
    { key: 'codechef',   label: 'CodeChef',   icon: 'restaurant_menu',  bg: '#5B4638' },
    { key: 'codeforces', label: 'Codeforces', icon: 'sports_esports',   bg: '#1F8AD2' },
  ];

  ngOnInit(): void {
    this.api.getProfile().subscribe(p => this.profile = p);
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

  hasAnyLink(): boolean {
    const pl = this.profile?.platformLinks;
    return !!(pl && Object.values(pl).some(v => !!v));
  }

  shortenUrl(url: string): string {
    return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file  = input.files?.[0];
    if (!file) return;

    this.uploading = true;
    this.api.uploadPhoto(file).subscribe({
      next: url => {
        if (this.profile) this.profile.profileImage = url;
        this.uploading = false;
        this.snack.open('Profile photo updated!', 'Close',
          { duration: 3000, panelClass: 'snack-success' });
      },
      error: err => {
        this.uploading = false;
        this.snack.open(err.error?.message ?? 'Upload failed', 'Close', { duration: 4000 });
      }
    });
    input.value = '';
  }
}
