# Student Education Insights Portal — Simplified Architecture

A **lightweight, single-process** web application for managing, analyzing, and reporting student educational performance data across colleges in **Andhra Pradesh** and **Tamil Nadu**.

**Zero cloud setup required.** No external databases, no build steps, no complex configuration. Everything runs locally in a single Node.js process with a SQLite database file.

---

## ✨ Key Features

✅ **JWT Authentication** — 15-min access tokens + 7-day refresh tokens  
✅ **Complete Student CRUD** — Add, edit, delete students with advanced filters  
✅ **Range Sliders** — Filter by CGPA, attendance, and other metrics  
✅ **10 Interactive Charts** — CGPA distribution, placement status, attendance trends, and more  
✅ **Multi-Format Exports** — CSV, Excel (XLSX), and PDF downloads  
✅ **Responsive Dark Theme** — Tailwind CSS + custom gradients, works on desktop and mobile  
✅ **CSV/Google Forms Import** — Sync student data from spreadsheets  
✅ **Admin Dashboard** — Quick stats, recent students, analytics preview  

---

## 🏛️ Simplified Tech Stack

| Component | Technology | Benefit |
|-----------|-----------|---------|
| **Database** | SQLite (`database.sqlite`) | Zero setup. Local file. Runs immediately. |
| **Backend** | Express.js + Node.js | Single `server.js` file. Lightweight. |
| **Frontend** | Vanilla HTML5 + ES6 JS | No build compiler. Edit files directly. |
| **Charts** | Chart.js (CDN) | Configurable. Fully interactive. |
| **Styling** | Tailwind CSS (CDN) | No build step. Premium dark theme. |
| **Exports** | ExcelJS, PDFKit, PapaParse | Direct SQL to file streams. |
| **Process** | Single Express App | `npm install` → `node seed.js` → `node server.js` → `localhost:5000` |

---

## 📂 Simplified Folder Structure

