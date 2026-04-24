import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { HrApiService } from '../../../core/services/hr-api.service';

@Component({
  selector: 'app-interview-schedule',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatCardModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatDatepickerModule, MatNativeDateModule, MatButtonModule,
    MatIconModule, MatTableModule, MatChipsModule,
    MatSnackBarModule, MatDividerModule
  ],
  template: `
    <h2>Interview Management</h2>

    <div class="grid-2">
      <!-- Schedule Interview Form -->
      <mat-card>
        <mat-card-header>
          <mat-card-title>Schedule New Interview</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="schedule()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Interview Title</mat-label>
              <input matInput formControlName="title" placeholder="Technical Round – Accenture">
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" rows="2"></textarea>
            </mat-form-field>

            <div class="grid-2-inner">
              <mat-form-field appearance="outline">
                <mat-label>Date</mat-label>
                <input matInput [matDatepicker]="datePicker" formControlName="date">
                <mat-datepicker-toggle matIconSuffix [for]="datePicker"></mat-datepicker-toggle>
                <mat-datepicker #datePicker></mat-datepicker>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Time (HH:MM)</mat-label>
                <input matInput formControlName="time" placeholder="10:00">
              </mat-form-field>
            </div>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Mode</mat-label>
              <mat-select formControlName="mode">
                <mat-option value="ONLINE">Online</mat-option>
                <mat-option value="OFFLINE">Offline</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width"
                            *ngIf="form.get('mode')?.value === 'ONLINE'">
              <mat-label>Meet Link</mat-label>
              <input matInput formControlName="meetLink" placeholder="https://meet.google.com/...">
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width"
                            *ngIf="form.get('mode')?.value === 'OFFLINE'">
              <mat-label>Venue</mat-label>
              <input matInput formControlName="venue">
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Student User IDs (comma-separated)</mat-label>
              <input matInput formControlName="studentIdsRaw"
                     placeholder="1,2,3 — or leave empty to add later">
            </mat-form-field>

            <button mat-raised-button color="primary" type="submit"
                    [disabled]="form.invalid || submitting" class="full-width">
              <mat-icon>event</mat-icon>
              {{ submitting ? 'Scheduling...' : 'Schedule Interview' }}
            </button>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- My Interviews List -->
      <mat-card>
        <mat-card-header>
          <mat-card-title>My Interviews</mat-card-title>
          <button mat-icon-button (click)="loadInterviews()" title="Refresh">
            <mat-icon>refresh</mat-icon>
          </button>
        </mat-card-header>
        <mat-card-content>
          <div *ngFor="let iv of interviews; let i = index" class="interview-item">
            <div class="iv-title">{{ iv.title }}</div>
            <div class="iv-meta">
              <mat-icon inline>event</mat-icon> {{ iv.scheduledAt | date:'medium' }}
              &nbsp;|&nbsp;
              <mat-chip [color]="iv.mode === 'ONLINE' ? 'primary' : 'accent'" highlighted>
                {{ iv.mode }}
              </mat-chip>
            </div>
            <div class="iv-invites">
              {{ iv.invitations?.length ?? 0 }} student(s) invited
            </div>
            <mat-divider></mat-divider>
          </div>
          <div *ngIf="interviews.length === 0" class="no-data">
            No interviews scheduled yet.
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    h2 { margin-bottom: 16px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .grid-2-inner { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .full-width { width: 100%; margin-bottom: 12px; }
    .interview-item { padding: 12px 0; }
    .iv-title { font-weight: 600; font-size: 15px; }
    .iv-meta { display: flex; align-items: center; gap: 4px; color: #555; font-size: 13px; margin: 4px 0; }
    .iv-invites { font-size: 12px; color: #888; margin-bottom: 8px; }
    .no-data { color: #aaa; text-align: center; padding: 32px; }
    mat-card-header { display: flex; justify-content: space-between; align-items: center; }
  `]
})
export class InterviewScheduleComponent implements OnInit {
  private api   = inject(HrApiService);
  private snack = inject(MatSnackBar);
  private fb    = inject(FormBuilder);

  interviews: any[] = [];
  submitting = false;

  form = this.fb.group({
    title:        ['', Validators.required],
    description:  [''],
    date:         [null, Validators.required],
    time:         ['10:00', Validators.required],
    mode:         ['ONLINE', Validators.required],
    meetLink:     [''],
    venue:        [''],
    studentIdsRaw:['']
  });

  ngOnInit(): void { this.loadInterviews(); }

  loadInterviews(): void {
    this.api.getMyInterviews().subscribe(data => {
      this.interviews = data.content ?? [];
    });
  }

  schedule(): void {
    if (this.form.invalid) return;
    this.submitting = true;
    const v = this.form.value;
    const date: Date = v.date!;
    const [hours, minutes] = (v.time ?? '00:00').split(':').map(Number);
    date.setHours(hours, minutes, 0, 0);

    const studentIds = v.studentIdsRaw
      ? v.studentIdsRaw.split(',').map((id: string) => parseInt(id.trim(), 10)).filter(Boolean)
      : [];

    this.api.scheduleInterview({
      title:       v.title!,
      description: v.description ?? undefined,
      scheduledAt: date.toISOString(),
      mode:        v.mode as 'ONLINE' | 'OFFLINE',
      meetLink:    v.meetLink ?? undefined,
      venue:       v.venue ?? undefined,
      studentIds
    }).subscribe({
      next: () => {
        this.snack.open('Interview scheduled!', 'Close', { duration: 3000 });
        this.form.reset({ mode: 'ONLINE', time: '10:00' });
        this.submitting = false;
        this.loadInterviews();
      },
      error: err => {
        this.submitting = false;
        this.snack.open(err.error?.message ?? 'Failed', 'Close', { duration: 4000 });
      }
    });
  }
}
