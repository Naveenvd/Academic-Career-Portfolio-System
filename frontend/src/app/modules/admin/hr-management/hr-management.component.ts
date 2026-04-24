import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminApiService } from '../../../core/services/admin-api.service';

@Component({
  selector: 'app-hr-management',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatCardModule,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatTableModule, MatSnackBarModule
  ],
  template: `
    <h2>HR Management</h2>

    <div class="grid-2">
      <!-- Add HR -->
      <mat-card>
        <mat-card-header>
          <mat-card-title>Add HR Account</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="createHr()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>HR Email</mat-label>
              <input matInput type="email" formControlName="email">
              <mat-error>Valid email required</mat-error>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Temporary Password</mat-label>
              <input matInput type="password" formControlName="password">
              <mat-error>Min 8 characters</mat-error>
            </mat-form-field>
            <button mat-raised-button color="primary" type="submit"
                    [disabled]="form.invalid || submitting">
              <mat-icon>person_add</mat-icon> Create HR Account
            </button>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- HR List -->
      <mat-card>
        <mat-card-header>
          <mat-card-title>HR Accounts ({{ hrs.length }})</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <table mat-table [dataSource]="hrs" class="full-width">
            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef>Email</th>
              <td mat-cell *matCellDef="let h">{{ h.email }}</td>
            </ng-container>
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let h">
                <span [class]="h.active ? 'active-badge' : 'inactive-badge'">
                  {{ h.active ? 'Active' : 'Inactive' }}
                </span>
              </td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let h">
                <button mat-icon-button color="warn" (click)="deactivate(h)"
                        *ngIf="h.active" title="Deactivate">
                  <mat-icon>block</mat-icon>
                </button>
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="cols"></tr>
            <tr mat-row *matRowDef="let row; columns: cols;"></tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    h2 { margin-bottom: 16px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .full-width { width: 100%; margin-bottom: 12px; }
    .active-badge { color: #4caf50; font-weight: 600; }
    .inactive-badge { color: #f44336; font-weight: 600; }
  `]
})
export class HrManagementComponent implements OnInit {
  private api   = inject(AdminApiService);
  private snack = inject(MatSnackBar);
  private fb    = inject(FormBuilder);

  hrs: any[] = [];
  submitting = false;
  cols = ['email', 'status', 'actions'];

  form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  });

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.getHrs().subscribe(data => this.hrs = data);
  }

  createHr(): void {
    if (this.form.invalid) return;
    this.submitting = true;
    const { email, password } = this.form.value;
    this.api.createHr(email!, password!).subscribe({
      next: () => {
        this.snack.open('HR account created!', 'Close', { duration: 3000 });
        this.form.reset();
        this.submitting = false;
        this.load();
      },
      error: err => {
        this.submitting = false;
        this.snack.open(err.error?.message ?? 'Failed', 'Close', { duration: 4000 });
      }
    });
  }

  deactivate(h: any): void {
    if (!confirm(`Deactivate ${h.email}?`)) return;
    this.api.deactivateUser(h.id).subscribe(() => {
      this.snack.open('Account deactivated', 'Close', { duration: 3000 });
      this.load();
    });
  }
}
