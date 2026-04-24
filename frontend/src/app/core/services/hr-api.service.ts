import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/user.model';
import { StudentFilter, StudentProfile } from '../models/student.model';

export interface InterviewPayload {
  title: string;
  description?: string;
  scheduledAt: string;
  mode: 'ONLINE' | 'OFFLINE';
  venue?: string;
  meetLink?: string;
  studentIds?: number[];
}

@Injectable({ providedIn: 'root' })
export class HrApiService {
  private base = `${environment.apiUrl}/hr`;

  constructor(private http: HttpClient) {}

  getStudents(filter: StudentFilter = {}, page = 0, size = 20): Observable<any> {
    let params = new HttpParams().set('page', page).set('size', size);
    Object.entries(filter).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        if (Array.isArray(v)) params = params.set(k, v.join(','));
        else params = params.set(k, String(v));
      }
    });
    return this.http.get<ApiResponse<any>>(`${this.base}/students`, { params })
      .pipe(map(r => r.data));
  }

  getStudentProfile(id: number): Observable<StudentProfile> {
    return this.http.get<ApiResponse<StudentProfile>>(`${this.base}/students/${id}`)
      .pipe(map(r => r.data));
  }

  createAnnouncement(title: string, content: string, filter?: StudentFilter): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.base}/announcements`,
      { title, content, targetFilter: filter }).pipe(map(r => r.data));
  }

  scheduleInterview(payload: InterviewPayload): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.base}/interviews`, payload)
      .pipe(map(r => r.data));
  }

  getMyInterviews(page = 0): Observable<any> {
    const params = new HttpParams().set('page', page).set('size', 20);
    return this.http.get<ApiResponse<any>>(`${this.base}/interviews`, { params })
      .pipe(map(r => r.data));
  }

  inviteStudents(interviewId: number, studentIds: number[]): Observable<void> {
    return this.http.post<ApiResponse<void>>(
      `${this.base}/interviews/${interviewId}/invite`, studentIds)
      .pipe(map(() => void 0));
  }

  getDashboardStats(): Observable<any> {
    return this.http.get<ApiResponse<any>>(`${this.base}/dashboard/stats`)
      .pipe(map(r => r.data));
  }
}
