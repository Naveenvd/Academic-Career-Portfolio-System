# Campus Connect – Academic & Career Portfolio System
## System Architecture & Design Document

---

## 1. SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                                │
│   ┌───────────────┐  ┌───────────────┐  ┌──────────────────────┐   │
│   │  Student UI   │  │   Admin UI    │  │       HR UI          │   │
│   │  (Angular)    │  │  (Angular)    │  │     (Angular)        │   │
│   └───────┬───────┘  └───────┬───────┘  └──────────┬───────────┘   │
└───────────┼──────────────────┼─────────────────────┼───────────────┘
            │                  │                      │
            └──────────────────┼──────────────────────┘
                               │ HTTPS / REST + JWT
┌──────────────────────────────▼──────────────────────────────────────┐
│                        API GATEWAY LAYER                            │
│              JWT Validation · Rate Limiting · CORS                  │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────────────┐
│                    SPRING BOOT APPLICATION LAYER                    │
│                                                                     │
│  ┌──────────────┐  ┌─────────────────┐  ┌────────────────────────┐ │
│  │ AuthController│  │StudentController│  │  AdminController       │ │
│  │ HrController  │  │                 │  │                        │ │
│  └──────┬───────┘  └────────┬────────┘  └──────────┬─────────────┘ │
│         │                   │                       │               │
│  ┌──────▼───────────────────▼───────────────────────▼──────────┐   │
│  │                     SERVICE LAYER                            │   │
│  │  AuthService · StudentService · AdminService · HrService     │   │
│  │  JwtService · NotificationService · AnalyticsService        │   │
│  └──────────────────────────┬──────────────────────────────────┘   │
│                             │                                       │
│  ┌──────────────────────────▼──────────────────────────────────┐   │
│  │                   REPOSITORY LAYER (JPA)                     │   │
│  │  UserRepo · StudentProfileRepo · UpdateRequestRepo          │   │
│  │  AnnouncementRepo · InterviewRepo · NotificationRepo        │   │
│  └──────────────────────────┬──────────────────────────────────┘   │
└─────────────────────────────┼───────────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────────────┐
│                       DATA LAYER (MySQL)                            │
│   users · student_profiles · profile_update_requests               │
│   announcements · interviews · notifications · skills              │
│   certifications · internships · platform_links                    │
└─────────────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────────────┐
│                    EXTERNAL INTEGRATIONS                            │
│   GitHub API · LeetCode GraphQL · GFG · HackerRank · CodeChef     │
│   Codeforces API                                                   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 2. DATABASE SCHEMA DESIGN

