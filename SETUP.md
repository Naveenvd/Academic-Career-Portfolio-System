# Campus Connect – Setup & Run Guide

## Prerequisites
| Tool | Version |
|------|---------|
| Java | 17+ |
| Maven | 3.8+ |
| Node.js | 18+ |
| Angular CLI | 17+ |
| MySQL | 8.0+ |

---

## 1. Database Setup
```sql
CREATE DATABASE campus_connect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Update credentials in:
`backend/src/main/resources/application.properties`
```
spring.datasource.username=root
spring.datasource.password=yourpassword
```

---

## 2. Backend (Spring Boot)
```bash
cd backend
mvn clean install
mvn spring-boot:run
```
Backend runs at: http://localhost:8080/api
Swagger UI:      http://localhost:8080/api/swagger-ui.html

---

## 3. Frontend (Angular)
```bash
cd frontend
npm install
ng serve
```
Frontend runs at: http://localhost:4200

---

## 4. First-Time Setup
Register users via Swagger or the registration UI:

| Role | Suggested Email |
|------|----------------|
| ADMIN | admin@campus.edu |
| STUDENT | student@college.edu |
| HR | hr@company.com |

> **Note:** Role `ADMIN` must be registered via API directly (or seed via SQL):
> ```sql
> INSERT INTO users (email, password, role) VALUES
>   ('admin@campus.edu', '$2a$12$<bcrypt_hash>', 'ADMIN');
> ```

---

## 5. Key URLs Summary
| Service | URL |
|---------|-----|
| Angular Frontend | http://localhost:4200 |
| Spring Boot API | http://localhost:8080/api |
| Swagger UI | http://localhost:8080/api/swagger-ui.html |
| API Docs (JSON) | http://localhost:8080/api/v3/api-docs |
| Actuator Health | http://localhost:8080/api/actuator/health |
