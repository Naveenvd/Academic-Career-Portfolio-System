import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/user.model';
import {
  Notification, ProfileUpdatePayload, StudentFilter, StudentProfile
} from '../models/student.model';

@Injectable({ providedIn: 'root' })
export class StudentApiService {
  private base = `${environment.apiUrl}/student`;

  constructor(private http: HttpClient) {}

  getProfile(): Observable<StudentProfile> {
    return this.http.get<ApiResponse<StudentProfile>>(`${this.base}/profile`)
      .pipe(map(r => r.data));
  }

  uploadPhoto(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ApiResponse<string>>(`${this.base}/profile/photo`, formData)
      .pipe(map(r => r.data));
  }

  submitUpdateRequest(payload: ProfileUpdatePayload): Observable<string> {
    return this.http.post<ApiResponse<void>>(`${this.base}/profile/update-request`, payload)
      .pipe(map(r => r.message));
  }

  getUpdateHistory(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/profile/update-requests`)
      .pipe(map(r => r.data));
  }

  getNotifications(page = 0, size = 20): Observable<any> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<any>>(`${this.base}/notifications`, { params })
      .pipe(map(r => r.data));
  }

  getUnreadCount(): Observable<number> {
    return this.http.get<ApiResponse<number>>(`${this.base}/notifications/unread-count`)
      .pipe(map(r => r.data));
  }

  markNotificationRead(id: number): Observable<void> {
    return this.http.patch<ApiResponse<void>>(`${this.base}/notifications/${id}/read`, {})
      .pipe(map(() => void 0));
  }

  markAllRead(): Observable<void> {
    return this.http.patch<ApiResponse<void>>(`${this.base}/notifications/read-all`, {})
      .pipe(map(() => void 0));
  }
}
