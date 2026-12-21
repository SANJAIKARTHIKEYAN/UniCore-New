# UniCore: Smart Institutional ERP & Student Risk Analytics

UniCore is a university Enterprise Resource Planning (ERP) platform designed for higher education institutions. It unites academic administration (roster management, attendance tracking, assessment and grading workflows) with offline machine learning to provide early student risk detection, proactive academic interventions, and an explainable AI Advisor.

---

## 🏛️ System Architecture

```
UniCore Platform
├── Frontend Layer (React 18 + Vite 6.4 Single Page Application)
│   ├── Student Portal (Dashboard, Attendance, Performance, Results, Fees, Documents, AI Advisor)
│   ├── Faculty Portal (Assigned Courses, Roster, Attendance Marking, Assessments & Grading, Risk Advisor)
│   └── Admin Portal (Institutional Dashboard, Students, Faculty, Courses, Enrollments, Analytics)
│
├── Backend Layer (Spring Boot 3.4.3 REST API)
│   ├── Security & Auth (JWT Stateless Authentication, BCrypt, RBAC for STUDENT / FACULTY / ADMIN)
│   ├── ERP Core Services (Users, Courses, Attendance, Assessments, Enrollments, Departments)
│   ├── ML Inference Bridge (Process-isolated Python execution with JSON standard I/O)
│   └── AI Academic Advisor (Deterministic rule engine, explainable recommendations, interactive Q&A)
│
├── Database Layer (MySQL 8.0+ / H2 In-Memory for Testing)
│   ├── 15 Normalized Relational Tables
│   └── Optional Sample Data (Departments, Admin, 25 Demo Students, 10 Demo Faculty)
│
└── ML Intelligence Core (ML/) [VERIFIED & PRESERVED]
    ├── random_forest_model.pkl (Full-term holistic risk classifier)
    └── early_random_forest_model.pkl (Mid-term early-alert classifier)
```

---

## 🚀 Key Modules & Capabilities

### 1. 👨‍🎓 Student Portal
- **Dashboard**: High-level telemetry displaying active semester, enrolled courses, attendance progress, fee status, and real-time ML risk early warning card.
- **Attendance**: Per-course breakdown of total sessions, present, absent, late counts, and examination eligibility status (75% cutoff).
- **Academic Performance**: Current semester course catalog, credit breakdown, and grading progress.
- **Semester Results**: Archived grade scorecards with cumulative and semester SGPA calculation.
- **AI Academic Advisor**: Explainable guidance cards tagged by priority (`HIGH`, `MEDIUM`, `LOW`), actionable remediation items, data rationales, and an interactive Q&A assistant with quick suggestion chips.
- **Administrative Services**: Digital student ID card, hall tickets, bonafide certificates, and fee dues tracking.

### 2. 👨‍🏫 Faculty Portal
- **Dashboard**: Teaching course roster overview, total enrolled students, and direct workflow shortcuts.
- **Classroom Attendance**: Date-filtered interactive attendance grid with instant status toggles (`PRESENT`, `ABSENT`, `LATE`) and bulk marking shortcuts.
- **Assessment & Grading Engine**: Create evaluations (`MIDTERM`, `FINAL`, `ASSIGNMENT`, `QUIZ`, `LAB`, `PROJECT`), enter and update per-student marks with validation, and compute course letter grades.
- **Risk Advisor (ML)**: Filter students by course and risk category (`High Risk`, `Medium Risk`, `Low Risk`), inspect feature contributions, and trigger proactive interventions.

### 3. 🏛️ Administration Portal
- **Institutional Dashboard**: Real-time telemetry on enrolled students, faculty roster, active course offerings, and campus health.
- **User & Roster Management**: Approve, search, register, update, and manage student and faculty accounts.
- **Curriculum & Assignment**: Manage course catalog, credit weightages, and assign/unassign faculty to courses.
- **Institutional Analytics & Reports**: System-wide attendance breakdowns, assessment coverage tables, department high-risk distribution, and AI Advisor intervention statistics.

