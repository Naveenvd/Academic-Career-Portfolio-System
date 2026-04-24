import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../../../core/services/auth.service';

interface NavItem {
  label: string;
  icon:  string;
  route: string;
  badge?: number;
}

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    MatIconModule, MatButtonModule, MatTooltipModule
  ],
  template: `
    <div class="shell">

      <!-- ── Sidebar ─────────────────────────────────────────────────── -->
      <aside class="sidebar">

        <!-- Brand -->
        <div class="brand">
          <div class="brand-icon">
            <mat-icon>admin_panel_settings</mat-icon>
          </div>
          <div class="brand-text">
            <div class="brand-name">Campus Connect</div>
            <div class="brand-role">Admin Portal</div>
          </div>
        </div>

        <!-- Nav -->
        <nav class="nav">
          <div class="nav-section-label">MAIN MENU</div>
          <a *ngFor="let item of navItems"
             [routerLink]="item.route"
             routerLinkActive="active"
             class="nav-item">
            <div class="nav-icon">
              <mat-icon>{{ item.icon }}</mat-icon>
            </div>
            <span class="nav-label">{{ item.label }}</span>
            <span *ngIf="item.badge" class="nav-badge">{{ item.badge }}</span>
          </a>
        </nav>

        <!-- User footer -->
        <div class="sidebar-footer">
          <div class="user-info">
            <div class="user-avatar">{{ adminInitial }}</div>
            <div class="user-details">
              <div class="user-email">{{ auth.currentUser()?.email }}</div>
              <div class="user-role-tag">Placement Officer</div>
            </div>
          </div>
          <button mat-icon-button class="logout-btn"
                  matTooltip="Sign out" (click)="auth.logout()">
            <mat-icon>logout</mat-icon>
          </button>
        </div>

      </aside>

      <!-- ── Main content ────────────────────────────────────────────── -->
      <main class="main">
        <router-outlet />
      </main>

    </div>
  `,
  styles: [`
    :host { display: block; height: 100vh; font-family: 'Inter', sans-serif; }

    .shell {
      display: flex;
      height: 100vh;
      background: #F1F5F9;
    }

    /* ── Sidebar ──────────────────────────────────────────────────────── */
    .sidebar {
      width: 256px;
      min-width: 256px;
      background: #0F172A;
      display: flex;
      flex-direction: column;
      padding: 0;
      overflow-y: auto;
      overflow-x: hidden;
    }

    /* Brand */
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 20px 18px;
      border-bottom: 1px solid rgba(255,255,255,0.06);
    }
    .brand-icon {
      width: 40px; height: 40px; border-radius: 10px;
      background: linear-gradient(135deg, #DC2626, #B91C1C);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      box-shadow: 0 4px 12px rgba(220,38,38,0.35);
      mat-icon { color: white; font-size: 20px; width: 20px; height: 20px; }
    }
    .brand-name { font-size: 14px; font-weight: 700; color: #F8FAFC; line-height: 1.2; }
    .brand-role { font-size: 11px; color: rgba(248,250,252,0.45); margin-top: 2px; }

    /* Nav */
    .nav { flex: 1; padding: 16px 12px; }
    .nav-section-label {
      font-size: 10px; font-weight: 700; letter-spacing: 0.1em;
      color: rgba(248,250,252,0.3); padding: 0 10px; margin-bottom: 8px;
    }
    .nav-item {
      display: flex; align-items: center; gap: 10px;
      padding: 9px 10px; border-radius: 8px; margin-bottom: 2px;
      color: rgba(248,250,252,0.6); text-decoration: none;
      font-size: 13px; font-weight: 500;
      transition: all 0.15s ease; cursor: pointer; position: relative;
      &:hover { background: rgba(255,255,255,0.06); color: #F8FAFC; }
    }
    .nav-item.active {
      background: rgba(220,38,38,0.18);
      color: #FCA5A5;
      .nav-icon mat-icon { color: #FCA5A5; }
    }
    .nav-icon {
      width: 32px; height: 32px; border-radius: 7px;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      mat-icon { font-size: 18px; width: 18px; height: 18px; color: rgba(248,250,252,0.45); }
    }
    .nav-item.active .nav-icon {
      background: rgba(220,38,38,0.25);
    }
    .nav-label { flex: 1; }
    .nav-badge {
      background: #DC2626; color: white;
      font-size: 10px; font-weight: 700;
      padding: 1px 6px; border-radius: 10px; min-width: 18px; text-align: center;
    }

    /* Footer */
    .sidebar-footer {
      padding: 14px 16px;
      border-top: 1px solid rgba(255,255,255,0.06);
      display: flex; align-items: center; gap: 10px;
    }
    .user-info { flex: 1; display: flex; align-items: center; gap: 10px; min-width: 0; }
    .user-avatar {
      width: 32px; height: 32px; border-radius: 8px; flex-shrink: 0;
      background: linear-gradient(135deg, #DC2626, #9333EA);
      display: flex; align-items: center; justify-content: center;
      font-size: 13px; font-weight: 700; color: white;
    }
    .user-email { font-size: 11px; color: rgba(248,250,252,0.7); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-role-tag { font-size: 10px; color: #FCA5A5; margin-top: 1px; font-weight: 500; }
    .logout-btn { color: rgba(248,250,252,0.4) !important; flex-shrink: 0;
      &:hover { color: #FCA5A5 !important; } }

    /* ── Main ─────────────────────────────────────────────────────────── */
    .main {
      flex: 1;
      overflow-y: auto;
      padding: 28px 32px;
    }

    @media (max-width: 768px) {
      .sidebar { display: none; }
      .main { padding: 16px; }
    }
  `]
})
export class AdminShellComponent implements OnInit {
  auth   = inject(AuthService);
  router = inject(Router);

  navItems: NavItem[] = [
    { label: 'Dashboard',       icon: 'dashboard',        route: 'dashboard'       },
    { label: 'Students',        icon: 'school',           route: 'students'        },
    { label: 'Update Requests', icon: 'pending_actions',  route: 'update-requests' },
    { label: 'Announcements',   icon: 'campaign',         route: 'announcements'   },
    { label: 'HR Management',   icon: 'manage_accounts',  route: 'hr-management'   },
  ];

  get adminInitial(): string {
    const email = this.auth.currentUser()?.email ?? '';
    return email.charAt(0).toUpperCase();
  }

  ngOnInit(): void {}
}
