import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AdminApiService } from '../../../core/services/admin-api.service';

@Component({
  selector: 'app-update-requests',
  standalone: true,
  imports: [
    CommonModule, MatIconModule, MatButtonModule,
    MatSnackBarModule, MatPaginatorModule, MatTooltipModule
  ],
  template: `
    <!-- Page header -->
    <div class="page-header">
      <div class="header-left">
        <div class="header-icon">
          <mat-icon>pending_actions</mat-icon>
        </div>
        <div>
          <h1>Update Requests</h1>
          <p>{{ total }} total · {{ pendingCount }} pending</p>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div *ngIf="!loading && requests.length === 0" class="empty-card">
      <div class="empty-icon"><mat-icon>inbox</mat-icon></div>
      <h3>No requests found</h3>
      <p>Profile update requests submitted by students will appear here.</p>
    </div>

    <!-- Loading -->
    <div *ngIf="loading" class="loading-rows">
      <div class="skeleton-row" *ngFor="let i of [1,2,3,4,5]"></div>
    </div>

    <!-- Request list -->
    <div class="request-list" *ngIf="!loading && requests.length > 0">
      <div *ngFor="let r of requests"
           class="request-item"
           [class.pending]="r.status === 'PENDING'">

        <!-- Avatar + student info -->
        <div class="student-col">
          <div class="student-avatar" [class.approved]="r.status === 'APPROVED'"
                                      [class.rejected]="r.status === 'REJECTED'">
            {{ r.studentEmail?.charAt(0)?.toUpperCase() ?? '?' }}
          </div>
          <div class="student-info">
            <div class="student-email">{{ r.studentEmail ?? 'Unknown student' }}</div>
            <div class="student-id">Profile #{{ r.studentProfileId }}</div>
          </div>
        </div>

        <!-- Submitted date -->
        <div class="date-col">
          <div class="date-label">Submitted</div>
          <div class="date-value">{{ r.submittedAt | date:'MMM d, y · h:mm a' }}</div>
        </div>

        <!-- Status chip -->
        <div class="status-col">
          <span class="status-chip"
                [class.chip-pending]="r.status === 'PENDING'"
                [class.chip-approved]="r.status === 'APPROVED'"
                [class.chip-rejected]="r.status === 'REJECTED'">
            <mat-icon class="chip-icon">
              {{ r.status === 'PENDING' ? 'schedule' : r.status === 'APPROVED' ? 'check_circle' : 'cancel' }}
            </mat-icon>
            {{ r.status }}
          </span>
        </div>

        <!-- Actions -->
        <div class="actions-col">
          <ng-container *ngIf="r.status === 'PENDING'">
            <button mat-flat-button class="approve-btn"
                    matTooltip="Approve this request"
                    (click)="approve(r)">
              <mat-icon>check</mat-icon> Approve
            </button>
            <button mat-stroked-button class="reject-btn"
                    matTooltip="Reject with feedback"
                    (click)="reject(r)">
              <mat-icon>close</mat-icon> Reject
            </button>
          </ng-container>
          <span *ngIf="r.status !== 'PENDING'" class="reviewed-label">
            Reviewed {{ r.reviewedAt | date:'MMM d' }}
          </span>
        </div>

      </div>
    </div>

    <!-- Paginator -->
    <div class="paginator-wrap" *ngIf="total > 20">
      <mat-paginator [length]="total" [pageSize]="20"
                     (page)="onPage($event)">
      </mat-paginator>
    </div>
  `,
  styles: [`
    :host { display: block; font-family: 'Inter', sans-serif; }

    /* Header */
    .page-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 24px;
    }
    .header-left { display: flex; align-items: center; gap: 14px; }
    .header-icon {
      width: 44px; height: 44px; border-radius: 12px;
      background: linear-gradient(135deg, #FEF3C7, #FDE68A);
      display: flex; align-items: center; justify-content: center;
      mat-icon { color: #D97706; font-size: 22px; width: 22px; height: 22px; }
    }
    h1 { font-size: 20px; font-weight: 700; color: #0F172A; margin: 0 0 2px; }
    .page-header p { font-size: 13px; color: #64748B; margin: 0; }

    /* Empty */
    .empty-card {
      background: white; border: 1px solid #E2E8F0; border-radius: 16px;
      padding: 64px 32px; text-align: center;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }
    .empty-icon {
      width: 64px; height: 64px; border-radius: 50%;
      background: #F1F5F9; margin: 0 auto 16px;
      display: flex; align-items: center; justify-content: center;
      mat-icon { font-size: 32px; width: 32px; height: 32px; color: #CBD5E1; }
    }
    .empty-card h3 { font-size: 16px; font-weight: 600; color: #475569; margin-bottom: 6px; }
    .empty-card p  { font-size: 14px; color: #94A3B8; }

    /* Skeleton */
    .loading-rows { display: flex; flex-direction: column; gap: 8px; }
    .skeleton-row {
      height: 68px; border-radius: 12px;
      background: linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
    }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

    /* List */
    .request-list {
      background: white; border: 1px solid #E2E8F0; border-radius: 16px;
      overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }
    .request-item {
      display: flex; align-items: center; gap: 16px;
      padding: 16px 20px;
      border-bottom: 1px solid #F1F5F9;
      transition: background 0.15s;
      &:last-child { border-bottom: none; }
      &:hover { background: #F8FAFC; }
    }
    .request-item.pending { background: #FFFBEB; &:hover { background: #FEF3C7; } }

    /* Student col */
    .student-col { display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; }
    .student-avatar {
      width: 40px; height: 40px; border-radius: 10px; flex-shrink: 0;
      background: linear-gradient(135deg, #DBEAFE, #EDE9FE);
      display: flex; align-items: center; justify-content: center;
      font-size: 16px; font-weight: 700; color: #2563EB;
      &.approved { background: linear-gradient(135deg, #D1FAE5, #A7F3D0); color: #059669; }
      &.rejected { background: linear-gradient(135deg, #FEE2E2, #FECACA); color: #DC2626; }
    }
    .student-email { font-size: 14px; font-weight: 600; color: #0F172A; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .student-id    { font-size: 11px; color: #94A3B8; margin-top: 2px; }

    /* Date col */
    .date-col { min-width: 160px; flex-shrink: 0; }
    .date-label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #94A3B8; }
    .date-value { font-size: 12px; color: #475569; margin-top: 2px; }

    /* Status col */
    .status-col { min-width: 110px; flex-shrink: 0; }
    .status-chip {
      display: inline-flex; align-items: center; gap: 4px;
      font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;
      padding: 4px 10px; border-radius: 6px;
    }
    .chip-icon { font-size: 13px !important; width: 13px !important; height: 13px !important; }
    .chip-pending  { background: #FEF3C7; color: #D97706; }
    .chip-approved { background: #D1FAE5; color: #059669; }
    .chip-rejected { background: #FEE2E2; color: #DC2626; }

    /* Actions col */
    .actions-col { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
    .approve-btn {
      height: 34px; font-size: 12px; font-weight: 600;
      background: #059669 !important; color: white !important;
      border-radius: 8px !important;
      mat-icon { font-size: 14px; width: 14px; height: 14px; margin-right: 2px; }
    }
    .reject-btn {
      height: 34px; font-size: 12px; font-weight: 600;
      border-color: #DC2626 !important; color: #DC2626 !important;
      border-radius: 8px !important;
      mat-icon { font-size: 14px; width: 14px; height: 14px; margin-right: 2px; }
    }
    .reviewed-label { font-size: 12px; color: #94A3B8; font-style: italic; }

    /* Paginator */
    .paginator-wrap {
      margin-top: 16px; background: white;
      border: 1px solid #E2E8F0; border-radius: 12px;
    }
  `]
})
export class UpdateRequestsComponent implements OnInit {
  private api   = inject(AdminApiService);
  private snack = inject(MatSnackBar);

