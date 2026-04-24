import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/user.model';
import { StudentFilter, StudentProfile } from '../models/student.model';

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private base = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  // Students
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

  getStudent(id: number): Observable<StudentProfile> {
    return this.http.get<ApiResponse<StudentProfile>>(`${this.base}/students/${id}`)
      .pipe(map(r => r.data));
  }

  // Update Requests
  getPendingRequests(page = 0): Observable<any> {
    const params = new HttpParams().set('page', page).set('size', 20);
    return this.http.get<ApiResponse<any>>(`${this.base}/update-requests`, { params })
      .pipe(map(r => r.data));
  }

  approveRequest(id: number): Observable<string> {
    return this.http.patch<ApiResponse<void>>(`${this.base}/update-requests/${id}/approve`, {})
      .pipe(map(r => r.message));
  }

  rejectRequest(id: number, feedback: string): Observable<string> {
    const params = new HttpParams().set('feedback', feedback);
    return this.http.patch<ApiResponse<void>>(
      `${this.base}/update-requests/${id}/reject`, {}, { params })
      .pipe(map(r => r.message));
  }

  // Announcements
  createAnnouncement(title: string, content: string, filter?: StudentFilter): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.base}/announcements`,
      { title, content, targetFilter: filter }).pipe(map(r => r.data));
  }

  // Feedback
  sendFeedback(studentUserId: number, message: string): Observable<void> {
    const params = new HttpParams()
      .set('studentUserId', studentUserId)
      .set('message', message);
    return this.http.post<ApiResponse<void>>(`${this.base}/messages/feedback`, {}, { params })
      .pipe(map(() => void 0));
  }

  // HR Management
  createHr(email: string, password: string): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.base}/hrs`,
      { email, password, role: 'HR' }).pipe(map(r => r.data));
  }

  getHrs(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/hrs`)
      .pipe(map(r => r.data));
  }

  deactivateUser(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/users/${id}`)
      .pipe(map(() => void 0));
  }

  // Dashboard
  getDashboardStats(): Observable<any> {
    return this.http.get<ApiResponse<any>>(`${this.base}/dashboard/stats`)
      .pipe(map(r => r.data));
  }
}
