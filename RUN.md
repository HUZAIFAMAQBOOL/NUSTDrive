# How to Run NUSTDrive

Quick-reference guide with all commands to set up, run, and test the **NUSTDrive** project locally (Linux/macOS and Windows PowerShell).

---

## Prerequisites

- **Python 3.11+** (tested with Python 3.14)
- **Node.js 22+** and **npm**

---

## 1. One-Time Setup

Run these commands from the **project root directory**:

### Linux / macOS (bash)

```bash
# 1. Create Python virtual environment and install backend dependencies
python3 -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt

# 2. Generate local self-signed HTTPS certificate (saved in certs/)
backend/.venv/bin/python scripts/generate_cert.py

# 3. Seed the initial Admin account (prompts for password)
backend/.venv/bin/python scripts/seed_admin.py --username admin --email admin@local.test

# 4. Install frontend dependencies
Studen
```

### Windows (PowerShell)

```powershell
# 1. Create Python virtual environment and install backend dependencies
python -m venv backend\.venv
backend\.venv\Scripts\pip install -r backend\requirements.txt

# 2. Generate local self-signed HTTPS certificate (saved in certs\)
backend\.venv\Scripts\python scripts\generate_cert.py

# 3. Seed the initial Admin account (prompts for password)
backend\.venv\Scripts\python scripts\seed_admin.py --username admin --email admin@local.test

# 4. Install frontend dependencies
cd frontend; npm install
```

> **LAN / Wi-Fi tip:** If you need to add a specific LAN IP to the HTTPS certificate later, run:
> ```bash
> backend/.venv/bin/python scripts/generate_cert.py --ip 192.168.1.42
> ```

---

## 2. Start the Application (Two Terminals)

### Terminal 1 — Backend (FastAPI on `127.0.0.1:8000`)

**Linux / macOS:**
```bash
cd backend
.venv/bin/uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Windows (PowerShell):**
```powershell
cd backend
.venv\Scripts\uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Terminal 2 — Frontend (Vite over local HTTPS on `0.0.0.0:5173`)

**Linux / macOS / Windows:**
```bash
cd frontend
npm run dev
```

---

## 3. Open in Browser

- **Local PC:** `https://localhost:5173`
- **Another device on the same Wi-Fi / LAN:** `https://<your-LAN-IP>:5173`
- **FastAPI Interactive API Docs:** `http://127.0.0.1:8000/docs`

> On first visit, your browser will show a self-signed certificate warning — click **Advanced → Proceed** to accept it.

---

## 4. Run Tests & Build

### Run Backend Test Suite (`pytest`)

**Linux / macOS:**
```bash
cd backend
.venv/bin/pytest -v
```

**Windows (PowerShell):**
```powershell
cd backend
.venv\Scripts\pytest -v
```

### Build Frontend for Production

```bash
cd frontend
npm run build
```

---

## 5. Useful Commands

### Create / Seed Another Admin Account (Non-Interactive)

```bash
backend/.venv/bin/python scripts/seed_admin.py --username admin --email admin@local.test --password YourPassword123
```

### Reset Database & Encrypted Storage (Fresh Start)

Stop the backend server first, then remove the SQLite database and encrypted file blobs, and re-seed the admin account:

**Linux / macOS:**
```bash
rm -f backend/app.db backend/storage/*.enc
backend/.venv/bin/python scripts/seed_admin.py --username admin --email admin@local.test
```

**Windows (PowerShell):**
```powershell
Remove-Item -Force backend\app.db, backend\storage\*.enc -ErrorAction SilentlyContinue
backend\.venv\Scripts\python scripts\seed_admin.py --username admin --email admin@local.test
```
