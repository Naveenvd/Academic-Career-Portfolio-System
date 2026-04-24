import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormArray, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { StudentApiService } from '../../../core/services/student-api.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-profile-edit',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatStepperModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatDatepickerModule,
    MatNativeDateModule, MatSnackBarModule, MatProgressSpinnerModule, MatTooltipModule
  ],
  template: `
    <!-- Page header -->
    <div class="page-header">
      <div class="page-title">
        <div class="page-icon"><mat-icon>edit_note</mat-icon></div>
        <div>
          <h1>Update Profile</h1>
          <p>Changes are sent to admin for review before going live.</p>
        </div>
      </div>
    </div>

    <!-- Photo upload card -->
    <div class="photo-card">
      <div class="photo-left">
        <div class="photo-avatar" (click)="photoInput.click()">
          <img *ngIf="photoPreview" [src]="photoPreview" alt="Preview" class="photo-preview">
          <span *ngIf="!photoPreview" class="photo-initials">{{ initials }}</span>
          <div class="photo-upload-overlay">
            <mat-icon *ngIf="!photoUploading">photo_camera</mat-icon>
            <mat-spinner *ngIf="photoUploading" diameter="24" mode="indeterminate"></mat-spinner>
          </div>
          <input #photoInput type="file" accept="image/jpeg,image/png,image/webp"
                 (change)="onPhotoSelected($event)" hidden>
        </div>
        <div class="photo-meta">
          <span class="photo-name">Profile Photo</span>
          <span class="photo-hint">JPEG, PNG or WebP · Max 5 MB</span>
        </div>
      </div>
      <button mat-stroked-button (click)="photoInput.click()" [disabled]="photoUploading">
        <mat-icon>upload</mat-icon>
        {{ photoUploading ? 'Uploading…' : 'Change Photo' }}
      </button>
    </div>

    <!-- Stepper form -->
    <div class="stepper-card">
      <mat-stepper [linear]="false" #stepper class="custom-stepper">

        <!-- ── STEP 1: Personal & Academic ─────────── -->
        <mat-step label="Personal & Academic">
          <div class="step-header">
            <mat-icon>person</mat-icon>
            <div>
              <h2>Personal Information</h2>
              <p>Basic details about yourself</p>
            </div>
          </div>
          <form [formGroup]="personalForm">
            <div class="form-section">
              <div class="grid-2">
                <mat-form-field appearance="outline">
                  <mat-label>First Name</mat-label>
                  <mat-icon matPrefix>badge</mat-icon>
                  <input matInput formControlName="firstName">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Last Name</mat-label>
                  <input matInput formControlName="lastName">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Date of Birth</mat-label>
                  <mat-icon matPrefix>cake</mat-icon>
                  <input matInput [matDatepicker]="dob" formControlName="dob">
                  <mat-datepicker-toggle matIconSuffix [for]="dob"></mat-datepicker-toggle>
                  <mat-datepicker #dob></mat-datepicker>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Phone Number</mat-label>
                  <mat-icon matPrefix>phone</mat-icon>
                  <input matInput formControlName="phone" maxlength="10" placeholder="10 digits">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Native Location</mat-label>
                  <mat-icon matPrefix>home</mat-icon>
                  <input matInput formControlName="nativeLocation">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Current Location</mat-label>
                  <mat-icon matPrefix>location_on</mat-icon>
                  <input matInput formControlName="currentLocation">
                </mat-form-field>
              </div>
            </div>

            <div class="divider-label">
              <mat-icon>school</mat-icon> Academic Details
            </div>

            <div class="form-section">
              <div class="edu-label">
                <div class="edu-badge tenth-badge">10th</div>
                Secondary School
              </div>
              <div class="grid-3" formGroupName="tenth">
                <mat-form-field appearance="outline">
                  <mat-label>School Name</mat-label>
                  <input matInput formControlName="school">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Location</mat-label>
                  <input matInput formControlName="location">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Percentage (%)</mat-label>
                  <input matInput type="number" formControlName="percentage" min="0" max="100">
                </mat-form-field>
              </div>
            </div>

            <div class="form-section">
              <div class="edu-label">
                <div class="edu-badge twelfth-badge">12th</div>
                Higher Secondary School
              </div>
              <div class="grid-3" formGroupName="twelfth">
                <mat-form-field appearance="outline">
                  <mat-label>School Name</mat-label>
                  <input matInput formControlName="school">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Location</mat-label>
                  <input matInput formControlName="location">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Percentage (%)</mat-label>
                  <input matInput type="number" formControlName="percentage" min="0" max="100">
                </mat-form-field>
              </div>
            </div>

            <div class="form-section">
              <div class="edu-label">
                <div class="edu-badge college-badge">UG</div>
                College / University
              </div>
              <div class="grid-2" formGroupName="college">
                <mat-form-field appearance="outline">
                  <mat-label>College Name</mat-label>
                  <mat-icon matPrefix>account_balance</mat-icon>
                  <input matInput formControlName="name">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Location</mat-label>
                  <mat-icon matPrefix>location_city</mat-icon>
                  <input matInput formControlName="location">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Degree</mat-label>
                  <input matInput formControlName="degree" placeholder="B.E / B.Tech / MCA">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Department</mat-label>
                  <input matInput formControlName="department" placeholder="CSE / ECE / IT">
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>CGPA</mat-label>
                  <input matInput type="number" formControlName="cgpa" min="0" max="10" step="0.01">
                </mat-form-field>
                <div class="grid-2" style="grid-column: span 1;">
                  <mat-form-field appearance="outline">
                    <mat-label>Start Year</mat-label>
                    <input matInput type="number" formControlName="startYear" placeholder="2021">
                  </mat-form-field>
                  <mat-form-field appearance="outline">
                    <mat-label>End Year</mat-label>
                    <input matInput type="number" formControlName="endYear" placeholder="2025">
                  </mat-form-field>
                </div>
              </div>
            </div>

            <div class="step-actions">
              <button mat-flat-button color="primary" matStepperNext>
                Next <mat-icon>arrow_forward</mat-icon>
              </button>
            </div>
          </form>
        </mat-step>

        <!-- ── STEP 2: Technical ──────────────────── -->
        <mat-step label="Technical Pursuits">
          <div class="step-header">
            <mat-icon>code</mat-icon>
            <div>
              <h2>Technical Pursuits</h2>
              <p>Skills, certifications, internships and projects</p>
            </div>
          </div>
          <form [formGroup]="technicalForm">

            <!-- Skills -->
            <div class="form-section">
              <div class="section-label"><mat-icon>construction</mat-icon> Technical Skills</div>
              <div class="skill-input-row">
                <mat-form-field appearance="outline" class="skill-field">
                  <mat-label>Add a skill and press Enter</mat-label>
                  <mat-icon matPrefix>add_circle_outline</mat-icon>
                  <input matInput #skillInput
                         (keydown.enter)="addSkill(skillInput); $event.preventDefault()">
                </mat-form-field>
                <button mat-flat-button color="primary"
                        (click)="addSkill(skillInput)"
                        class="add-btn">Add</button>
              </div>
              <div class="skills-chips-row" *ngIf="skills.controls.length">
                <span *ngFor="let s of skills.controls; let i = index" class="skill-chip-edit">
                  {{ s.value }}
                  <button class="chip-remove" (click)="removeSkill(i)" matTooltip="Remove">
                    <mat-icon>close</mat-icon>
                  </button>
                </span>
              </div>
              <p *ngIf="!skills.controls.length" class="no-items-hint">No skills added yet.</p>
            </div>

            <!-- Certifications -->
            <div class="form-section">
              <div class="section-label-row">
                <div class="section-label"><mat-icon>workspace_premium</mat-icon> Certifications</div>
                <button mat-stroked-button color="primary" (click)="addCert()" class="add-section-btn">
                  <mat-icon>add</mat-icon> Add
                </button>
              </div>
              <div formArrayName="certifications">
                <div *ngFor="let cert of certifications.controls; let i = index"
                     [formGroupName]="i" class="item-row">
                  <div class="item-num">{{ i + 1 }}</div>
                  <div class="item-fields grid-2">
                    <mat-form-field appearance="outline">
                      <mat-label>Certification Name</mat-label>
                      <input matInput formControlName="name">
                    </mat-form-field>
                    <mat-form-field appearance="outline">
                      <mat-label>Verification URL</mat-label>
                      <mat-icon matPrefix>link</mat-icon>
                      <input matInput formControlName="verificationUrl" placeholder="https://...">
                    </mat-form-field>
                  </div>
                  <button mat-icon-button color="warn" (click)="removeCert(i)" matTooltip="Remove">
                    <mat-icon>delete_outline</mat-icon>
                  </button>
                </div>
              </div>
              <p *ngIf="!certifications.controls.length" class="no-items-hint">No certifications added.</p>
            </div>

            <!-- Internships -->
            <div class="form-section">
              <div class="section-label-row">
                <div class="section-label"><mat-icon>work</mat-icon> Internships</div>
                <button mat-stroked-button color="primary" (click)="addInternship()" class="add-section-btn">
                  <mat-icon>add</mat-icon> Add
                </button>
              </div>
              <div formArrayName="internships">
                <div *ngFor="let intern of internships.controls; let i = index"
                     [formGroupName]="i" class="item-row">
                  <div class="item-num">{{ i + 1 }}</div>
                  <div class="item-fields grid-3-auto">
                    <mat-form-field appearance="outline">
                      <mat-label>Company Name</mat-label>
                      <mat-icon matPrefix>business</mat-icon>
                      <input matInput formControlName="companyName">
                    </mat-form-field>
                    <mat-form-field appearance="outline">
                      <mat-label>Role / Position</mat-label>
                      <input matInput formControlName="role">
                    </mat-form-field>
                    <mat-form-field appearance="outline">
                      <mat-label>Duration</mat-label>
                      <mat-icon matPrefix>schedule</mat-icon>
                      <input matInput formControlName="duration" placeholder="3 months">
                    </mat-form-field>
                  </div>
                  <button mat-icon-button color="warn" (click)="removeIntern(i)" matTooltip="Remove">
                    <mat-icon>delete_outline</mat-icon>
                  </button>
                </div>
              </div>
              <p *ngIf="!internships.controls.length" class="no-items-hint">No internships added.</p>
            </div>

            <!-- Projects -->
            <div class="form-section">
              <div class="section-label-row">
                <div class="section-label"><mat-icon>rocket_launch</mat-icon> Projects</div>
                <button mat-stroked-button color="primary" (click)="addProject()" class="add-section-btn">
                  <mat-icon>add</mat-icon> Add
                </button>
              </div>
              <div formArrayName="projects">
                <div *ngFor="let proj of projects.controls; let i = index"
                     [formGroupName]="i" class="item-row project-item-row">
                  <div class="item-num">{{ i + 1 }}</div>
                  <div class="item-fields">
                    <div class="grid-2">
                      <mat-form-field appearance="outline">
                        <mat-label>Project Name *</mat-label>
                        <mat-icon matPrefix>folder_code</mat-icon>
                        <input matInput formControlName="projectName" placeholder="My Awesome Project">
                      </mat-form-field>
                      <mat-form-field appearance="outline">
                        <mat-label>GitHub Repository URL</mat-label>
                        <mat-icon matPrefix>code</mat-icon>
                        <input matInput formControlName="githubUrl" placeholder="https://github.com/user/repo">
                      </mat-form-field>
                      <mat-form-field appearance="outline">
                        <mat-label>Hosted / Live App URL</mat-label>
                        <mat-icon matPrefix>open_in_new</mat-icon>
                        <input matInput formControlName="hostedUrl" placeholder="https://myapp.vercel.app">
                      </mat-form-field>
                      <mat-form-field appearance="outline" style="grid-column: span 1">
                        <mat-label>Short Description</mat-label>
                        <textarea matInput formControlName="description" rows="2"
                                  placeholder="What does this project do?"></textarea>
                      </mat-form-field>
                    </div>
                  </div>
                  <button mat-icon-button color="warn" (click)="removeProject(i)" matTooltip="Remove">
                    <mat-icon>delete_outline</mat-icon>
                  </button>
                </div>
              </div>
              <p *ngIf="!projects.controls.length" class="no-items-hint">No projects added yet.</p>
            </div>

            <div class="step-actions">
              <button mat-button matStepperPrevious>
                <mat-icon>arrow_back</mat-icon> Back
              </button>
              <button mat-flat-button color="primary" matStepperNext>
                Next <mat-icon>arrow_forward</mat-icon>
              </button>
            </div>
          </form>
        </mat-step>

        <!-- ── STEP 3: Platform Links ─────────────── -->
        <mat-step label="Platform Links">
          <div class="step-header">
            <mat-icon>link</mat-icon>
            <div>
              <h2>Platform Links</h2>
              <p>Competitive programming and open-source profiles</p>
            </div>
          </div>
          <form [formGroup]="platformForm">
            <div class="form-section">
              <div class="grid-2">
                <mat-form-field *ngFor="let p of platformFields" appearance="outline">
                  <mat-label>{{ p.label }}</mat-label>
                  <mat-icon matPrefix [style.color]="p.color">{{ p.icon }}</mat-icon>
                  <input matInput [formControlName]="p.key" [placeholder]="p.placeholder">
                </mat-form-field>
              </div>
            </div>

            <div class="step-actions">
              <button mat-button matStepperPrevious>
                <mat-icon>arrow_back</mat-icon> Back
              </button>
              <button mat-flat-button color="primary"
                      (click)="submit()" [disabled]="submitting">
                <mat-spinner *ngIf="submitting" diameter="18"></mat-spinner>
                <mat-icon *ngIf="!submitting">send</mat-icon>
                {{ submitting ? 'Submitting…' : 'Submit for Approval' }}
              </button>
            </div>
          </form>
        </mat-step>

      </mat-stepper>
    </div>
  `,
  styles: [`
    /* Page header */
    .page-header { margin-bottom: 24px; }
    .page-title {
      display: flex; align-items: center; gap: 14px;
    }
    .page-icon {
      width: 48px; height: 48px; border-radius: 12px;
      background: linear-gradient(135deg, #DBEAFE, #EDE9FE);
      display: flex; align-items: center; justify-content: center;
      mat-icon { color: #2563EB; font-size: 24px; width: 24px; height: 24px; }
    }
    .page-title h1 { font-size: 20px; font-weight: 700; color: #0F172A; }
    .page-title p  { font-size: 13px; color: #64748B; margin-top: 2px; }

    /* Photo card */
    .photo-card {
      display: flex; align-items: center; justify-content: space-between;
      background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 14px;
      padding: 20px 24px; margin-bottom: 20px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06);
    }
    .photo-left { display: flex; align-items: center; gap: 16px; }
    .photo-avatar {
      width: 68px; height: 68px; border-radius: 50%;
      background: linear-gradient(135deg, #DBEAFE, #EDE9FE);
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; position: relative; overflow: hidden;
      border: 2px solid #E2E8F0;
    }
    .photo-preview { width: 100%; height: 100%; object-fit: cover; }
    .photo-initials {
      font-size: 22px; font-weight: 700;
      background: linear-gradient(135deg, #2563EB, #7C3AED);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    }
    .photo-upload-overlay {
      position: absolute; inset: 0; background: rgba(0,0,0,0); border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      transition: background 0.2s;
      mat-icon { color: white; opacity: 0; transition: opacity 0.2s; font-size: 22px; width: 22px; height: 22px; }
      mat-spinner { opacity: 0; transition: opacity 0.2s; }
    }
    .photo-avatar:hover .photo-upload-overlay { background: rgba(0,0,0,0.4); }
    .photo-avatar:hover .photo-upload-overlay mat-icon,
    .photo-avatar:hover .photo-upload-overlay mat-spinner { opacity: 1; }
    .photo-meta { display: flex; flex-direction: column; }
    .photo-name { font-size: 14px; font-weight: 600; color: #0F172A; }
    .photo-hint { font-size: 12px; color: #94A3B8; margin-top: 2px; }

    /* Stepper card */
    .stepper-card {
      background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.06); overflow: hidden;
    }
    ::ng-deep .custom-stepper .mat-stepper-header-container {
      background: #F8FAFC; border-bottom: 1px solid #E2E8F0;
    }
    ::ng-deep .custom-stepper .mat-horizontal-content-container { padding: 0 !important; }

    /* Step content */
    .step-header {
      display: flex; align-items: center; gap: 12px;
      padding: 24px 28px 0;
      mat-icon { font-size: 24px; width: 24px; height: 24px; color: #2563EB; }
      h2 { font-size: 16px; font-weight: 700; color: #0F172A; margin-bottom: 2px; }
      p  { font-size: 12px; color: #64748B; }
    }

    .form-section { padding: 20px 28px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0 20px; }
    .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 0 16px; }
    .grid-3-auto { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 0 16px; flex: 1; }

    .divider-label {
      display: flex; align-items: center; gap: 8px;
      padding: 0 28px 4px;
      font-size: 13px; font-weight: 600; color: #475569;
      border-top: 1px solid #F1F5F9;
      padding-top: 16px;
      mat-icon { font-size: 16px; width: 16px; height: 16px; color: #2563EB; }
    }

    .edu-label {
      display: flex; align-items: center; gap: 8px;
      margin-bottom: 12px; font-size: 13px; font-weight: 600; color: #475569;
    }
    .edu-badge {
      padding: 2px 8px; border-radius: 4px;
      font-size: 10px; font-weight: 700; letter-spacing: 0.06em;
    }
    .tenth-badge   { background: #DBEAFE; color: #1D4ED8; }
    .twelfth-badge { background: #D1FAE5; color: #065F46; }
    .college-badge { background: #EDE9FE; color: #5B21B6; }

    .section-label {
      display: flex; align-items: center; gap: 6px;
      font-size: 13px; font-weight: 600; color: #0F172A; margin-bottom: 12px;
      mat-icon { font-size: 16px; width: 16px; height: 16px; color: #2563EB; }
    }
    .section-label-row {
      display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;
      .section-label { margin-bottom: 0; }
    }
    .add-section-btn { border-radius: 8px !important; height: 32px; font-size: 13px !important; }

    /* Skill input */
    .skill-input-row { display: flex; gap: 12px; align-items: flex-start; }
    .skill-field { flex: 1; }
    .add-btn { height: 48px; border-radius: 8px !important; flex-shrink: 0; }
    .skills-chips-row { display: flex; flex-wrap: wrap; gap: 8px; }
    .skill-chip-edit {
      display: inline-flex; align-items: center; gap: 4px;
      background: #EFF6FF; color: #1D4ED8; border: 1px solid #BFDBFE;
      padding: 4px 4px 4px 12px; border-radius: 100px; font-size: 12px; font-weight: 500;
    }
    .chip-remove {
      background: none; border: none; cursor: pointer; padding: 0;
      display: flex; align-items: center;
      color: #93C5FD; transition: color 0.15s;
      &:hover { color: #1D4ED8; }
      mat-icon { font-size: 14px; width: 14px; height: 14px; }
    }

    .no-items-hint { font-size: 13px; color: #94A3B8; }

    /* Item rows (certs, internships) */
    .item-row {
      display: flex; align-items: flex-start; gap: 12px;
      margin-bottom: 12px; padding: 12px;
      background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px;
    }
    .item-num {
      width: 24px; height: 24px; border-radius: 50%; background: #E2E8F0;
      display: flex; align-items: center; justify-content: center;
      font-size: 11px; font-weight: 700; color: #64748B;
      flex-shrink: 0; margin-top: 12px;
    }
    .item-fields { flex: 1; }

    /* Step actions */
    .step-actions {
      display: flex; gap: 12px; align-items: center;
      padding: 8px 28px 28px;
      border-top: 1px solid #F1F5F9;
    }
    .step-actions button { border-radius: 10px !important; }

    mat-form-field { width: 100%; }
  `]
})
export class ProfileEditComponent implements OnInit {
  private fb     = inject(FormBuilder);
  private api    = inject(StudentApiService);
  private router = inject(Router);
  private snack  = inject(MatSnackBar);

