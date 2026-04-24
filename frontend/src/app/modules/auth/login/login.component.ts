import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatProgressSpinnerModule, MatSnackBarModule
  ],
  template: `
    <div class="auth-page">

      <!-- Brand panel -->
      <div class="brand-panel">
        <div class="brand-content">
          <div class="brand-logo">
            <mat-icon>school</mat-icon>
          </div>
          <h1>Campus Connect</h1>
          <p>Your complete academic & career portfolio platform. Showcase skills, get noticed by recruiters, and land your dream role.</p>
          <div class="features">
            <div class="feature" *ngFor="let f of features">
              <div class="feature-icon"><mat-icon>{{ f.icon }}</mat-icon></div>
              <span>{{ f.text }}</span>
            </div>
          </div>
        </div>
        <div class="brand-bg-shapes">
          <div class="shape shape-1"></div>
          <div class="shape shape-2"></div>
          <div class="shape shape-3"></div>
        </div>
      </div>

      <!-- Form panel -->
      <div class="form-panel">
        <div class="form-box">
          <div class="form-header">
            <h2>Welcome back</h2>
            <p>Sign in to your account</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email address</mat-label>
              <mat-icon matPrefix>email</mat-icon>
              <input matInput type="email" formControlName="email"
                     placeholder="you@college.edu" autocomplete="email">
              <mat-error *ngIf="form.get('email')?.hasError('required')">Email is required</mat-error>
              <mat-error *ngIf="form.get('email')?.hasError('email')">Enter a valid email</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <mat-icon matPrefix>lock</mat-icon>
              <input matInput [type]="showPwd ? 'text' : 'password'"
                     formControlName="password" autocomplete="current-password">
              <button mat-icon-button matSuffix type="button"
                      (click)="showPwd = !showPwd">
                <mat-icon>{{ showPwd ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-error *ngIf="form.get('password')?.hasError('required')">Password is required</mat-error>
            </mat-form-field>

            <button mat-flat-button color="primary" type="submit"
                    class="submit-btn" [disabled]="form.invalid || loading">
              <mat-spinner *ngIf="loading" diameter="20" color="accent"></mat-spinner>
              <span *ngIf="!loading">Sign In</span>
            </button>
          </form>

          <div class="form-footer">
            Don't have an account?
            <a routerLink="/auth/register">Create one</a>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .auth-page {
      display: flex;
      min-height: 100vh;
      font-family: 'Inter', sans-serif;
    }

    /* ── Brand panel ─────────────────────────────── */
    .brand-panel {
      width: 45%;
      background: linear-gradient(135deg, #1E3A8A 0%, #1D4ED8 50%, #7C3AED 100%);
      display: flex; align-items: center; justify-content: center;
      position: relative; overflow: hidden;
      padding: 48px;
    }
    .brand-content {
      position: relative; z-index: 2; max-width: 380px;
    }
    .brand-logo {
      width: 56px; height: 56px; border-radius: 16px;
      background: rgba(255,255,255,0.15); backdrop-filter: blur(10px);
      display: flex; align-items: center; justify-content: center;
      margin-bottom: 24px; border: 1px solid rgba(255,255,255,0.2);
      mat-icon { font-size: 28px; width: 28px; height: 28px; color: white; }
    }
    .brand-content h1 {
      font-size: 32px; font-weight: 800; color: white;
      margin-bottom: 14px; line-height: 1.2;
    }
    .brand-content p {
      font-size: 15px; color: rgba(255,255,255,0.75); line-height: 1.6; margin-bottom: 32px;
    }
    .features { display: flex; flex-direction: column; gap: 14px; }
    .feature {
      display: flex; align-items: center; gap: 12px;
      color: rgba(255,255,255,0.9); font-size: 14px; font-weight: 500;
    }
    .feature-icon {
      width: 32px; height: 32px; border-radius: 8px;
      background: rgba(255,255,255,0.15);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      mat-icon { font-size: 17px; width: 17px; height: 17px; color: white; }
    }
    /* Floating shapes */
    .shape {
      position: absolute; border-radius: 50%;
      background: rgba(255,255,255,0.05);
    }
    .shape-1 { width: 300px; height: 300px; top: -80px;  right: -80px; }
    .shape-2 { width: 200px; height: 200px; bottom: -60px; left: -60px; }
    .shape-3 { width: 150px; height: 150px; top: 40%;  right: 10%; }

    /* ── Form panel ──────────────────────────────── */
    .form-panel {
      flex: 1; background: #F8FAFC;
      display: flex; align-items: center; justify-content: center;
      padding: 48px 32px;
    }
    .form-box { width: 100%; max-width: 400px; }
    .form-header { margin-bottom: 28px; }
    .form-header h2 { font-size: 26px; font-weight: 800; color: #0F172A; margin-bottom: 4px; }
    .form-header p  { font-size: 14px; color: #64748B; }

    .full-width { width: 100%; margin-bottom: 4px; }
    .submit-btn {
      width: 100%; height: 48px; margin-top: 8px;
      border-radius: 12px !important;
      font-size: 15px !important; font-weight: 600 !important;
      display: flex; align-items: center; justify-content: center; gap: 8px;
    }
    .form-footer {
      text-align: center; margin-top: 20px; font-size: 14px; color: #64748B;
      a { color: #2563EB; text-decoration: none; font-weight: 600; margin-left: 4px;
          &:hover { text-decoration: underline; } }
    }

    @media (max-width: 768px) {
      .brand-panel { display: none; }
      .form-panel { background: #FFFFFF; }
    }
  `]
})
export class LoginComponent {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);
  private snack  = inject(MatSnackBar);

  loading  = false;
  showPwd  = false;

  readonly features = [
    { icon: 'person',           text: 'Complete career portfolio' },
    { icon: 'workspace_premium', text: 'Showcase skills & certifications' },
    { icon: 'business_center',  text: 'Connect with top recruiters' },
  ];

  form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    const { email, password } = this.form.value;

    this.auth.login(email!, password!).subscribe({
      next: res => {
        const routes: Record<string, string> = {
          STUDENT: '/student/dashboard',
          ADMIN:   '/admin/dashboard',
          HR:      '/hr/dashboard'
        };
        this.router.navigate([routes[res.data.user.role] ?? '/']);
      },
      error: err => {
        this.loading = false;
        this.snack.open(err.error?.message ?? 'Login failed. Check your credentials.', 'Close',
          { duration: 4000 });
      }
    });
  }
}
