import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../../../core/services/auth.service';
import { StudentApiService } from '../../../core/services/student-api.service';
import { environment } from '../../../../environments/environment';

interface NavItem {
  icon: string;
  label: string;
  route: string;
  exact?: boolean;
}

@Component({
  selector: 'app-student-shell',
  standalone: true,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    MatIconModule, MatButtonModule, MatTooltipModule
  ],
  template: `
    <div class="shell">

      <!-- ── Sidebar ─────────────────────────────────── -->
      <aside class="sidebar">
        <!-- Logo -->
        <div class="logo">
          <div class="logo-icon">
            <mat-icon>school</mat-icon>
          </div>
          <div class="logo-text">
            <span class="logo-name">Campus</span>
            <span class="logo-sub">Connect</span>
          </div>
        </div>

        <!-- Nav -->
        <nav class="nav">
          <span class="nav-label">MAIN MENU</span>
          <a *ngFor="let item of navItems"
             class="nav-item"
             [routerLink]="item.route"
             routerLinkActive="active"
             [routerLinkActiveOptions]="{ exact: !!item.exact }">
            <mat-icon class="nav-icon">{{ item.icon }}</mat-icon>
            <span class="nav-text">{{ item.label }}</span>
            <span *ngIf="item.route === 'notifications' && unreadCount > 0"
                  class="nav-badge">{{ unreadCount > 9 ? '9+' : unreadCount }}</span>
          </a>
        </nav>

        <!-- User footer -->
        <div class="sidebar-footer">
          <div class="user-info">
            <div class="user-avatar">
              <mat-icon>person</mat-icon>
            </div>
            <div class="user-details">
              <span class="user-email">{{ auth.currentUser()?.email }}</span>
              <span class="user-role">Student</span>
            </div>
          </div>
          <button class="logout-btn"
                  (click)="auth.logout()"
                  matTooltip="Sign out"
                  matTooltipPosition="right">
            <mat-icon>logout</mat-icon>
          </button>
        </div>
      </aside>

      <!-- ── Main content ─────────────────────────────── -->
      <main class="main">
        <div class="content-wrapper">
          <router-outlet />
        </div>
      </main>

    </div>
  `,
  styles: [`
    /* Shell layout */
    .shell {
      display: flex;
      height: 100vh;
      overflow: hidden;
    }

    /* ── Sidebar ─────────────────────────────────────── */
    .sidebar {
      width: 248px;
      min-width: 248px;
      background: #0F172A;
      display: flex;
      flex-direction: column;
      height: 100vh;
      overflow: hidden;
    }

    /* Logo */
    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 24px 20px 20px;
      border-bottom: 1px solid rgba(255,255,255,0.06);
    }
    .logo-icon {
      width: 36px; height: 36px;
      background: linear-gradient(135deg, #2563EB, #7C3AED);
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      mat-icon { color: white; font-size: 20px; width: 20px; height: 20px; }
    }
    .logo-text {
      display: flex; flex-direction: column; line-height: 1.2;
    }
    .logo-name { font-size: 15px; font-weight: 700; color: #FFFFFF; }
    .logo-sub  { font-size: 11px; font-weight: 400; color: #64748B; letter-spacing: 0.04em; }

    /* Navigation */
    .nav {
      flex: 1;
      padding: 20px 12px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .nav-label {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: #334155;
      padding: 0 8px 10px;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 8px;
      text-decoration: none;
      color: #94A3B8;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.15s ease;
      position: relative;
      cursor: pointer;
    }
    .nav-item:hover {
      background: #1E293B;
      color: #E2E8F0;
    }
    .nav-item.active {
      background: rgba(37,99,235,0.15);
      color: #93C5FD;
    }
    .nav-item.active .nav-icon {
      color: #3B82F6;
    }
    .nav-icon {
      font-size: 20px; width: 20px; height: 20px;
      color: #64748B;
      flex-shrink: 0;
      transition: color 0.15s ease;
    }
    .nav-item:hover .nav-icon { color: #94A3B8; }
    .nav-text { flex: 1; }
    .nav-badge {
      background: #EF4444;
      color: white;
      font-size: 10px;
      font-weight: 700;
      padding: 1px 6px;
      border-radius: 100px;
      min-width: 18px;
      text-align: center;
    }

    /* User footer */
    .sidebar-footer {
      padding: 16px 12px;
      border-top: 1px solid rgba(255,255,255,0.06);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .user-info {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 10px;
      overflow: hidden;
    }
    .user-avatar {
      width: 32px; height: 32px;
      background: #1E293B;
      border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      mat-icon { font-size: 18px; width: 18px; height: 18px; color: #64748B; }
    }
    .user-details {
      display: flex; flex-direction: column; overflow: hidden;
    }
    .user-email {
      font-size: 12px; font-weight: 500; color: #CBD5E1;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .user-role {
      font-size: 11px; color: #475569;
    }
    .logout-btn {
      background: transparent; border: none; cursor: pointer;
      width: 32px; height: 32px; border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
      color: #64748B; transition: all 0.15s ease; flex-shrink: 0;
      &:hover { background: #1E293B; color: #EF4444; }
      mat-icon { font-size: 18px; width: 18px; height: 18px; }
    }

    /* ── Main content ─────────────────────────────────── */
    .main {
      flex: 1;
      overflow-y: auto;
      background: #F1F5F9;
    }
    .content-wrapper {
      max-width: 1200px;
      margin: 0 auto;
      padding: 32px 28px;
    }
  `]
})
export class StudentShellComponent implements OnInit {
  auth = inject(AuthService);
  private api = inject(StudentApiService);
  unreadCount = 0;

  readonly navItems: NavItem[] = [
    { icon: 'grid_view',       label: 'Dashboard',          route: 'dashboard' },
    { icon: 'person',          label: 'My Profile',         route: 'profile' },
    { icon: 'edit_note',       label: 'Update Profile',     route: 'profile/edit' },
    { icon: 'bar_chart',       label: 'Platform Analytics', route: 'analytics' },
    { icon: 'notifications',   label: 'Notifications',      route: 'notifications' },
  ];

  ngOnInit(): void {
    this.api.getUnreadCount().subscribe(c => this.unreadCount = c);
  }
}