  submitting   = false;
  photoUploading = false;
  photoPreview: string | null = null;
  initials = '?';

  readonly platformFields = [
    { key: 'github',     label: 'GitHub',        icon: 'code',             color: '#24292e', placeholder: 'https://github.com/username' },
    { key: 'leetcode',   label: 'LeetCode',       icon: 'laptop_mac',       color: '#FFA116', placeholder: 'https://leetcode.com/username' },
    { key: 'gfg',        label: 'GeeksForGeeks',  icon: 'school',           color: '#2F8D46', placeholder: 'https://auth.geeksforgeeks.org/user/...' },
    { key: 'hackerrank', label: 'HackerRank',     icon: 'terminal',         color: '#1BA94C', placeholder: 'https://www.hackerrank.com/username' },
    { key: 'codechef',   label: 'CodeChef',       icon: 'restaurant_menu',  color: '#5B4638', placeholder: 'https://www.codechef.com/users/username' },
    { key: 'codeforces', label: 'Codeforces',     icon: 'sports_esports',   color: '#1F8AD2', placeholder: 'https://codeforces.com/profile/username' },
  ];

  personalForm = this.fb.group({
    firstName:       [''],
    lastName:        [''],
    dob:             [null],
    phone:           ['', [Validators.pattern(/^[0-9]{10}$|^$/)]],
    nativeLocation:  [''],
    currentLocation: [''],
    tenth: this.fb.group({ school: [''], location: [''], percentage: [null as number | null] }),
    twelfth: this.fb.group({ school: [''], location: [''], percentage: [null as number | null] }),
    college: this.fb.group({
      name: [''], location: [''], cgpa: [null as number | null],
      degree: [''], department: [''],
      startYear: [null as number | null], endYear: [null as number | null]
    })
  });