  requests: any[] = [];
  total    = 0;
  loading  = true;

  get pendingCount(): number { return this.requests.filter(r => r.status === 'PENDING').length; }

  ngOnInit(): void { this.load(); }

  load(page = 0): void {
    this.loading = true;
    this.api.getPendingRequests(page).subscribe({
      next: data => {
        this.requests = data.content ?? [];
        this.total    = data.totalElements ?? 0;
        this.loading  = false;
      },
      error: () => { this.loading = false; }
    });
  }

  approve(r: any): void {
    if (!confirm(`Approve update request from ${r.studentEmail}?`)) return;
    this.api.approveRequest(r.id).subscribe({
      next: msg => {
        this.snack.open(msg ?? 'Request approved!', 'Close', { duration: 3000 });
        this.load();
      },
      error: err => this.snack.open(err.error?.message ?? 'Approval failed', 'Close', { duration: 4000 })
    });
  }

  reject(r: any): void {
    const feedback = prompt(`Reason for rejecting ${r.studentEmail}'s request:`);
    if (feedback === null) return;
    if (!feedback.trim()) {
      this.snack.open('Please provide a rejection reason', 'Close', { duration: 3000 });
      return;
    }
    this.api.rejectRequest(r.id, feedback).subscribe({
      next: msg => {
        this.snack.open(msg ?? 'Request rejected', 'Close', { duration: 3000 });
        this.load();
      },
      error: err => this.snack.open(err.error?.message ?? 'Rejection failed', 'Close', { duration: 4000 })
    });
  }

  onPage(event: PageEvent): void { this.load(event.pageIndex); }
}
