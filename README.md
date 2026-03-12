# HRMS Lite – Human Resource Management System

A lightweight, modern Full-Stack Human Resource Management System (HRMS) built to manage employee records and track daily attendance.

## 🚀 Features

- **Employee Management**: Add, view, and delete employee records with unique IDs and department tracking.
- **Attendance Tracking**: Mark daily attendance (Present/Absent) for any employee.
- **Dashboard Summary**: Real-time stats for total employees and today's attendance metrics.
- **Modern UI**: Dark-themed, responsive interface with glassmorphism and smooth animations.
- **Robust API**: RESTful backend with comprehensive validation and error handling.

## 🛠️ Tech Stack

- **Frontend**: React 18 (Vite), Axios, React Router, React Hot Toast, Vanilla CSS.
- **Backend**: Django 4.2, Django REST Framework, SQLite (Development).
- **Styling**: Modern dark theme with Inter font and CSS Custom Properties.

## 📦 Project Structure

```text
HRMS-lite/
├── backend/            # Django REST API
│   ├── hrms/           # Project settings
│   ├── employees/      # Employee & Attendance app
│   └── manage.py       # Django management script
└── frontend/           # React Application
    ├── src/            # Components, Pages, and API services
    └── index.html      # Main entry point
```

## ⚙️ Local Setup

### 1. Prerequisites
- Python 3.10+
- Node.js 18+ & npm

### 2. Backend Setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The application will be accessible at `http://localhost:5173`.

## 🧪 Testing
To run backend tests:
```bash
cd backend
source venv/bin/activate
python manage.py test employees
```

## 🔑 Admin Access
- **Superuser**: `admin`
- **Password**: `admin123`
Accessible at `http://localhost:8000/admin/`

## 📝 Assumptions & Limitations
- **Single Admin**: No multi-user authentication (as per requirements).
- **SQLite**: Using SQLite for local development; PostgreSQL-ready for production.
- **Attendance**: One attendance record per employee per day is enforced.
