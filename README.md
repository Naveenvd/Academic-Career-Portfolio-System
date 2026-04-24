# Campus Connect 🎓

A full-stack Academic & Career Portfolio System that connects students with HR recruiters through a secure, role-based platform.

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Backend  | Spring Boot 3.2, Spring Security, JWT, Hibernate |
| Frontend | Angular 17 (Standalone), Angular Material |
| Database | MySQL 8                             |
| Build    | Maven (backend), npm (frontend)     |

## Features

- **Student** — Profile management, project showcase, update request workflow
- **Admin** — Student approval, update request review, HR management, announcements
- **HR / Recruiter** — Advanced student search & filtering, interview scheduling, announcements

---

## Getting Started (Local Setup)

### Prerequisites
- Java 17+
- Node.js 18+ and npm
- MySQL 8
- Maven 3.9+

---

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/campus-connect.git
cd campus-connect
```

---

### 2. Set up the Database

Open MySQL and create the database:

```sql
CREATE DATABASE campus_connect;
```

---

### 3. Configure the Backend

```bash
cd backend/src/main/resources
cp application.properties.example application.properties
```

Now open `application.properties` and fill in your values:

```properties
spring.datasource.username=YOUR_MYSQL_USERNAME
spring.datasource.password=YOUR_MYSQL_PASSWORD
app.jwt.secret=ANY_RANDOM_STRING_AT_LEAST_32_CHARS
```

> ⚠️ **Never commit `application.properties`** — it is in `.gitignore`.

---

### 4. Run the Backend

```bash
cd backend
mvn spring-boot:run
```

The API will start at: `http://localhost:8081/api`

Swagger UI: `http://localhost:8081/api/swagger-ui.html`

---

### 5. Run the Frontend

```bash
cd frontend
npm install
ng serve
```

The app will open at: `http://localhost:4200`

---

## Project Structure

```
campus-connect/
├── backend/                  # Spring Boot application
│   └── src/main/java/com/campusconnect/
│       ├── controller/       # REST controllers
│       ├── service/          # Business logic
│       ├── model/            # JPA entities
│       ├── repository/       # Spring Data repos + Specifications
│       ├── dto/              # Request / Response DTOs
│       ├── security/         # JWT auth filter, config
│       └── exception/        # Global error handling
├── frontend/                 # Angular 17 application
│   └── src/app/
│       ├── core/             # Services, models, guards
│       └── modules/
│           ├── student/      # Student dashboard, profile, edit
│           ├── admin/        # Admin dashboard, students, requests
│           └── hr/           # HR dashboard, browse students, interviews
├── uploads/                  # Profile images (gitignored)
└── README.md
```

---

## API Overview

| Prefix         | Who        | Purpose                                 |
|----------------|------------|-----------------------------------------|
| `/api/auth`    | Public     | Login, Register                         |
| `/api/student` | STUDENT    | Profile, update requests, notifications |
| `/api/admin`   | ADMIN      | Student list, approvals, HR management  |
| `/api/hr`      | HR         | Browse students, interviews, announcements |

---

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to your branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## License

This project is for educational purposes.
