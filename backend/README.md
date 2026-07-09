# DRDO Rajbhasa Portal - Django Backend & PostgreSQL Database

This is the backend repository for the DRDO Rajbhasa (Official Language Cell) portal. It is built using **Django** and **Django Rest Framework (DRF)**, and interfaces with a **PostgreSQL** database.

---

## Technical Architecture Overview

- **RESTful API:** Decoupled architecture where the HTML/CSS/JS frontend makes asynchronous `fetch()` requests to this server.
- **Dual-Mode Fallback:** If the Django server is offline, the frontend falls back seamlessly to client-side `localStorage` data mockups. This ensures the portal remains fully testable and operational during presentation phases.
- **Dual-Language Database Fields:** Models are designed to support dual columns for Hindi and English (e.g. `title_hi` and `title_en`). The frontend selects the correct field dynamically based on the user's active language preference.

---

## Quick Start Setup Guide

### 1. Initialize Virtual Environment & Activate
A Python virtual environment has been pre-configured in `backend/venv/`. To activate it:
- **Windows (PowerShell):**
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```
- **Windows (Command Prompt):**
  ```cmd
  .\venv\Scripts\activate.bat
  ```
- **macOS / Linux:**
  ```bash
  source venv/bin/activate
  ```

### 2. Configure Database Environment Settings
Open the `.env` file located in the `backend/` root directory to customize settings.

```ini
# Toggle database engine
USE_SQLITE=True   # Set to True for zero-config SQLite, False for PostgreSQL

# PostgreSQL Credentials (when USE_SQLITE=False)
DB_NAME=drdo_rajbhasa
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=127.0.0.1
DB_PORT=5432
```

> [!NOTE]
> **PostgreSQL Preparation:** Before switching `USE_SQLITE` to `False`, make sure your PostgreSQL database server is running and a database named `drdo_rajbhasa` has been created.

### 3. Run Database Migrations
To build the database tables:
```bash
python manage.py migrate
```

### 4. Create Superuser (Admin Dashboard Credentials)
We have pre-created a default superuser account:
- **Username:** `admin`
- **Password:** `admin`

If you ever need to create another admin account:
```bash
python manage.py createsuperuser
```

### 5. Launch the Server
Start the development server:
```bash
python manage.py runserver
```
The server will boot on `http://127.0.0.1:8000/`.

---

## Main URL Routings & Services

### Admin Admin Dashboard
Manage notices, meetings, formats, and activities from a secure panel:
- **URL:** [http://127.0.0.1:8000/admin/](http://127.0.0.1:8000/admin/)

### API REST Endpoints
- **Login Validation:** `POST /api/login/` (compares against Django User Database)
- **Notice Board:** `GET/POST /api/notices/`
- **TOLIC Meetings:** `GET/POST /api/tolic/`
- **Useful Formats:** `GET/POST /api/formats/`
- **Misc Activities:** `GET/POST /api/misc/`
