# UOP — University of Potohar Enterprise ERP & SIS

Unified full-stack University Management System featuring **8 role-based portals**, **all 15 institutional ERP domains**, an **online MCQ examination system**, **automatic transcript & CGPA calculation**, and **8 dedicated portal SQLite databases** — ready to push to GitHub and deploy with one click.

---

## Multi-Database Architecture (8 Dedicated Portal Databases)

All backend SQLite databases live under `server/databases/` (configurable via `DB_DIR` env var for persistent cloud volumes):

| Portal | SQLite Database File | Managed Data |
| :--- | :--- | :--- |
| **Student Portal** | `student_portal.db` | Student profiles, attendance records |
| **Faculty Portal** | `faculty_portal.db` | Faculty roster, courses, timetable, assignments |
| **HOD Portal** | `hod_portal.db` | Assessment marks & HOD grade approvals |
| **Department Clerk** | `clerk_portal.db` | Course/improvement requests, exam schedules, online exams & MCQ submissions |
| **Dean & Faculties** | `dean_portal.db` | Faculties/schools, departments, degree programmes, announcements |
| **Finance Portal** | `finance_portal.db` | Fee vouchers, PKR challan collections & verifications |
| **Administration** | `admin_portal.db` | Student applications & academic approvals |
| **Super Admin / IAM** | `superadmin_iam.db` | User credentials (bcrypt), RBAC roles & security audit logs |

Inspect live record counts and file sizes anytime via `GET /api/databases/status` or **Super Admin -> Master System Settings**.

---

## Demo Portal Logins

| Role | Email / Identifier | Password | Scope |
| :--- | :--- | :--- | :--- |
| **Student** | `S24-0151` or `student@uop.edu.pk` | `Student123` | Computer Science (SIS + Exams + LMS) |
| **Faculty Teacher** | `faculty@uop.edu.pk` | `Faculty123` | Computer Science |
| **HOD** | `hod@uop.edu.pk` | `Hod123` | Computer Science |
| **Department Clerk** | `clerk@uop.edu.pk` | `Clerk123` | Computer Science (`clerk.se@uop.edu.pk` for SE) |
| **Faculty Dean** | `dean@uop.edu.pk` | `Dean123` | Faculty of Computer Sciences & IT |
| **Finance Officer** | `finance@uop.edu.pk` | `Finance123` | Finance & Accounts (PKR) |
| **Administration** | `admin@uop.edu.pk` | `Admin123` | Registrar Office |
| **Super Admin** | `superadmin@uop.edu.pk` | `Admin123` | Full 15-Domain ERP + Account Provisioning |

---

## Hosting from GitHub

Because the Express server (`server/index.js`) serves both `/api/*` and the compiled Vite bundle (`dist/`), **one Node.js web service hosts the entire frontend + backend + 8 SQLite databases**.

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "University of Potohar ERP - 8 Portal Databases Ready for Hosting"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

### 2. Deploy on Render (Blueprint Included)
- Connect your GitHub repo on [Render](https://render.com) -> **New Blueprint** (uses `render.yaml`), **or** create a **Web Service**:
  - **Build Command**: `npm install && npm run build`
  - **Start Command**: `npm start`
  - **Health Check Path**: `/api/health`
  - Add a Persistent Disk mounted to `/opt/render/project/src/server/databases` (or set `DB_DIR=/data`) so SQLite data survives restarts.

### 3. Deploy on Railway / Fly.io / Hostinger VPS / Docker
- **Railway**: Connect GitHub repo directly (auto-runs `npm install` + `npm run build` + `npm start` via `Procfile`). Attach a Volume and set `DB_DIR=/data`.
- **Docker**:
  ```bash
  docker build -t uop-erp .
  docker run -d -p 5000:5000 -v uop_dbs:/app/server/databases uop-erp
  ```

---

## Local Development

```bash
npm run setup:all   # Installs root + server dependencies
npm run dev         # Starts Express+8DB API (5000) + Vite React (5173)
```
