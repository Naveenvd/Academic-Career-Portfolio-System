import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, AuthResponse, Role, User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY   = 'cc_access_token';
  private readonly REFRESH_KEY = 'cc_refresh_token';
  private readonly USER_KEY    = 'cc_user';

  private _currentUser = signal<User | null>(this.loadUser());

  currentUser  = this._currentUser.asReadonly();
  isLoggedIn   = computed(() => !!this._currentUser());
  role         = computed(() => this._currentUser()?.role ?? null);
  isStudent    = computed(() => this.role() === 'STUDENT');
  isAdmin      = computed(() => this.role() === 'ADMIN');
  isHr         = computed(() => this.role() === 'HR');

  constructor(private http: HttpClient, private router: Router) {}

  register(email: string, password: string, role: Role): Observable<ApiResponse<AuthResponse>> {
    return this.http
      .post<ApiResponse<AuthResponse>>(`${environment.apiUrl}/auth/register`, { email, password, role })
      .pipe(tap(res => this.storeSession(res.data)));
  }

  login(email: string, password: string): Observable<ApiResponse<AuthResponse>> {
    return this.http
      .post<ApiResponse<AuthResponse>>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(tap(res => this.storeSession(res.data)));
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    localStorage.removeItem(this.USER_KEY);
    this._currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private storeSession(auth: AuthResponse): void {
    localStorage.setItem(this.TOKEN_KEY,   auth.accessToken);
    localStorage.setItem(this.REFRESH_KEY, auth.refreshToken);
    localStorage.setItem(this.USER_KEY,    JSON.stringify(auth.user));
    this._currentUser.set(auth.user);
  }

  private loadUser(): User | null {
    try {
      const raw = localStorage.getItem(this.USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
