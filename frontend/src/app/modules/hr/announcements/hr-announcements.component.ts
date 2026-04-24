import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { HrApiService } from '../../../core/services/hr-api.service';

@Component({
  selector: 'app-hr-announcements',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatCardModule,
    MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatSnackBarModule
  ],
  template: `
    <h2>Post Announcement</h2>
    <mat-card>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="post()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Title</mat-label>
            <input matInput formControlName="title">
          </mat-form-field>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Message</mat-label>
            <textarea matInput formControlName="content" rows="5"></textarea>
          </mat-form-field>
          <button mat-raised-button color="primary" type="submit"
                  [disabled]="form.invalid || submitting">
            <mat-icon>send</mat-icon> Post Announcement
          </button>
        </form>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    h2 { margin-bottom: 16px; }
    .full-width { width: 100%; margin-bottom: 12px; }
  `]
})
export class HrAnnouncementsComponent {
  private api   = inject(HrApiService);
  private snack = inject(MatSnackBar);
  private fb    = inject(FormBuilder);

  submitting = false;
  form = this.fb.group({
    title:   ['', Validators.required],
    content: ['', Validators.required]
  });

  post(): void {
    this.submitting = true;
    const { title, content } = this.form.value;
    this.api.createAnnouncement(title!, content!).subscribe({
      next: () => {
        this.snack.open('Announcement posted!', 'Close', { duration: 3000 });
        this.form.reset();
        this.submitting = false;
      },
      error: () => { this.submitting = false; }
    });
  }
}
