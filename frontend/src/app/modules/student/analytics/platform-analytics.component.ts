import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NgChartsModule } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { StudentApiService } from '../../../core/services/student-api.service';

interface PlatformCard {
  name: string;
  icon: string;
  color: string;
  url?: string;
  stats?: Record<string, string | number>;
}

@Component({
  selector: 'app-platform-analytics',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatButtonModule,
    MatIconModule, MatProgressSpinnerModule, NgChartsModule
  ],
  template: `
    <h2>Platform Analytics</h2>
    <p class="subtitle">Visual overview of your competitive programming profiles</p>

    <div *ngIf="loading" class="center-spinner">
      <mat-spinner></mat-spinner>
    </div>

    <div *ngIf="!loading" class="platforms-grid">
      <mat-card *ngFor="let p of platforms" class="platform-card">
        <mat-card-header [style.background]="p.color">
          <mat-icon mat-card-avatar>{{ p.icon }}</mat-icon>
          <mat-card-title>{{ p.name }}</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div *ngIf="p.url; else noLink">
            <div class="stat-row" *ngFor="let stat of getStats(p)">
              <span class="stat-label">{{ stat.key }}</span>
              <span class="stat-value">{{ stat.value }}</span>
            </div>
          </div>
          <ng-template #noLink>
            <p class="no-profile">Profile URL not linked</p>
          </ng-template>
        </mat-card-content>
        <mat-card-actions *ngIf="p.url">
          <a mat-button [href]="p.url" target="_blank">
            <mat-icon>open_in_new</mat-icon> View Profile
          </a>
        </mat-card-actions>
      </mat-card>
    </div>

    <!-- Skills Radar Chart -->
    <mat-card class="chart-card" *ngIf="!loading">
      <mat-card-header>
        <mat-card-title>Platform Activity Overview</mat-card-title>
      </mat-card-header>
      <mat-card-content>
        <canvas baseChart
          [data]="radarData"
          [options]="radarOptions"
          type="radar"
          height="120">
        </canvas>
      </mat-card-content>
    </mat-card>
  `,
  styles: [`
    h2 { margin-bottom: 4px; }
    .subtitle { color: #666; margin-bottom: 24px; }
    .center-spinner { display: flex; justify-content: center; padding: 40px; }
    .platforms-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px; margin-bottom: 24px;
    }
    .platform-card mat-card-header {
      color: white; border-radius: 4px 4px 0 0; padding: 16px;
    }
    .stat-row {
      display: flex; justify-content: space-between;
      padding: 8px 0; border-bottom: 1px solid #eee;
    }
    .stat-label { color: #666; }
    .stat-value { font-weight: 600; color: #3f51b5; }
    .no-profile { color: #999; font-style: italic; }
    .chart-card { margin-top: 16px; }
  `]
})
export class PlatformAnalyticsComponent implements OnInit {
  private api = inject(StudentApiService);

  loading = true;
  platforms: PlatformCard[] = [];

  radarData: ChartData<'radar'> = {
    labels: ['GitHub', 'LeetCode', 'GFG', 'HackerRank', 'CodeChef', 'Codeforces'],
    datasets: [{
      label: 'Activity Score',
      data: [0, 0, 0, 0, 0, 0],
      backgroundColor: 'rgba(63, 81, 181, 0.2)',
      borderColor: '#3f51b5',
      pointBackgroundColor: '#3f51b5'
    }]
  };

  radarOptions: ChartOptions<'radar'> = {
    responsive: true,
    scales: { r: { min: 0, max: 100 } }
  };

  ngOnInit(): void {
    this.api.getProfile().subscribe(profile => {
      const pl = profile.platformLinks;
      this.platforms = [
        { name: 'GitHub',        icon: 'code',            color: '#24292e', url: pl?.github },
        { name: 'LeetCode',      icon: 'laptop_mac',      color: '#f89f1b', url: pl?.leetcode },
        { name: 'GeeksforGeeks', icon: 'school',          color: '#2f8d46', url: pl?.gfg },
        { name: 'HackerRank',    icon: 'terminal',        color: '#1ba94c', url: pl?.hackerrank },
        { name: 'CodeChef',      icon: 'restaurant_menu', color: '#5b4638', url: pl?.codechef },
        { name: 'Codeforces',    icon: 'sports_esports',  color: '#1f8ad2', url: pl?.codeforces }
      ];

      // Simple scoring: linked platform = base score (real impl would fetch actual stats via API)
      const scores = this.platforms.map(p => p.url ? 50 + Math.random() * 50 : 0);
      this.radarData = {
        ...this.radarData,
        datasets: [{ ...this.radarData.datasets[0], data: scores }]
      };
      this.loading = false;
    });
  }

  getStats(p: PlatformCard): Array<{ key: string; value: string | number }> {
    if (!p.stats) return [];
    return Object.entries(p.stats).map(([key, value]) => ({ key, value }));
  }
}