```
project-root/
├── public/                     # Served by Express as static frontend
│   ├── css/
│   │   └── styles.css         # Premium custom styling
│   ├── js/
│   │   ├── auth.js            # JWT token & interceptor
│   │   ├── dashboard.js       # Dashboard stats & layout
│   │   ├── students.js        # Student CRUD & filters
│   │   ├── analytics.js       # Chart.js renders (10 visualizations)
│   │   └── reports.js         # Export CSV/Excel/PDF
│   ├── index.html             # Main dashboard (Dashboard, Students, Analytics, Reports tabs)
│   └── login.html             # Split-screen login page
├── database.sqlite            # SQLite database (auto-created at startup)
├── db.js                       # SQLite connector & schema initializer
├── server.js                   # Express API + static file server
├── seed.js                     # Demo data seeder (20+ students, 1 admin)
├── import.js                   # CSV import script for student data
├── package.json                # Dependencies (express, sqlite3, exceljs, etc.)
└── README.md                   # This file
```
```

---

## ⚡ Quick Start (3 Simple Steps)

### Prerequisites
* **Node.js** v18 or higher

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Seed Demo Data
Creates the `database.sqlite` file and populates it with an admin account and 20 sample students:
```bash
npm run seed
```

**Demo Credentials:**
- **Username**: `admin`
- **Password**: `admin123`

### Step 3: Start the Server
```bash
npm start
```

The application is now running at: **http://localhost:5000**

---

## 🌐 Access the Application

| Link | Purpose |
|------|---------|
| [http://localhost:5000/login.html](http://localhost:5000/login.html) | Admin login page |
| [http://localhost:5000/index.html](http://localhost:5000/index.html) | Main dashboard (protected) |

---

## 📥 Importing Student Data from CSV

To import student records from a CSV file:

```bash
npm run import -- path/to/students.csv
```

**Expected CSV columns:**
- `Name` (required)
- `Email` (required)
- `College` (required)
- `State`, `Branch`, `Phone`, `Semester`, `CGPA`, `Attendance`, `Placement Status`, `Internship Status` (optional)

**Example CSV:**
```
Name,Email,College,State,Branch,CGPA,Attendance,Placement Status
Rahul Kumar,rahul@example.com,NIT Warangal,Andhra Pradesh,CSE,3.8,95,Placed
Priya Singh,priya@example.com,IIIT Hyderabad,Andhra Pradesh,ECE,3.9,98,Pending
```

---

## 📊 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login with username & password |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout (clear cookies) |

### Students (CRUD)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/students` | Get all students (with filters) |
| GET | `/api/students/:id` | Get specific student |
| POST | `/api/students` | Create new student |
| PUT | `/api/students/:id` | Update student |
| DELETE | `/api/students/:id` | Delete student |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard` | Get dashboard summary stats |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics` | Get all analytics data (10 chart datasets) |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/export?format=csv` | Export students as CSV |
| GET | `/api/reports/export?format=excel` | Export students as Excel |
| GET | `/api/reports/export?format=pdf` | Export students as PDF |
| GET | `/api/reports/preview` | Get summary stats for reports |

---

## 🔑 Authentication Details

* **Access Token**: JWT, expires in **15 minutes**, sent in `Authorization: Bearer` header
* **Refresh Token**: HTTP-only cookie, expires in **7 days**, auto-refreshed by client
* **Password**: Hashed with bcryptjs (cost factor: 10)

---

## 🚀 Deployment (Single Service)

Since this is a unified Express app, you only need to deploy **one service** (instead of separate backend and frontend):

### Deploy to Render, Railway, or Heroku

1. **Commit all files** to Git:
   ```bash
   git add .
   git commit -m "Simplified architecture with SQLite"
   git push
   ```

2. **On Render/Railway/Heroku Dashboard**:
   - Connect your GitHub repository
   - Set **Build Command**: `npm install`
   - Set **Start Command**: `npm start`
   - The app will serve both API (`/api/*`) and frontend (`/`, `/index.html`, `/login.html`) from the same URL

3. **Database**: SQLite database file (`database.sqlite`) will be created on first startup and persisted if your hosting supports persistent volumes. For production with persistent data, consider migrating to PostgreSQL.

4. **Environment Variables** (optional):
   - `JWT_SECRET`: JWT signing key (default: insecure, change in production)
   - `JWT_REFRESH_SECRET`: Refresh token key
   - `NODE_ENV`: Set to `production`
   - `PORT`: Server port (default: 5000)

---

## ✅ Verification Checklist

After setup, verify all features work:

### ✓ Authentication
- [ ] Login with `admin` / `admin123`
- [ ] Logout clears session and redirects to login
- [ ] Token refresh works (wait 15+ min for token expiry)
- [ ] Direct URL access without login redirects to login page

### ✓ Dashboard
- [ ] Quick stats cards display correct counts
- [ ] Recent students list shows latest 5 students
- [ ] Clicking "View All Students" navigates to Students tab

### ✓ Students Directory
- [ ] All 20 demo students displayed
- [ ] Search by name/email/phone works
- [ ] College/State/Branch filters work
- [ ] CGPA range slider filters correctly
- [ ] Attendance percentage slider filters correctly
- [ ] Add new student modal opens and creates student
- [ ] Delete student removes from list
- [ ] Pagination works (max 10 per page)

### ✓ Analytics (10 Charts)
- [ ] Summary stats cards render
- [ ] CGPA Distribution bar chart
- [ ] Attendance Distribution bar chart
- [ ] Students by College doughnut chart
- [ ] Students by State pie chart
- [ ] Students by Branch horizontal bar chart
- [ ] Placement Status doughnut chart
- [ ] Internship Status bar chart
- [ ] Projects vs Assignments scatter plot
- [ ] Semester-wise CGPA trend line chart

### ✓ Reports & Exports
- [ ] Export as CSV downloads file
- [ ] Export as Excel downloads `.xlsx` file
- [ ] Export as PDF downloads file with landscape layout
- [ ] Analytics Export CSV/Excel/PDF work
- [ ] Summary Report PDF/Excel work

### ✓ Data Import
- [ ] Run `npm run import -- sample.csv` with valid CSV
- [ ] New students added to database
- [ ] Duplicate emails update existing records

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| **Port 5000 already in use** | Kill the process or change `PORT` env var: `PORT=3000 npm start` |
| **Database locked error** | Another process is using the database. Close other instances and restart. |
| **CORS errors in browser** | Update `CORS_ORIGIN` in server if deploying to different domain. |
| **Charts not rendering** | Check browser console for errors. Chart.js CDN might be blocked. |
| **Login fails** | Make sure `seed.js` ran successfully. Check admin record exists in SQLite. |
| **CSV import fails** | Verify CSV has required columns: `Name`, `Email`, `College`. Check encoding is UTF-8. |
| **Exports timeout** | For large datasets (1000+ students), increase server timeout or paginate exports. |

---

## 📝 Notes on SQLite Production Deployment

**SQLite is perfect for:**
- Development and testing
- Small teams (< 10 concurrent users)
- Single-server deployments
- File-based backup strategy

**Migrate to PostgreSQL if you need:**
- High concurrency (100+ concurrent users)
- Distributed deployments (multiple servers)
- Advanced replication/failover
- Larger data volumes (1GB+)

To migrate: Update `db.js` to use `pg` or `better-sqlite3` and adjust queries if needed.

---

## 📄 File Descriptions

| File | Purpose |
|------|---------|
| `db.js` | SQLite connection pool, schema initialization, and query helpers |
| `server.js` | Express app with all routes (auth, CRUD, analytics, exports) |
| `seed.js` | Populate database with admin user and 20 sample students |
| `import.js` | CSV import script with flexible field mapping |
| `public/index.html` | Main dashboard with tab navigation (Dashboard, Students, Analytics, Reports) |
| `public/login.html` | Split-screen login interface |
| `public/js/auth.js` | JWT token management, login/logout, API interceptor |
| `public/js/dashboard.js` | Dashboard stats and initialization |
| `public/js/students.js` | Student CRUD, filtering, sorting, pagination logic |
| `public/js/analytics.js` | Chart.js rendering for 10 visualizations |
| `public/js/reports.js` | Export CSV, Excel, PDF functionality |
| `public/css/styles.css` | Premium dark theme with gradients and responsive design |