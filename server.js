const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const bcryptjs = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const db = require('./db');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Rate limiting for login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many login attempts, please try again later',
});

// Auth middleware
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// ============ Auth Routes ============

/**
 * POST /api/auth/login
 */
app.post('/api/auth/login', loginLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const passwordMatch = await bcryptjs.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const accessToken = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      JWT_SECRET,
      { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
      { id: user.id, username: user.username },
      JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      accessToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * POST /api/auth/refresh
 */
app.post('/api/auth/refresh', (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token required' });
    }

    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);

    const accessToken = jwt.sign(
      { id: decoded.id, username: decoded.username },
      JWT_SECRET,
      { expiresIn: '15m' }
    );

    res.json({ accessToken });
  } catch (error) {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

/**
 * POST /api/auth/logout
 */
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
});

// ============ Dashboard Routes ============

/**
 * GET /api/dashboard
 */
app.get('/api/dashboard', verifyToken, async (req, res) => {
  try {
    const summary = await db.get(`
      SELECT
        COUNT(*) as totalStudents,
        AVG(cgpa) as avgCGPA,
        AVG(attendance_percentage) as avgAttendance,
        SUM(CASE WHEN placement_status = 'Placed' THEN 1 ELSE 0 END) as placedCount
      FROM students
    `);

    const recentStudents = await db.all(`
      SELECT id, name, college, cgpa, placement_status
      FROM students
      ORDER BY created_at DESC
      LIMIT 5
    `);

    res.json({
      totalStudents: summary.totalStudents || 0,
      avgCGPA: summary.avgCGPA || 0,
      avgAttendance: summary.avgAttendance || 0,
      placedCount: summary.placedCount || 0,
      recentStudents: recentStudents || [],
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ============ Student CRUD Routes ============

/**
 * GET /api/students
 */
app.get('/api/students', verifyToken, async (req, res) => {
  try {
    const { search, college, state, branch, minCGPA, maxCGPA, page = 1, limit = 50 } = req.query;

    let query = 'SELECT * FROM students WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    if (college) {
      query += ' AND college = ?';
      params.push(college);
    }

    if (state) {
      query += ' AND state = ?';
      params.push(state);
    }

    if (branch) {
      query += ' AND branch = ?';
      params.push(branch);
    }

    if (minCGPA) {
      query += ' AND cgpa >= ?';
      params.push(parseFloat(minCGPA));
    }

    if (maxCGPA) {
      query += ' AND cgpa <= ?';
      params.push(parseFloat(maxCGPA));
    }

    query += ' ORDER BY created_at DESC';

    const students = await db.all(query, params);
    res.json(students);
  } catch (error) {
    console.error('Fetch students error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /api/students/:id
 */
app.get('/api/students/:id', verifyToken, async (req, res) => {
  try {
    const student = await db.get('SELECT * FROM students WHERE id = ?', [req.params.id]);

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * POST /api/students
 */
app.post('/api/students', verifyToken, async (req, res) => {
  try {
    const { name, email, phone, college, state, branch, cgpa, attendance_percentage, internship_status, placement_status } = req.body;

    if (!name || !email || !college || !state || !branch) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await db.run(`
      INSERT INTO students (name, email, phone, college, state, branch, cgpa, attendance_percentage, internship_status, placement_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [name, email, phone || null, college, state, branch, cgpa || null, attendance_percentage || null, internship_status || null, placement_status || null]);

    const newStudent = await db.get('SELECT * FROM students WHERE id = ?', [result.id]);
    res.status(201).json(newStudent);
  } catch (error) {
    console.error('Create student error:', error);
    if (error.message.includes('UNIQUE constraint failed')) {
      res.status(400).json({ error: 'Email already exists' });
    } else {
      res.status(500).json({ error: 'Server error' });
    }
  }
});

/**
 * PUT /api/students/:id
 */
app.put('/api/students/:id', verifyToken, async (req, res) => {
  try {
    const { name, email, phone, college, state, branch, cgpa, attendance_percentage, internship_status, placement_status } = req.body;

    await db.run(`
      UPDATE students
      SET name = ?, email = ?, phone = ?, college = ?, state = ?, branch = ?, cgpa = ?, attendance_percentage = ?, internship_status = ?, placement_status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [name, email, phone || null, college, state, branch, cgpa || null, attendance_percentage || null, internship_status || null, placement_status || null, req.params.id]);

    const updated = await db.get('SELECT * FROM students WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * DELETE /api/students/:id
 */
app.delete('/api/students/:id', verifyToken, async (req, res) => {
  try {
    await db.run('DELETE FROM students WHERE id = ?', [req.params.id]);
    res.json({ message: 'Student deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ============ Analytics Routes ============

/**
 * GET /api/analytics
 */
app.get('/api/analytics', verifyToken, async (req, res) => {
  try {
    // Summary stats
    const summary = await db.get(`
      SELECT
        COUNT(*) as totalStudents,
        AVG(cgpa) as averageCGPA,
        AVG(attendance_percentage) as averageAttendance,
        SUM(CASE WHEN placement_status = 'Placed' THEN 1 ELSE 0 END) as placedStudents
      FROM students
    `);

    // CGPA Distribution
    const cgpaDistribution = await db.all(`
      SELECT
        CASE
          WHEN cgpa >= 0 AND cgpa < 1 THEN '0.0-1.0'
          WHEN cgpa >= 1 AND cgpa < 2 THEN '1.0-2.0'
          WHEN cgpa >= 2 AND cgpa < 3 THEN '2.0-3.0'
          WHEN cgpa >= 3 AND cgpa <= 4 THEN '3.0-4.0'
        END as range,
        COUNT(*) as count
      FROM students
      WHERE cgpa IS NOT NULL
      GROUP BY range
      ORDER BY range
    `);

    // Attendance Distribution
    const attendanceDistribution = await db.all(`
      SELECT
        CASE
          WHEN attendance_percentage >= 0 AND attendance_percentage < 25 THEN '0-25'
          WHEN attendance_percentage >= 25 AND attendance_percentage < 50 THEN '25-50'
          WHEN attendance_percentage >= 50 AND attendance_percentage < 75 THEN '50-75'
          WHEN attendance_percentage >= 75 AND attendance_percentage <= 100 THEN '75-100'
        END as range,
        COUNT(*) as count
      FROM students
      WHERE attendance_percentage IS NOT NULL
      GROUP BY range
      ORDER BY range
    `);

    // By College
    const studentsByCollege = await db.all(`
      SELECT college, COUNT(*) as count
      FROM students
      GROUP BY college
      ORDER BY count DESC
    `);

    // By State
    const studentsByState = await db.all(`
      SELECT state, COUNT(*) as count
      FROM students
      GROUP BY state
      ORDER BY count DESC
    `);

    // By Branch
    const studentsByBranch = await db.all(`
      SELECT branch, COUNT(*) as count
      FROM students
      GROUP BY branch
      ORDER BY count DESC
    `);

    // Placement Status
    const placementStatus = await db.all(`
      SELECT COALESCE(placement_status, 'Pending') as status, COUNT(*) as count
      FROM students
      GROUP BY placement_status
    `);

    // Internship Status
    const internshipStatus = await db.all(`
      SELECT COALESCE(internship_status, 'Not Started') as status, COUNT(*) as count
      FROM students
      GROUP BY internship_status
    `);

    // Projects vs Assignments
    const projectsAssignments = await db.all(`
      SELECT projects_completed, assignments_completed
      FROM students
      WHERE projects_completed IS NOT NULL OR assignments_completed IS NOT NULL
      LIMIT 100
    `);

    // Semester Trend
    const semesterTrend = await db.all(`
      SELECT semester, AVG(cgpa) as avgCGPA, COUNT(*) as count
      FROM students
      WHERE semester IS NOT NULL AND cgpa IS NOT NULL
      GROUP BY semester
      ORDER BY semester
    `);

    res.json({
      summary,
      cgpaDistribution,
      attendanceDistribution,
      studentsByCollege,
      studentsByState,
      studentsByBranch,
      placementStatus,
      internshipStatus,
      projectsAssignments,
      semesterTrend,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ============ Reports Routes ============

/**
 * GET /api/reports/export
 */
app.get('/api/reports/export', verifyToken, async (req, res) => {
  try {
    const format = req.query.format || 'csv';
    const students = await db.all('SELECT * FROM students ORDER BY name');

    if (format === 'csv') {
      exportCSV(res, students);
    } else if (format === 'excel') {
      await exportExcel(res, students);
    } else if (format === 'pdf') {
      exportPDF(res, students);
    } else {
      res.status(400).json({ error: 'Invalid format' });
    }
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

/**
 * GET /api/reports/preview
 */
app.get('/api/reports/preview', verifyToken, async (req, res) => {
  try {
    const summary = await db.get(`
      SELECT
        COUNT(*) as totalStudents,
        AVG(cgpa) as avgCGPA,
        AVG(attendance_percentage) as avgAttendance
      FROM students
    `);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ============ Helper Functions ============

function exportCSV(res, students) {
  let csv = 'ID,Name,Email,Phone,College,State,Branch,CGPA,Attendance,Placement Status\n';

  students.forEach(s => {
    csv += `${s.id},"${s.name}","${s.email}","${s.phone || ''}","${s.college}","${s.state}","${s.branch}",${s.cgpa || ''},${s.attendance_percentage || ''},"${s.placement_status || ''}"\n`;
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=students_report.csv');
  res.send(csv);
}

async function exportExcel(res, students) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Students');

  worksheet.columns = [
    { header: 'ID', key: 'id', width: 8 },
    { header: 'Name', key: 'name', width: 20 },
    { header: 'Email', key: 'email', width: 25 },
    { header: 'Phone', key: 'phone', width: 15 },
    { header: 'College', key: 'college', width: 20 },
    { header: 'State', key: 'state', width: 15 },
    { header: 'Branch', key: 'branch', width: 15 },
    { header: 'CGPA', key: 'cgpa', width: 8 },
    { header: 'Attendance', key: 'attendance_percentage', width: 12 },
    { header: 'Placement', key: 'placement_status', width: 15 },
  ];

  worksheet.addRows(students);

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=students_report.xlsx');

  await workbook.xlsx.write(res);
  res.end();
}

function exportPDF(res, students) {
  const doc = new PDFDocument({ size: 'A4', margin: 20 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=students_report.pdf');

  doc.pipe(res);

  doc.fontSize(16).font('Helvetica-Bold').text('Student Report', { align: 'center' });
  doc.fontSize(10).text(`Generated on: ${new Date().toLocaleDateString()}`, { align: 'center' });
  doc.moveDown();

  doc.fontSize(10).font('Helvetica-Bold');
  doc.text('Total Students: ' + students.length);
  doc.moveDown();

  doc.fontSize(8);
  students.slice(0, 50).forEach((student, index) => {
    doc.text(`${index + 1}. ${student.name} | ${student.email} | ${student.college} | CGPA: ${student.cgpa || 'N/A'}`);
  });

  if (students.length > 50) {
    doc.text(`... and ${students.length - 50} more students`);
  }

  doc.end();
}

// ============ Initialize and Start Server ============

async function startServer() {
  try {
    await db.init();
    
    app.listen(PORT, () => {
      console.log(`\n✅ Server running on http://localhost:${PORT}`);
      console.log(`📱 Frontend: http://localhost:${PORT}/index.html`);
      console.log(`🔐 Login Page: http://localhost:${PORT}/login.html`);
      console.log(`\n💾 Database: ${require('path').join(__dirname, 'database.sqlite')}\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down...');
  await db.close();
  process.exit(0);
});

startServer();
