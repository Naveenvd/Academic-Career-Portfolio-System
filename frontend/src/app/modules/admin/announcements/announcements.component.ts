import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AdminApiService } from '../../../core/services/admin-api.service';

@Component({
  selector: 'app-announcements',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatCardModule,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatExpansionModule, MatDividerModule, MatSnackBarModule
  ],
  template: `
    <h2>Announcements</h2>

    <!-- Create Announcement -->
    <mat-card class="create-card">
      <mat-card-header>
        <mat-card-title><mat-icon>add_circle</mat-icon> Create Announcement</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="create()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Title</mat-label>
            <input matInput formControlName="title" placeholder="Placement Drive – TCS">
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Message</mat-label>
            <textarea matInput formControlName="content" rows="4"
                      placeholder="Announcement details..."></textarea>
          </mat-form-field>

          <!-- Optional Target Filter -->
          <mat-expansion-panel class="filter-panel">
            <mat-expansion-panel-header>
              <mat-panel-title>Target specific students (optional)</mat-panel-title>
            </mat-expansion-panel-header>
            <div class="filter-grid" formGroupName="filter">
              <mat-form-field appearance="outline">
                <mat-label>Department</mat-label>
                <input matInput formControlName="department">
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Min CGPA</mat-label>
                <input matInput type="number" formControlName="minCgpa" step="0.1">
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Required Skills</mat-label>
                <input matInput formControlName="skillsRaw" placeholder="Java, SQL">
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Degree</mat-label>
                <input matInput formControlName="degree">
              </mat-form-field>
            </div>
          </mat-expansion-panel>

          <div class="form-actions">
            <button mat-raised-button color="primary" type="submit"
                    [disabled]="form.invalid || submitting">
              <mat-icon>send</mat-icon>
              {{ submitting ? 'Sending...' : 'Send Announcement' }}
            </button>
          </div>
        </form>
      </mat-card-content>
    </mat-card>

    <!-- Info Box -->
    <mat-card class="info-card">
      <mat-card-content>
        <mat-icon color="accent">info</mat-icon>
        <p>When you specify target filters, only matching students will receive the notification.
           Leave filters empty to broadcast to all students.</p>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    h2 { margin-bottom: 16px; }
    .create-card { margin-bottom: 16px; }
    .full-width { width: 100%; margin-bottom: 12px; }
    .filter-panel { margin-bottom: 16px; }
    .filter-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .form-actions { margin-top: 16px; }
    mat-card-title { display: flex; align-items: center; gap: 8px; }
    .info-card mat-card-content { display: flex; align-items: flex-start; gap: 12px; }
  `]
})
export class AnnouncementsComponent {
  private api   = inject(AdminApiService);
  private snack = inject(MatSnackBar);
  private fb    = inject(FormBuilder);

  submitting = false;

  form = this.fb.group({
    title:   ['', Validators.required],
    content: ['', Validators.required],
    filter: this.fb.group({
      department: [''], degree: [''],
      minCgpa: [null], skillsRaw: ['']
    })
  });

  create(): void {
    if (this.form.invalid) return;
    this.submitting = true;
    const v = this.form.value;
    const fv = v.filter!;
    const filter: any = {};
    if (fv.department) filter.department = fv.department;
    if (fv.degree)     filter.degree     = fv.degree;
    if (fv.minCgpa)    filter.minCgpa    = fv.minCgpa;
    if (fv.skillsRaw)  filter.skills     = fv.skillsRaw!.split(',').map((s: string) => s.trim());

    this.api.createAnnouncement(v.title!, v.content!, Object.keys(filter).length ? filter : undefined)
      .subscribe({
        next: () => {
          this.snack.open('Announcement sent!', 'Close', { duration: 3000 });
          this.form.reset();
          this.submitting = false;
        },
        error: err => {
          this.submitting = false;
          this.snack.open(err.error?.message ?? 'Failed to send', 'Close', { duration: 4000 });
        }
      });
  }
}
