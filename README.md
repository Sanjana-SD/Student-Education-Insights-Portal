# Student Education Insights Portal

A full-stack, responsive web application designed for collecting, managing, and analyzing student educational performance data across colleges in **Andhra Pradesh** and **Tamil Nadu**. 

This portal integrates with a Google Form response system, stores records in a PostgreSQL database, and exposes an administrative dashboard with 10 interactive charts, CRUD controls, filtering widgets, and custom CSV/Excel/PDF report generation.

---

## 🏛️ Project Architecture & Tech Stack

```mermaid
graph TD
    Client[React.js Frontend - Vite] -->|Axios with Token Interceptors| API[Express.js Backend - Node]
    Form[Google Form - Data Collection] -->|Submit| Sheets[Google Sheet Responses]
    API -->|Prisma ORM| DB[(PostgreSQL Database - Neon)]
    SyncScript[Import Script] -->|Read Sheets API or CSV| API
    SyncScript -->|Sync / Upsert| DB
```

* **Frontend**: React (Vite), Tailwind CSS, React Router v6, Axios, Recharts, React Hot Toast
* **Backend**: Node.js (v20+), Express.js, Prisma ORM, Winston Logger
* **Database**: PostgreSQL (Neon Serverless)
* **Authentication**: JWT (15-min Access Token in-memory, 7-day HTTP-only Refresh Token cookie) + bcrypt password hashing

---

## 📂 Folder Structure

```
Student-Education-Insights-Portal/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/       # UI Components (common, layout)
│   │   ├── context/          # Context providers (AuthContext)
│   │   ├── hooks/            # Custom React hooks (useAuth, useDebounce)
│   │   ├── pages/            # View Pages (Login, Dashboard, StudentList, Details, Analytics, Reports)
│   │   ├── services/         # API connection layer (Axios interceptors)
│   │   └── utils/            # Shared constants, helpers & formatting functions
│   └── tailwind.config.js    # Tailwind visual tokens
├── backend/                  # Express.js REST API
│   ├── prisma/               # Database Prisma schema definition
│   ├── migrations/           # Raw DDL & Performance index migrations
│   ├── scripts/              # Database seed script & Google Form import sync
│   ├── src/
│   │   ├── controllers/      # Route request handler logic
│   │   ├── middleware/       # Auth guard, rate limiters, schema validators
│   │   ├── routes/           # Server route definitions
│   │   └── services/         # Export logic (exceljs, pdfkit, papaparse)
│   └── server.js             # Express app HTTP entry point
└── docs/                     # Documentation (Postman Collection, Setup guides)
```

---

## ⚡ Quick Start & Local Setup

### Prerequisites
* Node.js v20 or higher installed.
* A PostgreSQL database instance (local or hosted at [neon.tech](https://neon.tech)).

---

### Step 1: Database Initialization
1. In your PostgreSQL database, create a new project and retrieve the connection URI.
2. In `backend/.env`, set `DATABASE_URL` to your connection string.

---

### Step 2: Backend Setup
1. Open your terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install backend dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in the values:
   ```bash
   cp .env.example .env
   ```
   * *Make sure to generate strong random strings for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.*
4. Initialize the Prisma schema:
   ```bash
   npx prisma generate
   ```
5. Apply database schemas and migrations:
   ```bash
   npx prisma db push
   ```
6. Run the database seed script to generate the default admin user and 20 realistic student records:
   ```bash
   npm run seed
   ```
   * **Default Admin Credentials**:
     * **Email**: `admin@campusinsights.dev`
     * **Password**: `ChangeMe123!`

7. Start the backend developer server:
   ```bash
   npm run dev
   ```
   The backend API will run on `http://localhost:5000`.

---

### Step 3: Frontend Setup
1. Open a new terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
4. Start the frontend developer server:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5173`. Log in with the seeded credentials.

---

## 📥 Syncing Data (Google Form Integration)

The import pipeline keeps your database synced with Google Form responses by uniquely identifying records using the **Student ID** (college roll number) to avoid duplicates.

For instructions on setting up the Google Form and linking it to the import script, read [google-form-setup.md](file:///c:/Users/use/OneDrive/Desktop/Projects/Student-Education-Insights-Portal/docs/google-form-setup.md).

To run the import pipeline:
```bash
cd backend
npm run import
```

---

## 🛠️ REST API Endpoints

A Postman collection with all endpoint schemas, query parameters, payloads, and authorization values is saved in [api-collection.json](file:///c:/Users/use/OneDrive/Desktop/Projects/Student-Education-Insights-Portal/docs/api-collection.json) inside the `docs/` folder. Import it directly into Postman or Thunder Client.

---

## 🚀 Deployed Environment Setup

### 1. Database (Neon)
* Create a free serverless PostgreSQL database at [neon.tech](https://neon.tech).

### 2. Backend API (Render)
* Deploy your repository to Render as a **Web Service**, specifying the `backend/` directory.
* Run Command: `npm install && npx prisma generate`
* Start Command: `node server.js`
* Add all environment variables from `backend/.env.example` to your Render service configuration.

### 3. React Frontend (Vercel)
* Deploy the `frontend/` folder to Vercel.
* Build Command: `npm run build`
* Output Directory: `dist`
* Set `VITE_API_BASE_URL` to your Render web service URL (e.g. `https://your-backend.onrender.com/api/v1`).
* Update `CORS_ORIGIN` in Render's environment configuration to match your live Vercel domain.