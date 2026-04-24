import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';
import { Role } from '../../../core/models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatSnackBarModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="auth-page">

      <!-- Brand panel -->
      <div class="brand-panel">
        <div class="brand-content">
          <div class="brand-logo">
            <mat-icon>school</mat-icon>
          </div>
          <h1>Join Campus Connect</h1>
          <p>Create your account and start building your career portfolio today.</p>
          <div class="steps">
            <div class="step" *ngFor="let s of steps; let i = index">
              <div class="step-num">{{ i + 1 }}</div>
              <div>
                <div class="step-title">{{ s.title }}</div>
                <div class="step-desc">{{ s.desc }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="brand-bg-shapes">
          <div class="shape shape-1"></div>
          <div class="shape shape-2"></div>
        </div>
      </div>

      <!-- Form panel -->
      <div class="form-panel">
        <div class="form-box">
          <div class="form-header">
            <h2>Create your account</h2>
            <p>Free forever · No credit card required</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email address</mat-label>
              <mat-icon matPrefix>email</mat-icon>
              <input matInput type="email" formControlName="email"
                     placeholder="you@college.edu" autocomplete="email">
              <mat-error *ngIf="form.get('email')?.invalid">Enter a valid email</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <mat-icon matPrefix>lock</mat-icon>
              <input matInput [type]="showPwd ? 'text' : 'password'"
                     formControlName="password" autocomplete="new-password"
                     placeholder="Minimum 8 characters">
              <button mat-icon-button matSuffix type="button" (click)="showPwd = !showPwd">
                <mat-icon>{{ showPwd ? 'visibility_off' : 'visibility' }}</mat-icon>
              </button>
              <mat-error *ngIf="form.get('password')?.hasError('minlength')">
                Minimum 8 characters required
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>I am a …</mat-label>
              <mat-icon matPrefix>badge</mat-icon>
              <mat-select formControlName="role">
                <mat-option value="STUDENT">
                  <mat-icon>school</mat-icon> Student
                </mat-option>
                <mat-option value="HR">
                  <mat-icon>work</mat-icon> HR / Recruiter
                </mat-option>
              </mat-select>
            </mat-form-field>

            <button mat-flat-button color="primary" type="submit"
                    class="submit-btn" [disabled]="form.invalid || loading">
              <mat-spinner *ngIf="loading" diameter="20" color="accent"></mat-spinner>
              <span *ngIf="!loading">Create Account</span>
            </button>
          </form>

          <div class="form-footer">
            Already have an account?
            <a routerLink="/auth/login">Sign in</a>
          </div>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .auth-page { display: flex; min-height: 100vh; font-family: 'Inter', sans-serif; }

    /* Brand panel */
    .brand-panel {
      width: 45%;
      background: linear-gradient(135deg, #065F46 0%, #059669 50%, #0891B2 100%);
      display: flex; align-items: center; justify-content: center;
      position: relative; overflow: hidden; padding: 48px;
    }
    .brand-content { position: relative; z-index: 2; max-width: 380px; }
    .brand-logo {
      width: 56px; height: 56px; border-radius: 16px;
      background: rgba(255,255,255,0.15); backdrop-filter: blur(10px);
      display: flex; align-items: center; justify-content: center;
      margin-bottom: 24px; border: 1px solid rgba(255,255,255,0.2);
      mat-icon { font-size: 28px; width: 28px; height: 28px; color: white; }
    }
    .brand-content h1 { font-size: 30px; font-weight: 800; color: white; margin-bottom: 12px; }
    .brand-content p  { font-size: 15px; color: rgba(255,255,255,0.8); line-height: 1.6; margin-bottom: 32px; }
    .steps { display: flex; flex-direction: column; gap: 18px; }
    .step { display: flex; align-items: flex-start; gap: 12px; color: rgba(255,255,255,0.9); }
    .step-num {
      width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0;
      background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center;
      font-size: 12px; font-weight: 700; color: white;
    }
    .step-title { font-size: 14px; font-weight: 600; margin-bottom: 2px; }
    .step-desc  { font-size: 12px; color: rgba(255,255,255,0.65); }
    .shape { position: absolute; border-radius: 50%; background: rgba(255,255,255,0.06); }
    .shape-1 { width: 250px; height: 250px; top: -60px; right: -60px; }
    .shape-2 { width: 200px; height: 200px; bottom: -60px; left: -40px; }

    /* Form panel */
    .form-panel {
      flex: 1; background: #F8FAFC;
      display: flex; align-items: center; justify-content: center; padding: 48px 32px;
    }
    .form-box { width: 100%; max-width: 400px; }
    .form-header { margin-bottom: 28px; }
    .form-header h2 { font-size: 26px; font-weight: 800; color: #0F172A; margin-bottom: 4px; }
    .form-header p  { font-size: 13px; color: #94A3B8; }
    .full-width { width: 100%; margin-bottom: 4px; }
    .submit-btn {
      width: 100%; height: 48px; margin-top: 8px;
      border-radius: 12px !important;
      font-size: 15px !important; font-weight: 600 !important;
    }
    .form-footer {
      text-align: center; margin-top: 20px; font-size: 14px; color: #64748B;
      a { color: #059669; text-decoration: none; font-weight: 600; margin-left: 4px;
          &:hover { text-decoration: underline; } }
    }
    @media (max-width: 768px) {
      .brand-panel { display: none; }
      .form-panel { background: #FFFFFF; }
    }
  `]
})
export class RegisterComponent {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private router = inject(Router);
  private snack  = inject(MatSnackBar);

  loading = false;
  showPwd = false;

  readonly steps = [
    { title: 'Register',        desc: 'Create your free account in seconds' },
    { title: 'Build portfolio', desc: 'Add education, skills & certifications' },
    { title: 'Get discovered',  desc: 'Connect with recruiters & companies' },
  ];

  form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    role:     ['STUDENT', Validators.required]
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    const { email, password, role } = this.form.value;

    this.auth.register(email!, password!, role as Role).subscribe({
      next: res => {
        this.snack.open('Account created successfully!', 'Close', { duration: 3000 });
        const routes: Record<string, string> = {
          STUDENT: '/student/dashboard',
          ADMIN:   '/admin/dashboard',
          HR:      '/hr/dashboard'
        };
        this.router.navigate([routes[res.data.user.role] ?? '/']);
      },
      error: err => {
        this.loading = false;
        this.snack.open(err.error?.message ?? 'Registration failed', 'Close', { duration: 4000 });
      }
    });
  }
}
