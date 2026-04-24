import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="center">
      <mat-icon class="lock-icon">lock</mat-icon>
      <h2>Access Denied</h2>
      <p>You don't have permission to view this page.</p>
      <a mat-raised-button color="primary" routerLink="/auth/login">Go to Login</a>
    </div>
  `,
  styles: [`
    .center {
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; min-height: 100vh; gap: 16px; color: #666;
    }
    .lock-icon { font-size: 80px; width: 80px; height: 80px; color: #f44336; }
    h2 { margin: 0; color: #333; }
  `]
})
export class UnauthorizedComponent {}
