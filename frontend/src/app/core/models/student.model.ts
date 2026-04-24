export interface Certification {
  certName: string;
  verificationUrl: string;
}

export interface Internship {
  companyName: string;
  role: string;
  duration: string;
}

export interface Project {
  projectName: string;
  githubUrl?: string;
  hostedUrl?: string;
  description?: string;
}

export interface PlatformLinks {
  github?: string;
  leetcode?: string;
  gfg?: string;
  hackerrank?: string;
  codechef?: string;
  codeforces?: string;
}

export interface StudentProfile {
  id: number;
  userId: number;
  email: string;
  // Personal
  firstName: string;
  lastName: string;
  dob: string;
  age: number;
  phone: string;
  nativeLocation: string;
  currentLocation: string;
  profileImage?: string;
  // 10th
  tenthSchool: string;
  tenthLocation: string;
  tenthPercentage: number;
  // 12th
  twelfthSchool: string;
  twelfthLocation: string;
  twelfthPercentage: number;
  // College
  collegeName: string;
  collegeLocation: string;
  degree: string;
  department: string;
  cgpa: number;
  startYear: number;
  endYear: number;
  // Technical
  skills: string[];
  certifications: Certification[];
  internships: Internship[];
  projects: Project[];
  platformLinks?: PlatformLinks;
  approved: boolean;
  updatedAt: string;
}

export interface ProfileUpdatePayload {
  personalInfo: {
    firstName: string;
    lastName: string;
    dob: string;
    phone: string;
    nativeLocation: string;
    currentLocation: string;
  };
  academicInfo: {
    tenth: { school: string; location: string; percentage: number };
    twelfth: { school: string; location: string; percentage: number };
    college: {
      name: string; location: string; cgpa: number;
      degree: string; department: string; startYear: number; endYear: number;
    };
  };
  technicalPursuits: {
    skills: string[];
    certifications: Array<{ name: string; verificationUrl: string }>;
    internships: Array<{ companyName: string; role: string; duration: string }>;
    projects: Array<{ projectName: string; githubUrl?: string; hostedUrl?: string; description?: string }>;
  };
  platformLinks: PlatformLinks;
}

export interface StudentFilter {
  name?: string;
  department?: string;
  degree?: string;
  location?: string;
  minCgpa?: number;
  maxCgpa?: number;
  minTenthPercentage?: number;
  minTwelfthPercentage?: number;
  minAge?: number;
  maxAge?: number;
  skills?: string[];
  certifications?: string[];
  internshipRole?: string;
  graduationYearFrom?: number;
  graduationYearTo?: number;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'ANNOUNCEMENT' | 'APPROVAL' | 'REJECTION' | 'INTERVIEW' | 'FEEDBACK';
  read: boolean;
  createdAt: string;
}