  technicalForm = this.fb.group({
    skills:         this.fb.array([]),
    certifications: this.fb.array([]),
    internships:    this.fb.array([]),
    projects:       this.fb.array([])
  });

  platformForm = this.fb.group({
    github: [''], leetcode: [''], gfg: [''],
    hackerrank: [''], codechef: [''], codeforces: ['']
  });

  get skills()         { return this.technicalForm.get('skills') as FormArray; }
  get certifications() { return this.technicalForm.get('certifications') as FormArray; }
  get internships()    { return this.technicalForm.get('internships') as FormArray; }
  get projects()       { return this.technicalForm.get('projects') as FormArray; }

  ngOnInit(): void {
    this.api.getProfile().subscribe(p => {
      // Build initials
      const f = p.firstName?.[0] ?? '';
      const l = p.lastName?.[0] ?? '';
      this.initials = (f + l).toUpperCase() || '?';
      // Show current photo
      if (p.profileImage) this.photoPreview = `${environment.apiUrl}${p.profileImage}`;

      this.personalForm.patchValue({
        firstName: p.firstName, lastName: p.lastName,
        dob: p.dob as any, phone: p.phone,
        nativeLocation: p.nativeLocation, currentLocation: p.currentLocation,
        tenth:   { school: p.tenthSchool,   location: p.tenthLocation,   percentage: p.tenthPercentage },
        twelfth: { school: p.twelfthSchool, location: p.twelfthLocation, percentage: p.twelfthPercentage },
        college: {
          name: p.collegeName, location: p.collegeLocation, cgpa: p.cgpa,
          degree: p.degree, department: p.department,
          startYear: p.startYear, endYear: p.endYear
        }
      });
      p.skills?.forEach(s => this.skills.push(this.fb.control(s)));
      p.certifications?.forEach(c => this.certifications.push(
        this.fb.group({ name: c.certName, verificationUrl: c.verificationUrl })
      ));
      p.internships?.forEach(i => this.internships.push(
        this.fb.group({ companyName: i.companyName, role: i.role, duration: i.duration })
      ));
      p.projects?.forEach(pr => this.projects.push(
        this.fb.group({
          projectName: pr.projectName,
          githubUrl:   pr.githubUrl   ?? '',
          hostedUrl:   pr.hostedUrl   ?? '',
          description: pr.description ?? ''
        })
      ));
      if (p.platformLinks) this.platformForm.patchValue(p.platformLinks);
    });
  }

