# DRDO Rajbhasa Portal

This repository contains the full DRDO Rajbhasa portal project with:

- A Django backend API for notices, meetings, formats, and misc activities
- A Next.js frontend for the portal UI

This guide is written so the project can be set up and run on a new machine with clear step-by-step commands.

---

## 1. Prerequisites

Make sure the following are installed on your system:

- Python 3.10 or newer
- Node.js 18 or newer
- npm
- Git

To verify installation:

```bash
python --version
node --version
npm --version
```

---

## 2. Clone the Repository

```bash
git clone <your-repository-url>
cd "project DRDO"
```

---

## 3. Backend Setup (Django)

### 3.1 Open the backend folder

```bash
cd backend
```

### 3.2 Create and activate a virtual environment

#### Windows (PowerShell)

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

#### Windows (Command Prompt)

```cmd
python -m venv venv
venv\Scripts\activate.bat
```

#### macOS / Linux

```bash
python3 -m venv venv
source venv/bin/activate
```

### 3.3 Install Python dependencies

```bash
pip install -r requirement.txt
```

### 3.4 Apply database migrations

```bash
python manage.py migrate
```

### 3.5 Create an admin user (optional but recommended)

```bash
python manage.py createsuperuser
```

If you want to use the default admin account already configured in the project, you can also use:

- Username: admin
- Password: admin

### 3.6 Start the backend server

```bash
python manage.py runserver
```

The backend will be available at:

- http://127.0.0.1:8000/
- http://localhost:8000/

Admin panel:

- http://127.0.0.1:8000/admin/

---

## 4. Frontend Setup (Next.js)

Open a new terminal and go to the frontend folder:

```bash
cd frontend-next
```

### 4.1 Install frontend dependencies

```bash
npm install
```

### 4.2 Start the frontend development server

```bash
npm run dev
```

The frontend will be available at:

- http://127.0.0.1:3000/
- http://localhost:3000/

> If the frontend cannot connect to the backend, make sure the backend server is running first.

### 4.3 Optional: Set the API URL manually

If needed, set the API base URL before starting the frontend:

#### Windows PowerShell

```powershell
$env:NEXT_PUBLIC_API_URL="http://127.0.0.1:8000"
```

#### macOS / Linux

```bash
export NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Then run:

```bash
npm run dev
```

---

## 5. Project Structure

```text
backend/        # Django backend API
frontend-next/  # Next.js frontend
```

---

## 6. Useful Commands Summary

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate      # macOS/Linux
.\venv\Scripts\Activate.ps1   # Windows PowerShell
pip install -r requirement.txt
python manage.py migrate
python manage.py runserver
```

### Frontend

```bash
cd frontend-next
npm install
npm run dev
```

---

## 7. Troubleshooting

### Backend issues

- Make sure the virtual environment is activated
- Install requirements again if packages are missing
- If using PostgreSQL instead of SQLite, verify your database credentials

### Frontend issues

- Ensure the backend is running on port 8000
- Check that the API URL points to the backend correctly
- If you see a connection error, restart both servers

---

## 8. Notes

- The backend is configured to work with SQLite by default for easier local development.
- The frontend expects the backend API to be available at http://127.0.0.1:8000.

If you want, I can also help you add a more polished GitHub-style README with screenshots, architecture overview, and contributor instructions.
