# Software Requirements Specification (SRS)
# Learning Management System (LMS)

**Version:** 1.0  
**Date:** July 2026  

---

## 1. Introduction

### 1.1 Purpose
This document describes the software requirements for the Learning Management System (LMS), a web-based platform that facilitates online learning by connecting students with teachers through structured courses, assignments, quizzes, and video lectures.

### 1.2 Scope
The LMS will support three user roles — Student, Teacher, and Admin — each with distinct capabilities. The system will handle course management, enrollment, content delivery, assessment, grading, and notifications.

### 1.3 Definitions
- **LMS**: Learning Management System
- **JWT**: JSON Web Token (authentication mechanism)
- **CRUD**: Create, Read, Update, Delete operations
- **API**: Application Programming Interface

---

## 2. Overall Description

### 2.1 Product Perspective
The LMS is a standalone web application accessible through modern web browsers. It consists of a React frontend, Node.js/Express backend, and MySQL database.

### 2.2 User Classes and Characteristics

| User Role | Description |
|-----------|-------------|
| Student | End-users who browse, enroll in, and complete courses |
| Teacher | Content creators who build courses and assess students |
| Admin | System administrators who manage users, courses, and platform settings |

### 2.3 Operating Environment
- **Client**: Modern web browser (Chrome, Firefox, Safari, Edge)
- **Server**: Node.js 18+ runtime
- **Database**: MySQL 8+
- **OS**: Cross-platform (Windows, macOS, Linux)

---

## 3. Functional Requirements

### 3.1 Student Module
| ID | Requirement | Priority |
|----|-------------|----------|
| SR-01 | Student can register with name, email, and password | High |
| SR-02 | Student can login and receive JWT token | High |
| SR-03 | Student can view a personalized dashboard | High |
| SR-04 | Student can browse all published courses | High |
| SR-05 | Student can search courses by keyword | High |
| SR-06 | Student can enroll in courses | High |
| SR-07 | Student can view enrolled courses | High |
| SR-08 | Student can watch video lectures | High |
| SR-09 | Student can download lecture materials (PDFs) | Medium |
| SR-10 | Student can submit assignments | High |
| SR-11 | Student can take quizzes | High |
| SR-12 | Student can view grades and results | High |
| SR-13 | Student can receive notifications | Medium |
| SR-14 | Student can update profile information | Medium |
| SR-15 | Student can change password | Medium |

### 3.2 Teacher Module
| ID | Requirement | Priority |
|----|-------------|----------|
| TR-01 | Teacher can login | High |
| TR-02 | Teacher can view a dashboard with course stats | High |
| TR-03 | Teacher can create new courses | High |
| TR-04 | Teacher can edit/delete their courses | High |
| TR-05 | Teacher can upload video lectures | High |
| TR-06 | Teacher can upload PDF materials | Medium |
| TR-07 | Teacher can create assignments with deadlines | High |
| TR-08 | Teacher can create quizzes with MCQ questions | High |
| TR-09 | Teacher can grade student submissions | High |
| TR-10 | Teacher can view enrolled students | Medium |
| TR-11 | Teacher can send notifications to students | Medium |
| TR-12 | Teacher can update profile | Low |

### 3.3 Admin Module
| ID | Requirement | Priority |
|----|-------------|----------|
| AR-01 | Admin can view system dashboard with statistics | High |
| AR-02 | Admin can manage (CRUD) student accounts | High |
| AR-03 | Admin can manage (CRUD) teacher accounts | High |
| AR-04 | Admin can manage (CRUD) courses | High |
| AR-05 | Admin can manage course categories | Medium |
| AR-06 | Admin can generate reports | Medium |
| AR-07 | Admin can view system statistics | Medium |
| AR-08 | Admin can approve teacher accounts (optional) | Low |

---

## 4. Non-Functional Requirements

| ID | Requirement | Category |
|----|-------------|----------|
| NF-01 | System should respond within 2 seconds for any request | Performance |
| NF-02 | Passwords must be hashed using bcrypt | Security |
| NF-03 | All API endpoints must be authenticated via JWT | Security |
| NF-04 | Role-based access control for all protected routes | Security |
| NF-05 | System should handle 100+ concurrent users | Scalability |
| NF-06 | UI should be responsive for mobile, tablet, desktop | Usability |
| NF-07 | All data must be validated on both client and server | Reliability |
| NF-08 | File uploads limited to 50MB per file | Constraints |

---

## 5. System Features

### 5.1 Authentication System
- JWT-based stateless authentication
- Password hashing with bcrypt (10 salt rounds)
- Protected routes with middleware
- Role-based access control (student, teacher, admin)

### 5.2 Course Management
- Full CRUD operations for courses
- Course categorization
- Course search and filtering
- Lesson management with video and PDF support

### 5.3 Assessment System
- Assignment creation with deadlines and max marks
- File-based assignment submission
- Multiple-choice quiz engine
- Automatic quiz grading
- Manual assignment grading by teachers

### 5.4 Notification System
- In-app notifications
- Read/unread status tracking
- Notification types: info, success, warning, error

---

## 6. Constraints
- MySQL is the required database system
- Frontend must use React 19 with Vite
- Styling must use Tailwind CSS v4
- File storage is local (uploads/ directory)
- No third-party payment integration in v1.0
