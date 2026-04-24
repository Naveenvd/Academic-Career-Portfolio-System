import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { StudentApiService } from '../../../core/services/student-api.service';
import { Notification } from '../../../core/models/student.model';

interface TypeMeta {
  icon:  string;
  bg:    string;
  color: string;
  label: string;
}

const TYPE_META: Record<string, TypeMeta> = {
  ANNOUNCEMENT: { icon: 'campaign',       bg: '#DBEAFE', color: '#1D4ED8', label: 'Announcement' },
  APPROVAL:     { icon: 'check_circle',   bg: '#D1FAE5', color: '#065F46', label: 'Approved'      },
  REJECTION:    { icon: 'cancel',         bg: '#FEE2E2', color: '#991B1B', label: 'Rejected'      },
  INTERVIEW:    { icon: 'event',          bg: '#EDE9FE', color: '#5B21B6', label: 'Interview'     },
  FEEDBACK:     { icon: 'forum',          bg: '#FEF3C7', color: '#92400E', label: 'Feedback'      },
};

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [
    CommonModule, MatIconModule, MatButtonModule, MatPaginatorModule, MatTooltipModule
  ],
  template: `
    <!-- Header -->
    <div class="notif-header">
      <div class="header-left">
        <div class="header-icon"><mat-icon>notifications</mat-icon></div>
        <div>
          <h1>Notifications</h1>
          <p>{{ total }} total · {{ unreadCount }} unread</p>
        </div>
      </div>
      <button mat-flat-button color="primary" class="mark-all-btn"
              (click)="markAllRead()" *ngIf="hasUnread">
        <mat-icon>done_all</mat-icon> Mark all as read
      </button>
    </div>

    <!-- List -->
    <div class="notif-list" *ngIf="notifications.length; else empty">
      <div *ngFor="let n of notifications"
           class="notif-item"
           [class.unread]="!n.read"
           (click)="markRead(n)">

        <div class="notif-icon" [style.background]="meta(n.type).bg">
          <mat-icon [style.color]="meta(n.type).color">{{ meta(n.type).icon }}</mat-icon>
        </div>

        <div class="notif-body">
          <div class="notif-top">
            <span class="notif-type-chip"
                  [style.background]="meta(n.type).bg"
                  [style.color]="meta(n.type).color">
              {{ meta(n.type).label }}
            </span>
            <span *ngIf="!n.read" class="unread-dot" matTooltip="Unread"></span>
          </div>
          <div class="notif-title">{{ n.title }}</div>
          <div class="notif-msg">{{ n.message }}</div>
          <div class="notif-time">
            <mat-icon>access_time</mat-icon>
            {{ n.createdAt | date:'MMM d, y · h:mm a' }}
          </div>
        </div>

        <button *ngIf="!n.read"
                mat-icon-button
                class="read-btn"
                matTooltip="Mark as read"
                (click)="$event.stopPropagation(); markRead(n)">
          <mat-icon>mark_chat_read</mat-icon>
        </button>
      </div>
    </div>

    <!-- Empty state -->
    <ng-template #empty>
      <div class="empty-card">
        <div class="empty-icon"><mat-icon>notifications_none</mat-icon></div>
        <h3>No notifications yet</h3>
        <p>You'll see announcements, approvals, and interview invitations here.</p>
      </div>
    </ng-template>

    <!-- Paginator -->
    <div class="paginator-wrap" *ngIf="total > 20">
      <mat-paginator [length]="total" [pageSize]="20" (page)="onPage($event)">
      </mat-paginator>
    </div>
  `,
  styles: [`
    /* Header */
    .notif-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 24px;
    }
    .header-left { display: flex; align-items: center; gap: 14px; }
    .header-icon {
      width: 44px; height: 44px; border-radius: 12px;
      background: linear-gradient(135deg, #DBEAFE, #EDE9FE);
      display: flex; align-items: center; justify-content: center;
      mat-icon { color: #2563EB; font-size: 22px; width: 22px; height: 22px; }
    }
    h1  { font-size: 20px; font-weight: 700; color: #0F172A; }
    .notif-header p { font-size: 13px; color: #64748B; margin-top: 2px; }
    .mark-all-btn { border-radius: 10px !important; }

    /* List */
    .notif-list {
      display: flex; flex-direction: column; gap: 0;
      background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px;
      overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }
    .notif-item {
      display: flex; align-items: flex-start; gap: 14px;
      padding: 16px 20px; cursor: pointer;
      border-bottom: 1px solid #F1F5F9;
      transition: background 0.15s ease;
      &:last-child { border-bottom: none; }
      &:hover { background: #F8FAFC; }
    }
    .notif-item.unread { background: #F8FAFF; }
    .notif-item.unread:hover { background: #F1F5FF; }

    .notif-icon {
      width: 40px; height: 40px; border-radius: 10px;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 2px;
      mat-icon { font-size: 20px; width: 20px; height: 20px; }
    }

    .notif-body { flex: 1; min-width: 0; }
    .notif-top { display: flex; align-items: center; gap: 8px; margin-bottom: 5px; }
    .notif-type-chip {
      font-size: 10px; font-weight: 700; letter-spacing: 0.06em;
      padding: 2px 8px; border-radius: 4px; text-transform: uppercase;
    }
    .unread-dot {
      width: 6px; height: 6px; border-radius: 50%; background: #2563EB; flex-shrink: 0;
    }
    .notif-title { font-size: 14px; font-weight: 600; color: #0F172A; margin-bottom: 3px; }
    .notif-msg   { font-size: 13px; color: #475569; line-height: 1.4; margin-bottom: 6px;
                   white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 600px; }
    .notif-time  {
      display: flex; align-items: center; gap: 3px;
      font-size: 11px; color: #94A3B8;
      mat-icon { font-size: 12px; width: 12px; height: 12px; }
    }
    .read-btn { color: #94A3B8; flex-shrink: 0; &:hover { color: #059669; } }

    /* Empty */
    .empty-card {
      background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px;
      padding: 64px 32px; text-align: center;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }
    .empty-icon {
      width: 64px; height: 64px; border-radius: 50%;
      background: #F1F5F9; display: flex; align-items: center; justify-content: center;
      margin: 0 auto 16px;
      mat-icon { font-size: 32px; width: 32px; height: 32px; color: #CBD5E1; }
    }
    .empty-card h3 { font-size: 16px; font-weight: 600; color: #475569; margin-bottom: 6px; }
    .empty-card p  { font-size: 14px; color: #94A3B8; }

    .paginator-wrap {
      margin-top: 16px; background: #FFFFFF;
      border: 1px solid #E2E8F0; border-radius: 12px;
    }
  `]
})
export class NotificationsComponent implements OnInit {
  private api = inject(StudentApiService);
  notifications: Notification[] = [];
  total = 0;

  get hasUnread(): boolean   { return this.notifications.some(n => !n.read); }
  get unreadCount(): number  { return this.notifications.filter(n => !n.read).length; }

  meta(type: string): TypeMeta {
    return TYPE_META[type] ?? { icon: 'notifications', bg: '#F1F5F9', color: '#475569', label: type };
  }

  ngOnInit(): void { this.load(); }

  load(page = 0): void {
    this.api.getNotifications(page).subscribe((data: any) => {
      this.notifications = data.content ?? [];
      this.total         = data.totalElements ?? 0;
    });
  }

  markRead(n: Notification): void {
    if (n.read) return;
    this.api.markNotificationRead(n.id).subscribe(() => n.read = true);
  }

  markAllRead(): void {
    this.api.markAllRead().subscribe(() => this.notifications.forEach(n => n.read = true));
  }

  onPage(e: PageEvent): void { this.load(e.pageIndex); }
}
