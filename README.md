# 📚 Learning Management System (LMS)

A full-stack Learning Management System built with React 19, Node.js, Express.js, and MySQL. Supports three user roles: **Student**, **Teacher**, and **Admin**.

---

## 🚀 Tech Stack

### Frontend
- React 19 + Vite
- Tailwind CSS v4 (Modern Glassmorphism Design)
- React Router v7
- Axios (With JWT interceptors)

### Backend
- Node.js + Express.js
- MySQL (mysql2)
- JWT Authentication
- bcrypt Password Hashing
- Multer (File & Media uploads)

### Tools & Utilities
- Git & GitHub
- Postman (API Testing)

---

## 📁 Project Structure

```
LMS/
├── frontend/           # React 19 + Vite + Tailwind CSS v4
│   ├── src/
│   │   ├── components/ # Reusable UI components & Layouts
│   │   ├── pages/      # Student, Teacher & Admin pages
│   │   ├── contexts/   # AuthContext & ToastContext
│   │   ├── services/   # Axios API client layer
│   │   ├── utils/      # ProtectedRoute guards
│   │   ├── App.jsx     # Master App & Client Router
│   │   ├── main.jsx    # React Entry Point
│   │   └── index.css   # Modern Design System & CSS Variables
│   └── package.json
│
├── backend/            # Node.js + Express.js API
│   ├── controllers/    # Route handlers for all modules
│   ├── routes/         # Express endpoint definitions
│   ├── middleware/     # Auth & Multer upload middleware
│   ├── config/         # Database connection pool
│   ├── uploads/        # Stored videos, PDFs, and thumbnails
│   ├── server.js       # Express server entry
│   └── package.json
│
├── database/           # SQL schema & initial seed data
│   └── lms.sql
│
├── docs/               # Technical Documentation
│   └── SRS.md
│
├── package.json        # Root workspace shortcuts
└── README.md
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js 18+
- MySQL 8+
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/eLMSproject.git
cd eLMSproject
```

### 2. Setup Database
```bash
# Login to MySQL
mysql -u root -p

# Import the schema and seed data
source database/lms.sql
```

### 3. Install All Dependencies
```bash
# Install both backend and frontend dependencies from root
npm run install:all
```
*Or manually run `npm install` inside both `backend/` and `frontend/` folders.*

### 4. Configure Environment Variables
Copy `.env.example` to `.env` in `backend/`:
```bash
cp backend/.env.example backend/.env
```
Edit `backend/.env` with your local MySQL credentials:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=lms_db
JWT_SECRET=lms_super_secret_jwt_key_2026
PORT=5000
```

### 5. Run the Application
You can launch both services from the root folder:

**Start Backend API Server (Port 5000):**
```bash
npm run dev:backend
```

**Start Frontend Client Server (Port 5173):**
```bash
npm run dev:frontend
```

---

## 👥 User Roles & Capabilities

| Role | Capabilities |
|------|-------------|
| **Student** | Register, browse published courses, enroll, stream video lectures, download PDFs, submit homework, attempt MCQ quizzes with live timers, view performance report cards |
| **Teacher** | Create/edit courses, upload video/PDF lectures, publish assignments, grade student submissions with feedback, build MCQ quizzes with automatic scoring, send announcements |
| **Admin** | View system overview statistics, manage user accounts (block/unblock/delete), audit all courses, manage categories, generate system analytics reports |

---

## 📡 Key API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new student or teacher |
| POST | `/api/auth/login` | Authenticate user & issue JWT |
| POST | `/api/auth/logout` | Clear session cookies |
| GET | `/api/auth/me` | Fetch active profile |

### Courses & Catalog
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/courses` | List published courses (search, filter, pagination) |
| GET | `/api/courses/:id` | Fetch detailed course curriculum |
| POST | `/api/courses` | Create new course (Teacher/Admin) |
| PUT | `/api/courses/:id` | Update course details & status |
| DELETE | `/api/courses/:id` | Delete course |

### Lessons & Quizzes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/lessons` | Manage video/PDF lecture materials |
| GET/POST | `/api/quizzes` | Manage MCQ quiz questions & attempt results |
| POST | `/api/assignments` | Publish homework & grade student file submissions |

---

## 📄 License

This project is open-source for educational purposes.