### 4. 🧠 Machine Learning Early Warning System (`ML/`)
- Dual pre-trained Random Forest classifiers loadable in read-only mode via Python inference bridge.
- **Features Analyzed**: Attendance (%), Midterm Exam, Final Exam (when completed), Assignment Average, Quiz Average, Participation Score, Project Score.
- **Zero ML Mutation Policy**: Model artifacts and datasets remain strictly untouched and immutable.

### 5. 🤖 Grounded AI Academic Advisor
- Explains *why* a student is at risk and calculates exact actions needed (e.g., *"Attend the next 4 consecutive lectures to regain examination eligibility"*).
- Interactive Q&A Assistant processes natural queries regarding attendance standing, courses needing improvement, and academic habits without hallucinations or external LLM dependencies.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Backend** | Java 17+ / Spring Boot 3.4.3, Spring Data JPA, Spring Security, JWT (jjwt 0.12.6), Maven |
| **Frontend** | React 18, Vite 6.4.3, Vitest, Testing Library, Vanilla CSS Design System |
| **Database** | MySQL 8.0+ (Production) / H2 In-Memory (Automated Integration Tests) |
| **ML Runtime** | Python 3 (pandas, scikit-learn, joblib) |

---

## Local setup

Use a full JDK 17 or 21, Node.js 24, Python 3.12 with pandas, joblib and scikit-learn 1.9.0, and MySQL 8.4. The frontend expects the backend on loopback port 8080.

### 1. Prepare a fresh database

Use an isolated development instance. Run `database/schema.sql` once against a new database with a database administrator account. It creates `unicore_db`, 15 tables and five departments. Spring can update tables at startup. Avoid pointing the app at a database containing records you need to preserve.

### 2. Configure the backend

Use `.env.example` as a checklist in your IDE or shell. Spring reads environment variables directly. Never paste real secrets into the repository. Set the following values before starting the backend.

| Variable | Purpose |
| --- | --- |
| `SPRING_DATASOURCE_URL` | Local MySQL JDBC URL from the template |
| `SPRING_DATASOURCE_USERNAME` | Database user scoped to this development database |
| `SPRING_DATASOURCE_PASSWORD` | Database password |
| `JWT_SECRET` | Independently generated random value, for example the hex encoding of 32 random bytes |
| `ADMIN_EMAIL` | Initial administrator email, defaulting to admin@unicore.edu |
| `ADMIN_PASSWORD` | Unique private password for first creation. Existing accounts retain their passwords and status |
| `PYTHON_PATH` | Python executable with the ML dependencies installed |

Rotate any previously exposed database and signing credentials before use. Existing accounts created with historical defaults need a separate password change. Changing a seed variable does not update an existing account.

### 3. Choose a data mode

By default, the backend creates an initial administrator without sample student records. For a private demo on an empty database, set `SEED_SAMPLE_DATA=true` to add the sample roster, courses, announcements and synthetic academic records. Set `SEED_DEMO_ACCOUNTS=true` as well, and supply unique `DEMO_STUDENT_PASSWORD` and `DEMO_FACULTY_PASSWORD` values for the two demo logins. The accounts are `bca.stu001@unicore.edu` and `bca.fac001@unicore.edu`. Use a separate database for each mode. Turning these flags off does not delete existing demo records.

The Fees page is read-only by default. Only configure `VITE_OFFICIAL_PAYMENT_URL` in the frontend build environment after the university confirms its HTTPS payment destination. A configured link displays its host and opens outside UniCore.

The advisor uses local rules by default. External AI requires explicit opt-in via `EXTERNAL_AI_ENABLED=true` and a provider key. External requests can include academic context and chat content. Leave this disabled for private data. Risk predictions may use baseline values for missing assessments.

### 4. Start both services

In a Windows terminal with the backend environment configured, run the following from the project root.

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

In another terminal at the project root, run the following.

```powershell
cd frontend
npm ci --ignore-scripts
npm run dev
```

Open http://localhost:5173. Choose your role and enter the corresponding email and password. Use the default local binding for development.

## Verification

Run the backend suite from `backend` with `.\mvnw.cmd test`. The test profile uses an in-memory H2 database with separate fixtures. Run `npm test -- --maxWorkers=2` and `npm run build` from `frontend`. The trained models and datasets under `ML/` are read-only.