### Table: users
```sql
CREATE TABLE users (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    email        VARCHAR(255) UNIQUE NOT NULL,
    password     VARCHAR(255) NOT NULL,         -- BCrypt hashed
    role         ENUM('STUDENT','ADMIN','HR') NOT NULL,
    is_active    BOOLEAN DEFAULT TRUE,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Table: student_profiles
```sql
CREATE TABLE student_profiles (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id          BIGINT UNIQUE NOT NULL,
    -- Personal Info
    first_name       VARCHAR(100) NOT NULL,
    last_name        VARCHAR(100) NOT NULL,
    dob              DATE,
    age              INT,
    phone            VARCHAR(20),
    native_location  VARCHAR(255),
    current_location VARCHAR(255),
    profile_image    VARCHAR(500),              -- S3 URL or base64
    -- 10th Details
    tenth_school     VARCHAR(255),
    tenth_location   VARCHAR(255),
    tenth_percentage DECIMAL(5,2),
    -- 12th Details
    twelfth_school     VARCHAR(255),
    twelfth_location   VARCHAR(255),
    twelfth_percentage DECIMAL(5,2),
    -- College Details
    college_name     VARCHAR(255),
    college_location VARCHAR(255),
    degree           VARCHAR(100),
    department       VARCHAR(100),
    cgpa             DECIMAL(4,2),
    start_year       INT,
    end_year         INT,
    -- Status
    is_approved      BOOLEAN DEFAULT FALSE,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Table: skills
```sql
CREATE TABLE skills (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id  BIGINT NOT NULL,
    skill_name  VARCHAR(100) NOT NULL,
    FOREIGN KEY (profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE
);
```

### Table: certifications
```sql
CREATE TABLE certifications (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id       BIGINT NOT NULL,
    cert_name        VARCHAR(255) NOT NULL,
    verification_url VARCHAR(500),
    FOREIGN KEY (profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE
);
```

### Table: internships
```sql
CREATE TABLE internships (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id   BIGINT NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    role         VARCHAR(100),
    duration     VARCHAR(50),
    FOREIGN KEY (profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE
);
```

### Table: platform_links
```sql
CREATE TABLE platform_links (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id  BIGINT UNIQUE NOT NULL,
    github      VARCHAR(500),
    leetcode    VARCHAR(500),
    gfg         VARCHAR(500),
    hackerrank  VARCHAR(500),
    codechef    VARCHAR(500),
    codeforces  VARCHAR(500),
    FOREIGN KEY (profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE
);
```

### Table: profile_update_requests
```sql
CREATE TABLE profile_update_requests (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    profile_id     BIGINT NOT NULL,
    request_data   JSON NOT NULL,               -- full profile snapshot
    status         ENUM('PENDING','APPROVED','REJECTED') DEFAULT 'PENDING',
    admin_feedback VARCHAR(1000),
    submitted_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at    TIMESTAMP,
    reviewed_by    BIGINT,
    FOREIGN KEY (profile_id) REFERENCES student_profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewed_by) REFERENCES users(id)
);
```

### Table: announcements
```sql
CREATE TABLE announcements (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    title        VARCHAR(255) NOT NULL,
    content      TEXT NOT NULL,
    created_by   BIGINT NOT NULL,
    target_roles VARCHAR(50) DEFAULT 'STUDENT',
    filter_json  JSON,                          -- criteria used
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);
```

### Table: interviews
```sql
CREATE TABLE interviews (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    hr_id        BIGINT NOT NULL,
    title        VARCHAR(255) NOT NULL,
    description  TEXT,
    scheduled_at TIMESTAMP NOT NULL,
    mode         ENUM('ONLINE','OFFLINE') NOT NULL,
    venue        VARCHAR(255),
    meet_link    VARCHAR(500),
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hr_id) REFERENCES users(id)
);
```

### Table: interview_invitations
```sql
CREATE TABLE interview_invitations (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    interview_id BIGINT NOT NULL,
    student_id   BIGINT NOT NULL,
    status       ENUM('INVITED','ACCEPTED','DECLINED') DEFAULT 'INVITED',
    FOREIGN KEY (interview_id) REFERENCES interviews(id),
    FOREIGN KEY (student_id) REFERENCES users(id)
);
```

### Table: notifications
```sql
CREATE TABLE notifications (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id      BIGINT NOT NULL,
    title        VARCHAR(255) NOT NULL,
    message      TEXT NOT NULL,
    type         ENUM('ANNOUNCEMENT','APPROVAL','REJECTION','INTERVIEW','FEEDBACK') NOT NULL,
    is_read      BOOLEAN DEFAULT FALSE,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 3. REST API DESIGN

### Authentication
| Method | Endpoint                  | Role | Description               |
|--------|---------------------------|------|---------------------------|
| POST   | /api/auth/register        | ALL  | Register new user         |
| POST   | /api/auth/login           | ALL  | Login, returns JWT        |
| POST   | /api/auth/refresh         | ALL  | Refresh access token      |
| POST   | /api/auth/logout          | ALL  | Invalidate token          |

### Student APIs
| Method | Endpoint                              | Role    | Description                          |
|--------|---------------------------------------|---------|--------------------------------------|
| GET    | /api/student/profile                  | STUDENT | Get own profile                      |
| POST   | /api/student/profile/update-request   | STUDENT | Submit profile update for approval   |
| GET    | /api/student/profile/update-requests  | STUDENT | View own update request history      |
| GET    | /api/student/notifications            | STUDENT | Get notifications                    |
| PATCH  | /api/student/notifications/{id}/read  | STUDENT | Mark notification as read            |
| GET    | /api/student/announcements            | STUDENT | Get announcements targeted to them   |
| GET    | /api/student/interviews               | STUDENT | Get interview invitations            |
| PATCH  | /api/student/interviews/{id}/respond  | STUDENT | Accept/decline interview             |
| GET    | /api/student/analytics/platforms      | STUDENT | Get coded platform analytics         |

### Admin APIs
| Method | Endpoint                                    | Role  | Description                          |
|--------|---------------------------------------------|-------|--------------------------------------|
| GET    | /api/admin/students                         | ADMIN | List all students (with filters)     |
| GET    | /api/admin/students/{id}                    | ADMIN | Get specific student profile         |
| GET    | /api/admin/update-requests                  | ADMIN | List pending profile update requests |
| PATCH  | /api/admin/update-requests/{id}/approve     | ADMIN | Approve a profile update             |
| PATCH  | /api/admin/update-requests/{id}/reject      | ADMIN | Reject with feedback                 |
| GET    | /api/admin/hrs                              | ADMIN | List all HRs                         |
| POST   | /api/admin/hrs                              | ADMIN | Create HR account                    |
| DELETE | /api/admin/users/{id}                       | ADMIN | Deactivate user account              |
| POST   | /api/admin/announcements                    | ADMIN | Create announcement                  |
| GET    | /api/admin/announcements                    | ADMIN | List all announcements               |
| POST   | /api/admin/messages/feedback                | ADMIN | Send feedback message to student     |
| GET    | /api/admin/dashboard/stats                  | ADMIN | Dashboard analytics                  |

### HR APIs
| Method | Endpoint                            | Role | Description                     |
|--------|-------------------------------------|------|---------------------------------|
| GET    | /api/hr/students                    | HR   | List/filter students            |
| GET    | /api/hr/students/{id}               | HR   | View student profile            |
| POST   | /api/hr/announcements               | HR   | Post announcement               |
| POST   | /api/hr/interviews                  | HR   | Schedule interview              |
| GET    | /api/hr/interviews                  | HR   | List own interviews             |
| POST   | /api/hr/interviews/{id}/invite      | HR   | Invite students to interview    |
| GET    | /api/hr/dashboard/stats             | HR   | HR dashboard analytics          |

---

## 4. STUDENT FILTER PARAMETERS (Query String)
```
GET /api/admin/students?department=CSE&minCgpa=8.0&maxCgpa=10.0
    &minTenthPct=80&minTwelfthPct=75
    &skills=Java,Spring&certifications=AWS
    &minAge=20&maxAge=25&page=0&size=20&sort=cgpa,desc
```

---

## 5. SAMPLE REQUEST / RESPONSE

### Login
```json
POST /api/auth/login
{
  "email": "student@college.edu",
  "password": "Secret@123"
}

Response 200:
{
  "accessToken": "eyJhbGci...",
  "refreshToken": "eyJhbGci...",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "user": {
    "id": 1,
    "email": "student@college.edu",
    "role": "STUDENT"
  }
}
```

### Submit Profile Update Request
```json
POST /api/student/profile/update-request
{
  "personalInfo": {
    "firstName": "Ravi", "lastName": "Kumar",
    "dob": "2002-05-10", "phone": "9876543210",
    "nativeLocation": "Chennai", "currentLocation": "Bangalore"
  },
  "academicInfo": {
    "tenth": { "school": "St. Joseph's", "location": "Chennai", "percentage": 92.5 },
    "twelfth": { "school": "DAV", "location": "Chennai", "percentage": 88.0 },
    "college": { "name": "SSN College", "location": "Chennai", "cgpa": 8.7,
                  "degree": "B.E", "department": "CSE", "startYear": 2020, "endYear": 2024 }
  },
  "technicalPursuits": {
    "skills": ["Java", "Spring Boot", "Angular", "MySQL"],
    "certifications": [
      { "name": "AWS Certified Developer", "verificationUrl": "https://aws.amazon.com/verify/..." }
    ],
    "internships": [
      { "companyName": "Cognizant", "role": "Java Intern", "duration": "3 months" }
    ]
  },
  "platformLinks": {
    "github": "https://github.com/ravikumar",
    "leetcode": "https://leetcode.com/ravikumar",
    "gfg": "https://auth.geeksforgeeks.org/user/ravikumar",
    "hackerrank": "https://www.hackerrank.com/ravikumar"
  }
}
```

---

## 6. SCALING & OPTIMIZATION RECOMMENDATIONS

1. **Caching**: Add Redis for JWT blacklisting, session caching, and platform analytics caching
2. **Async processing**: Use Spring @Async or Kafka for notifications and email delivery
3. **CDN**: Serve profile images via CDN (AWS CloudFront + S3)
4. **Database**: Add read replicas for report/analytics queries; index heavily-filtered columns
5. **Platform APIs**: Cache external API calls (LeetCode, GitHub) in Redis with 1-hour TTL
6. **Pagination**: All list endpoints use cursor or page-based pagination
7. **Docker + Kubernetes**: Containerize each service for horizontal scaling
8. **API Gateway**: NGINX or AWS API Gateway for rate limiting, SSL termination
9. **Monitoring**: Integrate Spring Actuator + Prometheus + Grafana
10. **Search**: Add Elasticsearch for advanced student search/filtering at scale