  // ── Photo upload ─────────────────────────────────────────────────────────

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file  = input.files?.[0];
    if (!file) return;

    // Instant local preview
    const reader = new FileReader();
    reader.onload = e => this.photoPreview = e.target?.result as string;
    reader.readAsDataURL(file);

    this.photoUploading = true;
    this.api.uploadPhoto(file).subscribe({
      next: url => {
        this.photoUploading = false;
        this.photoPreview   = `${environment.apiUrl}${url}`;
        this.snack.open('Profile photo updated!', '✓', { duration: 3000 });
      },
      error: err => {
        this.photoUploading = false;
        this.photoPreview   = null;
        this.snack.open(err.error?.message ?? 'Upload failed', 'Close', { duration: 4000 });
      }
    });
    input.value = '';
  }

  // ── Skills ────────────────────────────────────────────────────────────────

  addSkill(input: HTMLInputElement): void {
    const v = input.value.trim();
    if (v) { this.skills.push(this.fb.control(v)); input.value = ''; }
  }
  removeSkill(i: number): void { this.skills.removeAt(i); }

  // ── Certifications ────────────────────────────────────────────────────────

  addCert(): void {
    this.certifications.push(this.fb.group({ name: [''], verificationUrl: [''] }));
  }
  removeCert(i: number): void { this.certifications.removeAt(i); }

  // ── Internships ───────────────────────────────────────────────────────────

  addInternship(): void {
    this.internships.push(this.fb.group({ companyName: [''], role: [''], duration: [''] }));
  }
  removeIntern(i: number): void { this.internships.removeAt(i); }

  // ── Projects ──────────────────────────────────────────────────────────────

  addProject(): void {
    this.projects.push(this.fb.group({
      projectName: ['', Validators.required],
      githubUrl:   [''],
      hostedUrl:   [''],
      description: ['']
    }));
  }
  removeProject(i: number): void { this.projects.removeAt(i); }

  // ── Submit ────────────────────────────────────────────────────────────────

  submit(): void {
    this.submitting = true;
    const pv  = this.personalForm.value;
    const tv  = this.technicalForm.value;
    const plv = this.platformForm.value;

    const payload = {
      personalInfo: {
        firstName: pv.firstName, lastName: pv.lastName, dob: pv.dob,
        phone: pv.phone, nativeLocation: pv.nativeLocation, currentLocation: pv.currentLocation
      },
      academicInfo: { tenth: pv.tenth, twelfth: pv.twelfth, college: pv.college },
      technicalPursuits: { skills: tv.skills, certifications: tv.certifications, internships: tv.internships, projects: tv.projects },
      platformLinks: plv
    };

    this.api.submitUpdateRequest(payload as any).subscribe({
      next: msg => {
        this.snack.open(msg || 'Request submitted for admin review!', 'Close', { duration: 5000 });
        this.router.navigate(['/student/profile']);
      },
      error: err => {
        this.submitting = false;
        this.snack.open(err.error?.message ?? 'Submission failed', 'Close', { duration: 4000 });
      }
    });
  }
}
